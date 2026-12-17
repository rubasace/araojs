// The layout lint: what still fits on a slide but wraps, nearly wraps or misaligns without being
// meant to, measured on its section as it is laid out now, in canvas px; the modifier lint: a
// modifier's class where it draws nothing, and a keyword token set to a word it does not take;
// the picture lint: a picture that says nothing about who it is; and the QR lint: a QR code a
// camera may not read. Next to the overflow check (core/overflow.ts) and in the same channels,
// each its own: the slide's own watch in development (composables/useOverflow.ts, "[arao]
// layout: …", "[arao] modifier: …", "[arao] picture: …" and "[arao] qr: …"), the export
// (exporter.ts, Ready's layout, modifiers, pictures and qr, which the CLI lists), the skill's
// check-deck script. Warnings, never failures, unless asked for (arao export --strict-layout,
// check-deck --strict-layout: all four). DOM only, no Vue.
//
//   lintSlide(section)      [] when nothing is found; else each finding { kind, box, text }
//   lintModifiers(section)  the same, for the modifiers and the keyword tokens (kind modifier)
//   lintPictures(section)   the same, for the pictures that say nothing about who they are (kind
//                           unnamed)
//   lintQr(section)         the same, for the QR codes (kind qr)
//   describeLint(found)     the findings in words (the warnings say it)
//
// What is checked, on what shows (as for overflow: not hidden, not a step still to come, not
// visibility hidden; the background layer and the footer are no zone), in the slide's zones:
//   - lines: an element marked data-ar-nowrap (one line) or data-ar-lines="N" (N lines at most)
//     drawn on more lines than that. Components mark their own parts that must not wrap (a
//     part that is only a class joins NOWRAP: a kicker; a Badge, whose words are its slot, too);
//     a deck marks its own the same way. data-ar-lines on the element itself wins over the rest
//     (a badge or a kicker meant for two lines: data-ar-lines="2"; lineLimit);
//   - title: the slide's title (its .ar-title, an h1 or h2) on more lines than TITLE_LINES (2),
//     or than its own data-ar-lines, or than the data-ar-title-lines of an element around it (the
//     slide, a wrapper, the deck: data-ar-title-lines="3");
//   - tight: text whose last line fills its box to within TIGHT_PX, or TIGHT_SHARE of the box's
//     width when that is more: it fits, but by so little that another font, another engine
//     (WebKit draws most text a little wider or narrower than Chromium) or one more letter puts a
//     word on a new line. Not checked: text that cannot wrap (white-space nowrap or pre), text in
//     what crops by design (a Snippet, an Img's picture: its caption is text, and checked), a
//     table's cells (the table shares its width out among its columns by what they hold: a cell
//     sized to its text is how tables are laid out, and another engine shares it out again), and
//     one line in a box sized to its text (an inline-block, a flex item, a block centred in a flex
//     column: sizedByContent; or one that fills its box to within SIZED_PX), which grows with the
//     text instead of wrapping it;
//   - row: the children of a grid, or of a flex row, that the layout stretches to one height
//     (align-items normal or stretch, and the child's own align-self too) and that paint their box
//     (a background, a border, a shadow: a card), side by side in one row, whose boxes do not
//     line up: one ends higher or starts lower than the row's edges by more than ROW_PX (a margin
//     of its own, a max-height, a transform). Children that paint nothing show no box, and are not
//     compared; nor are those with a ratio of their own (a picture, aspect-ratio), which normal
//     does not stretch;
//   - pin: a pinned Badge (ar-badge-pin: components/Badge.vue) that is not on the edge of its
//     surface, the nearest element around it that names itself one (--_ar-surface, set on itself
//     by a Card, a Callout, a table, a block .elevated makes one: never inherited): with no
//     surface around it, it is not pinned (drawn where it is written); with a box between it and
//     its surface that is the containing block of what is fixed in it (transformed, filtered,
//     contained, a size container: a Snippet; the badge is fixed, and its surface such a box:
//     Badge.vue), with a surface that is not one (a translate: none of the deck's), or not fixed
//     (a position of the deck's on it), it is placed against another box, not on the surface's
//     edge (the box found by walking up from it, as the browser does: a fixed element's
//     offsetParent is null in the standard, that box in Chromium alone); on a surface whose
//     overflow is not visible (a class of the deck's that clips or scrolls: the pin's own makes it
//     visible, under any class of the deck's), it is cut by the surface's edge; on a table's edge
//     on its caption's side (its middle in that half of the table's box, the caption's side its
//     caption-side), it is on the caption's edge, not on its rows': a table's box holds its
//     caption.
// Not checked: what an element marked data-ar-wrap-ok holds, or is (the element, or any element
// around it: on a slide, the whole slide; on the deck, every slide).
// The modifier lint (lintModifiers), on what shows in the slide's zones, data-ar-wrap-ok or not
// (it says what a class or a token does not draw, not how text wraps), and in what the layout lint
// does not go into (a Snippet, a picture: the element itself, not what it holds):
//   - a rule (rule, rule-start, rule-end, rule-top, rule-bottom: styles/modifiers/rule.css) on
//     what is no surface (a card, a StatCard, a Callout, a table, a block .elevated makes one;
//     not a list item, a cell, a kicker, a badge, a Snippet or a CompareOption, whose ::before is
//     a mark of their own): the stylesheet draws it on a surface only, so there it draws nothing.
//     Asked of the stylesheet, the one place that says what a surface is: its rule's ::before (a
//     table's, its row groups') carries --_ar-rule-drawn, which no other ::before does; a ::before
//     of the element's own (a kicker's line, a pro's check, a Compare's marker) is no rule;
//   - a tone class of a modifier (rule-info…, highlight-info…: rule.css, highlight.css) with no
//     class of that modifier: it names a colour, and draws nothing;
//   - a keyword token set to a word it does not take (--ar-quote-mark-place: middle): the style
//     queries that read it know none of it, and the component draws its default. A component
//     whose look has keyword tokens names them on its root, each with the words it takes, its
//     default first: data-ar-keywords="--ar-quote-mark-place: inline hang above behind; …"
//     (components/Quote.vue). Each is read where it computes, on the root (set by a theme, the
//     project's :root, a slide, a block around it or the element), at every pass: a word that
//     comes after the component was drawn (a class, a theme) is said then. A word is the token's
//     value as written, as a style query compares it: Hang and "hang" are not hang.
// The lint is read by eye: a finding is a slide to look at, then fix or mark as meant.
// How lines are counted: the boxes of the element's text (each line's piece of each text node)
// and of what it holds that is drawn whole (an icon, a picture, an inline-block), grouped into
// lines by height: boxes that overlap by half the shorter one's height are on one line. For
// lines and title, every line it shows (the blocks inside it too); for tight, its own flow (the
// text of a block inside it is that block's).

