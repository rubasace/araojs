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

export interface QrDrawing {
  version: number
  ecc: QrEcc
  symbol: DrawnSymbol
  /** What the plate and its knock-out cost the error correction (encode.ts, logoUse): "lost/mends",
   *  "patterns" or "level"; '' with no logo. */
  use: string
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
  const asked = ecc ?? (withLogo ? 'Q' : 'M')
  const level: QrEcc = withLogo && (asked === 'L' || asked === 'M') ? 'Q' : asked
  const base = encode(value, level)
  if (!base) return { none: value ? 'long' : 'empty', level }
  let symbol: QrSymbol = base
  let logo = 0
  if (withLogo) [symbol, logo] = fitLogo(value, base, level, look, logoSize)
  const use = logo ? logoUse(symbol, logo, plateCorner(look), look.logoGap) : ''
  return { version: symbol.version, ecc: symbol.ecc, symbol: drawSymbol(symbol, look, logo), use }
}

const oddSide = (share: number, modules: number) => Math.min(modules - 2, Math.max(3, 2 * Math.round((share * modules - 1) / 2) + 1))

/** The symbol and the plate's side: from the value's own version up, the first where the plate fits
 *  (auto: as large as Q or H affords, once that is a fair share of the side; a share: that size). A
 *  share never affordable is drawn anyway, at the value's own version: the QR lint says so
 *  (data-ar-qr-logo-use). */
function fitLogo(value: string, base: QrSymbol, level: QrEcc, look: QrLook, size: number | 'auto'): [QrSymbol, number] {
  const corner = plateCorner(look)
  const gap = look.logoGap
  let best: [QrSymbol, number] = [base, 0]
  for (let v = base.version; v <= Math.min(40, base.version + MORE_VERSIONS); v++) {
    const symbol = v === base.version ? base : encode(value, level, v)
    if (!symbol) break
    const modules = symbol.modules.length
    if (size === 'auto') {
      const side = widestLogo(symbol, corner, gap)
      if (side / modules >= AUTO_MIN_SHARE) return [symbol, side]
      if (side / modules > best[1] / best[0].modules.length) best = [symbol, side]
      continue
    }
    const side = oddSide(size, modules)
    if (logoFits(symbol, side, corner, gap)) return [symbol, side]
    const high = encode(value, 'H', v)
    if (high && high.version === symbol.version && logoFits(high, side, corner, gap)) return [high, side]
  }
  if (size === 'auto') return best
  const high = encode(value, 'H', base.version)
  return [high && high.version === base.version ? high : base, oddSide(size, base.modules.length)]
}
