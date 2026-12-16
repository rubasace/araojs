// Colours as the page paints them, and how far apart two are: what the QR reads to pick its tile
// and its ink (components/qr/tokens.ts) and what the QR lint measures (components/qr/lint.ts: a
// code a camera may not read). DOM only, no Vue.
//
//   rgbaOf(colour)       any CSS colour the page takes, as the sRGB it paints and its alpha; null
//                        where it is none
//   rgbOf(colour)        the same, over white where it is see-through (as a canvas paints it)
//   over(top, under)     a see-through colour painted over another
//   paintedBehind(el)    what shows behind an element, as painted: its darkest and its lightest
//                        colour, or null where a picture is there
//   luminance(rgb)       WCAG's relative luminance
//   contrast(a, b)       WCAG's contrast ratio (1 to 21)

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

/** What is painted under something: the darkest colour there and the lightest (the same where it
 *  is one colour). */
export interface Surface { dark: Rgb; light: Rgb }

/** The darkest and the lightest of some colours. */
export function surfaceOf(colours: readonly Rgb[]): Surface {
  let [dark, light] = [colours[0], colours[0]]
  for (const c of colours) {
    if (luminance(c) < luminance(dark)) dark = c
    if (luminance(c) > luminance(light)) light = c
  }
  return { dark, light }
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
// a gradient's colour stops, each as it paints (null: not a gradient, a picture)
function stops(image: string, tint: string): Rgba[] | null {
  if (!/^(?:repeating-)?(?:linear|radial|conic)-gradient\(/i.test(image)) return null
  const found = (image.match(STOP) ?? []).map((s) => rgbaOf(/^currentcolor$/i.test(s) ? tint : s))
  return found.length && found.every((c) => c) ? (found as Rgba[]) : null
}

/**
 * What shows behind `el`, not counting its own background: the darkest and the lightest colour a
 * box drawn there may meet ({ dark, light }, the same where it is one colour), as the page paints
 * them; null where a picture is there (a url() image, an img, a video, a Background holding
 * content): no colour of it can be trusted. Read up from `el`: the backgrounds of the elements
 * around it, see-through ones over what is under them; on its slide, the slide's background layer
 * (its theme's default background, its Backgrounds: Slide.vue, .ar-slide-bg) between them and the
 * slide's own background; a gradient as its stops (each over what is under it); then the page's,
 * white past it. Under the first opaque colour nothing counts.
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
  let surface: Surface = { dark: WHITE, light: WHITE }
  if (base < 0) base = layers.length
  else {
    const c = (layers[base] as Paint).colour!
    surface = { dark: [c[0], c[1], c[2]], light: [c[0], c[1], c[2]] }
  }
  for (let i = base; i >= 0; i--) {
    const layer = layers[i]
    if (!layer) continue
    if (layer === PICTURE) return null
    // its colour (the base's is the surface already), then its images, the last listed first
    const { colour, opacity, whole } = layer
    if (i !== base && colour && colour[3] > 0) {
      const seen: Rgba = [colour[0], colour[1], colour[2], colour[3] * opacity]
      surface = surfaceOf([over(seen, surface.dark), over(seen, surface.light), ...(whole ? [] : [surface.dark, surface.light])])
    }
    for (const image of images(layer.images).reverse()) {
      const found = stops(image, layer.tint)
      if (!found) return null
      // what the gradient leaves (a size, a repeat) shows too: kept
      const met: Rgb[] = [surface.dark, surface.light]
      for (const s of found) {
        const seen: Rgba = [s[0], s[1], s[2], s[3] * opacity]
        met.push(over(seen, surface.dark), over(seen, surface.light))
      }
      surface = surfaceOf(met)
    }
  }
  return surface
}