import { OPAQUE, named, paints } from './overflow'
import { holdsFixed } from './fixed'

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
// library that is a class, with no markup of its own to carry the attribute (a modifier of
// styles/modifiers/: a kicker), joins this selector instead, so that every deck's use of it is
// checked; and a Badge (ar-badge), so that what is said is the library's rule, not an attribute
// the deck did not write
export const NOWRAP = '[data-ar-nowrap], .ar-slide .ar-badge, .ar-slide .kicker'

export type LintKind = 'lines' | 'title' | 'tight' | 'row' | 'modifier' | 'pin' | 'unnamed' | 'qr'
export interface Lint {
  kind: LintKind
  // what it is about, in words: 'the title', 'a span.ar-badge in the body', 'a div.cols-3 in the body'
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
// inside is not: its lines are its own), or with deep, in the blocks inside too (all the lines it
// shows: a title or a marked element made of blocks). text: whether any piece is text.
function linesOf(el: Element, deep = false): { lines: Box[]; text: boolean } {
  const pieces: Box[] = []
  let text = false
  const range = document.createRange()
  const walk = (node: Element) => {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        if (!child.textContent?.trim()) continue
        range.selectNodeContents(child)
        for (const r of range.getClientRects()) {
          if (!(r.width > 0 && r.height > 0)) continue
          pieces.push({ l: r.left, t: r.top, r: r.right, b: r.bottom })
          text = true
        }
        continue
      }
      if (child.nodeType !== Node.ELEMENT_NODE) continue
      const c = child as Element
      if (c.hasAttribute('hidden')) continue
      const cs = getComputedStyle(c)
      if (!shown(cs) || cs.position === 'absolute' || cs.position === 'fixed') continue
      if (cs.display === 'inline' || cs.display === 'contents' || (deep && !c.matches(OPAQUE) && !cs.display.startsWith('inline'))) walk(c)
      else if (cs.display.startsWith('inline') || c.matches(OPAQUE)) {
        const r = c.getBoundingClientRect()
        if (r.width > 0 && r.height > 0) pieces.push({ l: r.left, t: r.top, r: r.right, b: r.bottom })
      }
      // a block inside: its own lines, not these (unless deep)
    }
  }
  walk(el)
  // top to bottom: a piece is on the line before it when they overlap by half the shorter one's
  // height, else it starts the next line
  pieces.sort((a, b) => a.t - b.t || a.l - b.l)
  const lines: Box[] = []
  for (const p of pieces) {
    const line = lines[lines.length - 1]
    if (line && Math.min(line.b, p.b) - Math.max(line.t, p.t) >= Math.min(p.b - p.t, line.b - line.t) / 2) {
      Object.assign(line, { l: Math.min(line.l, p.l), t: Math.min(line.t, p.t), r: Math.max(line.r, p.r), b: Math.max(line.b, p.b) })
    } else lines.push({ ...p })
  }
  return { lines, text }
}

