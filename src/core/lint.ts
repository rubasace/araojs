// The layout lint: what still fits on a slide but wraps, nearly wraps or misaligns without being
// meant to, measured on its section as it is laid out now, in canvas px. Next to the overflow
// check (core/overflow.ts) and in the same channels: the slide's own watch in development
// (composables/useOverflow.ts, "[arao] layout: …"), the export (exporter.ts, Ready's layout, which
// the CLI lists), the skill's check-deck script. Warnings, never failures, unless asked for
// (arao export --strict-layout). DOM only, no Vue.
//
//   lintSlide(section)    [] when nothing is found; else each finding { kind, box, text }
//   describeLint(found)   the findings in words (the warnings say it)
//
// What is checked, on what shows (as for overflow: not hidden, not a step still to come, not
// visibility hidden; the background layer and the footer are no zone), in the slide's zones:
//   - lines: an element marked data-ar-nowrap (one line) or data-ar-lines="N" (N lines at most)
//     drawn on more lines than that. Components mark their own parts that must not wrap (a
//     part that is only a class joins NOWRAP); a deck marks its own the same way;
//   - title: the slide's title (its .ar-title, an h1 or h2) on more lines than TITLE_LINES (2),
//     or than its own data-ar-lines, or than the data-ar-title-lines of an element around it (the
//     slide, a wrapper, the deck: data-ar-title-lines="3");
//   - tight: text whose last line fills its box to within TIGHT_PX, or TIGHT_SHARE of the box's
//     width when that is more: it fits, but by so little that another font, another engine
//     (WebKit draws most text a little wider or narrower than Chromium) or one more letter puts a
//     word on a new line. Not checked: text that cannot wrap (white-space nowrap or pre), text in
//     what crops by design (a Snippet, an Img), a table's cells (the table shares its width out
//     among its columns by what they hold: a cell sized to its text is how tables are laid out,
//     and another engine shares it out again), and one line that fills its box to within
//     SIZED_PX, which is a box sized to its text (an inline-block, a flex item), not
//     a box that text nearly fills;
//   - row: the children of a grid, or of a flex row, that the layout stretches to one height
//     (align-items normal or stretch, and the child's own align-self too) and that paint their box
//     (a background, a border, a shadow: a card), side by side in one row, whose boxes do not
//     line up: one ends higher or starts lower than its neighbours by more than ROW_PX (a margin of
//     its own, a max-height). Children that paint nothing show no box, and are not compared.
// Not checked: what an element marked data-ar-wrap-ok holds, or is (the element, or any element
// around it: on a slide, the whole slide; on the deck, every slide). The lint is read by eye: a
// finding is a slide to look at, then fix or mark as meant.
// How lines are counted: the boxes of the element's text (each line's piece of each text node)
// and of what it holds that is drawn whole (an icon, a picture, an inline-block), in its own flow
// (not the text of a block inside it, which is that block's), grouped into lines by height:
// boxes that overlap by half the shorter one's height are on one line.

import { OPAQUE, named, paints } from './overflow'

// a title on more lines than this is most likely not meant (data-ar-title-lines changes it)
export const TITLE_LINES = 2
// a last line with less room than this left in its box is tight: px, or a share of the box's width
export const TIGHT_PX = 4
export const TIGHT_SHARE = 0.01
// one line filling its box to within this is a box sized to its text, not a tight fit
const SIZED_PX = 0.5
// side by side, boxes whose edges differ by more than this do not line up
export const ROW_PX = 2
// what must stay on one line: what a deck or a component marks data-ar-nowrap. A part of the
// library that is a class, with no markup of its own to carry the attribute (a utility class of
// utilities.css), joins this selector instead, so that every deck's use of it is checked
export const NOWRAP = '[data-ar-nowrap]'

export type LintKind = 'lines' | 'title' | 'tight' | 'row'
export interface Lint {
  kind: LintKind
  // what it is about, in words: 'the title', 'a span.badge in the body', 'a div.cols-3 in the body'
  box: string
  // what was found, in words, without the box: 'wraps onto 3 lines (2 allowed)'
  text: string
}
type Box = { l: number; t: number; r: number; b: number }

const ZONES = ':scope > :is(.ar-header, .ar-body, .ar-zone)'
const zoneName = (z: Element) => z.classList.contains('ar-body') ? 'the body'
  : z.classList.contains('ar-header') ? 'the header'
  : `the zone #${[...z.classList].find((c) => c.startsWith('ar-zone-'))?.slice('ar-zone-'.length) ?? '?'}`
