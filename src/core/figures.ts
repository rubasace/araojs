// The columns of a slide's tables, which CSS cannot find (a cell's column is no selector): which
// of them hold figures (amounts, counts, percentages), so that those are aligned as figures, at
// the end, their digits of one width (utilities.css, Tables); and which are highlighted, a header
// cell of the table's head .highlight (styles/modifiers/highlight.css). Slide.vue marks its
// section's tables once mounted and after each of its renders, before the browser paints and
// before the slide is measured. DOM only, no Vue; the rules on text and on columns are plain
// functions, tested by scripts/figures-test.mjs.
//
//   markColumns(section)    every cell of a column of figures marked data-ar-num, every cell of a
//                           highlighted column data-ar-highlight (its value the header's tone,
//                           or empty), the rest not
//   figureColumn(cells)     whether a column's body cells, as their texts, are figures
//   figureUnit(text)        a cell's text as a figure: null when it is none, else its unit
//   blankCell(text)         a cell that says nothing ('', '-', '–', '—', '−'), which no rule counts
//   placeCells(rows)        a row group's cells, each at its first column, with how many it spans
//                           (colspan and rowspan counted)
//   litColumns(cells, lit)  the columns some placed cells highlight (each it spans)
//   spansLit(col, span, set)  whether a placed cell lies in highlighted columns only
//
// A figure, in a cell's text (white space of any kind counted as one space, around it none):
//   a number: digits, in groups of three split by one separator, the same each time (, . ' ’ or a
//     space: 1,299  1.299  1 299), and a decimal part after . or , (12.5, 12,5, .5);
//   before it, a sign (+ - − – ±), an approximation (~ ≈ < > ≤ ≥), and a currency, which may come
//     after it instead: a currency symbol, any of Unicode's (\p{Sc}: € $ £ ¥ ₹ ₿ …, up to three
//     capitals before it: US$, R$), the space between them optional (€29, 29 €), or a code of
//     two to five capitals, a space between them (EUR 40, 0.5 BTC). A code is an ISO 4217
//     currency when the runtime knows it as one (Intl.supportedValuesOf('currency'), read once;
//     without it, none is); any other code (BTC, ETH, USDT, GB) is a unit, which the whole
//     column must share (below);
//   a magnitude right after it (k, K, M, B, bn: 1.2M, 450 k€, $3bn), on a number of four
//     digits at most before its decimals, so that an identifier's letter is none (12345678M);
//   or a percentage (12.5%, 40 %), instead of a currency;
//   then a period (/mo, /month, /año, / Monat: a slash and one word in lower case, its first
//     letter may be a capital), a footnote's mark (* † ‡ ¹ ² ³…), and around all of it, parentheses
//     (an accounting negative: (1,200)).
// Nothing else is one: a letter or a digit glued to a number (12345678Z, Q2, v1.2, AB-123), a
// date (2024-05-01, 05/01/2024, 01.05.2024), a time, words (Plan Pro, Custom, 120 ms).
// A column holds figures when every body cell of it (its tbody's, and rows straight in the table:
// the header and the total do not count) that is not blank is a figure, at least one is, and
// the units they are in agree: currencies and symbols may differ from cell to cell, a unit that is
// no currency (0.5 BTC) is one only when every figure of the column is in it (AB 12 and CD 34 are
// names, not amounts). Its cells, its header and its total included, are then marked.
// What the deck says wins, at each level, in this order: a cell .text is never marked (and counts
// as no figure), a cell .num counts as one (whatever its text); a column's header cell (a th of
// the thead over that column alone) .text or .num, else its col .text or .num, makes the column
// text or figures; table.num makes every column but the first (its labels) figures, and
// table.text finds none. A cell over several columns (colspan) is marked by no column.
// A column is highlighted when a th of the thead over it is .highlight: one over several columns
// (colspan) highlights each of them. Its cells are marked data-ar-highlight, from its header down,
// the total (the tfoot) included: every cell over highlighted columns only (one over several
// columns, of which one is not highlighted, is not: a label across the total row). A th .highlight
// elsewhere (a row's header, in the body) is a cell highlighted, its own class, no column. A
// header's tone class (highlight-success…: highlight.css) is its column's: the mark's value is
// the tone (data-ar-highlight="success"), empty with none; a cell over several columns takes
// theirs where it is one, none where they differ.
// The cost: the text of each table's cells, read once per render of the slide (no layout is read);
// a mark is written only where it changes. A table that a component of the slide draws and
// changes on its own, without the slide drawing again, keeps the marks of the slide's last render.

