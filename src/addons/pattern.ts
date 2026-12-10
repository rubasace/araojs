// The shapes BackgroundPattern decorates one slide's edges with (BackgroundPattern.vue), drawn
// from a seed: the same seed and the same slide always give the same shapes, on screen, in the
// presenter view, in a thumbnail and in the PDF. DOM-free, no dependency.
//   drawPattern({ type, seed, index, density, box, glyphs }) → Shape[]
//     type     one of PATTERN_TYPES (below, what each draws)
//     seed     any string: the deck's; index, the slide's place (0-based): together they seed the
//              random numbers, so every slide gets its own corners and shapes
//     density  how much is drawn: 1 the type's own, .5 about half, 2 about twice (0.25..3)
//     box      the slide in canvas px: { w, h, top, right, bottom, left, footer }, its size, its
//              padding on each side, and whether its footer shows
//     glyphs   the shapes placed (GLYPHS by default): each SVG path data drawn inside the circle of
//              radius 1 round 0,0, so that it fits wherever it is placed, at any turn; open: a path
//              that is only a line (a cross), always stroked. The first is the corner's: what
//              `shapes` and `corner` put round the corner (a circle: quarter rings)
// Where: in the slide's padding only, the band between its edges and its content, never over the
// content's box. Each slide gets one or two corners (which ones is drawn too: the top left one
// rarely, the title starts there); a corner's shapes sit in it and along its two edges, as far
// as U and V. With the footer showing, a bottom corner keeps to the side band: the footer's text
// runs along the bottom one.
// A shape is a glyph placed (d, at x, y, size times its own, turned by turn degrees) or a dot (no
// d: a circle at x, y of radius size), filled or stroked (paint: a stroke keeps its width,
// --ar-pattern-stroke, whatever the size), in one of three colours (tone 1, 2, 3: the addon's
// --ar-pattern-color-1..3), at an opacity of its own (alpha, times --ar-pattern-opacity).
// Coordinates are canvas px, rounded to .1.
// Random numbers: mulberry32, seeded by FNV-1a of seed + index (both public domain, a few lines).

// shapes   quarter rings round the corner (or a disc in a ring), and a few shapes along each
//          edge, smaller and further apart away from it, filled and outlined
// outline  outlined shapes only, alike in size, evenly along the edges from the corner
// confetti small shapes, about ten a corner, thicker near it
// corner   one large composition in the corner and nothing along the edges: rings, a disc in a
//          ring, or a large shape and its outline
// mixed    a large shape in the corner, then medium and small ones along the edges
// dots     a halftone: dots on a grid, large at the corner and smaller along the edges
export const PATTERN_TYPES = ['shapes', 'outline', 'confetti', 'corner', 'mixed', 'dots'] as const
export type PatternType = (typeof PATTERN_TYPES)[number]

export interface Glyph {
  d: string
  open?: boolean
}
// circle, square, triangle, diamond, hexagon, half disc, capsule, cross: the circle first (the
// corner's)
export const GLYPHS: readonly Glyph[] = [
  { d: 'M-1 0A1 1 0 1 0 1 0A1 1 0 1 0-1 0Z' },
  { d: 'M-.7-.7H.7V.7H-.7Z' },
  { d: 'M0-1L.87 .5H-.87Z' },
  { d: 'M0-1L.62 0 0 1-.62 0Z' },
  { d: 'M1 0L.5 .87H-.5L-1 0-.5-.87H.5Z' },
  { d: 'M-1 .25A1 1 0 0 1 1 .25Z' },
  { d: 'M-.78-.22H.78A.22 .22 0 0 1 .78 .22H-.78A.22 .22 0 0 1-.78-.22Z' },
  { d: 'M-.8 0H.8M0-.8V.8', open: true },
]

export interface PatternBox {
  w: number
  h: number
  top: number
  right: number
  bottom: number
  left: number
  footer: boolean
}
export interface Shape {
  d?: string
  x: number
  y: number
  size: number
  turn?: number
  tone: 1 | 2 | 3
  paint: 'fill' | 'stroke'
  alpha: number
}
export interface PatternInput {
  type: PatternType
  seed: string
  index: number
  density?: number
  box: PatternBox
  glyphs?: readonly Glyph[]
}

