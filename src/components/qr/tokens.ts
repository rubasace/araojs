// What Qr.vue reads from the computed style of its element: the tokens CSS alone cannot draw (the
// shapes, the numbers its geometry is made of, whether there is a gradient), and its colours'
// defaults (the slide's two colours: which is the tile, which the ink). Each token's default is in
// Qr.vue's style, on a private --_ar-qr-… that this reads resolved; the public --ar-qr-… is set by
// a theme, the deck's CSS, a block around the code or the code itself (its style).
// The shapes: the token, else the code's prop (module, eye-outer, eye-inner: Qr.vue sets it as
// --_ar-qr-<token>-default, the token's default), else R's (rounded). A word that names no shape
// is a development warning, and the next of them: a token's, the prop's (if it names one) or
// R's; a prop's, R's.
// In the QR's own chunk (lazy.ts), with the rest of it: the shapes' names only (their geometry is
// shapes.ts, typed by them).
import { warnOnce } from '../warn-once'
import { contrast, luminance, rgbOf, type Rgb } from '../../core/colour'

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
  /** The colours' defaults, as CSS (Qr.vue sets them, --_ar-qr-auto-ink and -paper): the tile the
   *  lighter of the slide's text and background colours (in a dark theme, its text: the two
   *  swapped); the ink, of the two, the one farther from the tile as it is painted (a tile a token
   *  sets, the white of Qr.elevated's, among them), or black or white where neither is 3:1 from it:
   *  dark on light, never the tile's own colour. */
  ink: string
  paper: string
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
// a shape: the word the token, the prop or R gave (CSS: --_ar-qr-<token>), if it names a shape there
// is; else the next of them, said once, naming where the word came from
function shape<T extends string>(cs: CSSStyleDeclaration, token: string, prop: string | null, known: readonly T[], fallback: T): T {
  const name = word(cs, `--_ar-qr-${token}`)
  const knows = (w: string): w is T => (known as readonly string[]).includes(w)
  if (knows(name)) return name
  const fromToken = !!word(cs, `--ar-qr-${token}`)
  const given = prop ? word(cs, `--_ar-qr-${token}-default`) : ''
  const next = fromToken && knows(given) ? given : fallback
  const said = fromToken ? `--ar-qr-${token}: ${name}` : `${prop}="${name}"`
  warnOnce(`Qr: ${said} is no shape (there are: ${known.join(', ')}): drawn ${next}`)
  return next
}

const BLACK: Rgb = [0, 0, 0]
const WHITE: Rgb = [255, 255, 255]
// the colours' defaults (QrTokens: ink, paper), from the slide's two colours and the tile a token
// may paint; unreadable colours, the slide's own: its text on its background
function colours(cs: CSSStyleDeclaration) {
  const fg = rgbOf(word(cs, '--ar-fg-color'))
  const bg = rgbOf(word(cs, '--ar-bg-color'))
  if (!fg || !bg) return { ink: 'var(--ar-fg-color)', paper: 'var(--ar-bg-color)' }
  const lightText = luminance(fg) > luminance(bg)
  const paper = lightText ? 'var(--ar-fg-color)' : 'var(--ar-bg-color)'
  const set = word(cs, '--ar-qr-bg-color')
  const tile = (set && rgbOf(set)) || (lightText ? fg : bg)
  const [onFg, onBg] = [contrast(fg, tile), contrast(bg, tile)]
  if (Math.max(onFg, onBg) >= 3) return { ink: onFg >= onBg ? 'var(--ar-fg-color)' : 'var(--ar-bg-color)', paper }
  return { ink: contrast(BLACK, tile) >= contrast(WHITE, tile) ? '#000' : '#fff', paper }
}

export function readTokens(el: Element): QrTokens {
  const cs = getComputedStyle(el)
  const size = word(cs, '--_ar-qr-logo-size')
  const d = DEFAULT_LOOK
  return {
    look: {
      module: shape(cs, 'module', 'module', MODULE_SHAPES, d.module),
      eyeOuter: shape(cs, 'eye-outer', 'eye-outer', OUTER_SHAPES, d.eyeOuter),
      eyeInner: shape(cs, 'eye-inner', 'eye-inner', INNER_SHAPES, d.eyeInner),
      eyeOuterRadius: num(cs, '--_ar-qr-eye-outer-radius', d.eyeOuterRadius),
      eyeInnerRadius: num(cs, '--_ar-qr-eye-inner-radius', d.eyeInnerRadius),
      quietZone: Math.max(0, num(cs, '--_ar-qr-quiet-zone', d.quietZone)),
      logoShape: shape(cs, 'logo-shape', null, PLATE_SHAPES, d.logoShape),
      logoRadius: clamp(num(cs, '--_ar-qr-logo-radius', d.logoRadius), 0, 0.5),
      logoGap: Math.max(0, num(cs, '--_ar-qr-logo-gap', d.logoGap)),
      knockout: word(cs, '--_ar-qr-logo-knockout') === 'modules' ? 'modules' : 'smooth',
    },
    logoSize: size === 'auto' || !(parseFloat(size) > 0) ? 'auto' : Math.min(parseFloat(size), 0.5),
    gradient: !!word(cs, '--ar-qr-edge-color'),
    ...colours(cs),
  }
}
