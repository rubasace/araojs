// Colours as the page paints them, and how far apart two are: what the QR reads to pick its ink
// (components/Qr.vue: the darker of the slide's two colours) and what the QR lint measures
// (core/lint.ts: a code a camera may not read). DOM only, no Vue.
//
//   rgbOf(colour)     any CSS colour the page takes, as the sRGB it paints; null where it is none
//   luminance(rgb)    WCAG's relative luminance
//   contrast(a, b)    WCAG's contrast ratio (1 to 21)

export type Rgb = readonly [number, number, number]

// A colour in hex or rgb(), as a theme and the computed style write them, read as it is: over
// white where it is translucent, as the canvas paints it. No canvas: a browser that guards its
// canvas against fingerprinting (noise in what getImageData gives, or nothing) reads these right.
const over = (rgb: number[], alpha: number): Rgb => {
  const [r, g, b] = rgb.map((c) => Math.round(Math.min(Math.max(c, 0), 255) * alpha + 255 * (1 - alpha)))
  return [r, g, b]
}
function spelt(colour: string): Rgb | null {
  const s = colour.trim().toLowerCase()
  const hex = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.exec(s)?.[1]
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex
    const [r, g, b, a] = (full.match(/../g) ?? []).map((x) => parseInt(x, 16))
    return over([r, g, b], a === undefined ? 1 : a / 255)
  }
  const rgb = /^rgba?\(\s*([\d.]+)(?:\s*,\s*|\s+)([\d.]+)(?:\s*,\s*|\s+)([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/.exec(s)
  if (rgb) {
    const a = rgb[4] === undefined ? 1 : parseFloat(rgb[4]) / (rgb[5] ? 100 : 1)
    return over([+rgb[1], +rgb[2], +rgb[3]], Math.min(Math.max(a, 0), 1))
  }
  return null
}

// One canvas for every other colour measured (a named one, oklch(), color-mix()…): any CSS colour
// the page takes, as the sRGB it paints, over white where it is translucent; null where the canvas
// does not take it (a var(), currentColor).
let painter: CanvasRenderingContext2D | null | undefined
export function rgbOf(colour: string): Rgb | null {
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
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 1, 1)
  ctx.fillStyle = colour
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r, g, b]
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
