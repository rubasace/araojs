// Checks of the runtime's decisions that need no browser, against tables of cases: how many lines
// the lint lets an element take (src/core/lint.ts, lineLimit), which fixes an overflow is given
// (src/core/overflow.ts, overflowFixes: an ornament cut off, its own), and which values a layout
// parameter that lists what it takes accepts, and what it says of the rest
// (src/core/layout-values.ts), with what a layout's doc block lists: a layout written here
// (PROBE), whose parameters take a CSS string or none, two words, and a range of numbers or none
// (the library's own layouts list none: their parameters take any value). And a QR code's logo
// plate (src/components/qr/draw.ts): for values of several lengths, plates of every size, shape
// and gap, its knock-out and its box never on a finder, a separator, the timing, the format, the
// version or the dark module (a mask of them made here from the standard, not from the encoder's
// own types), within what the error correction pays for, and a plate asked for larger than that
// drawn smaller and said (QR_CASES). And what a QR code is measured on (src/core/colour.ts): a
// gradient behind it as every colour it passes through, its stops and the colours between them,
// so that an ink with 4.5:1 on both ends of a black-to-white gradient is still found to vanish
// in its middle (GRADIENTS). The modules are TypeScript and import Vite's virtual modules: a Vite
// server, with no config file and no HTTP server, loads them, the layouts' values given as the
// plugin gives them. `npm test` runs it, and `npm run build` runs that first, so CI does too; it
// exits 1 when a case disagrees, listing every one that did.
//   node scripts/core-test.mjs
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { describeLayout, takes, valueSpec } from '../vite/layout-docs.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// a layout of the test's own, as a project would write one: each parameter lists what it takes
const PROBE = `/**
 * A layout of the core test's, its parameters each taking only some values.
 * @example
 * Slide(layout="probe" layout-marker="'vs'")
 *   h2 A probe
 * @param marker    {<string>|none}  a sign, a CSS string (default none)
 * @param position  {top|bottom}     where it sits (default top)
 * @param strength  {0..1|none}      how strong (default .5)
 */
.layout-probe {
  --_ar-probe-marker: var(--ar-layout-probe-marker, none);
  --_ar-probe-position: var(--ar-layout-probe-position, top);
  --_ar-probe-strength: var(--ar-layout-probe-strength, .5);
}
`
// what the plugin serves as virtual:arao/layout-tokens' layoutValues (vite/index.js, valuesOf),
// for it
const values = Object.fromEntries([['probe', PROBE]].map(([name, css]) => {
  const { params } = describeLayout(css, name)
  const listed = params.filter((p) => p.values.length)
  return [name, Object.fromEntries(listed.map((p) => [p.thing, { ...valueSpec(p.values), takes: takes(p) }]))]
}))
const TOKENS = '\0virtual:arao/layout-tokens'
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  plugins: [{
    name: 'arao-core-test',
    resolveId: (id) => (id === 'virtual:arao/layout-tokens' ? TOKENS : null),
    load: (id) => (id === TOKENS ? `export const layoutTokens = {}\nexport const layoutValues = ${JSON.stringify(values)}` : null),
  }],
})

