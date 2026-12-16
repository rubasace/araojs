<!-- A quotation, big, bold and centred between its marks, its author under it, small and muted. A
     block, in any layout; a quote that is the slide is a centred slide with a Quote in it:
       Slide(align="center")
         Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.
     Its content is the default slot: the quote's words (a sentence, or paragraphs). Its props:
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
     is set. A word none of them knows draws the default, and in development warns.
     The author template, when it writes something, is the author instead of the prop (as an
     Img's caption template): an Avatar there (inline or stacked) is the author with its picture,
     without the dash; anything else, as it is written.
       Quote Simplicity is prerequisite for reliability.
         template(#author)
           Avatar(inline file="people/ana.svg" name="Ana García" role="Staff engineer · Acme") -->
<template>
  <div ref="root" class="ar-quote">
    <div class="ar-quote-place">
      <figure class="ar-quote-box">
        <blockquote class="ar-quote-text"><span class="ar-quote-mark" aria-hidden="true" data-ar-bleed v-if="sign"><span class="ar-quote-glyph">{{ sign }}</span></span><slot /><span class="ar-quote-close" aria-hidden="true" data-ar-bleed v-if="closing"><span class="ar-quote-glyph">{{ closing }}</span></span></blockquote>
        <figcaption class="ar-quote-author" v-if="written() || author"><slot v-if="written()" name="author" /><template v-else>{{ author }}</template></figcaption>
      </figure>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Comment, Fragment, Text, computed, onMounted, ref, useSlots, type VNode } from 'vue'
import { warnOnce as warn } from './warn-once'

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

const sign = computed(() => {
  const mark = props.mark.trim()
  return mark && mark !== 'none' ? mark : null
})
// the closing mark, the opening one's pair (not drawn where --ar-quote-marks is open)
const PAIRS: Record<string, string> = { '“': '”', '„': '“', '«': '»', '»': '«', '‘': '’', '‚': '‘', '‹': '›', '「': '」', '『': '』' }
const closing = computed(() => (sign.value ? PAIRS[sign.value] ?? sign.value : null))

// in development (once per page): a keyword token that names none of its words, which draws the
// default (the first)
const root = ref<HTMLElement | null>(null)
const KEYWORDS: Record<string, readonly string[]> = {
  'align': ['center', 'start'],
  'author-align': ['center', 'start', 'end'],
  'mark-place': ['inline', 'hang', 'above', 'behind'],
  'marks': ['both', 'open'],
}
if (import.meta.env.DEV) onMounted(() => {
  if (!root.value) return
  const cs = getComputedStyle(root.value)
  for (const [token, known] of Object.entries(KEYWORDS)) {
    const word = cs.getPropertyValue(`--_ar-quote-${token}`).trim()
    if (word && !known.includes(word)) warn(`Quote: --ar-quote-${token}: ${word} is none of ${known.join(', ')}: it is drawn ${known[0]}`)
  }
})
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
   without style queries, draws them */
.ar-slide .ar-quote { margin: 0; }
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
   last, so that the marks open the first and close the last as they do a sentence */
.ar-slide .ar-quote-text > p { display: inline; margin: 0; }
.ar-slide .ar-quote-text > p + p::before { content: ""; display: block; height: .4em; }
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
   the words' size. They are decoration (data-ar-bleed: what does not fit never counts them).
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
   (text-box), so its top meets the words' cap height */
@container style(--_ar-quote-mark-place: hang) {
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
@container style(--_ar-quote-mark-place: hang) and style(--_ar-quote-marks: open) and style(--_ar-quote-align: start) {
  .ar-slide .ar-quote-box:has(.ar-quote-mark) { padding-inline-end: 0; }
}

/* above: the opening mark on a line of its own over the first one, aligned as the lines are (its
   box trimmed to the glyph's cap height and its text edge, so it ends above the words); the
   closing one under the last line, in the middle (at the end where the lines start on one edge),
   its box trimmed to its cap height and the room under its ink taken back (-.4 of it), inside its
   anchor (a flow-root: the negative margin never reaches past the quote, its box under the
   author's) */
@container style(--_ar-quote-mark-place: above) {
  .ar-slide .ar-quote-box { --_ar-quote-mark-size: var(--ar-quote-mark-size, 3); }
  .ar-slide .ar-quote-mark,
  .ar-slide .ar-quote-close { display: block; font-weight: normal; }
  .ar-slide .ar-quote-mark { margin-bottom: .1em; }
  .ar-slide .ar-quote-close { display: flow-root; margin-top: .25em; text-align: center; }
  .ar-slide .ar-quote-glyph { display: block; text-box: trim-both cap text; }
  .ar-slide .ar-quote-close > .ar-quote-glyph { text-box: trim-both cap alphabetic; margin-bottom: -.4em; }
}
@container style(--_ar-quote-mark-place: above) and style(--_ar-quote-align: start) {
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

/* open: the opening mark alone (last, so that it wins over a place's closing mark) */
@container style(--_ar-quote-marks: open) {
  .ar-slide .ar-quote-close { display: none; }
}
</style>