const px = (v: string) => parseFloat(v) || 0
const shown = (cs: CSSStyleDeclaration) => cs.display !== 'none' && cs.visibility !== 'hidden' && cs.visibility !== 'collapse' && parseFloat(cs.opacity) !== 0
const blockish = (cs: CSSStyleDeclaration) => cs.display !== 'inline' && cs.display !== 'contents'
// a positive whole number from an attribute (data-ar-lines="2"), else null
const count = (v: string | null | undefined) => (v != null && /^\s*\d+\s*$/.test(v) && Number(v) > 0 ? Number(v) : null)

// The lines `el`'s content is drawn on, top to bottom, each the box around its pieces (viewport
// px): its text and what is drawn whole, in its own flow (inline elements are followed, a block
// inside is not: its lines are its own).
function linesOf(el: Element): Box[] {
  const pieces: Box[] = []
  const range = document.createRange()
  const walk = (node: Element) => {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        if (!child.textContent?.trim()) continue
        range.selectNodeContents(child)
        for (const r of range.getClientRects()) if (r.width > 0 && r.height > 0) pieces.push({ l: r.left, t: r.top, r: r.right, b: r.bottom })
        continue
      }
      if (child.nodeType !== Node.ELEMENT_NODE) continue
      const c = child as Element
      if (c.hasAttribute('hidden')) continue
      const cs = getComputedStyle(c)
      if (!shown(cs) || cs.position === 'absolute' || cs.position === 'fixed') continue
      if (cs.display === 'inline' || cs.display === 'contents') walk(c)
      else if (cs.display.startsWith('inline') || c.matches(OPAQUE)) {
        const r = c.getBoundingClientRect()
        if (r.width > 0 && r.height > 0) pieces.push({ l: r.left, t: r.top, r: r.right, b: r.bottom })
      }
      // a block inside: its own lines, not these
    }
  }
  walk(el)
  pieces.sort((a, b) => a.t - b.t || a.l - b.l)
  const lines: Box[] = []
  for (const p of pieces) {
    const h = p.b - p.t
    const line = lines.find((l) => Math.min(l.b, p.b) - Math.max(l.t, p.t) >= Math.min(h, l.b - l.t) / 2)
    if (line) Object.assign(line, { l: Math.min(line.l, p.l), t: Math.min(line.t, p.t), r: Math.max(line.r, p.r), b: Math.max(line.b, p.b) })
    else lines.push({ ...p })
  }
  return lines.sort((a, b) => a.t - b.t)
}

// the element's content box, in viewport px (k: the canvas's scale)
function contentBox(el: Element, cs: CSSStyleDeclaration, k: number): Box {
  const r = el.getBoundingClientRect()
  const by = (side: string) => (px(cs.getPropertyValue(`border-${side}-width`)) + px(cs.getPropertyValue(`padding-${side}`))) * k
  return { l: r.left + by('left'), t: r.top + by('top'), r: r.right - by('right'), b: r.bottom - by('bottom') }
}

const ownText = (el: Element) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())

interface Walk { k: number; zoneName: string; found: Lint[]; titleLines: number }

// what an element is, for a message: the title, or a span.badge in the body
const what = (el: Element, w: Walk) => (el.classList.contains('ar-title') ? 'the title' : `a ${named(el)} in ${w.zoneName}`)

function checkLines(el: Element, w: Walk) {
  const nowrap = el.matches(NOWRAP)
  const marked = nowrap ? 1 : count(el.getAttribute('data-ar-lines'))
  const title = el.classList.contains('ar-title')
  const max = marked ?? (title ? count(el.closest('[data-ar-title-lines]')?.getAttribute('data-ar-title-lines')) ?? w.titleLines : null)
  if (max == null) return
  const n = linesOf(el).length
  if (n <= max) return
  const why = marked != null ? (nowrap ? (el.hasAttribute('data-ar-nowrap') ? 'data-ar-nowrap' : 'the library keeps it on one line') : `data-ar-lines="${max}"`) : 'a title; data-ar-title-lines changes it'
  w.found.push({ kind: marked == null && title ? 'title' : 'lines', box: what(el, w), text: `wraps onto ${n} lines (${max} allowed: ${why})` })
}

function checkTight(el: Element, cs: CSSStyleDeclaration, w: Walk) {
  if (!blockish(cs) || cs.display === 'table-cell' || /^(nowrap|pre)$/.test(cs.whiteSpace) || cs.getPropertyValue('text-wrap-mode') === 'nowrap' || !ownText(el)) return
  const lines = linesOf(el)
  if (!lines.length) return
  const box = contentBox(el, cs, w.k)
  const last = lines[lines.length - 1]
  const room = (box.r - box.l - (last.r - last.l)) / w.k
  const width = (box.r - box.l) / w.k
  // past its box: overflow's to say; one line as wide as its box: a box sized to its text
  if (room < -ROW_PX || (lines.length === 1 && Math.abs(room) < SIZED_PX)) return
  const tight = Math.max(TIGHT_PX, width * TIGHT_SHARE)
  if (room >= tight) return
  const which = lines.length === 1 ? 'its line' : `its last line (of ${lines.length})`
  w.found.push({ kind: 'tight', box: what(el, w), text: `fills ${which} to within ${Math.max(0, room).toFixed(1)}px of its box: another font or engine may wrap it (fragile)` })
}

