// The QR's encoder and its error-correction budget: a text's symbol, and how large a logo in its
// centre the error correction can pay for. Ported from Sidevoice's design system (sidevoice-web
// apps/web/src/ui/primitives/qr-symbol.tsx, main e140d204), the same owner. In the QR's own chunk
// (lazy.ts): no deck without a QR loads it.
//
// The encoder is a replaceable default (the capability is named, not the implementation): uqr
// (MIT, a port of Project Nayuki's qrcodegen), behind encode() below, which is all the rest of
// the QR sees. Another encoder that gives the module matrix, the module types and the version can
// replace it here and nowhere else.
//
// A logo in the centre covers modules; only error correction brings them back, so only at Q or H.
// Its side is a whole, odd number of modules centred on the middle one (its straight edges land
// between modules), as large as the error correction affords: every codeword with a module under
// the logo or the white round it counts as lost, and no Reed-Solomon block may lose more than two
// thirds of what it can mend (the third left is for a smudge, a glare, a camera at an angle). It
// never covers a finder, the timing, the format or the version; it may cover alignment patterns,
// as any logo does.
import { QrCodeDataType, encode as uqr } from 'uqr'
import type { QrEcc } from './tokens'

export type { QrEcc } from './tokens'

/** A symbol: its modules (true: dark), what each module is, its version and its level. */
export interface QrSymbol {
  modules: boolean[][]
  types: QrCodeDataType[][]
  version: number
  ecc: QrEcc
}

/** The widest a logo may be, its white ring included, as a share of the symbol's side. */
export const LOGO_MAX_SHARE = 0.36
/** The smallest logo worth drawing, in modules. */
const LOGO_MIN_SIDE = 3

/** ISO/IEC 18004 table 9 at Q and H: for versions 1-40, each block's error-correction codewords,
 *  and the number of blocks. */
const RS = {
  Q: {
    ecc: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    blocks: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  },
  H: {
    ecc: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    blocks: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
  },
} as const

/** The level a symbol is at, from its format bits (uqr raises the level asked for where a higher
 *  one fits in the same version, and does not say so). */
function levelOf(data: boolean[][]): QrEcc {
  const at = [...Array.from({ length: 6 }, (_, i) => data[i][8]), data[7][8], data[8][8], data[8][7], ...Array.from({ length: 6 }, (_, i) => data[8][5 - i])]
  const bits = at.reduce((sum, dark, i) => sum | (+dark << i), 0) ^ 0x5412
  return (['M', 'L', 'H', 'Q'] as const)[bits >> 13]
}

/** A text's symbol at a level (raised where a higher one fits in the same version), from version
 *  `minVersion` up; null where there is none (no text, or too long for a QR code at that level). */
export function encode(value: string, ecc: QrEcc, minVersion = 1): QrSymbol | null {
  if (!value) return null
  try {
    const { data, types, version } = uqr(value, { ecc, boostEcc: true, border: 0, minVersion })
    return { modules: data, types, version, ecc: levelOf(data) }
  } catch {
    return null
  }
}

/** The logo's white ring as a rounded square round the symbol's centre: its corner nested round
 *  the logo's (the logo's corner radius + the gap), its half-side the logo's half + the gap. */
export function knockout(size: number, side: number, corner: number, gap: number) {
  const radius = side * corner + gap
  const straight = side / 2 - side * corner
  return { centre: size / 2, radius, straight, half: straight + radius }
}

/** How near an edge counts as on it, in modules. */
const EDGE = 1e-9

/** Every module that comes nearer than `gap` to a logo `side` modules wide (corners a share
 *  `corner` of it): what the budget counts lost, whatever the ring's edge is drawn like. */
export function ringed(size: number, side: number, corner: number, gap: number) {
  const { centre, radius, straight } = knockout(size, side, corner, gap)
  return (x: number, y: number) => {
    const dx = Math.max(x - centre, 0, centre - x - 1) - straight
    const dy = Math.max(y - centre, 0, centre - y - 1) - straight
    return radius > 0 ? Math.max(dx, 0) ** 2 + Math.max(dy, 0) ** 2 < radius * radius - EDGE : dx < -EDGE && dy < -EDGE
  }
}

/** Every module wholly under the ring (the smooth edge leaves out only those, and is drawn over
 *  the ones it cuts). */
export function underKnockout(size: number, side: number, corner: number, gap: number) {
  const { centre, radius, straight, half } = knockout(size, side, corner, gap)
  return (x: number, y: number) => {
    const fx = Math.max(Math.abs(x - centre), Math.abs(x + 1 - centre))
    const fy = Math.max(Math.abs(y - centre), Math.abs(y + 1 - centre))
    return fx <= half + EDGE && fy <= half + EDGE && Math.max(fx - straight, 0) ** 2 + Math.max(fy - straight, 0) ** 2 <= radius * radius + EDGE
  }
}