// a cell that says nothing: no rule counts it, either way
const BLANK = /^[-–—−]?$/
// longer than this, a cell is text: no figure is written so long
const LONGEST = 40

const SIGN = '[+\\-−–±]' // + - − – ±
const ABOUT = '[~≈<>≤≥]' // ~ ≈ < > ≤ ≥
// a currency's symbol (Unicode's category Sc), with up to three capitals before it (US$, R$)
const SYMBOL = '[A-Z]{0,3}\\p{Sc}'
// a code: an ISO currency (EUR), or another unit (BTC), always a space away from the number
const CODE = '[A-Z]{2,5}'
// a number: grouped by threes with one separator, the same throughout, or digits; a decimal part
const NUMBER = "(?:\\d{1,3}(?<sep>[,.' ’])\\d{3}(?:\\k<sep>\\d{3})*|\\d+)(?:[.,]\\d+)?|[.,]\\d+"
// a number with a magnitude: four digits at most before its decimals (1.2M, 450K, 3bn)
const SHORT = '(?:\\d{1,4}(?:[.,]\\d+)?|[.,]\\d+) ?(?:k|K|M|B|bn)'
// per a period, or a unit: a slash and a word in lower case, a capital first or not
const PERIOD = '/ ?\\p{Lu}?\\p{Ll}{1,11}'
// a footnote's mark: * † ‡ and the superscript digits
const NOTE = '[*†‡¹²³⁰⁴-⁹]{0,3}'
const FIGURE = new RegExp(
  `^(?<open>\\()?(?:${ABOUT} ?)?(?:${SIGN} ?)?` +
  `(?:(?<preSymbol>${SYMBOL}) ?|(?<preCode>${CODE}) )?${SIGN}?` +
  `(?:${SHORT}|${NUMBER})` +
  `(?: ?(?<postSymbol>${SYMBOL})| (?<postCode>${CODE})|(?<percent> ?%))?` +
  `(?: ?${PERIOD})?${NOTE}(?<close>\\))?$`,
  'u',
)

// the ISO 4217 codes the runtime knows, read once; none where it cannot say (symbols still count,
// and a code is then a unit the column must share)
let iso: ReadonlySet<string> | null = null
function currencies(): ReadonlySet<string> {
  if (!iso) {
    try {
      iso = new Set(Intl.supportedValuesOf('currency'))
    } catch {
      iso = new Set()
    }
  }
  return iso
}

const squeeze = (text: string) => text.replace(/\s+/g, ' ').trim()

/** Whether a cell's text says nothing: empty, or a dash alone (-, –, —, −). */
export function blankCell(text: string): boolean {
  return BLANK.test(squeeze(text))
}

/**
 * A cell's text as a figure (the rules: the top of this file): null when it is none; else the
 * unit it is in that its column must share, '' for none (a number, a currency, a percentage),
 * else the code (0.5 BTC → 'BTC').
 */
export function figureUnit(text: string): string | null {
  const t = squeeze(text)
  if (t.length > LONGEST || !/\d/.test(t)) return null
  const g = FIGURE.exec(t)?.groups
  if (!g) return null
  if (!g.open !== !g.close) return null
  const before = g.preSymbol ?? g.preCode
  const after = g.postSymbol ?? g.postCode ?? g.percent
  if (before && after) return null
  const code = g.preCode ?? g.postCode
  return code && !currencies().has(code) ? code : ''
}