// a grid or a flex row whose children it stretches to one height: those that paint their box,
// row by row, line up
function checkRow(el: Element, cs: CSSStyleDeclaration, w: Walk) {
  const grid = /grid$/.test(cs.display)
  const row = /flex$/.test(cs.display) && /^row/.test(cs.flexDirection)
  if ((!grid && !row) || !/^(normal|stretch)$/.test(cs.alignItems)) return
  const cards: { el: Element; n: number; box: Box }[] = []
  let n = 0
  for (const child of el.children) {
    if (child.hasAttribute('hidden')) continue
    const ccs = getComputedStyle(child)
    if (ccs.display === 'none' || ccs.position === 'absolute' || ccs.position === 'fixed') continue
    n++
    if (!shown(ccs) || child.closest('[data-ar-wrap-ok]')) continue
    if (!/^(auto|normal|stretch)$/.test(ccs.alignSelf) || ccs.gridTemplateRows === 'subgrid' || !paints(child, ccs)) continue
    const r = child.getBoundingClientRect()
    if (!r.width || !r.height) continue
    // the row it is in: where its margin box starts
    cards.push({ el: child, n, box: { l: r.left, t: r.top - px(ccs.marginTop) * w.k, r: r.right, b: r.bottom } })
  }
  // grouped by row: margin boxes starting together
  const rows: (typeof cards)[] = []
  for (const c of cards) {
    const same = rows.find((r) => Math.abs(r[0].box.t - c.box.t) <= ROW_PX * w.k)
    if (same) same.push(c)
    else rows.push([c])
  }
  for (const r of rows) {
    if (r.length < 2) continue
    const sized = r.map((c) => {
      const b = c.el.getBoundingClientRect()
      return { ...c, top: b.top, bottom: b.bottom }
    })
    const top = Math.min(...sized.map((c) => c.top))
    const bottom = Math.max(...sized.map((c) => c.bottom))
    const off = sized.map((c) => ({ c, by: (c.top - top + bottom - c.bottom) / w.k })).filter((o) => o.by > ROW_PX)
    if (!off.length || off.length === sized.length) continue
    const full = sized.find((c) => !off.some((o) => o.c === c))!
    const said = off.map(({ c, by }) => `child ${c.n} (${named(c.el)}) is ${Math.round(by)}px shorter than child ${full.n}`).join(', ')
    w.found.push({ kind: 'row', box: `a ${named(el)} in ${w.zoneName}`, text: `stretches its children to one height, but ${said}: their boxes do not line up` })
  }
}

function walk(el: Element, w: Walk) {
  for (const child of el.children) {
    if (child.hasAttribute('hidden') || child.hasAttribute('data-ar-wrap-ok')) continue
    const cs = getComputedStyle(child)
    if (!shown(cs)) continue
    if (child.matches(OPAQUE)) continue
    checkLines(child, w)
    checkTight(child, cs, w)
    checkRow(child, cs, w)
    walk(child, w)
  }
}

/**
 * What the layout lint finds on the slide (its section), as laid out now: [] when nothing. A slide
 * not drawn (display: none), or marked data-ar-wrap-ok (or inside an element that is), has
 * nothing to say.
 */
export function lintSlide(slide: HTMLElement): Lint[] {
  if (!slide.offsetWidth || slide.closest('[data-ar-wrap-ok]')) return []
  const k = slide.getBoundingClientRect().width / slide.offsetWidth || 1
  const found: Lint[] = []
  for (const zone of slide.querySelectorAll(ZONES)) {
    const zcs = getComputedStyle(zone)
    if (!shown(zcs) || zone.hasAttribute('data-ar-wrap-ok')) continue
    const w: Walk = { k, zoneName: zoneName(zone), found, titleLines: TITLE_LINES }
    checkRow(zone, zcs, w)
    walk(zone, w)
  }
  return found
}

/**
 * The findings in words, one part per finding (split by ;): "the title wraps onto 3 lines (2
 * allowed: a title; data-ar-title-lines changes it); a p in the body fills its line to within
 * 2.5px of its box: another font or engine may wrap it (fragile)".
 */
export const describeLint = (found: readonly Lint[]) => found.map((f) => `${f.box} ${f.text}`).join('; ')

/** What to do about it, said once after the findings. */
export const LINT_FIX = 'Fix the slide (shorter text, more room, a smaller size), or, if it is meant, mark it data-ar-wrap-ok'