type Rng = () => number
type Tone = Shape['tone']
// a corner of the slide and the band around it, in its own coordinates: u along its horizontal
// edge, v along its vertical edge, both from the corner inwards. tx, the band along the vertical
// edge (the side padding), ty along the horizontal one (the top or bottom padding); U and V, how
// far its shapes may reach along each edge; R, how far round the corner (short of the content's
// corner, or the side band with the footer); main, the first corner of the slide (the second is
// smaller); footer, whether its horizontal band holds the footer (a bottom corner, the footer
// showing); map, to canvas px
interface Corner {
  tx: number
  ty: number
  U: number
  V: number
  R: number
  main: boolean
  footer: boolean
  map: (u: number, v: number) => [number, number]
}
// what a type draws one corner with
interface Kit {
  rng: Rng
  c: Corner
  density: number
  glyphs: readonly Glyph[]
  out: Shape[]
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
const r1 = (n: number) => Math.round(n * 10) / 10

function hash(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}
function mulberry32(a: number): Rng {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const between = (rng: Rng, lo: number, hi: number) => lo + (hi - lo) * rng()
const pick = <T>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length)]
// n of the list, in a random order (Fisher-Yates: the same in every browser, unlike a sort)
function some<T>(rng: Rng, list: readonly T[], n: number): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out.slice(0, n)
}
// the glyphs but the corner's (all of them if there is no other), and of those the closed ones
const rest = (gs: readonly Glyph[]) => (gs.length > 1 ? gs.slice(1) : gs)
const solid = (gs: readonly Glyph[]) => {
  const closed = gs.filter((g) => !g.open)
  return closed.length ? closed : gs
}

// the corners of the slide, as drawn: which, and how far each reaches
const ARRANGEMENTS = [['tr', 'bl'], ['tr', 'bl'], ['tr', 'bl'], ['tl', 'br'], ['tr'], ['tr'], ['br'], ['bl'], ['tr', 'br'], ['br', 'bl']] as const
function corners(rng: Rng, box: PatternBox, density: number): Corner[] {
  const names = pick(rng, ARRANGEMENTS)
  const reach = clamp(0.75 + 0.25 * density, 0.6, 1.3)
  return names.map((name, i) => {
    const top = name[0] === 't'
    const left = name[1] === 'l'
    const tx = left ? box.left : box.right
    const ty = top ? box.top : box.bottom
    // another corner on the same horizontal edge, or on the same vertical edge: each keeps to its half
    const sameRow = names.some((o) => o !== name && o[0] === name[0])
    const sameColumn = names.some((o) => o !== name && o[1] === name[1])
    const k = i === 0 ? 1 : between(rng, 0.6, 0.8)
    const footer = !top && box.footer
    const U = footer ? tx : Math.min(between(rng, 0.2, 0.34) * box.w * reach * k, (sameRow ? 0.46 : 0.7) * box.w)
    const V = Math.min(between(rng, 0.3, 0.55) * box.h * reach * k, (sameColumn ? 0.46 : 0.85) * box.h)
    const R = (footer ? tx : Math.hypot(tx, ty)) * (i === 0 ? 0.92 : 0.75)
    const map = (u: number, v: number): [number, number] => [left ? u : box.w - u, top ? v : box.h - v]
    return { tx, ty, U, V, R, main: i === 0, footer, map }
  })
}

// whether a disc of radius s at (u, v) keeps to the band (out of the content's box; with the
// footer, to the side band) and, unless `cut`, to the slide
function fits(c: Corner, u: number, v: number, s: number, cut = false): boolean {
  if (!cut && (u - s < 0 || v - s < 0)) return false
  if (u + s <= c.tx) return true
  if (c.footer) return false
  if (v + s <= c.ty) return true
  if (u >= c.tx || v >= c.ty) return false
  return Math.hypot(c.tx - u, c.ty - v) >= s
}
type Spot = { u: number; v: number; s: number }
const clear = (placed: Spot[], u: number, v: number, s: number, gap: number) =>
  placed.every((p) => Math.hypot(p.u - u, p.v - v) >= (p.s + s) * gap)

function put(k: Kit, g: Glyph, u: number, v: number, s: number, turn: number, tone: Tone, paint: Shape['paint'], alpha = 1) {
  const [x, y] = k.c.map(u, v)
  k.out.push({ d: g.d, x: r1(x), y: r1(y), size: r1(s), turn: Math.round(turn), tone, paint: g.open ? 'stroke' : paint, alpha })
}

// a row of shapes along one edge, from `from` (along it) as far as it reaches, each a share of
// the one before in size (shrink) and further on: placed only where it fits
function trail(k: Kit, horizontal: boolean, from: number, count: number, size: number, shrink: [number, number], draw: (u: number, v: number, s: number, i: number) => void) {
  const { rng, c } = k
  if (horizontal && c.footer) return
  const reach = horizontal ? c.U : c.V
  const across = horizontal ? c.ty : c.tx
  let s = size, pos = from + s * 1.6
  for (let i = 0; i < count && pos + s < reach; i++) {
    const lo = Math.max(s * 1.1, across * 0.3), hi = Math.min(across - s * 1.1, across * 0.7)
    if (hi < lo) break
    const off = between(rng, lo, hi)
    const [u, v] = horizontal ? [pos, off] : [off, pos]
    if (fits(c, u, v, s)) draw(u, v, s, i)
    pos += s * between(rng, 2.6, 3.8)
    s *= between(rng, shrink[0], shrink[1])
  }
}

