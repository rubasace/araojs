// What Qr.vue draws with: the encoder (encode.ts, uqr) and the geometry (shapes.ts), in the QR's
// own chunk (lazy.ts), which no deck without a QR loads. From a value, a level and the tokens'
// look, the symbol and how large a logo plate its error correction pays for.
import { encode, logoFits, logoUse, widestLogo, type QrSymbol } from './encode'
import { drawSymbol, type DrawnSymbol } from './shapes'
import { plateCorner, type QrEcc, type QrLook } from './tokens'

// a plate smaller than this share of the side is not worth drawing: a version more
const AUTO_MIN_SHARE = 0.2
// how many versions past the value's own the logo may raise it
const MORE_VERSIONS = 6
// the largest share of the side a plate may be asked for (--ar-qr-logo-size: tokens.ts), its
// knock-out round it
const MAX_SHARE = 0.5

export interface QrDrawing {
  version: number
  ecc: QrEcc
  symbol: DrawnSymbol
  /** What the plate and its knock-out cost the error correction (encode.ts, logoUse): "lost/mends",
   *  "patterns" or "level"; '' with no logo. */
  use: string
  /** The plate's side asked for (--ar-qr-logo-size), in modules, where the error correction pays
   *  for none so large and it is drawn smaller (symbol.logo); 0 where it is drawn as asked. */
  asked: number
}

export interface QrAsk {
  value: string
  /** The level asked for (the ecc prop), or undefined: M, Q with a logo. */
  ecc: QrEcc | undefined
  logo: boolean
  look: QrLook
  logoSize: number | 'auto'
}

/** The drawing, or why there is none: 'empty' (no value) or 'long' (too long for a QR code at its
 *  level). */
export function drawQr({ value, ecc, logo: withLogo, look, logoSize }: QrAsk): QrDrawing | { none: 'empty' | 'long'; level: QrEcc } {
  const wanted = ecc ?? (withLogo ? 'Q' : 'M')
  const level: QrEcc = withLogo && (wanted === 'L' || wanted === 'M') ? 'Q' : wanted
  const base = encode(value, level)
  if (!base) return { none: value ? 'long' : 'empty', level }
  let symbol: QrSymbol = base
  let logo = 0
  let asked = 0
  if (withLogo) [symbol, logo, asked] = fitLogo(value, base, level, look, logoSize)
  const use = logo ? logoUse(symbol, logo, plateCorner(look), look.logoGap) : ''
  return { version: symbol.version, ecc: symbol.ecc, symbol: drawSymbol(symbol, look, logo), use, asked }
}

const oddSide = (share: number, modules: number) => Math.min(modules - 2, Math.max(3, 2 * Math.round((share * modules - 1) / 2) + 1))

/** The symbol, the plate's side and, where it is smaller than asked, the side asked for: from the
 *  value's own version up, the first where the plate fits (auto: as large as Q or H affords, once
 *  that is a fair share of the side; a share: that size). A share no version up to MORE_VERSIONS
 *  past the value's own affords is never drawn as asked, past what the error correction pays for
 *  or over a finder, the timing, the format, the version or the dark module (logoFits): it is
 *  drawn as large as one of them affords (the largest share of its side, at H where H fits in
 *  it), and the side asked for is returned with it, for the QR lint to say
 *  (data-ar-qr-logo-asked). */
function fitLogo(value: string, base: QrSymbol, level: QrEcc, look: QrLook, size: number | 'auto'): [QrSymbol, number, number] {
  const corner = plateCorner(look)
  const gap = look.logoGap
  let best: [QrSymbol, number] = [base, 0]
  const better = (symbol: QrSymbol, side: number) => {
    if (side / symbol.modules.length > best[1] / best[0].modules.length) best = [symbol, side]
  }
  for (let v = base.version; v <= Math.min(40, base.version + MORE_VERSIONS); v++) {
    const symbol = v === base.version ? base : encode(value, level, v)
    if (!symbol) break
    const modules = symbol.modules.length
    if (size === 'auto') {
      const side = widestLogo(symbol, corner, gap)
      if (side / modules >= AUTO_MIN_SHARE) return [symbol, side, 0]
      better(symbol, side)
      continue
    }
    const side = oddSide(size, modules)
    if (logoFits(symbol, side, corner, gap)) return [symbol, side, 0]
    const high = encode(value, 'H', v)
    const at = high && high.version === symbol.version ? high : symbol
    if (at !== symbol && logoFits(at, side, corner, gap)) return [at, side, 0]
    better(at, widestLogo(at, corner, gap, MAX_SHARE))
  }
  if (size === 'auto') return [...best, 0]
  return [best[0], best[1], oddSide(size, best[0].modules.length)]
}