/** Whether a cell's text is a figure, on its own (its column's other cells aside). */
export const isFigure = (text: string): boolean => figureUnit(text) !== null

/**
 * Whether a column's body cells are figures: each its text, or what the deck says of it (true: a
 * figure, a cell .num; false: text, a cell .text). Blank ones do not count; at least one is a
 * figure; a unit that is no currency (0.5 BTC) is one only when every figure of the column is in
 * it (a cell the deck calls a figure agrees with any).
 */
export function figureColumn(cells: readonly (string | boolean)[]): boolean {
  let figures = 0
  const units = new Set<string>()
  for (const cell of cells) {
    if (cell === false) return false
    if (cell === true) {
      figures++
      continue
    }
    if (blankCell(cell)) continue
    const unit = figureUnit(cell)
    if (unit === null) return false
    figures++
    units.add(unit)
  }
  const codes = [...units].filter(Boolean)
  return figures > 0 && (codes.length === 0 || (codes.length === 1 && units.size === 1))
}

/** What placeCells reads of a row (an HTMLTableRowElement). */
export interface RowLike<C extends CellLike> { cells: ArrayLike<C> & Iterable<C> }
/** What placeCells reads of a cell (an HTMLTableCellElement). */
export interface CellLike { colSpan: number; rowSpan: number }

/** A cell placed: the cell, its first column (from 0), and how many columns it spans (1 or more). */
export type Placed<C> = [cell: C, col: number, span: number]

/**
 * A row group's cells (a thead's, a tbody's…: a rowspan stops at its end, as the table's model
 * says), each with its first column, counted as the table lays it out (a cell after one that
 * spans columns, or under one that spans rows from above, is further on), and how many columns it
 * spans.
 */
export function placeCells<C extends CellLike>(rows: Iterable<RowLike<C>>): Placed<C>[] {
  const placed: Placed<C>[] = []
  // per column, how many rows from this one a cell from above still takes
  const busy: number[] = []
  for (const row of rows) {
    let col = 0
    for (const cell of row.cells) {
      while (busy[col] > 0) col++
      const span = Math.max(1, cell.colSpan || 1)
      // rowspan="0": down to the group's end
      const down = cell.rowSpan > 0 ? cell.rowSpan : cell.rowSpan === 0 ? Infinity : 1
      placed.push([cell, col, span])
      for (let k = col; k < col + span; k++) busy[k] = down
      col += span
    }
    for (let k = 0; k < busy.length; k++) if (busy[k] > 0) busy[k]--
  }
  return placed
}

/** The columns some placed cells highlight: every column each cell lit() says yes to spans. */
export function litColumns<C>(cells: Iterable<Placed<C>>, lit: (cell: C) => boolean): Set<number> {
  const columns = new Set<number>()
  for (const [cell, col, span] of cells) if (lit(cell)) for (let k = col; k < col + span; k++) columns.add(k)
  return columns
}

/** Whether a cell placed at col, over span columns, lies in highlighted columns only. */
export function spansLit(col: number, span: number, columns: ReadonlySet<number>): boolean {
  if (!columns.size) return false
  for (let k = col; k < col + span; k++) if (!columns.has(k)) return false
  return true
}

const NUM = 'data-ar-num'
const LIT = 'data-ar-highlight'
// a highlight's tones (styles/modifiers/highlight.css): a class highlight-<tone>
const TONES = ['accent', 'neutral', 'info', 'success', 'warning', 'danger', 'important']
const has = (el: Element | undefined, name: string) => !!el && el.classList.contains(name)
type Cell = HTMLTableCellElement
type Section = HTMLTableSectionElement