// the element's content box, in viewport px (k: the canvas's scale)
function contentBox(el: Element, cs: CSSStyleDeclaration, k: number): Box {
  const r = el.getBoundingClientRect()
  const by = (side: string) => (px(cs.getPropertyValue(`border-${side}-width`)) + px(cs.getPropertyValue(`padding-${side}`))) * k
  return { l: r.left + by('left'), t: r.top + by('top'), r: r.right - by('right'), b: r.bottom - by('bottom') }
}

interface Walk { k: number; zone: Element; zoneName: string; found: Lint[]; titleLines: number }

// what an element is, for a message: the title, or a span.ar-badge in the body
const what = (el: Element, w: Walk) => (el.classList.contains('ar-title') ? 'the title' : `a ${named(el)} in ${w.zoneName}`)

/**
 * How many lines an element may be drawn on, and why, from what is said of it: its own
 * data-ar-lines (a positive whole number, as written), whether it is marked to stay on one line
 * (data-ar-nowrap, or a library class that joins NOWRAP: a badge, a kicker), whether it is the
 * slide's title, and the data-ar-title-lines of the element around it nearest to it. An explicit
 * data-ar-lines wins over everything: a badge or a kicker meant for two lines says so on itself
 * (data-ar-lines="2"), and only its line count changes, every other check still made. null:
 * nothing limits it.
 */
export function lineLimit(said: { lines: string | null; nowrap: boolean; nowrapAttribute: boolean; title: boolean; titleLines: string | null | undefined }, defaultTitleLines = TITLE_LINES): { max: number; kind: 'lines' | 'title'; why: string } | null {
  const lines = count(said.lines)
  if (lines != null) return { max: lines, kind: 'lines', why: `data-ar-lines="${lines}"` }
  if (said.nowrap) return { max: 1, kind: 'lines', why: said.nowrapAttribute ? 'data-ar-nowrap' : 'the library keeps it on one line' }
  if (said.title) return { max: count(said.titleLines) ?? defaultTitleLines, kind: 'title', why: 'a title; data-ar-title-lines changes it' }
  return null
}

function checkLines(el: Element, w: Walk) {
  const title = el.classList.contains('ar-title')
  const limit = lineLimit({
    lines: el.getAttribute('data-ar-lines'),
    nowrap: el.matches(NOWRAP),
    nowrapAttribute: el.hasAttribute('data-ar-nowrap'),
    title,
    titleLines: title ? el.closest('[data-ar-title-lines]')?.getAttribute('data-ar-title-lines') : null,
  }, w.titleLines)
  if (limit == null) return
  const n = linesOf(el, true).lines.length
  if (n <= limit.max) return
  w.found.push({ kind: limit.kind, box: what(el, w), text: `wraps onto ${n} lines (${limit.max} allowed: ${limit.why})` })
}

