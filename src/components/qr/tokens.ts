// What Qr.vue reads from the computed style of its element: the tokens CSS alone cannot draw (the
// shapes, the numbers its geometry is made of, whether there is a gradient), and its colours'
// defaults (the tile, where there is one, its edge, and the ink). Each token's default is in
// styles/tokens.css (A QR code), on a private --_ar-qr-… that this reads resolved; the public
// --ar-qr-… is set by a theme, the deck's CSS, a block around the code or the code itself (its
// style).
// The shapes: the token, else the code's prop (module, eye-outer, eye-inner: Qr.vue sets it as
// --_ar-qr-<token>-default, the token's default), else R's (rounded). A word that names no shape
// is the next of them: a token's, the prop's (if it names one) or R's, with a development warning
// here; a prop's, R's (Qr.vue says that one, whether a token wins over it or not).
// In the QR's own chunk (lazy.ts), with the rest of it: the shapes' names only (their geometry is
// shapes.ts, typed by them).
import { warnOnce } from '../warn-once'
import { contrast, luminance, over, paintedBehind, rgbaOf, rgbOf, surfaceOf, worstOn, type Rgb, type Surface } from '../../core/colour'
import { QR_CONTRAST } from './lint'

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
 *  modules), the logo's plate (its shape, and a rounded one's corners as a share of its side), and
 *  the light round it (in modules: its knock-out, every module nearer the plate than that left out
 *  whole). */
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
  /** The colours' defaults, as CSS (Qr.vue sets them, --_ar-qr-auto-ink, -paper and -edge), from
   *  what is painted behind the code (core/colour.ts, paintedBehind: on a section, the section's
   *  colour or gradient; a picture, none to trust). The tile only where it is needed or asked for:
   *  none where a colour dark on all of what is behind it reads at QR_CONTRAST (a light theme's
   *  slide: the code on it, its quiet zone the slide's colour, its ink the text's), Qr.elevated
   *  there a card's fill (a tint of the ink); everywhere else (a dark theme, a dark section, a
   *  gradient dark in parts, a picture) a light tile, the lighter of the theme's two colours, and
   *  the darker its ink (a camera reads dark on light); a token's, as it says, its ink of the
   *  colours around the one farther from it as painted, or black or white where none is 3:1 from
   *  it: never the tile's colour. A tile drawn close to what is behind it (that tint, white on a
   *  cream slide) has a card's edge, so it reads as a surface. */
  ink: string
  paper: string
  edge: string
  /** The colour tokens set on it or around it, as their words: what it is drawn with that CSS
   *  alone paints (its key, Qr.vue's data-ar-qr-drawn, changes with them). */
  painted: string
}

