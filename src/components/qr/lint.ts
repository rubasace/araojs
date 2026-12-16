// The QR lint's rules (core/lint.ts, lintQr, is its channel): a Qr a camera may not read, from its
// tokens and its geometry as drawn, with no decoding (the skill's check-deck decodes each one).
// Each finding names the token to change. In the QR's own chunk (Qr.vue registers them as it
// loads): a deck without a QR carries none of them. What it reads: the colours it is painted in
// (computed), its tokens (the private --_ar-qr-…, resolved on it), its size on the canvas, and what
// it publishes as drawn (Qr.vue: data-ar-qr-value, -version, -ecc, -logo-use, -none).
//   - contrast: its modules (both ends of a gradient), its eyes' outer and inner parts, each
//     against its tile, under QR_CONTRAST; or the modules lighter than the tile (light on dark,
//     which many readers do not read);
//   - quiet: a quiet zone under QR_QUIET modules (the standard's 4);
//   - size: a module narrower than QR_MODULE_PX on the canvas;
//   - shapes: dots narrower than QR_DOT_PX a module (the light between them closes up in a
//     camera's blur), and the eyes' inner parts drawn as bars (sound, bars), whose gaps break
//     the 1:1:3:1:1 a reader finds the code by;
//   - logo: a plate and its knock-out that cost a block of the error correction more than two
//     thirds of what it mends, or that cover a finder or the timing;
//   - none: nothing drawn, its value too long for a QR code.

import type { QrRules } from '../../core/lint'
import { clear } from '../../core/overflow'
import { contrast, luminance, rgbOf, type Rgb } from '../../core/colour'

// a projector washes colours out: a code reads like text, 4.5:1 at least
export const QR_CONTRAST = 4.5
// the light round the code the standard asks for, in modules
export const QR_QUIET = 4
// a module on the canvas (1920 px wide): under this, a screen share at 720p or a photo of the
// projection gives a reader less than 3 px of it
export const QR_MODULE_PX = 4
// a dot (--ar-qr-module: dots) is .9 of a module: under this, the light between two blurs shut
export const QR_DOT_PX = 6
const QR_BARS = ['sound', 'bars']

// a colour as painted over what is behind the element (its own, else the nearest painted one
// around it; white past the page)
function backdrop(el: Element): Rgb | null {
  for (let e: Element | null = el; e; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor
    if (!clear(c)) return rgbOf(c)
  }
  return [255, 255, 255]
}

