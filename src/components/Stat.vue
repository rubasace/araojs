<!-- A key figure: a number set big, what it is under it, and how it changed. One block, in any
     slide; a row of them in columns (.cols, .cols-3: the figures and the labels on one line), as
     the blocks of a grid, on a side of split, alone in a centred slide. It never draws a box: on
     a card, StatCard (StatCard.vue: a .card with a Stat in it), or a Stat in a .card.
       Stat(value="98.6%" label="Uptime" delta="+0.4 pt")
       Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down")
       StatCard(value="€1.2M" label="Saved this year") Finance, Q3 report
     Its parts, in this order, each a class of its own (hooks for a theme's or a deck's CSS):
       ar-stat-value     the figure (value), in the heading font, bold, with tabular figures; its
                         unit after it, smaller (ar-stat-unit). One line: data-ar-nowrap, so the
                         layout lint (core/lint.ts) says when it wraps
       ar-stat-label     what it is (label)
       ar-stat-delta     how it changed (delta), a pill of its colour under the label (or where
                         --ar-stat-delta-place, or the place prop, puts it), in a row of its own
                         (ar-stat-delta-row): its text as written (the sign is what a
                         screen reader and the PDF's text say), after a mark drawn in CSS
                         (ar-stat-mark, aria-hidden: decorative) for its trend, ar-stat-up,
                         ar-stat-down or ar-stat-flat on it; and its tone, ar-stat-good,
                         ar-stat-bad or ar-stat-neutral, which is its colour
       ar-stat-caption   the default slot: a source, a period, a footnote (small, muted)
     The trend is the delta's sign unless trend says (+ up; −, - or – down; ± flat; no sign, none);
     a delta given as a number is written with its sign (:delta="12" is +12; 0 has none). The tone
     follows from the trend and good: a trend the way good says is good, the other way bad; flat,
     none, or good="none", neutral. A hyphen starting the value or the delta, before a figure or a
     currency sign, is drawn as a minus sign (−42 %, −€3); before a word (-n/a) it stays a hyphen,
     and is no sign.
     place="below|top-end|bottom-end" sets --ar-stat-delta-place on it, nothing else (the same as
     style="--ar-stat-delta-place: top-end").
     A class on it: rule, rule-top (or another side, utilities.css, Rules) a line along that side,
     in --ar-stat-rule-color. In development it warns about a trend, a good or a place it does not
     know, about a delta whose sign does not say its trend: none (the mark alone would show it, in
     no text) or another one (+ or − with trend="flat" too), and about .card or .elevated on it (a
     box: StatCard). -->
<template>
  <div class="ar-stat" :style="place ? { '--ar-stat-delta-place': place } : undefined">
    <div class="ar-stat-figure">
      <div class="ar-stat-value" data-ar-nowrap>{{ minus(text(value)) }}<span class="ar-stat-unit" v-if="unit">{{ unit }}</span></div>
      <div class="ar-stat-delta-row" v-if="hasDelta"><span :class="['ar-stat-delta', `ar-stat-${tone}`, direction && `ar-stat-${direction}`]"><span class="ar-stat-mark" v-if="direction" aria-hidden="true"></span>{{ change }}</span></div>
    </div>
    <div class="ar-stat-label" v-if="label">{{ label }}</div>
    <div class="ar-stat-caption" v-if="$slots.default"><slot /></div>
  </div>
</template>

<script lang="ts">
// said once per page in development, whichever Stat says it: the presenter view and the export
// draw each slide again (one Stat each), and each would say it again
const said = new Set<string>()
const warn = (message: string) => {
  if (said.has(message)) return
  said.add(message)
  console.warn(`[arao] ${message}`)
}
</script>

<script setup lang="ts">
import { computed, normalizeClass, useAttrs, watchEffect } from 'vue'
import { statProps, type Trend } from './stat-props'

defineOptions({ name: 'Stat' })

const TRENDS: readonly string[] = ['up', 'down', 'flat', 'none']
const GOODS: readonly string[] = ['up', 'down', 'none']
const PLACES: readonly string[] = ['below', 'top-end', 'bottom-end']

const props = defineProps(statProps)
const attrs = useAttrs()

const text = (v: string | number | undefined) => (v == null ? '' : String(v))
// a hyphen-minus starting it, before a figure (or a currency sign and a figure), is a minus sign,
// as a figure is set (−42, −€3; not -42, -€3); before a word (-n/a) it stays a hyphen
const minus = (v: string) => v.replace(/^(\s*)-(?=\s*\p{Sc}?\s*[\d.,])/u, '$1−')
// the trend its sign says: + up; −, - or – down; ± flat; none without a sign. Read after minus()
// (a hyphen still there is before a word, -n/a: no sign)
const signed = (v: string): Trend | null => {
  const c = v.trimStart()[0]
  return c === '+' ? 'up' : c === '−' || c === '–' ? 'down' : c === '±' ? 'flat' : null
}

// the delta as drawn (its hyphen a minus); a number with the sign a change is written with (12
// is +12; 0 has none)
const change = computed(() => minus(typeof props.delta === 'number' && props.delta > 0 ? `+${props.delta}` : text(props.delta)))
const hasDelta = computed(() => change.value.trim() !== '')
const sign = computed(() => signed(change.value))
const trend = computed(() => (props.trend && TRENDS.includes(props.trend) ? props.trend : null))
// the mark drawn: the trend given, else the sign's
const direction = computed(() => {
  const t = trend.value ?? sign.value
  return t === 'none' ? null : t
})
const better = computed(() => (GOODS.includes(props.good) ? props.good : 'up'))
const tone = computed(() => {
  const d = direction.value
  if (!d || d === 'flat' || better.value === 'none') return 'neutral'
  return d === better.value ? 'good' : 'bad'
})

// in development (warn, above: once per page)
if (import.meta.env.DEV) watchEffect(() => {
  const what = `Stat "${text(props.value)}"${props.label ? ` (${props.label})` : ''}`
  if (props.trend != null && !TRENDS.includes(props.trend))
    warn(`${what}: trend="${props.trend}" is none of up, down, flat, none: the delta's sign says its trend`)
  if (!GOODS.includes(props.good)) warn(`${what}: good="${props.good}" is none of up, down, none: up is taken`)
  if (props.place != null && !PLACES.includes(props.place))
    warn(`${what}: place="${props.place}" is none of below, top-end, bottom-end: its delta is below`)
  // a box on a Stat: it never draws one (StatCard is a .card with the Stat in it)
  const classes = normalizeClass(attrs.class).split(/\s+/)
  if (classes.includes('card')) warn(`${what}: .card on a Stat: a Stat draws no box; StatCard is a card with the Stat in it (StatCard.rule-left, StatCard.outlined)`)
  else if (classes.includes('elevated')) warn(`${what}: .elevated on a Stat raises nothing (it has no box): StatCard is a card, raised as every card is`)
  if (!hasDelta.value) return
  const t = trend.value
  const s = sign.value
  // up or down given: the sign says the same. flat given: no sign or ± ("0.0 pt", "±0"), not
  // a + or a −
  const contradicts = t === 'up' || t === 'down' ? s !== t : t === 'flat' && (s === 'up' || s === 'down')
  if (contradicts)
    warn(s
      ? `${what}: its delta "${change.value}" says ${s} and its trend ${t}: its mark would contradict its text (what a screen reader and the PDF's text say): make them agree`
      : `${what}: its delta "${change.value}" has no sign, and its trend is ${t}: the mark alone would show it, in no text (a screen reader, the PDF's text): write the sign in the delta (+ or −)`)
})
</script>

<style>
/* Its look, in any slide: the figure big, its label under it, the delta and the caption smaller.
   Every size is in em, of the Stat's text (the block's it is in), so it is one piece: a text-*
   class on it makes all of it larger or smaller (Stat.text-xl, a hero figure), and Slide.fit and
   the scales shrink it with the rest of what they are on. Tokens (tokens.css), each with its
   default (a theme sets them, the project's :root, a slide or one Stat in its style):
     --ar-stat-size         the figure's size (2.6em)
     --ar-stat-value-color  its colour (currentColor: the text's)
     --ar-stat-label-color  the label's (currentColor)
     --ar-stat-delta-size   the delta's size, a ratio of the label's (1: the label's)
     --ar-stat-delta-place  where the delta is: below, top-end, bottom-end (below)
     --ar-stat-good         a change for the better (--ar-success)
     --ar-stat-bad          a change for the worse (--ar-danger)
     --ar-stat-neutral      neither: flat, no trend, good="none" (--ar-muted)
     --ar-stat-rule-color   a rule's colour on it (--ar-accent)
     --ar-stat-card-pad     StatCard's padding (StatCard.vue), the card's --ar-card-pad (.75em)
   The colours that are other tokens are read through a private --_ar-stat-… (tokens.css). On a
   section, whose background is the accent, the section sets good, bad and the rule to its text
   colour (layouts/section.css): the delta's sign and its mark still say which way it went.
   The parts are divs, never a p or a heading: a layout's rule for the paragraphs of its blocks
   (grid's) does not reach them, and a Stat never names the slide (its first heading does).
   (0,2,0) under .ar-slide: a theme's or a deck's rule as specific, loaded after this file, wins.
   It draws no box (no fill, no edge, no corners, no shadow): a box is a card's (StatCard). */
:where(.ar-slide .ar-stat) { margin: 0 0 .6em; }
/* a grid of four rows, one per part, each in its own whether the others are there or not: the
   figure, the label, the delta, the caption (a part it has not leaves its row empty, of no
   height). So Stats side by side can share their rows (below: in columns): each row as tall as
   its tallest part across them. Its content from its top: a Stat as tall as its row (a card's)
   has the room under it. The label's size, .8em of its text, is the delta's measure too
   (--_ar-stat-label: an em length, worked out where it is used, on a part of the Stat, in the
   Stat's em) */
.ar-slide .ar-stat {
  --_ar-stat-label: .8em;
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: repeat(4, auto);
  align-content: start;
  box-sizing: border-box; min-width: 0;
  line-height: 1.25;
}
/* the figure and the delta: the value, and the delta its first part in the page (read after the
   value, before the label, wherever it is drawn); laid out as the grid's own items (display:
   contents), the delta in its row under the label */
.ar-slide .ar-stat-figure { display: contents; }
.ar-slide .ar-stat-value { grid-row: 1; }
.ar-slide .ar-stat-label { grid-row: 2; }
.ar-slide .ar-stat-delta-row { grid-row: 3; }
.ar-slide .ar-stat-caption { grid-row: 4; }
/* the figure, one line: big, bold, its digits of one width (a row of figures lines up). It is
   not kept on its line by force (no nowrap): it is marked data-ar-nowrap, and the layout lint
   says when a figure with a space in it (1 234 567) wraps; one with none ("€14.3M") cannot wrap,
   and the overflow check says when it is wider than its column */
.ar-slide .ar-stat-value {
  font-family: var(--ar-font-heading, inherit);
  font-size: var(--ar-stat-size);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -.01em;
  font-variant-numeric: tabular-nums lining-nums;
  color: var(--ar-stat-value-color);
}
/* its unit, half its size, on its baseline */
.ar-slide .ar-stat-unit { font-size: .5em; font-weight: 600; letter-spacing: 0; margin-left: .08em; }
.ar-slide .ar-stat-label {
  margin-top: .35em;
  font-size: var(--_ar-stat-label);
  color: var(--ar-stat-label-color);
  text-wrap: balance;
}
/* the delta: a pill of its tone's colour, tinted, its mark before its words, one piece (it never
   breaks inside), at the label's size times --ar-stat-delta-size. Its row is one line as tall as
   the pill, no room above or below it of its own, so the pill sits where the text is aligned: at
   the start; centred in a centred slide; at the end in text aligned to the end. Its line is
   trimmed to its capitals (text-box, as a badge's: utilities.css), so its words and its mark,
   which are as tall as them, sit in its middle whatever the font, the same padding above and
   below; a browser without text-box gets a line of 1cap. A figure and its unit a little closer
   than words ("−42 ms": nearer a thin space) */
.ar-slide .ar-stat-delta-row { line-height: 0; }
/* the ratio registered as a number: a length written there (.8em, the old form) is no number,
   and is taken as its initial value, 1 (the label's size), not as an invalid font size */
@property --ar-stat-delta-size { syntax: '<number>'; inherits: true; initial-value: 1; }
.ar-slide .ar-stat-delta {
  display: inline-block;
  vertical-align: top;
  margin-top: .5em;
  padding: .4em .46em;
  border-radius: var(--ar-radius-pill);
  background: color-mix(in srgb, currentColor 14%, transparent);
  font-size: var(--_ar-stat-label);
  font-size: calc(var(--_ar-stat-label) * var(--ar-stat-delta-size));
  font-weight: 600;
  font-variant-numeric: tabular-nums lining-nums;
  word-spacing: -.06em;
  line-height: .7; line-height: 1cap;
  white-space: nowrap;
}
@supports (text-box: trim-both cap alphabetic) {
  .ar-slide .ar-stat-delta { line-height: 1; text-box: trim-both cap alphabetic; }
}
.ar-slide .ar-stat-good { color: var(--_ar-stat-good); }
.ar-slide .ar-stat-bad { color: var(--_ar-stat-bad); }
.ar-slide .ar-stat-neutral { color: var(--_ar-stat-neutral); }
/* the mark, in the delta's colour, standing on its baseline and as tall as its capitals (the cap
   unit: the font's own, whatever the theme's), so it runs from the baseline to the top of its
   figures, as they do; close before them: a triangle up or down, a bar for flat. A browser
   without the cap unit gets .68em, near it. Decorative: the delta's text says it */
.ar-slide .ar-stat-mark {
  display: inline-block;
  width: .72em; height: .68em;
  width: calc(1cap * 1.06); height: 1cap;
  margin-right: .18em;
  background: currentColor;
}
.ar-slide .ar-stat-up > .ar-stat-mark { clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.ar-slide .ar-stat-down > .ar-stat-mark { clip-path: polygon(0 0, 100% 0, 50% 100%); }
.ar-slide .ar-stat-flat > .ar-stat-mark { clip-path: polygon(0 36%, 100% 36%, 100% 64%, 0 64%); }
.ar-slide .ar-stat-caption {
  margin-top: .7em;
  font-size: .62em;
  line-height: 1.3;
  color: var(--ar-muted);
}
.ar-slide .ar-stat-caption > :last-child { margin-bottom: 0; }

/* where the delta is: --ar-stat-delta-place (the place prop sets it on the Stat), a keyword read
   with a container style query, as --ar-rule-side is (utilities.css, Rules). The query asks the
   part's parent (the Stat for the label and the caption, its figure for the value and the delta:
   display: contents, but a container of styles all the same), which inherit the token from the
   Stat. below, the default (and what any other word, or a browser without style queries,
   draws): the rules before these. Each place is one of the four rows, so Stats side by side that share their rows
   (below) keep the delta's row, and one without a delta leaves it empty at its height: give the
   Stats of a row one place.
   top-end: a row of its own above the figure (the first: the figure, the label a row down), the
   pill at its end and at its foot (a card's top padding is in that row too, for a plain Stat
   beside it), as far above the figure as below's is under the label */
@container style(--ar-stat-delta-place: top-end) {
  .ar-slide .ar-stat-value { grid-row: 2; }
  .ar-slide .ar-stat-label { grid-row: 3; }
  .ar-slide .ar-stat-delta-row { grid-row: 1; justify-self: end; align-self: end; }
  .ar-slide .ar-stat-delta-row > .ar-stat-delta { margin: 0 0 .5em; }
}
/* bottom-end: a row of its own at the foot (the last: the caption a row up), the pill at its end
   and at its top (a card's bottom padding is in that row too, for a plain Stat beside it) */
@container style(--ar-stat-delta-place: bottom-end) {
  .ar-slide .ar-stat-caption { grid-row: 3; }
  .ar-slide .ar-stat-delta-row { grid-row: 4; justify-self: end; align-self: start; }
  .ar-slide .ar-stat-delta-row > .ar-stat-delta { margin-top: .6em; }
}

/* Stats side by side share their rows: in columns (.cols, .cols-2, -3, -4) that hold a Stat, or
   a block that holds one alone (a .card with a Stat in it), every child spans four rows of the
   columns, and a Stat, or the block that holds it, takes them as its own (grid-template-rows:
   subgrid): its four parts each on its row of the columns. Each row is as tall as the tallest
   part in it across the row of Stats: one with a delta or a caption the others have not leaves
   theirs level, and every card (StatCard's) as tall as its neighbours'. Its own padding is room
   at the edges of the rows it spans (a subgrid's). The columns' rows are then their content's
   (grid-auto-rows auto, not cols-N's equal rows, which would make every part's row as tall as
   the tallest; the fourth of each four 1fr, so that a block beside them that is not a Stat, as
   tall as the four rows it spans, makes the last row taller, not every part's: its content as
   high as it needs, the room left under the Stat), with no gap between them (a gap would open
   between a Stat's parts, and wider where a row is empty): a row of Stats after the first is the gap apart by its own top margin
   (--ar-gap-md, or the gap-sm, gap or gap-lg class's). No bottom margin there: a subgrid's margin
   is room in its last row, which WebKit leaves out of the columns' height (what is in that row
   would stick out of them), and the columns' own margin is the room under them. In compare,
   options that are Stats (a StatCard, a Stat in a block) do the same (layouts/compare.css) */
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4):has(> .ar-stat, > * > .ar-stat:only-child) {
  --_ar-stat-rows-gap: var(--ar-gap-md);
  grid-auto-rows: auto auto auto 1fr; row-gap: 0;
}
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4).gap-sm:has(> .ar-stat, > * > .ar-stat:only-child) { --_ar-stat-rows-gap: var(--ar-gap-sm); }
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4).gap-lg:has(> .ar-stat, > * > .ar-stat:only-child) { --_ar-stat-rows-gap: var(--ar-gap-lg); }
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4):has(> .ar-stat, > * > .ar-stat:only-child) > * { grid-row: span 4; }
.ar-slide .cols-2:has(> .ar-stat, > * > .ar-stat:only-child) > :nth-child(n + 3),
.ar-slide .cols-3:has(> .ar-stat, > * > .ar-stat:only-child) > :nth-child(n + 4),
.ar-slide .cols-4:has(> .ar-stat, > * > .ar-stat:only-child) > :nth-child(n + 5) { margin-top: var(--_ar-stat-rows-gap); }
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4) > :has(> .ar-stat:only-child) {
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: subgrid; row-gap: 0;
}
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4) > .ar-stat,
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4) > * > .ar-stat:only-child,
.layout-compare > .ar-body > .ar-stat,
.layout-compare > .ar-body > * > .ar-stat:only-child,
.layout-compare > .ar-body > * > :only-child > .ar-stat:only-child {
  grid-template-rows: subgrid; grid-row: span 4; row-gap: 0;
  margin-bottom: 0;
}