// ---- the types: each draws one corner -------------------------------------------------------

function shapes(k: Kit) {
  const { rng, c, glyphs } = k
  const band = Math.min(c.tx, c.ty)
  if (band < 16) return
  const ring = glyphs[0]
  if (rng() < 0.6) {
    const n = rng() < 0.5 ? 2 : 3
    for (let i = 0; i < n; i++) put(k, ring, 0, 0, c.R * (1 - i * 0.26), 0, i === n - 1 ? 3 : 1, 'stroke')
  } else {
    put(k, ring, 0, 0, c.R * 0.74, 0, 2, 'fill', 0.55)
    put(k, ring, 0, 0, c.R, 0, 1, 'stroke')
  }
  const per = clamp(Math.round(2.5 * k.density * (c.main ? 1 : 0.7)), 1, 8)
  const family = some(rng, rest(glyphs), 3)
  for (const horizontal of [true, false]) {
    trail(k, horizontal, c.R, per, (horizontal ? c.ty : c.tx) * between(rng, 0.24, 0.3), [0.8, 0.9], (u, v, s, i) => {
      const filled = i % 2 === 1
      put(k, pick(rng, family), u, v, s, rng() * 360, filled ? pick(rng, [2, 3] as const) : 1, filled ? 'fill' : 'stroke', filled ? 0.8 : 1)
    })
  }
}

function outline(k: Kit) {
  const { rng, c, glyphs } = k
  const band = Math.min(c.tx, c.ty)
  if (band < 16) return
  const family = some(rng, glyphs, 2)
  const per = clamp(Math.round(3 * k.density * (c.main ? 1 : 0.7)), 1, 8)
  // one in the corner, then along each edge; one of them in the third colour
  const s0 = band * between(rng, 0.26, 0.32)
  const accent = Math.floor(rng() * (per * 2 + 1))
  let n = 0
  const draw = (u: number, v: number, s: number) =>
    put(k, pick(rng, family), u, v, s, rng() * 360, n++ === accent ? 3 : 1, 'stroke')
  if (fits(c, c.tx * 0.5, c.ty * 0.5, s0)) draw(c.tx * 0.5, c.ty * 0.5, s0)
  for (const horizontal of [true, false]) trail(k, horizontal, Math.max(c.tx, c.ty) * 0.6, per, s0 * 0.9, [0.92, 1], draw)
}

function confetti(k: Kit) {
  const { rng, c, glyphs } = k
  const band = Math.min(c.tx, c.ty)
  if (band < 16) return
  const n = clamp(Math.round(10 * k.density * (c.main ? 1 : 0.6)), 3, 30)
  const tones: Tone[] = [1, 1, 2, 3]
  const placed: Spot[] = []
  for (let tries = 0; placed.length < n && tries < n * 40; tries++) {
    const s = band * between(rng, 0.07, 0.13)
    // along one edge or the other, thicker near the corner
    const horizontal = !c.footer && rng() < c.U / (c.U + c.V)
    const along = (horizontal ? c.U : c.V) * rng() ** 1.7
    const across = between(rng, s * 1.4, (horizontal ? c.ty : c.tx) - s * 1.4)
    const [u, v] = horizontal ? [along, across] : [across, along]
    if (!fits(c, u, v, s) || !clear(placed, u, v, s, 2.4)) continue
    placed.push({ u, v, s })
    const stroke = rng() < 0.25
    put(k, pick(rng, glyphs), u, v, s, rng() * 360, pick(rng, tones), stroke ? 'stroke' : 'fill', stroke ? 1 : 0.85)
  }
}