/** How many codewords one block can mend at a level and version: half its error-correction
 *  codewords (one fewer at version 1, which keeps it to detect a misread). */
const mendsOf = (level: 'Q' | 'H', version: number) => Math.floor((RS[level].ecc[version - 1] - (version === 1 ? 1 : 0)) / 2)

/** What losing the modules `lost(x, y)` costs a symbol at Q or H: the most codewords one
 *  Reed-Solomon block loses, and how many it can mend; 'patterns' where a function pattern other
 *  than an alignment one is lost (no error correction brings back a finder, the timing, the format
 *  or the version). Codewords placed as the standard places them, dealt to their blocks as
 *  interleaved. `stop`: counting ends once a block loses more than that (the answer is then
 *  only "more"). */
function cost({ modules, types, version }: QrSymbol, level: 'Q' | 'H', lost: (x: number, y: number) => boolean, stop = Infinity) {
  const size = modules.length
  let dataModules = 0
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (types[y][x] === QrCodeDataType.Data) dataModules++
    else if (lost(x, y) && types[y][x] !== QrCodeDataType.Alignment) return 'patterns' as const
  }
  const codewords = Math.floor(dataModules / 8)
  const blocks = RS[level].blocks[version - 1]
  const eccLength = RS[level].ecc[version - 1]
  const short = blocks - (codewords % blocks)
  const shortLength = Math.floor(codewords / blocks)
  const owner: number[] = []
  for (let i = 0; i <= shortLength; i++) for (let j = 0; j < blocks; j++) if (i !== shortLength - eccLength || j >= short) owner.push(j)
  const wrong = new Array<number>(blocks).fill(0)
  const mends = mendsOf(level, version)
  let worst = 0
  let bit = 0
  let counted = -1
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let step = 0; step < size; step++) for (let j = 0; j < 2; j++) {
      const x = right - j
      const y = ((right + 1) & 2) === 0 ? size - 1 - step : step
      if (types[y][x] !== QrCodeDataType.Data || bit >= codewords * 8) continue
      const codeword = bit >> 3
      if (codeword !== counted && lost(x, y)) {
        counted = codeword
        worst = Math.max(worst, ++wrong[owner[codeword]])
        if (worst > stop) return { lost: worst, mends }
      }
      bit++
    }
  }
  return { lost: worst, mends }
}

/** The most of what a block mends that a logo may cost it: two thirds (the third left is for a
 *  smudge, a glare, a camera at an angle). */
const budget = (mends: number) => Math.floor((mends * 2) / 3)

/** Whether the error correction affords a logo `side` modules wide. */
export function logoFits(symbol: QrSymbol, side: number, corner: number, gap: number) {
  const { ecc } = symbol
  if (ecc !== 'Q' && ecc !== 'H') return false
  const mends = mendsOf(ecc, symbol.version)
  const paid = cost(symbol, ecc, ringed(symbol.modules.length, side, corner, gap), budget(mends))
  return paid !== 'patterns' && paid.lost <= budget(mends)
}

/** What a logo `side` modules wide and its knock-out cost the symbol, as Qr.vue publishes it for
 *  the QR lint (core/lint.ts, data-ar-qr-logo-use): "lost/mends", the most codewords one block
 *  loses and what it can mend (over two thirds: past its budget); "patterns" where it covers a
 *  finder, the timing, the format or the version; "level" at L or M, which mend too little for
 *  any logo. */
export function logoUse(symbol: QrSymbol, side: number, corner: number, gap: number) {
  const { ecc } = symbol
  if (ecc !== 'Q' && ecc !== 'H') return 'level'
  const paid = cost(symbol, ecc, ringed(symbol.modules.length, side, corner, gap))
  return paid === 'patterns' ? paid : `${paid.lost}/${paid.mends}`
}

/** The widest logo the error correction affords (a whole, odd number of modules; 0 for none, and
 *  at L or M), its ring within `share` of the symbol's side. By halving: a wider logo never loses
 *  fewer codewords. */
export function widestLogo(symbol: QrSymbol, corner: number, gap: number, share = LOGO_MAX_SHARE) {
  if (symbol.ecc !== 'Q' && symbol.ecc !== 'H') return 0
  const widest = share * symbol.modules.length - 2 * gap
  const fits = (side: number) => logoFits(symbol, side, corner, gap)
  let low = (LOGO_MIN_SIDE - 1) / 2
  let high = Math.floor((widest - 1) / 2)
  if (high < low || !fits(2 * low + 1)) return 0
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if (fits(2 * middle + 1)) low = middle
    else high = middle - 1
  }
  return 2 * low + 1
}