// Whether an element's width follows what it holds (shrink-to-fit) rather than the room around
// it: it, or a box around it up to its zone (the zone too, in its slide), is an inline-block, a float, positioned, a table's
// part, a flex item of a row that does not grow, an item of a flex column or of a grid that is not
// stretched across (align-self, justify-self). One line of text in such a box fills it whatever
// its length: no tight fit, the box would grow with it. Computed styles do not tell a width given
// by hand from one worked out (a flex item or a positioned box of a fixed width counts as sized by
// its content): a tight line there goes unsaid, rather than every badge and label being said.
function sizedByContent(el: Element, stop: Element): boolean {
  for (let e: Element | null = el; e && e !== stop; e = e.parentElement) {
    const cs = getComputedStyle(e)
    if (cs.display.startsWith('inline') || cs.display.startsWith('table') || cs.float !== 'none' || cs.position === 'absolute' || cs.position === 'fixed') return true
    const parent = e.parentElement
    if (!parent) return false
    const pcs = getComputedStyle(parent)
    if (/flex$/.test(pcs.display)) {
      if (/^row/.test(pcs.flexDirection) && !(parseFloat(cs.flexGrow) > 0)) return true
      const align = cs.alignSelf === 'auto' ? pcs.alignItems : cs.alignSelf
      if (!/^(normal|stretch)$/.test(align)) return true
    } else if (/grid$/.test(pcs.display)) {
      const justify = cs.justifySelf === 'auto' ? pcs.justifyItems : cs.justifySelf
      if (!/^(normal|stretch|legacy|auto)$/.test(justify)) return true
    }
  }
  return false
}

function checkTight(el: Element, cs: CSSStyleDeclaration, w: Walk) {
  if (!blockish(cs) || cs.display === 'table-cell' || /^(nowrap|pre)$/.test(cs.whiteSpace) || cs.getPropertyValue('text-wrap-mode') === 'nowrap') return
  const { lines, text } = linesOf(el)
  if (!lines.length || !text) return
  const box = contentBox(el, cs, w.k)
  const last = lines[lines.length - 1]
  const room = (box.r - box.l - (last.r - last.l)) / w.k
  const width = (box.r - box.l) / w.k
  // past its box: overflow's to say; one line in a box sized to its text (or as wide as its box,
  // to within SIZED_PX: a box sized to it some other way) fills it whatever its length
  if (room < -ROW_PX || (lines.length === 1 && (Math.abs(room) < SIZED_PX || sizedByContent(el, w.zone.parentElement!)))) return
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
  const cards: { el: Element; n: number; row: number }[] = []
  let n = 0
  for (const child of el.children) {
    if (child.hasAttribute('hidden')) continue
    const ccs = getComputedStyle(child)
    if (ccs.display === 'none' || ccs.position === 'absolute' || ccs.position === 'fixed') continue
    n++
    if (!shown(ccs) || child.closest('[data-ar-wrap-ok]')) continue
    // an item with a ratio of its own (a picture, aspect-ratio) is not stretched by normal
    if (!/^(auto|normal|stretch)$/.test(ccs.alignSelf) || ccs.gridTemplateRows === 'subgrid' || child.matches(OPAQUE) || ccs.aspectRatio !== 'auto' || !paints(child, ccs)) continue
    const r = child.getBoundingClientRect()
    if (!r.width || !r.height) continue
    // the row it is in: where its margin box starts as laid out (offsetTop: before any transform,
    // canvas px), the same for every child of one row
    cards.push({ el: child, n, row: (child as HTMLElement).offsetTop - px(ccs.marginTop) })
  }
  // grouped by row: margin boxes starting together
  const rows: (typeof cards)[] = []
  for (const c of cards) {
    const same = rows.find((r) => Math.abs(r[0].row - c.row) <= ROW_PX)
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
    // each child's top against the row's, and its bottom against the row's, apart: a child moved
    // (a transform) is off at both ends, a shorter one at one
    const said = sized.flatMap((c) => {
      const lower = (c.top - top) / w.k
      const higher = (bottom - c.bottom) / w.k
      const ends = [lower > ROW_PX && `starts ${Math.round(lower)}px below the row's top`, higher > ROW_PX && `ends ${Math.round(higher)}px above the row's bottom`].filter(Boolean)
      return ends.length ? [`child ${c.n} (${named(c.el)}) ${ends.join(' and ')}`] : []
    })
    if (!said.length) continue
    w.found.push({ kind: 'row', box: `a ${named(el)} in ${w.zoneName}`, text: `stretches its children to one height, but ${said.join(', ')}: their boxes do not line up` })
  }
}