const wrong = []
let cases = 0
try {
  const { lineLimit, TITLE_LINES } = await server.ssrLoadModule('/src/core/lint.ts')
  const { checkLayoutParam, takesValue } = await server.ssrLoadModule('/src/core/layout-values.ts')
  const { drawQr } = await server.ssrLoadModule('/src/components/qr/draw.ts')
  const { ringed } = await server.ssrLoadModule('/src/components/qr/encode.ts')
  const { DEFAULT_LOOK, plateCorner } = await server.ssrLoadModule('/src/components/qr/tokens.ts')
  const { contrast, gradientOver, surfaceOf, worstOn } = await server.ssrLoadModule('/src/core/colour.ts')
  const { QR_CONTRAST } = await server.ssrLoadModule('/src/components/qr/lint.ts')
  const { overflowFixes } = await server.ssrLoadModule('/src/core/overflow.ts')

  // ---- a QR code's ink on a gradient: every colour the gradient passes through ---------------
  // [what, the gradient's stops (rgba), whether it repeats, the surface under it, the ink (rgba),
  // the worst contrast at least, at most]
  const WHITE = [255, 255, 255]
  const GRADIENTS = [
    // mid grey: 4.6:1 on black and 4.5:1 on white, the ends; 1.2:1 on the grey between them
    ['mid grey on black to white', [[0, 0, 0, 1], [255, 255, 255, 1]], false, [WHITE], [118, 118, 118, 1], 1, 1.5],
    ['mid grey on white to black to white', [[255, 255, 255, 1], [0, 0, 0, 1], [255, 255, 255, 1]], false, [WHITE], [118, 118, 118, 1], 1, 1.5],
    ['mid grey on a repeating black to white', [[0, 0, 0, 1], [255, 255, 255, 1]], true, [WHITE], [118, 118, 118, 1], 1, 1.5],
    ['near black on white to light grey', [[255, 255, 255, 1], [220, 220, 220, 1]], false, [WHITE], [20, 20, 20, 1], QR_CONTRAST, 21],
    // a see-through gradient over white: its middle half as dark, premultiplied
    ['mid grey on black fading out, over white', [[0, 0, 0, 1], [0, 0, 0, 0]], false, [WHITE], [118, 118, 118, 1], 1, 2],
  ]
  for (const [what, stops, wrap, under, ink, low, high] of GRADIENTS) {
    cases++
    const surface = gradientOver(stops, surfaceOf(under), 1, wrap)
    const worst = worstOn(ink, surface)
    if (worst < low || worst > high) wrong.push(`an ink rgb(${ink.slice(0, 3).join(' ')}) on a gradient, ${what}: its worst contrast ${worst.toFixed(2)}:1, not between ${low} and ${high}`)
  }
  // the first case's ink reads on both ends: only the colours between them find it
  cases++
  const ends = Math.min(contrast([118, 118, 118], [0, 0, 0]), contrast([118, 118, 118], WHITE))
  if (ends < QR_CONTRAST) wrong.push(`mid grey on black and on white: ${ends.toFixed(2)}:1, under ${QR_CONTRAST}: the gradient case proves nothing`)

  // ---- a QR code's logo plate: never on a pattern no error correction brings back --------------
  // the modules of the patterns a reader needs whole, by the standard (ISO/IEC 18004): the three
  // finders and their separators, the timing row and column, the format's two copies with the
  // dark module, and from version 7 the version's two blocks. Alignment patterns are not in it: a
  // logo may cover them, as any logo does (the error correction pays for them)
  const kept = (version) => {
    const size = 17 + 4 * version
    return (x, y) => (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8)
      || x === 6 || y === 6
      || (y === 8 && (x < 9 || x >= size - 8)) || (x === 8 && (y < 9 || y >= size - 8))
      || (version >= 7 && ((x >= size - 11 && x < size - 8 && y < 6) || (y >= size - 11 && y < size - 8 && x < 6)))
  }
  const QR_VALUES = ['https://a.io', 'https://example.com/slides/2026/arao', `https://example.com/${'x'.repeat(120)}`]
  for (const value of QR_VALUES) for (const logoSize of ['auto', 0.15, 0.25, 0.35, 0.45, 0.5]) for (const logoShape of ['rounded', 'circle', 'square']) for (const logoGap of [0, 1, 2]) {
    cases++
    const look = { ...DEFAULT_LOOK, logoShape, logoGap }
    const what = `a QR code of ${value.length} characters, its plate ${logoSize} (${logoShape}, gap ${logoGap})`
    const r = drawQr({ value, ecc: undefined, logo: true, look, logoSize })
    if ('none' in r) { wrong.push(`${what}: not drawn (${r.none})`); continue }
    const side = r.symbol.logo
    const size = r.symbol.size
    const mask = kept(r.version)
    const out = ringed(size, side, plateCorner(look), logoGap)
    const c = size / 2
    let hit = ''
    for (let y = 0; y < size && !hit; y++) for (let x = 0; x < size && !hit; x++) {
      // knocked out, or under the plate's box (its side, centred)
      const boxed = side > 0 && x + 1 > c - side / 2 && x < c + side / 2 && y + 1 > c - side / 2 && y < c + side / 2
      if ((boxed || (side > 0 && out(x, y))) && mask(x, y)) hit = `(${x}, ${y})`
    }
    if (hit) wrong.push(`${what}: its plate or knock-out (${side} modules, version ${r.version}) covers the module ${hit} of a pattern no error correction brings back`)
    if (side && !/^\d+\/\d+$/.test(r.use)) wrong.push(`${what}: its plate costs "${r.use}", not a count of codewords`)
    else if (side) {
      const [lost, mends] = r.use.split('/').map(Number)
      if (lost > Math.floor((mends * 2) / 3)) wrong.push(`${what}: its plate costs one block ${lost} codewords, past the ${Math.floor((mends * 2) / 3)} it may (${r.ecc}, version ${r.version})`)
    }
    // asked for a size: drawn at it, or smaller and said (asked, the side asked for); auto: never said
    if (logoSize === 'auto' && r.asked) wrong.push(`${what}: auto, said to be shrunk from ${r.asked}`)
    if (logoSize !== 'auto' && r.asked && r.asked <= side) wrong.push(`${what}: said to be shrunk from ${r.asked} modules to ${side}`)
    const asked = Math.min(size - 2, Math.max(3, 2 * Math.round((logoSize * size - 1) / 2) + 1))
    if (logoSize !== 'auto' && !r.asked && side !== asked) wrong.push(`${what}: drawn ${side} modules wide, not the ${asked} asked for, and not said`)
  }

  // ---- lines: what an element may take, and why ----------------------------------------------
  const said = (over) => ({ lines: null, nowrap: false, nowrapAttribute: false, title: false, titleLines: null, ...over })
  const LINES = [
    // [what, what is said of it, the limit (max, kind, why) or null]
    ['a plain element', said({}), null],
    ['a badge (the library keeps it on one line)', said({ nowrap: true }), [1, 'lines', 'the library keeps it on one line']],
    ['data-ar-nowrap', said({ nowrap: true, nowrapAttribute: true }), [1, 'lines', 'data-ar-nowrap']],
    ['a badge with data-ar-lines="2"', said({ nowrap: true, lines: '2' }), [2, 'lines', 'data-ar-lines="2"']],
    ['a kicker with data-ar-lines="3"', said({ nowrap: true, lines: '3' }), [3, 'lines', 'data-ar-lines="3"']],
    ['data-ar-nowrap and data-ar-lines="2"', said({ nowrap: true, nowrapAttribute: true, lines: '2' }), [2, 'lines', 'data-ar-lines="2"']],
    ['a badge with data-ar-lines="0" (no count): one line', said({ nowrap: true, lines: '0' }), [1, 'lines', 'the library keeps it on one line']],
    ['a badge with data-ar-lines="two" (no count): one line', said({ nowrap: true, lines: 'two' }), [1, 'lines', 'the library keeps it on one line']],
    ['a plain element with data-ar-lines="2"', said({ lines: '2' }), [2, 'lines', 'data-ar-lines="2"']],
    ['the title', said({ title: true }), [TITLE_LINES, 'title', 'a title; data-ar-title-lines changes it']],
    ['the title, data-ar-title-lines="3" around it', said({ title: true, titleLines: '3' }), [3, 'title', 'a title; data-ar-title-lines changes it']],
    ['the title with its own data-ar-lines="1"', said({ title: true, titleLines: '3', lines: '1' }), [1, 'lines', 'data-ar-lines="1"']],
  ]
  for (const [what, given, want] of LINES) {
    cases++
    const got = lineLimit(given)
    const shown = got && [got.max, got.kind, got.why]
    if (JSON.stringify(shown) !== JSON.stringify(want)) wrong.push(`lineLimit, ${what}: ${JSON.stringify(shown)}, not ${JSON.stringify(want)}`)
  }
  cases++
  if (lineLimit(said({ title: true }), 4)?.max !== 4) wrong.push('lineLimit, the title with the walk\'s default of 4: not 4')

  // ---- overflow: the fixes said, by kind -------------------------------------------------------
  const body = (side, px = 20) => ({ box: 'the body', side, px })
  const mark = (side, where = 'edge') => ({ box: 'a span.ar-quote-glyph in the body', side, px: 12, where, ornament: true })
  const FIXES = [
    // [what, found, what fit did (null: no fit), the fixes' kinds]
    ['too much at the bottom', [body('bottom')], null, ['usual']],
    ['too much at the bottom, fit at its floor', [body('bottom')], { scale: 0.6, fits: false, helps: true }, ['floor']],
    ['placed past the left', [body('left')], null, ['placed']],
    ['an ornament cut at the top', [mark('top')], null, ['ornament']],
    ['an ornament cut at the left: its own fix, not placed\'s', [mark('left')], null, ['ornament']],
    ['an ornament cut at the right: its own fix, not the usual', [mark('right')], null, ['ornament']],
    ['an ornament cut by a box that clips', [mark('left', 'cut')], null, ['ornament']],
    ['the body at the bottom and an ornament at the top', [body('bottom'), mark('top')], null, ['usual', 'ornament']],
  ]
  for (const [what, found, fit, want] of FIXES) {
    cases++
    const got = overflowFixes(found, fit).map((x) => x.kind)
    if (JSON.stringify(got) !== JSON.stringify(want)) wrong.push(`overflowFixes, ${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`)
  }

  // ---- layout parameters: what each takes ------------------------------------------------------
  const TAKES = [
    // [layout, parameter, value, taken]
    ['probe', 'marker', "'vs'", true],
    ['probe', 'marker', '"vs"', true],
    ['probe', 'marker', "'→'", true],
    ['probe', 'marker', "'it\\'s'", true],
    ['probe', 'marker', "''", true],
    ['probe', 'marker', "'«'", true],
    ['probe', 'marker', 'none', true],
    ['probe', 'marker', ' none ', true],
    ['probe', 'marker', 'vs', false],
    ['probe', 'marker', '→', false],
    ['probe', 'marker', '«', false],
    ['probe', 'marker', "'vs", false],
    ['probe', 'marker', "'a' 'b'", false],
    ['probe', 'marker', '"vs\'', false],
    ['probe', 'position', 'top', true],
    ['probe', 'position', 'bottom', true],
    ['probe', 'position', 'middle', false],
    ['probe', 'strength', '0', true],
    ['probe', 'strength', '.6', true],
    ['probe', 'strength', '1', true],
    ['probe', 'strength', 'none', true],
    ['probe', 'strength', '1.5', false],
    ['probe', 'strength', 'lots', false],
  ]
  for (const [layout, thing, value, want] of TAKES) {
    cases++
    const spec = values[layout]?.[thing]
    if (!spec) { wrong.push(`${layout}'s doc block lists no values for ${thing}`); continue }
    if (takesValue(spec, value) !== want) wrong.push(`${layout} ${thing}=${JSON.stringify(value)}: ${want ? 'refused' : 'taken'}`)
  }

  // what a slide sees in development: a warning for a value it does not take, once
  const warnings = []
  const warn = console.warn
  console.warn = (...args) => warnings.push(args.join(' '))
  try {
    checkLayoutParam('probe', 'marker', "'vs'")
    checkLayoutParam('probe', 'marker', 'none')
    checkLayoutParam('probe', 'marker', 'vs')
    checkLayoutParam('probe', 'marker', 'vs')
    checkLayoutParam('probe', 'gap', 'anything')
  } finally {
    console.warn = warn
  }
  cases++
  const said1 = `[arao] Slide(layout="probe") layout-marker="vs": it takes a CSS string, its quotes written ('…'), or none (its doc block: npx arao layouts)`
  if (JSON.stringify(warnings) !== JSON.stringify([said1])) wrong.push(`checkLayoutParam's warnings: ${JSON.stringify(warnings)}, not ${JSON.stringify([said1])}`)
} finally {
  await server.close()
}

if (wrong.length) {
  console.error(`[arao] the runtime checks (src/core) disagree with ${wrong.length} case(s):\n${wrong.map((w) => `  - ${w}`).join('\n')}`)
  process.exit(1)
}
console.log(`[arao] runtime checks: ${cases} cases`)
