// The QR's geometry: a symbol's modules, its three finder patterns ("eyes") and the knock-out round
// a logo's plate, as SVG paths in module units, each shape chosen by name (the tokens
// --ar-qr-module, --ar-qr-eye-outer, --ar-qr-eye-inner and --ar-qr-logo-shape name them:
// Qr.vue, tokens.ts). In the QR's own chunk (lazy.ts). Ported from Sidevoice's
// design system (sidevoice-web apps/web/src/ui/primitives/
// qr-eyes.ts, qr-symbol.tsx and ui/lab/qr-eye-shapes.ts, QrCodeLab.tsx, main e140d204), the same
// owner: the shapes its QR editor evaluated that every decoder there read, by the names it gave
// them. Left out: its brand's (the logo pupil), and those a decoder lost (the sound, double and
// dotted frames; the wave, cross and dots pupils; rings thinner or heavier than a module).
//
// An eye is two parts: its outer part (Sidevoice's frame), a dark ring a module wide round a light
// one, 7 modules square, and its inner part (the pupil), the 3x3 two modules in. A shape deforms them within those modules and never past:
// on an eye's middle row and column a reader still meets dark, light, dark for three, light, dark
// (the 1:1:3:1:1 it finds the symbol by).
//
// Deterministic: the same symbol and the same shapes give the same paths, numbers to three
// decimals at most.
import { knockout, ringed, underKnockout, type QrSymbol } from './encode'
import { n, plateCorner, type InnerShape, type ModuleShape, type OuterShape, type QrLook } from './tokens'

type Corner = readonly [rx: number, ry: number]
type Point = readonly [number, number]

/** A rectangle with its own corners (top-left, top-right, bottom-right, bottom-left), clockwise. */
function rect(x: number, y: number, w: number, h: number, [tl, tr, br, bl]: readonly Corner[]) {
  const a = ([rx, ry]: Corner, dx: number, dy: number) => `a${n(rx)} ${n(ry)} 0 0 1 ${n(dx)} ${n(dy)}`
  return `M${n(x + tl[0])} ${n(y)}h${n(w - tl[0] - tr[0])}${a(tr, tr[0], tr[1])}v${n(h - tr[1] - br[1])}${a(br, -br[0], br[1])}`
    + `h${n(br[0] + bl[0] - w)}${a(bl, -bl[0], -bl[1])}v${n(bl[1] + tl[1] - h)}${a(tl, tl[0], -tl[1])}z`
}

/** A rectangle with round corners of radius `r`. */
export const roundRect = (x: number, y: number, w: number, h: number, r: number) => rect(x, y, w, h, [[r, r], [r, r], [r, r], [r, r]])