// the rule's classes (styles/modifiers/rule.css), and where a table draws its rule: its row groups,
// and the rows written straight in it; a ::before is the rule's when it carries --_ar-rule-drawn
// (set by rule.css on a surface's alone: another ::before, an element's own mark, is not)
const RULES = ['rule', 'rule-start', 'rule-end', 'rule-top', 'rule-bottom']
const PIECES = ':scope > :is(thead, tbody, tfoot, tr)'
const ruled = (el: Element) => getComputedStyle(el, '::before').getPropertyValue('--_ar-rule-drawn').trim() !== ''

// the tone classes of the modifiers that have them (rule.css, highlight.css): a colour, which
// goes with a class of its modifier
const TONES = ['accent', 'neutral', 'info', 'success', 'warning', 'danger', 'important']
const TONED: { name: string; classes: string[]; tones: string[] }[] = [
  { name: 'rule', classes: RULES, tones: TONES.map((t) => `rule-${t}`) },
  { name: 'highlight', classes: ['highlight'], tones: TONES.map((t) => `highlight-${t}`) },
]
const MODIFIED = [...RULES, ...TONED.flatMap((m) => m.tones)].map((c) => `.${c}`).join(', ')

// a rule class on what draws no rule (not a surface): it is drawn nowhere; a tone class with no
// class of its modifier: a colour of nothing
function checkModifiers(el: Element, w: Walk) {
  const rules = RULES.filter((r) => el.classList.contains(r))
  if (rules.length && !(el.localName === 'table' ? [...el.querySelectorAll(PIECES)].some(ruled) : ruled(el))) {
    w.found.push({ kind: 'modifier', box: what(el, w), text: `has ${rules.join(', ')}, a rule, which is drawn on a surface only (a card, a StatCard, a Callout, a table, a block .elevated makes one; not a list item, a cell, a kicker, a badge, a Snippet or a CompareOption): here nothing is drawn (put it on the surface around it, a Stat's on its StatCard, or drop it)` })
  }
  for (const m of TONED) {
    const tones = m.tones.filter((t) => el.classList.contains(t))
    if (tones.length && !m.classes.some((c) => el.classList.contains(c))) {
      w.found.push({ kind: 'modifier', box: what(el, w), text: `has ${tones.join(', ')}, the colour of a ${m.name}, but no ${m.name}: nothing is drawn (add ${m.classes.length > 1 ? `${m.name} or a side, ${m.classes.slice(1).join(', ')}` : m.name}, or drop the colour)` })
    }
  }
}

// the components that name their keyword tokens (data-ar-keywords: "--ar-<token>: <word> <word>…;
// …", the default first): each token, as it computes on the element, one of its words or unset
const KEYWORDED = '[data-ar-keywords]'
function checkKeywords(el: Element, w: Walk) {
  const cs = getComputedStyle(el)
  for (const part of (el.getAttribute('data-ar-keywords') ?? '').split(';')) {
    const at = part.indexOf(':')
    const token = part.slice(0, at).trim()
    const words = part.slice(at + 1).trim().split(/\s+/).filter(Boolean)
    if (at < 0 || !token.startsWith('--') || !words.length) continue
    const word = cs.getPropertyValue(token).trim()
    if (word && !words.includes(word)) {
      w.found.push({ kind: 'modifier', box: what(el, w), text: `has ${token}: ${word}, none of the words it takes (${words.join(', ')}): it is drawn ${words[0]}, its default (write one of them, or drop it)` })
    }
  }
}

// the surface around an element: the nearest element that names itself one (--_ar-surface, on
// itself alone), or null
function surfaceOf(el: Element): Element | null {
  for (let e = el.parentElement; e; e = e.parentElement) {
    if (getComputedStyle(e).getPropertyValue('--_ar-surface').trim()) return e
  }
  return null
}

