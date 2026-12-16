// The QR lint's rules (core/lint.ts, lintQr, is its channel): a Qr a camera may not read, from its
// tokens and its geometry as drawn, with no decoding (the skill's check-deck decodes each one).
// Each finding names the token to change. In the QR's own chunk (Qr.vue registers them as it
// loads): a deck without a QR carries none of them. What it reads: the colours it is painted in
// (computed), its tokens (the private --_ar-qr-…, resolved on it), its size on the canvas, and what
// it publishes as drawn (Qr.vue: data-ar-qr-value, -version, -ecc, -logo-use, -none).
//   - contrast: its modules (both ends of a gradient), its eyes' outer and inner parts, each
//     against its tile as painted, under QR_CONTRAST; or the modules lighter than the tile (light
//     on dark, which many readers do not read). Every colour as painted: its tile (its own
//     background, the computed colour: a var() or currentColor in a token worked out on it) over
//     what is behind it where it is see-through (core/colour.ts, paintedBehind: the colours round
//     it, a section's, a gradient's darkest and lightest), and each part over that; a part is
//     measured on both the darkest and the lightest of a tile that is not one colour. A tile that
//     lets a picture show through (none, or a see-through one, over a Background's picture) cannot
//     be measured: said, as such;
//   - quiet: a quiet zone under QR_QUIET modules (the standard's 4);
//   - size: a module narrower than QR_MODULE_PX on the canvas;
//   - shapes: dots narrower than QR_DOT_PX a module (the light between them closes up in a
//     camera's blur), and the eyes' inner parts drawn as bars (sound, bars), whose gaps break
//     the 1:1:3:1:1 a reader finds the code by;
//   - logo: a plate asked for (--ar-qr-logo-size) larger than the error correction pays for, or
//     over a finder, the timing, the format, the version or the dark module: drawn smaller, the
//     largest it pays for (qr/draw.ts), and said; a plate and its knock-out that cost a block of
//     the error correction more than two thirds of what it mends, or that cover a finder or the
//     timing (what draw.ts never draws: said, should it);
//   - none: nothing drawn, its value too long for a QR code.

import type { QrRules } from '../../core/lint'
import { clear } from '../../core/overflow'
import { contrast, luminance, over, paintedBehind, rgbaOf, surfaceOf, type Surface } from '../../core/colour'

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

// the tile as painted: its own background over what is behind it (both the darkest and the
// lightest of it); null where a picture shows through it
function tileOf(qr: Element): Surface | null {
  const c = getComputedStyle(qr).backgroundColor
  const own = clear(c) ? null : rgbaOf(c)
  if (own && own[3] >= 0.999) return { dark: [own[0], own[1], own[2]], light: [own[0], own[1], own[2]] }
  const under = paintedBehind(qr)
  if (!under || !own) return under
  return surfaceOf([over(own, under.dark), over(own, under.light)])
}
// a part's colour, painted over each end of the tile: its worst contrast there, and whether it is
// lighter than all of it
function measure(colour: string, tile: Surface) {
  const c = rgbaOf(colour)
  if (!c) return null
  const [onDark, onLight] = [over(c, tile.dark), over(c, tile.light)]
  return { ratio: Math.min(contrast(onDark, tile.dark), contrast(onLight, tile.light)), lighter: luminance(onLight) > luminance(tile.light) }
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

  // contrast: each part against the tile, as painted
  const tile = tileOf(qr)
  const fill = (selector: string, prop: 'fill' | 'stop-color') => {
    const el = qr.querySelector(selector)
    return el ? getComputedStyle(el).getPropertyValue(prop) : null
  }
  const gradient = !!token('edge-color')
  const parts: [string | null, string, string][] = gradient
    ? [[fill('.ar-qr-stop-centre', 'stop-color'), 'its modules', '--ar-qr-color darker'], [fill('.ar-qr-stop-edge', 'stop-color'), "its gradient's edge", '--ar-qr-edge-color darker']]
    : [[fill('.ar-qr-modules', 'fill'), 'its modules', '--ar-qr-color darker or --ar-qr-bg-color lighter (unset, they are the slide\'s own two colours, dark on light)']]
  // the eyes, where a token of their own colours them (unset, they are the modules' ink: said
  // with the modules)
  if (token('eye-outer-color')) parts.push([fill('.ar-qr-eye-outer', 'fill'), "its eyes' outer parts", '--ar-qr-eye-outer-color darker, or unset it (the ink)'])
  if (token('eye-inner-color')) parts.push([fill('.ar-qr-eye-inner', 'fill'), "its eyes' inner parts", '--ar-qr-eye-inner-color darker, or unset it (the outer parts\' colour)'])
  if (!tile) {
    say(`is drawn over a picture with ${clear(getComputedStyle(qr).backgroundColor) ? 'no tile' : 'a see-through tile'} of its own: its contrast cannot be measured, and a camera meets whatever the picture is there (an opaque tile: --ar-qr-bg-color, or Qr.elevated(style="--ar-qr-bg-color: #fff"))`)
  } else {
    const ink = parts[0][0] ? measure(parts[0][0], tile) : null
    if (ink && ink.lighter && ink.ratio >= 1.5) {
      say(`is drawn light on dark (its modules lighter than its tile, ${ink.ratio.toFixed(1)}:1): many readers read dark on light only (unset --ar-qr-color and --ar-qr-bg-color: dark on light in every theme)`)
    } else {
      for (const [colour, part, fix] of parts) {
        const m = colour ? measure(colour, tile) : null
        if (m && m.ratio < QR_CONTRAST) say(`has ${part} at ${m.ratio.toFixed(1)}:1 on its tile (${QR_CONTRAST}:1 at least: a projector washes colours out): set ${fix}`)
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
  const asked = Number(qr.dataset.arQrLogoAsked)
  const plate = Number(qr.dataset.arQrLogo) || 0
  if (asked) say(`has a logo plate asked for ${asked} modules wide (--ar-qr-logo-size: ${sized}), more than its error correction pays for, or over its finders, timing or format: ${plate ? `drawn ${plate} modules wide, the most it pays for` : 'not drawn, as it pays for none'} (a smaller --ar-qr-logo-size, or auto)`)
  if (use === 'patterns') say(`has a logo plate so large it covers a finder or the timing, which no error correction brings back: ${smaller}`)
  else if (use && /^\d+\/\d+$/.test(use)) {
    const [lost, mends] = use.split('/').map(Number)
    if (lost > Math.floor((mends * 2) / 3)) say(`has a logo plate and knock-out that cost one block ${lost} codewords, past the ${Math.floor((mends * 2) / 3)} a logo may (two thirds of the ${mends} it mends at ${qr.dataset.arQrEcc}; the rest is for glare and blur): ${smaller}`)
  }
  return found
}