const polygon = (points: readonly Point[]) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}z`

/** A superellipse |x|^p + |y|^p = a^p round (cx, cy): a squircle at 4, a diamond at 1. */
function superellipse(cx: number, cy: number, a: number, p: number) {
  return polygon(Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * 2 * Math.PI
    const cos = Math.cos(t)
    const sin = Math.sin(t)
    return [cx + a * Math.sign(cos) * Math.abs(cos) ** (2 / p), cy + a * Math.sign(sin) * Math.abs(sin) ** (2 / p)] as const
  }))
}

/** The largest radius a corner's circle quarter can have and still hold every one of `points`
 *  (the corner at 0,0, the outline toward +x and +y): an outline's corner radius where it is not
 *  a circle's quarter (a squircle, a pill, a chamfer), for the corners nested round it. */
function containingRadius(points: readonly Point[]) {
  const holds = (r: number) => points.every(([x, y]) => x >= r || y >= r || Math.hypot(x - r, y - r) <= r + 1e-9)
  let low = 0
  let high = 3.5
  for (let i = 0; i < 40; i++) {
    const r = (low + high) / 2
    if (holds(r)) low = r
    else high = r
  }
  return low
}
const quarterOf = (at: (t: number) => Point) => Array.from({ length: 91 }, (_, i) => at((i / 90) * (Math.PI / 2)))

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high)

/** What a shape may read besides its own geometry: the rounded outer and inner parts' radii, in
 *  modules (the tokens --ar-qr-eye-outer-radius and --ar-qr-eye-inner-radius). */
export interface EyeParts { eyeOuterRadius: number; eyeInnerRadius: number }

/** An outer part (a frame): its path for eye `eye` (0 top-left, 1 top-right, 2 bottom-left) at (x, y), filled
 *  even-odd; and the radius of its outer corner, for the tile's corners nested round it. */
interface FrameShape { draw(eye: number, x: number, y: number, parts: EyeParts): string; corner(parts: EyeParts): number }
/** An inner part (a pupil): its path for eye `eye`, its top-left at (x, y). */
type PupilShape = (eye: number, x: number, y: number, parts: EyeParts) => string

/** The eye's corners, in a rectangle's order (top-left, top-right, bottom-right, bottom-left):
 *  which is the symbol's outer corner, and which faces its centre. */
const outerOf = (eye: number) => [0, 1, 3][eye]
const facingOf = (eye: number) => (outerOf(eye) + 2) % 4
const corners = (r: number, sharp: (corner: number) => boolean): Corner[] => [0, 1, 2, 3].map((i) => (sharp(i) ? [0, 0] : [r, r]) as Corner)

/** A ring of two rounded squares, the inside a module in and concentric with the outside. */
const ring = (x: number, y: number, r: number) => roundRect(x, y, 7, 7, r) + roundRect(x + 1, y + 1, 5, 5, Math.max(r - 1, 0))

const chamfered = (x: number, y: number, size: number, c: number) =>
  polygon([[x + c, y], [x + size - c, y], [x + size, y + c], [x + size, y + size - c], [x + size - c, y + size], [x + c, y + size], [x, y + size - c], [x, y + c]])

const PILL_CORNER = [3.5, 2.25] as const

/** The outer parts: square (the standard's), rounded (radius --ar-qr-eye-outer-radius), circle, squircle
 *  (|x|^4 + |y|^4: Sidevoice's), pill (straight sides, its top and bottom half ellipses), leaf
 *  (sharp at the outer corner and at the one facing the centre), drop (sharp only at the one
 *  facing the centre: a drop pointing at it) and cut (chamfered corners). */
export const OUTERS: Record<OuterShape, FrameShape> = {
  square: { draw: (_, x, y) => ring(x, y, 0), corner: () => 0 },
  rounded: { draw: (_, x, y, { eyeOuterRadius: r }) => ring(x, y, clamp(r, 0, 3.5)), corner: ({ eyeOuterRadius: r }) => clamp(r, 0, 3.5) },
  circle: { draw: (_, x, y) => ring(x, y, 3.5), corner: () => 3.5 },
  squircle: {
    draw: (_, x, y) => superellipse(x + 3.5, y + 3.5, 3.5, 4) + superellipse(x + 3.5, y + 3.5, 2.5, 4),
    corner: () => containingRadius(quarterOf((t) => [3.5 - 3.5 * Math.sqrt(Math.cos(t)), 3.5 - 3.5 * Math.sqrt(Math.sin(t))])),
  },
  pill: {
    draw: (_, x, y) => {
      const [rx, ry] = PILL_CORNER
      const every = (c: Corner) => [c, c, c, c]
      return rect(x, y, 7, 7, every([rx, ry])) + rect(x + 1, y + 1, 5, 5, every([rx - 1, ry - 1]))
    },
    corner: () => containingRadius(quarterOf((t) => [PILL_CORNER[0] * (1 - Math.cos(t)), PILL_CORNER[1] * (1 - Math.sin(t))])),
  },
  leaf: {
    draw: (eye, x, y) => {
      const sharp = (i: number) => i === outerOf(eye) || i === facingOf(eye)
      return rect(x, y, 7, 7, corners(3.5, sharp)) + rect(x + 1, y + 1, 5, 5, corners(2.5, sharp))
    },
    corner: () => 0,
  },
  drop: {
    draw: (eye, x, y) => {
      const sharp = (i: number) => i === facingOf(eye)
      return rect(x, y, 7, 7, corners(3.5, sharp)) + rect(x + 1, y + 1, 5, 5, corners(2.5, sharp))
    },
    corner: () => 3.5,
  },
  cut: {
    draw: (_, x, y) => chamfered(x, y, 7, 1.6) + chamfered(x + 1, y + 1, 5, Math.max(1.6 - (2 - Math.SQRT2), 0)),
    corner: () => containingRadius([[1.6, 0], [0, 1.6]]),
  },
}

/** Bars side by side across the 3x3, centred on its middle row, `gap` of light between them. */
function bars(x: number, y: number, heights: readonly number[], gap: number) {
  const width = (3 - gap * (heights.length - 1)) / heights.length
  return heights.map((tall, i) => roundRect(x + i * (width + gap), y + 1.5 - tall / 2, width, tall, width / 2)).join('')
}

/** The inner parts: square, rounded (radius --ar-qr-eye-inner-radius), circle, squircle, leaf and
 *  drop (as the outer ones), cut, sound (three level bars, the middle one full height: Sidevoice's) and bars
 *  (three, full height). */
export const INNERS: Record<InnerShape, PupilShape> = {
  square: (_, x, y) => roundRect(x, y, 3, 3, 0),
  rounded: (_, x, y, { eyeInnerRadius: r }) => roundRect(x, y, 3, 3, clamp(r, 0, 1.5)),
  circle: (_, x, y) => roundRect(x, y, 3, 3, 1.5),
  squircle: (_, x, y) => superellipse(x + 1.5, y + 1.5, 1.5, 4),
  leaf: (eye, x, y) => rect(x, y, 3, 3, corners(1.5, (i) => i === outerOf(eye) || i === facingOf(eye))),
  drop: (eye, x, y) => rect(x, y, 3, 3, corners(1.5, (i) => i === facingOf(eye))),
  cut: (_, x, y) => chamfered(x, y, 3, 0.8),
  sound: (_, x, y) => bars(x, y, [2.2, 3, 2], 0.15),
  bars: (_, x, y) => bars(x, y, [3, 3, 3], 0.15),
}

/** A run of dark modules along row `y`, from `x` to `end` (not included), `z` (the quiet zone) in
 *  from the tile's edge; `dark(x, y)` says which modules are drawn round it. */
type RunShape = (x: number, end: number, y: number, z: number, dark: (x: number, y: number) => boolean) => string

const DOT = 0.45

/** The modules: square (the standard's), rounded (a row's run joined, a corner round where
 *  neither side it joins has a module: a lone module is a dot, a run ends round; Sidevoice's) and
 *  dots (one per module, a tenth of a module between two). */
export const MODULES: Record<ModuleShape, RunShape> = {
  square: (x, end, y, z) => `M${x + z} ${y + z}h${end - x}v1h${x - end}z`,
  rounded: (x, end, y, z, dark) => {
    const last = end - 1
    const inner = end - x - 1
    return `M${x + z} ${n(y + z + 0.5)}`
      + (!dark(x, y - 1) ? 'a.5 .5 0 0 1 .5-.5' : 'v-.5h.5') + `h${inner}`
      + (!dark(last, y - 1) ? 'a.5 .5 0 0 1 .5 .5' : 'h.5v.5')
      + (!dark(last, y + 1) ? 'a.5 .5 0 0 1-.5 .5' : 'v.5h-.5') + `h${-inner}`
      + (!dark(x, y + 1) ? 'a.5 .5 0 0 1-.5-.5' : 'h-.5v-.5')
      + 'z'
  },
  dots: (x, end, y, z) => {
    let path = ''
    for (let at = x; at < end; at++) path += `M${n(at + z + 0.5 - DOT)} ${n(y + z + 0.5)}a${n(DOT)} ${n(DOT)} 0 1 0 ${n(2 * DOT)} 0a${n(DOT)} ${n(DOT)} 0 1 0 ${n(-2 * DOT)} 0z`
    return path
  },
}

export interface DrawnSymbol {
  /** Modules across the symbol, and across the tile (the quiet zone on each side). */
  size: number
  side: number
  path: string
  eyes: { frame: string; pupil: string }[]
  /** The logo plate's side, in modules (0: none), and its knock-out: the plate's shape grown by the
   *  gap, drawn over the modules it cuts ('' for none, or a staircase of whole modules). */
  logo: number
  knockout: string
  /** The tile's corners nested round what sits in each (an eye's outer corner, the data's square
   *  corner at the bottom right), the quiet zone away, in modules: top-left, top-right,
   *  bottom-right, bottom-left. */
  corners: number[]
}

/** The symbol drawn as `look` says, a logo plate `logo` modules wide in its centre (0: none). */
export function drawSymbol({ modules: data }: QrSymbol, look: QrLook, logo: number): DrawnSymbol {
  const size = data.length
  const z = look.quietZone
  const run = MODULES[look.module] ?? MODULES.rounded
  const frame = OUTERS[look.eyeOuter] ?? OUTERS.rounded
  const pupil = INNERS[look.eyeInner] ?? INNERS.rounded
  const corner = plateCorner(look)
  const smooth = logo > 0 && look.knockout === 'smooth'
  const covered = !logo ? () => false : (smooth ? underKnockout : ringed)(size, logo, corner, look.logoGap)
  const inEye = (x: number, y: number) => (x < 7 || x >= size - 7) && (y < 7 || y >= size - 7) && !(x >= size - 7 && y >= size - 7)
  const dark = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && data[y][x] && !covered(x, y) && !inEye(x, y)
  let path = ''
  for (let y = 0; y < size; y++) for (let x = 0; x < size;) {
    if (!dark(x, y)) { x++; continue }
    let end = x + 1
    while (end < size && dark(end, y)) end++
    path += run(x, end, y, z, dark)
    x = end
  }
  const eyes = [[0, 0], [size - 7, 0], [0, size - 7]].map(([x, y], eye) => ({
    frame: frame.draw(eye, x + z, y + z, look),
    pupil: pupil(eye, x + z + 2, y + z + 2, look),
  }))
  const ring = smooth ? knockout(size, logo, corner, look.logoGap) : null
  const outer = frame.corner(look)
  return {
    size, side: size + 2 * z, path, eyes, logo,
    knockout: ring ? roundRect(z + ring.centre - ring.half, z + ring.centre - ring.half, 2 * ring.half, 2 * ring.half, ring.radius) : '',
    corners: [outer, outer, 0, outer].map((inner) => inner + z),
  }
}