// a pinned Badge not on its surface's edge: no surface around it, another box its containing
// block, a surface that clips it, or a table's edge on its caption's side
function checkPin(el: Element, cs: CSSStyleDeclaration, w: Walk) {
  if (!el.classList.contains('ar-badge-pin')) return
  const surface = surfaceOf(el)
  if (!surface) {
    w.found.push({ kind: 'pin', box: what(el, w), text: 'is pinned, but in no surface (a Card, a StatCard, a Callout, a table, a block .elevated makes one): it is drawn where it is written (write it in the surface it belongs to)' })
    return
  }
  if (cs.position !== 'fixed') {
    w.found.push({ kind: 'pin', box: what(el, w), text: `is pinned, but a position of the deck's or the theme's on it (${cs.position}) takes it off its surface's edge (drop that position)` })
    return
  }
  // the box it is placed against: the first around it, up to its surface, that holds what is fixed
  let box: Element | null = null
  for (let e = el.parentElement; e; e = e.parentElement) {
    if (holdsFixed(getComputedStyle(e))) { box = e; break }
    if (e === surface) break
  }
  if (box !== surface) {
    w.found.push({ kind: 'pin', box: what(el, w), text: box
      ? `is pinned, but to a ${named(box)} between it and its surface (a ${named(surface)}), not to that surface's edge: a box transformed, filtered or contained (a Snippet is: a size container) is the one a pin is placed against (write it outside that box)`
      : `is pinned, but its surface (a ${named(surface)}) is not the box it is placed against: a translate: none of the deck's or the theme's on it undoes the translate that makes it one (drop it, or use another value)` })
    return
  }
  const scs = getComputedStyle(surface)
  if (scs.overflowX !== 'visible' || scs.overflowY !== 'visible') {
    w.found.push({ kind: 'pin', box: what(el, w), text: `is pinned on a ${named(surface)} that clips what overflows it (overflow: ${scs.overflowX} ${scs.overflowY}, a rule of the deck's or the theme's: a pin makes its surface's overflow visible, under any class of the deck's), so the half of the badge outside its edge is cut (drop that overflow, or the pin)` })
    return
  }
  const caption = surface instanceof HTMLTableElement ? surface.caption : null
  if (!caption) return
  const ccs = getComputedStyle(caption)
  if (!shown(ccs)) return
  const below = /bottom|end/.test(ccs.captionSide)
  const r = el.getBoundingClientRect()
  const t = surface.getBoundingClientRect()
  const middle = r.top + r.height / 2
  if (below ? middle > t.top + t.height / 2 : middle < t.top + t.height / 2) {
    w.found.push({ kind: 'pin', box: what(el, w), text: `is pinned to the ${below ? 'bottom' : 'top'} edge of a table with its caption on that side: a table's box holds its caption, so it sits on the caption, not on the rows (pin it to the other edge, or write the source outside the table)` })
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
    checkPin(child, cs, w)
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
    const w: Walk = { k, zone, zoneName: zoneName(zone), found, titleLines: TITLE_LINES }
    checkLines(zone, w)
    checkTight(zone, zcs, w)
    checkRow(zone, zcs, w)
    walk(zone, w)
  }
  return found
}

// whether an element is drawn, as far as a modifier goes: not hidden, nor inside what is (display
// none, visibility hidden, transparent: a step still to come)
const visible = (el: Element) => !el.closest('[hidden]') && (typeof el.checkVisibility === 'function'
  ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  : el.getClientRects().length > 0 && shown(getComputedStyle(el)))

/**
 * What the modifier lint finds on the slide (its section), as laid out now: [] when nothing. Every
 * element in its zones with a modifier's class, or that names its keyword tokens, that shows is
 * asked, data-ar-wrap-ok or not, in a Snippet or a picture too (the element that has the class).
 */
export function lintModifiers(slide: HTMLElement): Lint[] {
  if (!slide.offsetWidth) return []
  const found: Lint[] = []
  for (const zone of slide.querySelectorAll(ZONES)) {
    if (!shown(getComputedStyle(zone))) continue
    const w: Walk = { k: 1, zone, zoneName: zoneName(zone), found, titleLines: TITLE_LINES }
    for (const el of zone.querySelectorAll(MODIFIED)) if (visible(el)) checkModifiers(el, w)
    for (const el of zone.querySelectorAll(KEYWORDED)) if (visible(el)) checkKeywords(el, w)
  }
  return found
}

