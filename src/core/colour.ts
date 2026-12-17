// Colours as the page paints them, and how far apart two are: what the QR reads to pick its tile
// and its ink (components/qr/tokens.ts) and what the QR lint measures (components/qr/lint.ts: a
// code a camera may not read). DOM only, no Vue.
//
//   rgbaOf(colour)       any CSS colour the page takes, as the sRGB it paints and its alpha; null
//                        where it is none
//   rgbOf(colour)        the same, over white where it is see-through (as a canvas paints it)
//   over(top, under)     a see-through colour painted over another
//   paintedBehind(el)    what shows behind an element, as painted: every colour a box drawn there
//                        may meet (a Surface), or null where a picture is there
//   gradientOver(…)      a gradient's colours painted over a Surface: its stops and between them
//   worstOn(c, surface)  the lowest contrast a colour has on a Surface, painted over each colour
//   luminance(rgb)       WCAG's relative luminance
//   contrast(a, b)       WCAG's contrast ratio (1 to 21)
// What the model leaves out: blend modes (mix-blend-mode, background-blend-mode), filters and
// backdrop filters, a sibling positioned over the element, an ancestor's opacity (each layer's own
// is counted): what they do to the colours is not worked out.

export type Rgb = readonly [number, number, number]
/** A colour and its alpha (0 to 1). */
export type Rgba = readonly [number, number, number, number]

const clamp = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high)
const byte = (v: number) => Math.round(clamp(v, 0, 255))
// sRGB's transfer: a linear channel (0 to 1) as the byte it is written in
const encoded = (c: number) => byte(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055))
const number = (s: string, percent = 1) => (s === 'none' ? 0 : s.endsWith('%') ? (parseFloat(s) / 100) * percent : parseFloat(s))

// OKLab (L 0 to 1) as sRGB, clipped to it
function fromOklab(l: number, a: number, b: number): Rgb {
  const [L, M, S] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3)
  return [
    encoded(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S),
    encoded(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S),
    encoded(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S),
  ]
}

// A colour as the computed style and a theme write them, read as it is, with no canvas: hex,
// rgb(), color(srgb …) and color(srgb-linear …) (a computed color-mix()), oklab() and oklch(). A
// browser that guards its canvas against fingerprinting (noise in what getImageData gives, or
// nothing) reads these right.
function spelt(colour: string): Rgba | null {
  const s = colour.trim().toLowerCase()
  if (s === 'transparent') return [0, 0, 0, 0]
  const hex = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.exec(s)?.[1]
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex
    const [r, g, b, a] = (full.match(/../g) ?? []).map((x) => parseInt(x, 16))
    return [r, g, b, a === undefined ? 1 : a / 255]
  }
  const fn = /^(rgba?|color|oklab|oklch)\(\s*(?:(srgb|srgb-linear)\s+)?([^)]*?)\s*\)$/.exec(s)
  if (!fn) return null
  const [, name, space, body] = fn
  const [channels, alpha] = body.split('/').map((p) => p.trim())
  const c = channels.split(/[\s,]+/).filter(Boolean)
  const comma = !alpha && c.length === 4 ? c.pop()! : undefined // rgba(r, g, b, a)
  if (c.length !== 3) return null
  const given = alpha ?? comma
  const a = given ? clamp(number(given), 0, 1) : 1
  if (name === 'rgb' || name === 'rgba') return [byte(number(c[0], 255)), byte(number(c[1], 255)), byte(number(c[2], 255)), a]
  if (name === 'color') {
    if (!space) return null
    const v = c.map((x) => number(x))
    return space === 'srgb' ? [byte(v[0] * 255), byte(v[1] * 255), byte(v[2] * 255), a] : [encoded(v[0]), encoded(v[1]), encoded(v[2]), a]
  }
  const l = number(c[0])
  if (name === 'oklab') return [...fromOklab(l, number(c[1], 0.4), number(c[2], 0.4)), a]
  const chroma = number(c[1], 0.4)
  const hue = (number(c[2]) * Math.PI) / 180
  return [...fromOklab(l, chroma * Math.cos(hue), chroma * Math.sin(hue)), a]
}

// One canvas for every other colour measured (a named one, hsl(), lab()…): painted on nothing, so
// its alpha reads too; null where the canvas does not take it (a var(), currentColor)
let painter: CanvasRenderingContext2D | null | undefined
/** Any CSS colour the page takes, as the sRGB it paints and its alpha (0 to 1); null where it is
 *  none. A var() or currentColor is none here: read the computed style of what it is painted on. */
