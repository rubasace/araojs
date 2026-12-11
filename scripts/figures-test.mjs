// The columns of tables (src/core/figures.ts), against a table of cases: which cell texts are
// figures, and in what unit; which columns hold figures; where a row group's cells sit once colspan
// and rowspan are counted; which columns a header highlights, and which cells lie in them. `npm test` runs it, and `npm run build` runs that first, so CI does
// too; it exits 1 at the first table that disagrees, listing every case that did. It imports the
// TypeScript module itself: Node 22.18 or newer (as the build).
//   node scripts/figures-test.mjs
import { blankCell, figureColumn, figureUnit, litColumns, placeCells, spansLit } from '../src/core/figures.ts'

/**
 * A cell's text, and what figureUnit must say of it: null (no figure), '' (a figure in no unit of
 * its own: a number, a currency, a percentage) or the unit its column must share.
 * @type {[string, string | null][]}
 */
const CELLS = [
  // figures
  ['29 €', ''],
  ['€29', ''],
  ['$1,299.00', ''],
  ['12.5%', ''],
  ['1.2M', ''],
  ['-3', ''],
  ['EUR 40', ''],
  ['40 EUR', ''],
  ['USD 12,990', ''],
  ['0', ''],
  ['2024', ''],
  ['.5', ''],
  ['12,5 %', ''],
  ['−3', ''],
  ['+0.4', ''],
  ['± 2', ''],
  ['1.299,00 €', ''],
  ['1 299,00 €', ''],
  ['1\u202F299 €', ''],
  ['1\u00A0299,50\u00A0€', ''],
  ["1'299.50", ''],
  ['1.000.000', ''],
  ['US$ 5', ''],
  ['R$ 10', ''],
  ['£3.50', ''],
  ['¥1,200', ''],
  ['₹ 1,00,000', null], // Indian grouping (lakh) is not in groups of three
  ['₹1,000', ''],
  ['₿0.5', ''],
  ['-€3', ''],
  ['€-3', ''],
  ['(1,200)', ''],
  ['($1.2M)', ''],
  ['450K', ''],
  ['450 k€', ''],
  ['1,2 M€', ''],
  ['$3bn', ''],
  ['2 B', ''],
  ['€29/mo', ''],
  ['$12 / month', ''],
  ['29 €/año', ''],
  ['9 €/Monat', ''],
  ['<1%', ''],
  ['≈ 30', ''],
  ['~3 k', ''],
  ['€29*', ''],
  ['12.5%¹', ''],
  ['  €29  ', ''],
  ['\n  $1,299.00\n', ''],
  // a code that is no currency: a unit, which the column must share
  ['0.5 BTC', 'BTC'],
  ['ETH 2', 'ETH'],
  ['1,000 USDT', 'USDT'],
  ['3.2 GB', 'GB'],
  ['AB 12', 'AB'],

  // no figures
  ['12345678Z', null],
  ['12345678M', null], // a magnitude on more than four digits: an identifier's letter
  ['12345678 M', null],
  ['AB-123', null],
  ['AB123', null],
  ['EUR40', null], // a code is a space away from its number
  ['v1.2', null],
  ['1.2.3', null],
  ['10.0.0.1', null],
  ['Q2', null],
  ['Q2 2024', null],
  ['2024-05-01', null],
  ['05/01/2024', null],
  ['01.05.2024', null],
  ['12:30', null],
  ['Plan Pro', null],
  ['Custom', null],
  ['120 ms', null],
  ['3 items', null],
  ['5 Mbps', null],
  ['12 Bn', null],
  ['ABCDEF 12', null], // a code of more than five capitals
  ['€29 €', null], // two currencies
  ['€12%', null], // a currency and a percentage
  ['(1,200', null],
  ['1,200)', null],
  ['12/05', null],
  ['1,23,456', null],
  ['12.', null],
  ['', null],
  ['-', null],
  ['—', null],
  ['€', null],
  ['%', null],
  ['1 2', null],
  ['Total: 12', null],
  ['12 345 678 901 234 567 890 123 456 789 012', null], // longer than a figure is written
]