// a table's cells by where they are (its header, its body, its total), each with its column, and
// its columns' col elements (a col's span counted; a colgroup with no col stands for its own)
function readTable(table: HTMLTableElement) {
  const head: Placed<Cell>[] = []
  const body: Placed<Cell>[] = []
  const foot: Placed<Cell>[] = []
  const cols: Element[] = []
  let loose: HTMLTableRowElement[] = []
  const flush = () => {
    if (loose.length) body.push(...placeCells(loose))
    loose = []
  }
  for (const child of table.children) {
    if (child.tagName === 'TR') {
      // rows straight in the table (a template may write them so): body rows, one group per run
      loose.push(child as HTMLTableRowElement)
      continue
    }
    flush()
    if (child.tagName === 'THEAD') head.push(...placeCells((child as Section).rows))
    else if (child.tagName === 'TBODY') body.push(...placeCells((child as Section).rows))
    else if (child.tagName === 'TFOOT') foot.push(...placeCells((child as Section).rows))
    else if (child.tagName === 'COLGROUP') {
      const list = child.querySelectorAll(':scope > col')
      for (const col of list.length ? list : [child]) {
        for (let k = 0; k < Math.max(1, (col as HTMLTableColElement).span || 1); k++) cols.push(col)
      }
    }
  }
  flush()
  return { head, body, foot, cols }
}

// whether a column holds figures: what the deck says of it (its header, its col, the table), else
// what its body cells are
function figuresIn(table: HTMLTableElement, col: number, heads: Cell[], cells: Cell[], cols: Element[]): boolean {
  if (heads.some((c) => has(c, 'text'))) return false
  if (heads.some((c) => has(c, 'num'))) return true
  if (has(cols[col], 'text')) return false
  if (has(cols[col], 'num')) return true
  if (has(table, 'num')) return col > 0
  if (has(table, 'text')) return false
  return figureColumn(cells.map((c) => (has(c, 'text') ? false : has(c, 'num') ? true : c.textContent ?? '')))
}

/**
 * Marks the columns of every table inside root (a slide's section): each cell of a column of
 * figures, its header and its total included, gets data-ar-num, which utilities.css aligns as
 * figures; each cell of a highlighted column (a thead th.highlight over it), data-ar-highlight,
 * which styles/modifiers/highlight.css tints. A cell that is no longer in one loses it. Reads no
 * layout; writes only what changes.
 */
export function markColumns(root: ParentNode): void {
  for (const table of root.querySelectorAll('table')) {
    const { head, body, foot, cols } = readTable(table)
    // a column's cells: those over it alone (one over several columns is no column's)
    const byCol = (cells: Placed<Cell>[], col: number) => cells.filter(([, c, span]) => c === col && span === 1).map(([cell]) => cell)
    const width = Math.max(0, ...[...head, ...body, ...foot].map(([, c, span]) => c + span))
    const figures: boolean[] = []
    for (let col = 0; col < width; col++) figures.push(figuresIn(table, col, byCol(head, col), byCol(body, col), cols))
    const heads = (cell: Cell) => cell.tagName === 'TH' && has(cell, 'highlight')
    const lit = litColumns(head, heads)
    // each highlighted column's tone: its header's tone class, '' for none
    const tones: string[] = []
    for (const [cell, col, span] of head) {
      if (!heads(cell)) continue
      const tone = TONES.find((t) => has(cell, `highlight-${t}`)) ?? ''
      for (let k = col; k < col + span; k++) tones[k] ??= tone
    }
    for (const [cell, col, span] of [...head, ...body, ...foot]) {
      const marked = span === 1 && figures[col] && !has(cell, 'text')
      if (cell.hasAttribute(NUM) !== marked) cell.toggleAttribute(NUM, marked)
      const spanned = tones.slice(col, col + span)
      const tone = spansLit(col, span, lit) ? (spanned.every((t) => t === spanned[0]) ? spanned[0] : '') : null
      if (cell.getAttribute(LIT) !== tone) {
        if (tone == null) cell.removeAttribute(LIT)
        else cell.setAttribute(LIT, tone)
      }
    }
  }
}
