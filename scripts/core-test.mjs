// Checks of the runtime's decisions that need no browser, against tables of cases: how many lines
// the lint lets an element take (src/core/lint.ts, lineLimit), which fixes an overflow is given
// (src/core/overflow.ts, overflowFixes: an ornament cut off, its own), and which values a layout
// parameter that lists what it takes accepts, and what it says of the rest
// (src/core/layout-values.ts), with what a layout's doc block lists: a layout written here
// (PROBE), whose parameters take a CSS string or none, two words, and a range of numbers or none
// (the library's own layouts list none: their parameters take any value). The modules are
// TypeScript and import Vite's virtual modules: a Vite server, with no config file and no HTTP
// server, loads them, the layouts' values given as the plugin gives them. `npm test` runs it, and
// `npm run build` runs that first, so CI does too; it exits 1 when a case disagrees, listing
// every one that did.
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
  const { overflowFixes } = await server.ssrLoadModule('/src/core/overflow.ts')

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