/** The look an unset token, or one naming no shape, draws. */
export const DEFAULT_LOOK: QrLook = {
  module: 'rounded', eyeOuter: 'rounded', eyeInner: 'rounded', eyeOuterRadius: 2.5, eyeInnerRadius: 1,
  quietZone: 4, logoShape: 'rounded', logoRadius: 0.22, logoGap: 1,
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
// is; else the next of them. A token's word that names none is said once (a prop's: Qr.vue says
// it, whether a token wins over it or not)
function shape<T extends string>(cs: CSSStyleDeclaration, token: string, prop: string | null, known: readonly T[], fallback: T): T {
  const name = word(cs, `--_ar-qr-${token}`)
  const knows = (w: string): w is T => (known as readonly string[]).includes(w)
  if (knows(name)) return name
  const fromToken = !!word(cs, `--ar-qr-${token}`)
  const given = prop ? word(cs, `--_ar-qr-${token}-default`) : ''
  const next = fromToken && knows(given) ? given : fallback
  if (fromToken) warnOnce(`Qr: --ar-qr-${token}: ${name} is no shape (there are: ${known.join(', ')}): drawn ${next}`)
  return next
}

const BLACK: Rgb = [0, 0, 0]
const WHITE: Rgb = [255, 255, 255]
/** A card's fill (Card.vue: a soft card with no tone), the tile Qr.elevated has on a light slide. */
const CARD_FILL = 'var(--ar-card-tint, color-mix(in srgb, currentColor 6%, transparent))'
const CARD_EDGE = 'var(--ar-card-border)'
const same = (a: Rgb, b: Rgb) => a.every((v, i) => Math.abs(v - b[i]) <= 1)
// its worst contrast on every colour of a surface (a gradient's between its stops too)
const worst = (c: Rgb, s: Surface) => worstOn([c[0], c[1], c[2], 1], s)
// the colours' defaults (QrTokens: ink, paper, edge), from what is painted behind the code, the
// theme's two colours and the text colour where it is (a section's own), whether it is raised
// (elevated) and the tile a token may paint; unreadable theme colours: the slide's text, no tile
function colours(el: Element, cs: CSSStyleDeclaration, elevated: boolean): Pick<QrTokens, 'ink' | 'paper' | 'edge'> {
  const fg = rgbOf(word(cs, '--ar-fg-color'))
  const bg = rgbOf(word(cs, '--ar-bg-color'))
  if (!fg || !bg) return { ink: 'var(--ar-fg-color)', paper: elevated ? CARD_FILL : 'transparent', edge: elevated ? CARD_EDGE : 'none' }
  const parent = el.parentElement
  const around = (parent && rgbOf(getComputedStyle(parent).color)) || fg
  const under = paintedBehind(el) // null: a picture
  const [light, dark] = luminance(fg) >= luminance(bg) ? [fg, bg] : [bg, fg]
  const css = (c: Rgb) => (same(c, fg) ? 'var(--ar-fg-color)' : same(c, bg) ? 'var(--ar-bg-color)' : `rgb(${c.join(' ')})`)
  const inks = [around, fg, bg]
  // the ink farthest from all of a tile (its worst contrast on it the highest); black or white
  // where none is 3:1 from it
  const inkOn = (tile: Surface) => {
    const best = inks.reduce((a, b) => (worst(b, tile) > worst(a, tile) ? b : a))
    if (worst(best, tile) >= 3) return css(best)
    return worst(BLACK, tile) >= worst(WHITE, tile) ? '#000' : '#fff'
  }
  const close = (tile: Surface) => !!under && Math.max(contrast(tile.dark, under.dark), contrast(tile.light, under.light)) < 1.5
  const set = word(cs, '--ar-qr-bg-color')
  if (set) {
    // the tile a token paints, as painted (computed: a var() or currentColor in it worked out on
    // the code), over what is behind it where it is see-through; over a picture, over white (its
    // ink dark: the lint says its contrast cannot be measured)
    const own = rgbaOf(cs.backgroundColor)
    const tile = !own ? surfaceOf([rgbOf(set) ?? light])
      : own[3] >= 0.999 || !under ? surfaceOf([over(own, WHITE)])
      : surfaceOf(under.colours.map((x) => over(own, x)))
    return { ink: inkOn(tile), paper: 'transparent', edge: close(tile) ? CARD_EDGE : 'none' }
  }
  // no tile, where a colour around reads dark on all of what is behind it
  if (under) {
    const dark = inks.filter((c) => luminance(c) < luminance(under.dark))
    const best = dark.length ? dark.reduce((a, b) => (worst(b, under) > worst(a, under) ? b : a)) : null
    if (best && worst(best, under) >= QR_CONTRAST) return { ink: css(best), paper: elevated ? CARD_FILL : 'transparent', edge: elevated ? CARD_EDGE : 'none' }
  }
  // else a light tile, dark on light
  const tile = surfaceOf([light])
  return { ink: contrast(dark, light) >= 3 ? css(dark) : inkOn(tile), paper: css(light), edge: close(tile) ? CARD_EDGE : 'none' }
}
// the colour tokens set on the code or around it, as their words
const PAINTED = ['color', 'bg-color', 'border', 'edge-color', 'eye-outer-color', 'eye-inner-color', 'radius', 'size', 'logo-background', 'logo-border']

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
    },
    logoSize: size === 'auto' || !(parseFloat(size) > 0) ? 'auto' : Math.min(parseFloat(size), 0.5),
    gradient: !!word(cs, '--ar-qr-edge-color'),
    ...colours(el, cs, el.classList.contains('elevated')),
    painted: PAINTED.map((t) => word(cs, `--ar-qr-${t}`)).join('|'),
  }
}