export function rgbaOf(colour: string): Rgba | null {
  const plain = colour ? spelt(colour) : null
  if (plain) return plain
  if (painter === undefined) {
    const canvas = typeof document === 'undefined' ? null : document.createElement('canvas')
    if (canvas) canvas.width = canvas.height = 1
    painter = canvas?.getContext('2d', { willReadFrequently: true }) ?? null
  }
  const ctx = painter
  if (!ctx || !colour) return null
  const taken = (start: string) => { ctx.fillStyle = start; ctx.fillStyle = colour; return String(ctx.fillStyle) }
  if (taken('#000000') !== taken('#ffffff')) return null
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = colour
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

/** `top` painted over `under`. */
export function over([r, g, b, a]: Rgba, [R, G, B]: Rgb): Rgb {
  return [byte(r * a + R * (1 - a)), byte(g * a + G * (1 - a)), byte(b * a + B * (1 - a))]
}

const WHITE: Rgb = [255, 255, 255]
/** Any CSS colour the page takes, as the sRGB it paints over white (where it is see-through, as a
 *  canvas paints it); null where it is none. */
export function rgbOf(colour: string): Rgb | null {
  const c = rgbaOf(colour)
  return c && over(c, WHITE)
}

/** WCAG's relative luminance. */
export function luminance([r, g, b]: Rgb) {
  const lin = (v: number) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

/** WCAG's contrast ratio of two colours (1 to 21). */
export function contrast(a: Rgb, b: Rgb) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// ---- what shows behind an element -----------------------------------------------------------

/** What is painted under something: every colour a box drawn there may meet (colours: a gradient's
 *  stops and the colours between them, each over what is under it), and of them the darkest and
 *  the lightest (the same where it is one colour). */
export interface Surface { dark: Rgb; light: Rgb; colours: readonly Rgb[] }

// a Surface holds this many colours at most: past it, as many spread over their luminance, the
// darkest and the lightest among them (gradients over gradients)
const MOST = 96
/** Some colours as a Surface: each once, and their darkest and lightest. */
export function surfaceOf(colours: readonly Rgb[]): Surface {
  const seen = new Map<string, Rgb>()
  for (const c of colours) seen.set(c.join(), c)
  let list = [...seen.values()].sort((a, b) => luminance(a) - luminance(b))
  if (list.length > MOST) list = Array.from({ length: MOST }, (_, i) => list[Math.round((i * (list.length - 1)) / (MOST - 1))])
  return { dark: list[0], light: list[list.length - 1], colours: list }
}

/** The lowest contrast `c` has on a surface: painted over each colour of it (where it is
 *  see-through), against that colour. */
export function worstOn(c: Rgba, surface: Surface) {
  let worst = 21
  for (const x of surface.colours) worst = Math.min(worst, contrast(over(c, x), x))
  return worst
}

// halfway between two colour stops, as a gradient paints it (premultiplied by their alpha)
function halfway(a: Rgba, b: Rgba): Rgba {
  const alpha = (a[3] + b[3]) / 2
  if (!alpha) return [0, 0, 0, 0]
  const mix = (i: number) => (a[i] * a[3] + b[i] * b[3]) / 2 / alpha
  return [mix(0), mix(1), mix(2), alpha]
}

/**
 * A gradient's colours painted over a surface, seen through `opacity`: each of its stops and the
 * colour halfway between each two adjacent (a gradient passes through every colour between them:
 * a code's ink may be one of those, which neither end shows), each over every colour of the
 * surface; `wrap`, a repeating gradient, from its last stop back to its first too. What the
 * gradient leaves (a background size, a repeat) shows too: the surface's colours are kept.
 */
export function gradientOver(stops: readonly Rgba[], under: Surface, opacity = 1, wrap = false): Surface {
  const points: Rgba[] = []
  stops.forEach((s, i) => {
    points.push(s)
    const next = stops[i + 1] ?? (wrap && stops.length > 1 ? stops[0] : null)
    if (next) points.push(halfway(s, next))
  })
  const met: Rgb[] = [...under.colours]
  for (const p of points) {
    const seen: Rgba = [p[0], p[1], p[2], p[3] * opacity]
    for (const x of under.colours) met.push(over(seen, x))
  }
  return surfaceOf(met)
}

// One element's own background, a layer of what is under a box: its colour, then its images over
// it (CSS paints them in that order), each as seen through `opacity`; `whole` where it covers
// all of the box (an element round it), else what is under it may show beside it too (a layer of
// the slide's background, which a mask may fade)
interface Paint { colour: Rgba | null; images: string; opacity: number; tint: string; whole: boolean }
// a picture of any kind: no colour of it can be trusted
const PICTURE = 'picture' as const
type Layer = Paint | typeof PICTURE
const REPLACED = 'img, video, canvas, svg, picture, iframe, object, embed'

const shown = (cs: CSSStyleDeclaration) => cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0
function paint(cs: CSSStyleDeclaration, opacity: number, whole: boolean): Paint {
  // currentColor in a gradient is the element's own text colour
  return { colour: rgbaOf(cs.backgroundColor), images: cs.backgroundImage, opacity, tint: cs.color, whole }
}

// What one child of a slide's background layer (.ar-slide-bg: the theme's default background, a
// Background) paints, top first: a picture of any kind (an Img, a video, an svg…) is a picture;
// any other element its own background, as seen through its opacity and that of what holds it
function layered(e: Element, opacity: number, out: Layer[]) {
  const cs = getComputedStyle(e)
  if (!shown(cs)) return
  const seen = opacity * parseFloat(cs.opacity)
  if (e.matches(REPLACED)) return void out.unshift(PICTURE)
  out.unshift(paint(cs, seen, false))
  for (const child of e.children) layered(child, seen, out)
}

// a background-image's images, top first: those at the top level of its commas
function images(value: string) {
  const out: string[] = []
  let depth = 0
  let from = 0
  for (let i = 0; i < value.length; i++) {
    const c = value[i]
    if (c === '(') depth++
    else if (c === ')') depth--
    else if (c === ',' && depth === 0) {
      out.push(value.slice(from, i).trim())
      from = i + 1
    }
  }
  out.push(value.slice(from).trim())
  return out.filter((s) => s && s !== 'none')
}
const STOP = /(?:rgba?|color|oklab|oklch|lab|lch|hsla?|hwb)\([^()]*\)|#[\da-f]{3,8}\b|\btransparent\b|\bcurrentcolor\b/gi
// a gradient's colour stops, in order, each as it paints, and whether it repeats (null: not a
// gradient, a picture)
function stops(image: string, tint: string): { stops: Rgba[]; wrap: boolean } | null {
  const kind = /^(repeating-)?(?:linear|radial|conic)-gradient\(/i.exec(image)
  if (!kind) return null
  const found = (image.match(STOP) ?? []).map((s) => rgbaOf(/^currentcolor$/i.test(s) ? tint : s))
  return found.length && found.every((c) => c) ? { stops: found as Rgba[], wrap: !!kind[1] } : null
}

/**
 * What shows behind `el`, not counting its own background: every colour a box drawn there may
 * meet (a Surface: its darkest and its lightest among them), as the page paints them; null where
 * a picture is there (a url() image, an img, a video, a Background holding content): no colour of
 * it can be trusted. Read up from `el`: the backgrounds of the elements around it, see-through
 * ones over what is under them; on its slide, the slide's background layer (its theme's default
 * background, its Backgrounds: Slide.vue, .ar-slide-bg) between them and the slide's own
 * background; a gradient as its stops and the colours halfway between them (gradientOver, each
 * over what is under it); then the page's, white past it. Under the first opaque colour nothing
 * counts. Blend modes, filters and what is positioned over it are not worked out (above).
 */
export function paintedBehind(el: Element): Surface | null {
  const layers: Layer[] = [] // top first
  for (let e = el.parentElement; e; e = e.parentElement) {
    if (e.matches('.ar-slide')) {
      // its background layer: over the slide's own background, under its content; its children
      // stacked by their z-index, then in order (a Background's own: its order among them)
      const bg = e.querySelector(':scope > .ar-slide-bg')
      const kids = bg ? [...bg.children].map((c, i) => [c, parseInt(getComputedStyle(c).zIndex) || 0, i] as const) : []
      kids.sort((a, b) => a[1] - b[1] || a[2] - b[2])
      const under: Layer[] = []
      for (const [c] of kids) layered(c, 1, under)
      layers.push(...under)
    }
    const cs = getComputedStyle(e)
    layers.push(paint(cs, 1, true))
  }
  // the first opaque colour that covers it all, from the top: what is under it does not show
  let base = layers.findIndex((l) => l !== PICTURE && l.whole && l.colour !== null && l.colour[3] * l.opacity >= 0.999)
  let surface = surfaceOf([WHITE])
  if (base < 0) base = layers.length
  else {
    const c = (layers[base] as Paint).colour!
    surface = surfaceOf([[c[0], c[1], c[2]]])
  }
  for (let i = base; i >= 0; i--) {
    const layer = layers[i]
    if (!layer) continue
    if (layer === PICTURE) return null
    // its colour (the base's is the surface already), then its images, the last listed first
    const { colour, opacity, whole } = layer
    if (i !== base && colour && colour[3] > 0) {
      const seen: Rgba = [colour[0], colour[1], colour[2], colour[3] * opacity]
      surface = surfaceOf([...surface.colours.map((x) => over(seen, x)), ...(whole ? [] : surface.colours)])
    }
    for (const image of images(layer.images).reverse()) {
      const found = stops(image, layer.tint)
      if (!found) return null
      surface = gradientOver(found.stops, surface, opacity, found.wrap)
    }
  }
  return surface
}
