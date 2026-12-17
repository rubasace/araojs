<!-- A quotation, big, bold and centred between its marks, its author under it, small and muted. A
     block, in any layout; a quote that is the slide is a centred slide with a Quote in it:
       Slide(align="center")
         Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.
     Its content is the default slot: the quote's words (a sentence, or paragraphs; a list, a
     heading, code or a picture too: then its marks stand above and under them). Its props:
       author   who said it, under the quote, after a dash (none by default)
       mark     its decorative mark ("“" by default: mark="«" another; none for none); the
                closing one is its pair (” for “, » for «; a mark with no pair, itself)
     A figure: the quote a blockquote, its author the figure's figcaption, so a screen reader reads
     the quote and then who said it. The marks are drawn (aria-hidden: a screen reader reads the
     words alone). The block or the slide it is in places its box, as wide as its content: at the
     start of a slide aligned at the start, in the middle of a centred one, at the end (the text
     alignment around it). Sizes from the title's token: Slide(fit) and the scales shrink it as
     they shrink the title. The same on any slide.
     Its look is tokens (tokens.css), no prop: where its lines and its author align, where its
     marks sit (inline, hang, above, behind), both marks or the opening one, their size and their
     colour, the words' weight. The default is a keynote's: centred and bold, both marks set in
     the words, in the accent. A theme, the project's :root, a slide, a block around it or the
     Quote itself (its style, a class of the deck's) sets them; the keywords are read by CSS
     style queries (@container style(…), below), so a token takes effect wherever and whenever it
     is set. A word none of them knows draws the default, and the lint says so (a modifier
     warning, core/lint.ts: data-ar-keywords on its root names them and their words).
     The author template, when it writes something, is the author instead of the prop (as an
     Img's caption template): an Avatar there (inline or stacked) is the author with its picture,
     without the dash; anything else, as it is written.
       Quote Simplicity is prerequisite for reliability.
         template(#author)
           Avatar(inline file="people/ana.svg" name="Ana García" role="Staff engineer · Acme") -->
<template>
  <div class="ar-quote" :data-ar-keywords="KEYWORDS">
    <div class="ar-quote-place">
      <figure class="ar-quote-box">
        <blockquote class="ar-quote-text"><span class="ar-quote-mark" aria-hidden="true" v-if="sign"><span class="ar-quote-glyph" :data-ar-ornament="owner">{{ sign }}</span></span><VNodes :nodes="words()" /><span class="ar-quote-close" aria-hidden="true" v-if="closing"><span class="ar-quote-glyph" :data-ar-ornament="owner">{{ closing }}</span></span></blockquote>
        <figcaption class="ar-quote-author" v-if="written() || author"><slot v-if="written()" name="author" /><template v-else>{{ author }}</template></figcaption>
      </figure>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Comment, Fragment, Text, cloneVNode, computed, createTextVNode, useId, useSlots, type FunctionalComponent, type VNode } from 'vue'

defineOptions({ name: 'Quote' })

const props = defineProps({
  // who said it, under the quote
  author: String,
  // the decorative mark; none for none
  mark: { type: String, default: '“' },
})

// the author template, when it writes something (Img.vue's caption template, the same rule)
const slots = useSlots()
const blank = (nodes: VNode[]): boolean => nodes.every((n) =>
  n.type === Comment || (n.type === Text && !String(n.children ?? '').trim())
  || (n.type === Fragment && Array.isArray(n.children) && blank(n.children as VNode[])))
const written = () => {
  const nodes = slots.author?.() as VNode[] | undefined
  return !!nodes && !blank(nodes)
}

// The words, the blanks at their two ends taken off. An HTML template's "<Quote>", a line break,
// the words, a line break, "</Quote>" reaches the slot as " Words. " (Vue keeps a space at each
// end), which would set a space between a mark and its word, and let the closing mark wrap alone
// onto a line of its own. Taken off the first text and the last, inside the fragment, the p or
// the element set in a line (an em, a strong…) they start or end in: never inside a pre, code or
// a component, whose blanks are theirs. A blank: what a template's layout leaves (a space, a tab,
// a line break: HTML's ASCII whitespace), never a space written on purpose (&nbsp;, a thin
// space…), which stays. (Slide.vue's VNodes, the same way of drawing them.)
const VNodes: FunctionalComponent<{ nodes: VNode[] }> = (p) => p.nodes
const OPEN = /^(p|a|abbr|b|bdi|bdo|cite|data|dfn|em|i|mark|q|s|small|span|strong|sub|sup|time|u)$/
// a node changed here is diffed whole (PatchFlags.BAIL: Vue drops its dynamic children), not by
// what its template marked dynamic
const BAIL = -2
const BLANKS = { start: /^[\t\n\f\r ]+/, end: /[\t\n\f\r ]+$/, none: /^[\t\n\f\r ]*$/ }
const unblank = (text: string, end: boolean) => text.replace(end ? BLANKS.end : BLANKS.start, '')
function trimmed(nodes: VNode[], end: boolean): VNode[] {
  const out = nodes.slice()
  for (let k = 0; k < out.length; k++) {
    const i = end ? out.length - 1 - k : k
    const n = out[i]
    if (n.type === Comment) continue
    if (n.type === Text) {
      const text = String(n.children ?? '')
      out[i] = createTextVNode(unblank(text, end))
      if (!BLANKS.none.test(text)) return out
      continue
    }
    if (n.type !== Fragment && !(typeof n.type === 'string' && OPEN.test(n.type))) return out
    const c = cloneVNode(n)
    if (typeof n.children === 'string') c.children = unblank(n.children, end)
    else if (Array.isArray(n.children)) c.children = trimmed(n.children as VNode[], end)
    else return out
    c.patchFlag = BAIL
    out[i] = c
    return out
  }
  return out
}
const words = () => trimmed(trimmed(slots.default?.() ?? [], false), true)

// its ornaments' component (data-ar-ornament: core/overflow.ts says its two marks' cut once a side)
const owner = useId()

const sign = computed(() => {
  const mark = props.mark.trim()
  return mark && mark !== 'none' ? mark : null
})
// the closing mark, the opening one's pair (not drawn where --ar-quote-marks is open)
const PAIRS: Record<string, string> = { '“': '”', '„': '“', '«': '»', '»': '«', '‘': '’', '‚': '‘', '‹': '›', '「': '」', '『': '』' }
const closing = computed(() => (sign.value ? PAIRS[sign.value] ?? sign.value : null))

// its keyword tokens and the words each takes, its default first, as the style queries below read
// them: named on its root for the modifier lint (core/lint.ts), which says a word none of them is,
// one that draws the default, wherever and whenever it is set
const KEYWORDS = '--ar-quote-align: center start; --ar-quote-author-align: center start end; --ar-quote-mark-place: inline hang above behind; --ar-quote-marks: both open'
</script>

<style>
/* Its look, in any slide. Its tokens (tokens.css), each with its default, set by a theme, the
   project's :root, a slide or the Quote in its style:
     --ar-quote-size          the quote's size (0.8x --ar-title)
     --ar-quote-mark-color    its marks (--ar-accent-color)
     --ar-quote-author-color  its author (--ar-muted-color)
     --ar-quote-align, -author-align, -mark-place, -marks, -mark-size, -weight: its look (a
                              keynote's: center, center, inline, both, by its place, 700)
   Its author is small (--ar-text-small) and upright, after a dash. (0,2,0) under .ar-slide: a
   theme's or a deck's rule as specific, loaded after this file, wins.
   Its box (ar-quote-box) is a line's inline-block, as wide as its content (never wider than the
   block), so the text alignment around it places it (start, center, end: a slide's align, a
   .center block, a card's); inside it, its lines and its author align as their tokens say, the
   quote at most 24em of its own text wide. The box sits on a line of its own (ar-quote-place, a
   block as wide as the root, from its top: vertical-align: top, no room under it), so that a
   root a layout lays out as a flex column (a side of split) still places it by the text
   alignment, never stretched across.
   The keyword tokens are read by style queries: every element is a style container, so a rule in
   @container style(--_ar-quote-mark-place: behind) applies to an element whose parent computes
   that value, which every part of the Quote inherits from its root (tokens.css). The rules outside
   any query are the default's (centred, inline, both): a word no query knows, or a browser
   without style queries, draws them.
   What its words are is read the same way, from --_ar-quote-flow on its root: lines (text,
   paragraphs, what is set in a line: a strong, an em, a link, code, an icon…), or blocks when
   they hold anything else (a list, a heading, a pre, an Img, a div), which no line opens or
   closes (below). Read from the tags of the words' own children, not from how they are drawn: a
   span drawn as a block is lines (its marks set around it as text), a component set in a line
   that draws a div is blocks (its marks above and under it) */
.ar-slide .ar-quote { margin: 0; --_ar-quote-flow: lines; }
.ar-slide .ar-quote:has(> .ar-quote-place > .ar-quote-box > .ar-quote-text > :not(p, .ar-quote-mark, .ar-quote-close, a, abbr, b, bdi, bdo, br, cite, code, data, dfn, em, i, img, kbd, mark, q, s, samp, small, span, strong, sub, sup, svg, time, u, var, wbr)) {
  --_ar-quote-flow: blocks;
}
.ar-slide .ar-quote-place { display: block; min-width: 0; }
.ar-slide .ar-quote-box {
  /* the marks' size, times the words': by their place unless --ar-quote-mark-size is set */
  --_ar-quote-mark-size: var(--ar-quote-mark-size, 1);
  display: inline-block; vertical-align: top;
  max-width: 100%; box-sizing: border-box;
  margin: 0;
  text-align: center;
}
.ar-slide .ar-quote-text {
  position: relative; isolation: isolate;
  max-width: 24em;
  margin: 0 auto .6em;
  font-family: var(--ar-font-heading, inherit);
  font-size: var(--_ar-quote-size);
  font-weight: var(--_ar-quote-weight);
  line-height: 1.2;
  text-wrap: balance;
}
.ar-slide .ar-quote-text:last-child { margin-bottom: 0; }
/* its lines at the start: from one edge, the last ones not evened out (pretty, not balance) */
@container style(--_ar-quote-align: start) {
  .ar-slide .ar-quote-box { text-align: start; }
  .ar-slide .ar-quote-text { text-wrap: pretty; }
}
/* its paragraphs (a p or two): runs of its lines, each from a line of its own a little under the
   last, so that the marks open the first and close the last as they do a sentence (an inline
   box: its margins, a slide's paragraph's, take no room). Among blocks, blocks, as on any slide.
   Its first block (after the opening mark) with no room over it, its last (before the closing
   mark) none under it: the marks keep their own gap to the words, whatever the words are (the
   marks themselves left out: around text alone, the one is the other's neighbour) */
.ar-slide .ar-quote-text > p { display: inline; }
.ar-slide .ar-quote-text > p + p::before { content: ""; display: block; height: .4em; }
@container style(--_ar-quote-flow: blocks) {
  .ar-slide .ar-quote-text > p { display: block; }
  .ar-slide .ar-quote-text > p + p::before { content: none; }
}
.ar-slide .ar-quote-text > :not(.ar-quote-mark, .ar-quote-close):is(:first-child, .ar-quote-mark + *) { margin-top: 0; }
.ar-slide .ar-quote-text > :not(.ar-quote-mark, .ar-quote-close):is(:last-child, :has(+ .ar-quote-close)) { margin-bottom: 0; }
.ar-slide .ar-quote-author {
  margin: 0;
  font-size: var(--ar-text-small);
  font-style: normal;
  text-align: center;
  color: var(--_ar-quote-author-color);
}
.ar-slide .ar-quote-author::before { content: "\2014\00A0"; }
@container style(--_ar-quote-author-align: start) {
  .ar-slide .ar-quote-author { text-align: start; }
}
@container style(--_ar-quote-author-align: end) {
  .ar-slide .ar-quote-author { text-align: end; }
}
/* an Avatar as its author: without the dash, a little further from the quote */
.ar-slide .ar-quote-author:has(> .ar-avatar)::before { content: none; }
.ar-slide .ar-quote-author:has(> .ar-avatar) { margin-top: .9em; }

/* the marks. Each is an anchor in the words (the opening one before the first word, the closing
   one after the last) with its glyph in it, in the marks' colour, --_ar-quote-mark-size times
   the words' size. In the flow (inline, above), what does not fit counts them as the words; a
   glyph placed out of it (hang, behind) is an ornament (data-ar-ornament, core/overflow.ts): it
   counts where it is cut off, past the slide's edge, never in the room kept for it.
   inline (the default): set in the words, as text, at their size and weight */
.ar-slide .ar-quote-mark,
.ar-slide .ar-quote-close { color: var(--_ar-quote-mark-color); }
.ar-slide .ar-quote-glyph {
  font-size: calc(var(--_ar-quote-mark-size) * 1em);
  line-height: 1;
  white-space: nowrap;
}

/* hang: each anchor of no width and its glyph drawn from it, so a mark never moves a word or
   makes a line taller: the opening one out of the line, at the start of the first one (its top on
   the words' cap height), the closing one after the last word. The box keeps room for them (its
   padding: .7 of the glyph, a monospace glyph and its gap, the widest), at its end too unless the
   lines start on one edge after a single mark. The glyph's offsets are in the words' em (its own
   over --_ar-quote-mark-size), whatever its size; its box trimmed to its cap height and baseline
   (text-box), so its top meets the words' cap height. The room is a single glyph's: a mark of
   more characters (mark="<<") reaches past the box, over what is beside it. Words that are blocks
   have no first line to hang from: their marks stand above and under them (above's, below) */
@container style(--_ar-quote-mark-place: hang) and (not style(--_ar-quote-flow: blocks)) {
  .ar-slide .ar-quote-box { --_ar-quote-mark-size: var(--ar-quote-mark-size, 2.2); }
  .ar-slide .ar-quote-box:has(.ar-quote-mark) {
    padding-inline: calc(var(--_ar-quote-size) * var(--_ar-quote-mark-size) * .7);
  }
  .ar-slide .ar-quote-mark,
  .ar-slide .ar-quote-close { position: relative; display: inline-block; width: 0; font-weight: normal; }
  .ar-slide .ar-quote-glyph {
    position: absolute; top: calc(-.72em / var(--_ar-quote-mark-size));
    text-box: trim-both cap alphabetic;
  }
  .ar-slide .ar-quote-mark > .ar-quote-glyph { inset-inline-end: calc(.1em / var(--_ar-quote-mark-size)); }
  .ar-slide .ar-quote-close > .ar-quote-glyph { inset-inline-start: calc(.06em / var(--_ar-quote-mark-size)); }
}
@container style(--_ar-quote-mark-place: hang) and style(--_ar-quote-marks: open) and style(--_ar-quote-align: start) and (not style(--_ar-quote-flow: blocks)) {
  .ar-slide .ar-quote-box:has(.ar-quote-mark) { padding-inline-end: 0; }
}

/* above: the opening mark on a line of its own over the first one, aligned as the lines are (its
   box trimmed to the glyph's cap height and its text edge, so it ends above the words); the
   closing one under the last line, in the middle (at the end where the lines start on one edge),
   its box from its cap height as tall as its ink (.3 of it: a mark's ink is at its top), the room
   under it given to the author. Both in the flow: what does not fit counts their boxes (a box
   trimmed to its text is measured by it: core/overflow.ts). Words that are blocks (a list, a
   heading, code, a picture) get these marks whatever the place, but behind */
@container style(--_ar-quote-mark-place: above) or (style(--_ar-quote-flow: blocks) and (not style(--_ar-quote-mark-place: behind))) {
  .ar-slide .ar-quote-box { --_ar-quote-mark-size: var(--ar-quote-mark-size, 3); }
  .ar-slide .ar-quote-mark,
  .ar-slide .ar-quote-close { display: block; font-weight: normal; }
  .ar-slide .ar-quote-mark { margin-bottom: .1em; }
  .ar-slide .ar-quote-close { margin-top: .25em; text-align: center; }
  .ar-slide .ar-quote-glyph { display: block; text-box: trim-both cap text; }
  .ar-slide .ar-quote-close > .ar-quote-glyph { height: .3em; text-box: trim-start cap text; }
}
@container (style(--_ar-quote-mark-place: above) or (style(--_ar-quote-flow: blocks) and (not style(--_ar-quote-mark-place: behind)))) and style(--_ar-quote-align: start) {
  .ar-slide .ar-quote-close { text-align: end; }
}

/* behind: a watermark, the glyph large and faint (the marks' colour at 18 %) under the start of
   the first line (and the end of the last one), behind the words, which keep their contrast;
   drawn from anchors of no width, as hang's; the box keeps .45 of the quote's size on each side,
   where the glyph passes the words */
@container style(--_ar-quote-mark-place: behind) {
  .ar-slide .ar-quote-box { --_ar-quote-mark-size: var(--ar-quote-mark-size, 7); }
  .ar-slide .ar-quote-box:has(.ar-quote-mark) { padding-inline: calc(var(--_ar-quote-size) * .45); }
  .ar-slide .ar-quote-mark,
  .ar-slide .ar-quote-close { position: relative; display: inline-block; width: 0; font-weight: normal; }
  .ar-slide .ar-quote-glyph {
    position: absolute; z-index: -1; top: calc(-1.6em / var(--_ar-quote-mark-size));
    text-box: trim-both cap alphabetic;
    color: color-mix(in srgb, var(--_ar-quote-mark-color) 18%, transparent);
  }
  .ar-slide .ar-quote-mark > .ar-quote-glyph { inset-inline-start: calc(-.4em / var(--_ar-quote-mark-size)); }
  .ar-slide .ar-quote-close > .ar-quote-glyph { inset-inline-end: calc(-.4em / var(--_ar-quote-mark-size)); }
}
/* behind, words that are blocks: each anchor a block of no height, the opening one over the first
   block, the closing one under the last, the glyph drawn from it as from the words' first and last
   line (from a block's edge, not a line's baseline: a line's height higher) */
@container style(--_ar-quote-mark-place: behind) and style(--_ar-quote-flow: blocks) {
  .ar-slide .ar-quote-mark,
  .ar-slide .ar-quote-close { display: block; width: auto; height: 0; }
  .ar-slide .ar-quote-mark > .ar-quote-glyph { top: calc(-.65em / var(--_ar-quote-mark-size)); }
  .ar-slide .ar-quote-close > .ar-quote-glyph { top: calc(-1.9em / var(--_ar-quote-mark-size)); }
}

/* open: the opening mark alone (last, so that it wins over a place's closing mark) */
@container style(--_ar-quote-marks: open) {
  .ar-slide .ar-quote-close { display: none; }
}
</style>