// The picture lint. A component whose picture can identify someone marks itself data-ar-unnamed
// when nothing says who (no name, no alt: components/Avatar.vue); shown, it is said, once per zone
// with how many there are. alt="" is the way to say a picture is decoration, and is not marked; an
// alt of blanks alone (alt=" ") says nothing, and is. data-ar-wrap-ok, which is about wrapping,
// does not silence it. The slide's watch says it again when the mark comes or goes (an alt bound
// to state: composables/useOverflow.ts observes data-ar-unnamed).
const UNNAMED = '[data-ar-unnamed]'

/**
 * What the picture lint finds on the slide (its section), as laid out now: [] when nothing. Every
 * element marked data-ar-unnamed that shows in its zones, in a thumbnail of another slide too.
 */
export function lintPictures(slide: HTMLElement): Lint[] {
  if (!slide.offsetWidth) return []
  const found: Lint[] = []
  for (const zone of slide.querySelectorAll(ZONES)) {
    if (!shown(getComputedStyle(zone))) continue
    const marked = [...zone.querySelectorAll(UNNAMED)].filter(visible)
    if (!marked.length) continue
    const kinds = [...new Set(marked.map((el) => named(el)))].join(', ')
    const many = marked.length > 1
    found.push({ kind: 'unnamed', box: many ? `${marked.length} pictures in ${zoneName(zone)} (${kinds})` : `a picture in ${zoneName(zone)} (${kinds})`, text: `${many ? 'have' : 'has'} no name and no alt: a screen reader passes ${many ? 'them' : 'it'} by, as decoration (give ${many ? 'each' : 'it'} alt="…", who it is, or alt="" where it is decoration)` })
  }
  return found
}

// ---- the QR lint: a Qr (components/Qr.vue) a camera may not read. Its rules come with the QR
// (components/qr/lint.ts, in the chunk a deck fetches when it draws one: a deck without a QR carries
// none of them), registered when that chunk loads (registerQrLint); here, the channel: every Qr
// that shows in the slide's zones, data-ar-wrap-ok or not (that is about text), asked in the
// slide's own terms (its canvas, its scale), each finding of kind qr. A Qr in a slide drawn inside
// this one (a thumbnail) is that slide's.

/** Where a Qr is, for its rules: the canvas's scale (viewport px a canvas px), the canvas's size and
 *  the zone it is in, in words. */
export interface QrPlace { k: number; canvas: { w: number; h: number }; zoneName: string }
/** A Qr's rules: what they find on one, each finding in words ({ box, text }). */
export type QrRules = (qr: HTMLElement, at: QrPlace) => { box: string; text: string }[]
let qrRules: QrRules | null = null
/** Registers the QR's rules (components/qr/lint.ts does, as its chunk loads). */
export const registerQrLint = (rules: QrRules) => { qrRules = rules }

/**
 * What the QR lint finds on the slide (its section), as drawn now: [] when nothing, or when no QR's
 * code has loaded (no QR drawn, nothing to ask). Every Qr in its zones that shows is asked,
 * data-ar-wrap-ok or not.
 */
export function lintQr(slide: HTMLElement): Lint[] {
  if (!qrRules || !slide.offsetWidth) return []
  const k = slide.getBoundingClientRect().width / slide.offsetWidth || 1
  const canvas = { w: slide.offsetWidth, h: slide.offsetHeight }
  const found: Lint[] = []
  for (const zone of slide.querySelectorAll(ZONES)) {
    if (!shown(getComputedStyle(zone))) continue
    const zn = zoneName(zone)
    for (const el of zone.querySelectorAll<HTMLElement>('.ar-qr')) {
      if (el.closest('.ar-slide') !== slide || !visible(el)) continue
      for (const f of qrRules(el, { k, canvas, zoneName: zn })) found.push({ kind: 'qr', ...f })
    }
  }
  return found
}

/**
 * The findings in words, one part per finding (split by ;): "the title wraps onto 3 lines (2
 * allowed: a title; data-ar-title-lines changes it); a p in the body fills its line to within
 * 2.5px of its box: another font or engine may wrap it (fragile)".
 */
export const describeLint = (found: readonly Lint[]) => found.map((f) => `${f.box} ${f.text}`).join('; ')

/** What to do about the layout lint's findings, said once after them (a modifier's says its own). */
export const LINT_FIX = 'Fix the slide (shorter text, more room, a smaller size), or, if it is meant, mark it data-ar-wrap-ok'