/** A cell's text, and whether blankCell must say it says nothing. @type {[string, boolean][]} */
const BLANKS = [
  ['', true],
  ['   ', true],
  ['-', true],
  ['–', true],
  ['—', true],
  ['−', true],
  [' — ', true],
  ['0', false],
  ['--', false],
  ['n/a', false],
]

/**
 * A column's body cells (a text, or true: a cell .num, false: a cell .text), and whether
 * figureColumn must find it a column of figures.
 * @type {[string, (string | boolean)[], boolean][]}
 */
const COLUMNS = [
  ['prices', ['€9', '€29'], true],
  ['currencies that differ', ['29 €', '$1,299.00', 'EUR 40', '£3'], true],
  ['percentages and a blank', ['12.5%', '', '40 %', '—'], true],
  ['one cell', ['1.2M'], true],
  ['crypto, one unit', ['0.5 BTC', '2.25 BTC', '-', 'BTC 10'], true],
  ['crypto, the code before', ['ETH 2', 'ETH 0.75'], true],
  ['a unit and currencies', ['0.5 BTC', '€29'], false],
  ['a unit and a number', ['0.5 BTC', '12'], false],
  ['two units: names, not amounts', ['AB 12', 'CD 34'], false],
  ['two crypto units', ['0.5 BTC', '2 ETH'], false],
  ['identifiers', ['12345678Z', '87654321X'], false],
  ['codes', ['AB-123', 'CD-456'], false],
  ['versions', ['v1.2', 'v2.0'], false],
  ['quarters', ['Q2', 'Q3'], false],
  ['dates', ['2024-05-01', '2024-06-12'], false],
  ['words', ['Plan Pro', 'Plan Team'], false],
  ['figures and a word', ['€9', '€29', 'Custom'], false],
  ['blanks only', ['', '-', '—'], false],
  ['nothing', [], false],
  ['a cell .num among figures', ['€9', true], true],
  ['a cell .num among words', ['about 4', true], false],
  ['cells .num only', [true, true], true],
  ['a cell .text among figures', ['€9', false, '€29'], false],
  ['a cell .num agrees with a unit', ['0.5 BTC', true], true],
]

/**
 * A row group, each row its cells' [colspan, rowspan], and where placeCells must put each cell,
 * row by row: its first column, or "<first column>+<columns it spans>" for one over several.
 * @type {[string, [number, number][][], (number | string)[][]][]}
 */
const GRIDS = [
  ['plain', [[[1, 1], [1, 1]], [[1, 1], [1, 1]]], [[0, 1], [0, 1]]],
  ['a rowspan in the first column', [[[1, 2], [1, 1], [1, 1]], [[1, 1], [1, 1]]], [[0, 1, 2], [1, 2]]],
  ['a rowspan in the middle', [[[1, 1], [1, 3], [1, 1]], [[1, 1], [1, 1]], [[1, 1], [1, 1]]], [[0, 1, 2], [0, 2], [0, 2]]],
  ['a colspan', [[[2, 1], [1, 1]], [[1, 1], [1, 1], [1, 1]]], [['0+2', 2], [0, 1, 2]]],
  ['a colspan in the middle', [[[1, 1], [2, 1]], [[1, 1], [1, 1], [1, 1]]], [[0, '1+2'], [0, 1, 2]]],
  ['rowspan 0: to the group\'s end', [[[1, 0], [1, 1]], [[1, 1]], [[1, 1]]], [[0, 1], [1], [1]]],
  ['a rowspan and a colspan', [[[2, 2], [1, 1]], [[1, 1]], [[1, 1], [1, 1], [1, 1]]], [['0+2', 2], [2], [0, 1, 2]]],
]

/**
 * A head (each row its cells' [colspan, rowspan, highlighted]), the columns it highlights, and
 * whether cells placed at [column, span] lie in them only.
 * @type {[string, [number, number, boolean][][], number[], [number, number, boolean][]][]}
 */