function corner(k: Kit) {
  const { rng, c, glyphs } = k
  if (Math.min(c.tx, c.ty) < 16) return
  // as far round the corner as the band lets it, on the second corner too: it is all there is
  const R = c.main ? c.R : c.R * 1.2
  const ring = glyphs[0]
  const look = rng()
  if (look < 0.34) {
    // quarter rings
    const n = clamp(Math.round(3 * k.density), 2, 5)
    for (let i = 0; i < n; i++) put(k, ring, 0, 0, R * (1 - (i * 0.6) / n), 0, i % 3 === 2 ? 3 : 1, 'stroke')
  } else if (look < 0.67) {
    // a disc in a ring, a dot on the ring towards the content's corner
    put(k, ring, 0, 0, R * 0.78, 0, 2, 'fill', 0.8)
    put(k, ring, 0, 0, R, 0, 1, 'stroke')
    const d = Math.hypot(c.tx, c.ty), s = Math.min(c.tx, c.ty) * 0.11
    const u = c.footer ? R * 0.7 : (c.tx / d) * R, v = c.footer ? R * 0.7 : (c.ty / d) * R
    if (fits(c, u, v, s)) put(k, ring, u, v, s, 0, 3, 'fill')
  } else {
    // a large shape and its outline, turned a little apart
    const g = pick(rng, solid(rest(glyphs)))
    const turn = rng() * 360
    put(k, g, 0, 0, R * 0.8, turn, 2, 'fill', 0.8)
    put(k, g, 0, 0, R * 0.98, turn + between(rng, 12, 24), 1, 'stroke')
  }
}

function mixed(k: Kit) {
  const { rng, c, glyphs } = k
  const band = Math.min(c.tx, c.ty)
  if (band < 16) return
  const family = some(rng, solid(glyphs), 3)
  // the large one, in the corner
  const u0 = c.tx * between(rng, 0.42, 0.55), v0 = c.ty * between(rng, 0.42, 0.55)
  const big = Math.min(u0, v0) * 0.92
  if (fits(c, u0, v0, big)) put(k, family[0], u0, v0, big, rng() * 360, 2, 'fill', 0.7)
  // then smaller and smaller along each edge
  const per = clamp(Math.round(3 * k.density * (c.main ? 1 : 0.7)), 1, 8)
  for (const horizontal of [true, false]) {
    trail(k, horizontal, Math.max(u0, v0) + big * 0.4, per, band * 0.24, [0.6, 0.72], (u, v, s, i) => {
      const stroke = i % 2 === 0
      put(k, pick(rng, i ? glyphs : family), u, v, s, rng() * 360, stroke ? 1 : 3, stroke ? 'stroke' : 'fill', stroke ? 1 : 0.85)
    })
  }
}

// dots on a grid over the band, largest at the corner and smaller along the edges (by their
// distance from it, over U and V); and, on some slides, a small even grid of dots further along
// an edge
function dots(k: Kit) {
  const { rng, c, density, out } = k
  const band = Math.min(c.tx, c.ty)
  if (band < 8) return
  const g = clamp(band / (3.2 * Math.sqrt(density)), 12, 64)
  const big = g * 0.4
  const U = c.U * between(rng, 0.7, 0.9), V = c.V * between(rng, 0.7, 0.9)
  const fade = between(rng, 0.7, 1.1)
  const dot = (u: number, v: number, r: number, tone: Tone) => {
    const [x, y] = c.map(u, v)
    out.push({ x: r1(x), y: r1(y), size: r1(r), tone, paint: 'fill', alpha: 1 })
  }
  for (let v = g / 2; v < V; v += g) {
    for (let u = g / 2; u < U; u += g) {
      const far = Math.hypot(u / U, v / V)
      if (far >= 1) continue
      const r = big * (1 - far) ** fade
      if (r < g * 0.08 || !fits(c, u, v, r, true)) continue
      dot(u, v, r, 1)
    }
  }
  if (!c.main || rng() < 0.4) return
  // the even grid: along the vertical edge past the halftone, or along the horizontal one
  const along = c.footer || rng() < 0.5
  const cols = Math.min(Math.max(1, Math.floor((along ? c.tx : c.ty) / g) - 1), 4)
  const rows = Math.round(between(rng, 4, 7))
  const start = (along ? V : U) + g * 1.5
  const off = ((along ? c.tx : c.ty) - (cols - 1) * g) / 2
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = start + i * g, b = off + j * g
      if (along) dot(b, a, g * 0.14, 2)
      else dot(a, b, g * 0.14, 2)
    }
  }
}

const DRAW: Record<PatternType, (k: Kit) => void> = { shapes, outline, confetti, corner, mixed, dots }

export function drawPattern({ type, seed, index, density = 1, box, glyphs = GLYPHS }: PatternInput): Shape[] {
  const d = clamp(Number(density) || 1, 0.25, 3)
  const draw = DRAW[type]
  if (!draw || !glyphs.length || !(box.w > 0 && box.h > 0)) return []
  const rng = mulberry32(hash(`${seed}\u0000${index}`))
  const out: Shape[] = []
  // the corners first, so that a slide keeps its corners whatever the type
  for (const c of corners(rng, box, d)) {
    if (c.tx <= 0 && c.ty <= 0) continue
    draw({ rng, c, density: d, glyphs, out })
  }
  return out
}