/** What the rules find on one Qr, drawn now: [] when nothing. */
export const checkQr: QrRules = (qr, { k, canvas: size, zoneName }) => {
  const found: { box: string; text: string }[] = []
  const cs = getComputedStyle(qr)
  const token = (name: string) => cs.getPropertyValue(`--ar-qr-${name}`).trim()
  const own = (name: string) => cs.getPropertyValue(`--_ar-qr-${name}`).trim()
  const value = qr.dataset.arQrValue ?? ''
  const box = `a Qr ("${value.replace(/^https?:\/\//, '').slice(0, 32)}${value.length > 40 ? '…' : ''}") in ${zoneName}`
  const say = (text: string) => found.push({ box, text })
  if (qr.dataset.arQrNone === 'long') {
    say(`draws nothing: its value, ${value.length} characters, is too long for a QR code (a shorter address: a short link)`)
    return found
  }
  const version = Number(qr.dataset.arQrVersion)
  if (!version) return found // not drawn yet (the export waits for it: data-ar-busy)

  // contrast: each part against the tile
  const tile = backdrop(qr)
  const fill = (selector: string, prop: 'fill' | 'stop-color') => {
    const el = qr.querySelector(selector)
    return el ? rgbOf(getComputedStyle(el).getPropertyValue(prop)) : null
  }
  const gradient = !!token('edge-color')
  const parts: [Rgb | null, string, string][] = gradient
    ? [[fill('.ar-qr-stop-centre', 'stop-color'), 'its modules', '--ar-qr-color darker'], [fill('.ar-qr-stop-edge', 'stop-color'), "its gradient's edge", '--ar-qr-edge-color darker']]
    : [[fill('.ar-qr-modules', 'fill'), 'its modules', '--ar-qr-color darker or --ar-qr-bg-color lighter (unset, they are the slide\'s own two colours, dark on light)']]
  // the eyes, where a token of their own colours them (unset, they are the modules' ink: said
  // with the modules)
  if (token('eye-outer-color')) parts.push([fill('.ar-qr-eye-outer', 'fill'), "its eyes' outer parts", '--ar-qr-eye-outer-color darker, or unset it (the ink)'])
  if (token('eye-inner-color')) parts.push([fill('.ar-qr-eye-inner', 'fill'), "its eyes' inner parts", '--ar-qr-eye-inner-color darker, or unset it (the outer parts\' colour)'])
  if (tile) {
    const ink = parts[0][0]
    if (ink && luminance(ink) > luminance(tile) && contrast(ink, tile) >= 1.5) {
      say(`is drawn light on dark (its modules lighter than its tile, ${contrast(ink, tile).toFixed(1)}:1): many readers read dark on light only (unset --ar-qr-color and --ar-qr-bg-color: dark on light in every theme)`)
    } else {
      for (const [colour, part, fix] of parts) {
        const ratio = colour && contrast(colour, tile)
        if (ratio && ratio < QR_CONTRAST) say(`has ${part} at ${ratio.toFixed(1)}:1 on its tile (${QR_CONTRAST}:1 at least: a projector washes colours out): set ${fix}`)
      }
    }
  }

  // the quiet zone, and a module's size on the canvas
  const quiet = parseFloat(own('quiet-zone'))
  if (quiet < QR_QUIET) say(`has ${quiet} module${quiet === 1 ? '' : 's'} of quiet zone (--ar-qr-quiet-zone: ${quiet}; the standard asks for ${QR_QUIET}): a reader may take what is around it for part of the code (${QR_QUIET} or more)`)
  const modules = 17 + 4 * version
  const width = qr.getBoundingClientRect().width / k
  const module = width / (modules + 2 * Math.max(quiet, 0) || 1)
  const canvas = `${size.w}×${size.h}`
  if (module < QR_MODULE_PX) say(`draws its modules ${module.toFixed(1)}px wide on the ${canvas} canvas (${QR_MODULE_PX}px at least: a screen share or a photo of the projection gives a reader under 3px of each): a larger --ar-qr-size, or a shorter value (version ${version}, ${modules} modules across)`)
  else if (own('module') === 'dots' && module < QR_DOT_PX) say(`draws dots ${(module * 0.9).toFixed(1)}px wide (--ar-qr-module: dots, ${module.toFixed(1)}px a module; ${QR_DOT_PX}px a module at least): the light between them closes up in a camera's blur (--ar-qr-module: rounded or square, or a larger --ar-qr-size)`)
  const inner = own('eye-inner')
  if (QR_BARS.includes(inner)) say(`has --ar-qr-eye-inner: ${inner}, bars across its eyes' centres: the light between them breaks the 1:1:3:1:1 a reader finds the code by (jsQR misses it when it is large): rounded or square read everywhere`)

  // what the logo plate costs the error correction (qr/encode.ts, logoUse)
  const use = qr.dataset.arQrLogoUse
  const sized = token('logo-size')
  const smaller = `--ar-qr-logo-size: auto fits it${sized && sized !== 'auto' ? ` (it is ${sized})` : ''}, or a smaller --ar-qr-logo-gap, or --ar-qr-logo-shape: circle`
  if (use === 'patterns') say(`has a logo plate so large it covers a finder or the timing, which no error correction brings back: ${smaller}`)
  else if (use && /^\d+\/\d+$/.test(use)) {
    const [lost, mends] = use.split('/').map(Number)
    if (lost > Math.floor((mends * 2) / 3)) say(`has a logo plate and knock-out that cost one block ${lost} codewords, past the ${Math.floor((mends * 2) / 3)} a logo may (two thirds of the ${mends} it mends at ${qr.dataset.arQrEcc}; the rest is for glare and blur): ${smaller}`)
  }
  return found
}