/* a rule on it (utilities.css, Rules): a line along that side (the band: a Stat has no corners),
   in its colour, no edge; the room beside it its own (!important: over a layout's padding for
   its blocks, grid's). A plain .rule's side is --ar-rule-side's: the bar asks the Stat, the
   room here asks what it is in (a container style query reads the element's parent), so the
   side is set around it (a theme, a slide, the block it is in) or named by a class (rule-top) */
.ar-slide div.ar-stat {
  --_ar-rule: var(--_ar-stat-rule-color);
  --_ar-rule-edge: 0px;
  --_ar-rule-radius: 0px;
  --ar-rule-look: band;
}
.ar-slide .ar-stat.rule:not(.rule-top, .rule-right, .rule-bottom, .rule-left) { padding-left: calc(var(--ar-rule-width) + .6em) !important; }
@container style(--ar-rule-side: top) {
  .ar-slide .ar-stat.rule:not(.rule-top, .rule-right, .rule-bottom, .rule-left) { padding-left: 0 !important; padding-top: calc(var(--ar-rule-width) + .4em) !important; }
}
@container style(--ar-rule-side: right) {
  .ar-slide .ar-stat.rule:not(.rule-top, .rule-right, .rule-bottom, .rule-left) { padding-left: 0 !important; padding-right: calc(var(--ar-rule-width) + .6em) !important; }
}
@container style(--ar-rule-side: bottom) {
  .ar-slide .ar-stat.rule:not(.rule-top, .rule-right, .rule-bottom, .rule-left) { padding-left: 0 !important; padding-bottom: calc(var(--ar-rule-width) + .4em) !important; }
}
.ar-slide .ar-stat.rule-top { padding-top: calc(var(--ar-rule-width) + .4em) !important; }
.ar-slide .ar-stat.rule-bottom { padding-bottom: calc(var(--ar-rule-width) + .4em) !important; }
.ar-slide .ar-stat.rule-left { padding-left: calc(var(--ar-rule-width) + .6em) !important; }
.ar-slide .ar-stat.rule-right { padding-right: calc(var(--ar-rule-width) + .6em) !important; }

/* straight in a centred slide's body (Slide.center), as wide as its content, in the middle: a
   rule's line is the figure's, not the slide's width */
.ar-slide.center > .ar-body > .ar-stat { align-self: center; }
</style>
