// What Qr.vue reads from the computed style of its element: the tokens CSS alone cannot draw (the
// shapes, the numbers its geometry is made of, whether there is a gradient), and which of the
// slide's two colours is the darker. Each token's default is in Qr.vue's style, on a private
// --_ar-qr-… that this reads resolved; the public --ar-qr-… is set by a theme, the deck's CSS, a
// block around the code or the code itself (its style). A shape it does not know is the
// default's, with a development warning.
// In the QR's own chunk (lazy.ts), with the rest of it: the shapes' names only (their geometry is
// shapes.ts, typed by them).
import { warnOnce } from '../warn-once'
import { luminance, rgbOf } from '../../core/colour'

/** A level of error correction: L, M, Q or H (about 7, 15, 25 and 30 % of the code mended). */
export type QrEcc = 'L' | 'M' | 'Q' | 'H'

/** The shapes each token may name (their geometry: shapes.ts, typed by these). */
export const MODULE_SHAPES = ['rounded', 'square', 'dots'] as const
export const OUTER_SHAPES = ['rounded', 'square', 'circle', 'squircle', 'pill', 'leaf', 'drop', 'cut'] as const
export const INNER_SHAPES = ['rounded', 'square', 'circle', 'squircle', 'leaf', 'drop', 'cut', 'sound', 'bars'] as const
export const PLATE_SHAPES = ['rounded', 'circle', 'square'] as const
export type ModuleShape = (typeof MODULE_SHAPES)[number]
export type OuterShape = (typeof OUTER_SHAPES)[number]
export type InnerShape = (typeof INNER_SHAPES)[number]
export type PlateShape = (typeof PLATE_SHAPES)[number]

/** How a symbol is drawn: the shapes by name, the rounded shapes' radii, the quiet zone (in
 *  modules), the logo's plate (its shape, and a rounded one's corners as a share of its side), the
 *  light round it (in modules: its knock-out), and how that knock-out's edge is drawn (smooth: a
 *  shape nested round the plate, over the modules it cuts; modules: whole modules left out). */
export interface QrLook {
  module: ModuleShape
  eyeOuter: OuterShape
  eyeInner: InnerShape
  eyeOuterRadius: number
  eyeInnerRadius: number
  quietZone: number
  logoShape: PlateShape
  logoRadius: number
  logoGap: number
  knockout: 'smooth' | 'modules'
}

/** The logo plate's corners, a share of its side: a circle's half, a square's none. */
export const plateCorner = ({ logoShape, logoRadius }: Pick<QrLook, 'logoShape' | 'logoRadius'>) =>
  logoShape === 'circle' ? 0.5 : logoShape === 'square' ? 0 : logoRadius

/** The look and the logo's size the tokens give on `el`. */
export interface QrTokens {
  look: QrLook
  /** The logo's side as a share of the symbol's, or 'auto': as large as the error correction
   *  affords. */
  logoSize: number | 'auto'
  /** A radial gradient from the ink to --ar-qr-edge-color: only where it is set. */
  gradient: boolean
  /** Whether the slide's text is lighter than its background (a dark theme): the QR's own colours,
   *  unset, are then the two swapped, so that it is dark on light. */
  swap: boolean
}

/** The look an unset token, or one naming no shape, draws. */
export const DEFAULT_LOOK: QrLook = {
  module: 'rounded', eyeOuter: 'rounded', eyeInner: 'rounded', eyeOuterRadius: 2.5, eyeInnerRadius: 1,
  quietZone: 4, logoShape: 'rounded', logoRadius: 0.22, logoGap: 1, knockout: 'smooth',
}

/** Numbers in a path or a style, short: at most three decimals, no trailing zeros, no leading one. */
export const n = (value: number) => String(Math.round(value * 1000) / 1000).replace(/^(-?)0\./, '$1.')

const word = (cs: CSSStyleDeclaration, name: string) => cs.getPropertyValue(name).trim().replace(/^["']|["']$/g, '')
const num = (cs: CSSStyleDeclaration, name: string, fallback: number) => {
  const v = parseFloat(word(cs, name))
  return Number.isFinite(v) ? v : fallback
}
const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high)
// a shape token's word, if it names a shape there is; else the default, said once
function shape<T extends string>(cs: CSSStyleDeclaration, token: string, known: readonly T[], fallback: T): T {
  const name = word(cs, `--_ar-qr-${token}`)
  if ((known as readonly string[]).includes(name)) return name as T
  warnOnce(`Qr: --ar-qr-${token}: ${name} is no shape (there are: ${known.join(', ')}): drawn ${fallback}`)
  return fallback
}

export function readTokens(el: Element): QrTokens {
  const cs = getComputedStyle(el)
  const size = word(cs, '--_ar-qr-logo-size')
  const fg = rgbOf(word(cs, '--ar-fg-color'))
  const bg = rgbOf(word(cs, '--ar-bg-color'))
  const d = DEFAULT_LOOK
  return {
    look: {
      module: shape(cs, 'module', MODULE_SHAPES, d.module),
      eyeOuter: shape(cs, 'eye-outer', OUTER_SHAPES, d.eyeOuter),
      eyeInner: shape(cs, 'eye-inner', INNER_SHAPES, d.eyeInner),
      eyeOuterRadius: num(cs, '--_ar-qr-eye-outer-radius', d.eyeOuterRadius),
      eyeInnerRadius: num(cs, '--_ar-qr-eye-inner-radius', d.eyeInnerRadius),
      quietZone: Math.max(0, num(cs, '--_ar-qr-quiet-zone', d.quietZone)),
      logoShape: shape(cs, 'logo-shape', PLATE_SHAPES, d.logoShape),
      logoRadius: clamp(num(cs, '--_ar-qr-logo-radius', d.logoRadius), 0, 0.5),
      logoGap: Math.max(0, num(cs, '--_ar-qr-logo-gap', d.logoGap)),
      knockout: word(cs, '--_ar-qr-logo-knockout') === 'modules' ? 'modules' : 'smooth',
    },
    logoSize: size === 'auto' || !(parseFloat(size) > 0) ? 'auto' : Math.min(parseFloat(size), 0.5),
    gradient: !!word(cs, '--ar-qr-edge-color'),
    swap: !!fg && !!bg && luminance(fg) > luminance(bg),
  }
}