const LIT = [
  ['none', [[[1, 1, false], [1, 1, false]]], [], [[0, 1, false], [1, 1, false]]],
  ['one column', [[[1, 1, false], [1, 1, true], [1, 1, false]]], [1], [[1, 1, true], [0, 1, false], [0, 2, false], [1, 2, false]]],
  ['a header over two columns', [[[1, 2, false], [2, 1, true]], [[1, 1, false], [1, 1, false]]], [1, 2], [[1, 1, true], [2, 1, true], [1, 2, true], [0, 2, false], [3, 1, false]]],
  ['a header under one over two columns', [[[1, 2, false], [2, 1, false]], [[1, 1, false], [1, 1, true]]], [2], [[1, 1, false], [2, 1, true], [1, 2, false]]],
]

const wrong = []
const show = (/** @type {unknown} */ v) => JSON.stringify(v)
for (const [text, want] of CELLS) {
  const got = figureUnit(text)
  if (got !== want) wrong.push(`figureUnit(${show(text)}): ${show(got)}, not ${show(want)}`)
}
for (const [text, want] of BLANKS) {
  const got = blankCell(text)
  if (got !== want) wrong.push(`blankCell(${show(text)}): ${got}, not ${want}`)
}
for (const [what, cells, want] of COLUMNS) {
  const got = figureColumn(cells)
  if (got !== want) wrong.push(`figureColumn, ${what} ${show(cells)}: ${got}, not ${want}`)
}
for (const [what, rows, want] of GRIDS) {
  const group = rows.map((cells) => ({ cells: cells.map(([colSpan, rowSpan]) => ({ colSpan, rowSpan })) }))
  const placed = placeCells(group)
  const got = group.map((row) => row.cells.map((cell) => {
    const [, col, span] = placed.find(([c]) => c === cell) ?? []
    return span === 1 ? col : `${col}+${span}`
  }))
  if (show(got) !== show(want)) wrong.push(`placeCells, ${what}: ${show(got)}, not ${show(want)}`)
}
for (const [what, rows, want, cells] of LIT) {
  const group = rows.map((cells) => ({ cells: cells.map(([colSpan, rowSpan, lit]) => ({ colSpan, rowSpan, lit })) }))
  const columns = litColumns(placeCells(group), (cell) => cell.lit)
  const got = [...columns].sort((a, b) => a - b)
  if (show(got) !== show(want)) wrong.push(`litColumns, ${what}: ${show(got)}, not ${show(want)}`)
  for (const [col, span, inside] of cells) {
    if (spansLit(col, span, columns) !== inside) wrong.push(`spansLit(${col}, ${span}), ${what}: ${!inside}, not ${inside}`)
  }
}

// a runtime that cannot list the ISO currencies (no Intl.supportedValuesOf): symbols still count,
// and a code is a unit its column must share (a copy of the module of its own, whose list of
// currencies is read here for the first time)
const supported = Intl.supportedValuesOf
// @ts-ignore: gone, as in an older runtime
delete Intl.supportedValuesOf
try {
  const bare = await import('../src/core/figures.ts?without-intl')
  /** @type {[string, unknown, unknown][]} */
  const FALLBACK = [
    ['figureUnit("€29")', bare.figureUnit('€29'), ''],
    ['figureUnit("EUR 40")', bare.figureUnit('EUR 40'), 'EUR'],
    ['figureColumn(["EUR 40", "EUR 12"])', bare.figureColumn(['EUR 40', 'EUR 12']), true],
    ['figureColumn(["EUR 40", "USD 12"])', bare.figureColumn(['EUR 40', 'USD 12']), false],
  ]
  for (const [what, got, want] of FALLBACK) if (got !== want) wrong.push(`without Intl.supportedValuesOf, ${what}: ${show(got)}, not ${show(want)}`)
} finally {
  Intl.supportedValuesOf = supported
}

const cases = CELLS.length + BLANKS.length + COLUMNS.length + GRIDS.length + 4
if (wrong.length) {
  console.error(`[arao] the figures of tables (src/core/figures.ts) disagree with ${wrong.length} of ${cases} case(s):\n${wrong.map((w) => `  - ${w}`).join('\n')}`)
  process.exit(1)
}
console.log(`[arao] figures of tables: ${cases} cases`)
