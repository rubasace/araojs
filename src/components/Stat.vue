<!-- A key figure: a number set big, what it is under it, and how it changed. One block, in any
     slide; a row of them in columns (.cols, .cols-3: the figures and the labels on one line), as
     the blocks of a grid, on a side of split, alone in a centred slide. It never draws a box: on
     a card, StatCard (StatCard.vue: a Card with a Stat in it), or a Stat in a Card.
       Stat(value="98.6%" label="Uptime" delta="+0.4 pt")
       Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down")
       StatCard(value="€1.2M" label="Saved this year") Finance, Q3 report
     Its parts, in this order, each a class of its own (hooks for a theme's or a deck's CSS), in
     ar-stat-inner:
       ar-stat-value     the figure (value), in the heading font, bold, with tabular figures; its
                         unit after it, smaller (ar-stat-unit). One line: data-ar-nowrap, so the
                         layout lint (core/lint.ts) says when it wraps
       ar-stat-label     what it is (label)
       ar-stat-delta     how it changed (delta): a Badge (Badge.vue), soft, under the label (or
                         where --ar-stat-delta-place puts it), in a row of its own
                         (ar-stat-delta-row): its text as written (the sign is what a screen
                         reader and the PDF's text say), after a mark drawn in CSS (ar-stat-mark,
                         aria-hidden: decorative) for its trend, its icon a token
                         (--ar-stat-icon-up, -down, -flat), ar-stat-up, ar-stat-down or
                         ar-stat-flat on it; and its tone, ar-stat-good, ar-stat-bad or
                         ar-stat-neutral, the Badge's success, danger or neutral (in the Stat's
                         own colours: --ar-stat-good-color, -bad-color, -neutral-color)
       ar-stat-caption   the default slot: a source, a period, a footnote (small, muted). A
                         pinned Badge in it pins to the surface around the Stat (its StatCard);
                         a slot of pinned badges alone is no caption (no room, no margin): they
                         are drawn straight in ar-stat-inner
     The trend is the delta's sign unless trend says (+ up; −, - or – down; ± flat; no sign, none);
     a delta given as a number is written with its sign (:delta="12" is +12; 0 has none). The tone
     follows from the trend and good: a trend the way good says is good, the other way bad; flat,
     none, or good="none", neutral. A hyphen starting the value or the delta, before a figure or a
     currency sign, is drawn as a minus sign (−42 %, −€3); before a word (-n/a) it stays a hyphen,
     and is no sign.
     Where the delta is: --ar-stat-delta-place (below, top-end, bottom-end), a token, set by a
     theme, a slide, a block around it or the Stat's own style (style="--ar-stat-delta-place:
     top-end").
     It is no surface: no box, so no shadow and no rule (a rule class on it draws nothing, and the
     lint says so, a modifier warning: styles/modifiers/rule.css); a key figure on a surface is a StatCard
     (StatCard.rule-start). In development it warns about a trend or a good it does not
     know, about a delta whose sign does not say its trend: none (the mark alone would show it, in
     no text) or another one (+ or − with trend="flat" too), and about .elevated on it (it has no
     box: StatCard). -->
<template>
  <div class="ar-stat">
    <div class="ar-stat-inner">
      <div class="ar-stat-figure">
        <div class="ar-stat-value" data-ar-nowrap>{{ minus(text(value)) }}<span class="ar-stat-unit" v-if="unit">{{ unit }}</span></div>
        <div class="ar-stat-delta-row" v-if="hasDelta"><Badge :tone="BADGE[tone]" :class="['ar-stat-delta', `ar-stat-${tone}`, direction && `ar-stat-${direction}`]"><span class="ar-stat-mark" v-if="direction" aria-hidden="true"></span>{{ change }}</Badge></div>
      </div>
      <div class="ar-stat-label" v-if="label">{{ label }}</div>
      <div class="ar-stat-caption" v-if="captioned()"><slot /></div>
      <slot v-else />
    </div>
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
import { Comment, Fragment, Text, computed, normalizeClass, useAttrs, useSlots, watchEffect, type VNode } from 'vue'
import Badge from './Badge.vue'
import { statProps, type Trend } from './stat-props'
import type { Tone } from './tone'

defineOptions({ name: 'Stat' })

const TRENDS: readonly string[] = ['up', 'down', 'flat', 'none']
const GOODS: readonly string[] = ['up', 'down', 'none']

const props = defineProps(statProps)
const attrs = useAttrs()
const slots = useSlots()

// its tone, as the Badge's: good the success tone, bad danger, neutral neutral
const BADGE: Record<'good' | 'bad' | 'neutral', Tone> = { good: 'success', bad: 'danger', neutral: 'neutral' }

// whether its default slot has a caption: something but pinned Badges (which pin to the surface
// around it, and take no room), comments (v-if) and blank text. Read in its render
const pinOnly = (nodes: VNode[]): boolean => nodes.every((n) =>
  n.type === Comment || (n.type === Text && !String(n.children ?? '').trim())
  || (n.type === Fragment ? Array.isArray(n.children) && pinOnly(n.children as VNode[])
    : n.type === Badge && n.props?.pin != null && n.props.pin !== false))
const captioned = () => {
  const nodes = slots.default?.()
  return !!nodes && !pinOnly(nodes)
}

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
  // a box on a Stat: it never draws one (StatCard is a Card with the Stat in it)
  const classes = normalizeClass(attrs.class).split(/\s+/)
  if (classes.includes('elevated')) warn(`${what}: .elevated on a Stat raises nothing (it has no box): StatCard is a card, raised as every card is`)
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
   class on it makes all of it larger or smaller (Stat.text-xl, a hero figure), and Slide(fit) and
   the scales shrink it with the rest of what they are on. Tokens (tokens.css), each with its
   default (a theme sets them, the project's :root, a slide or one Stat in its style):
     --ar-stat-size         the figure's size (2.6em)
     --ar-stat-value-color  its colour (currentColor: the text's)
     --ar-stat-label-color  the label's (currentColor)
     --ar-stat-delta-size   the delta's size, a ratio of the label's (1: the label's)
     --ar-stat-delta-place  where the delta is: below, top-end, bottom-end (below)
     --ar-stat-icon-up, --ar-stat-icon-down, --ar-stat-icon-flat
                            the trend's mark, a CSS image (a triangle up, one down, a bar)
     --ar-stat-good-color         a change for the better (the success tone, --ar-success-color)
     --ar-stat-bad-color          a change for the worse (the danger tone, --ar-danger-color)
     --ar-stat-neutral-color      neither: flat, no trend, good="none" (the neutral tone,
                            --ar-neutral-color)
     --ar-stat-card-pad-y, --ar-stat-card-pad-x
                            StatCard's padding (StatCard.vue), the card's --ar-card-pad-y and -x
                            (.75em, .85em)
   The colours that are other tokens are read through a private --_ar-stat-… (tokens.css). It is
   drawn the same on any slide: a section sets none of them.
   The parts are divs, never a p or a heading: a layout's rule for the paragraphs of its blocks
   (grid's) does not reach them, and a Stat never names the slide (its first heading does).
   (0,2,0) under .ar-slide: a theme's or a deck's rule as specific, loaded after this file, wins.
   It draws no box (no fill, no edge, no corners, no shadow): a box is a card's (StatCard). */
:where(.ar-slide .ar-stat) { margin: 0 0 .6em; }
/* a grid of six rows, one per part and one per place of the delta, each in its own whether the
   others are there or not: the delta above the figure (top-end), the figure, the label, the delta
   under it (below), the caption, the delta at the foot (bottom-end). A part it has not, and the
   delta's two rows its place does not use, are empty, of no height. So Stats side by side can
   share their rows (below: in columns), whatever their places: each row as tall as its tallest
   part across them, every figure on one row, every label on the next, every delta in its own
   place's row. Its content from its top: a Stat as tall as its row (a card's) has the room under
   it. The label's size, .8em of its text, is the delta's measure too (--_ar-stat-label: an em
   length, worked out where it is used, on a part of the Stat, in the Stat's em) */
.ar-slide .ar-stat {
  --_ar-stat-label: .8em;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: repeat(6, auto);
  align-content: start;
  box-sizing: border-box; min-width: 0;
  line-height: 1.25;
}
/* its parts in ar-stat-inner, which takes the Stat's six rows as its own (subgrid), so that each
   part sits on the Stat's row, and the columns' (below), as if it were the Stat's own child. A
   Stat that is not a grid (a layout that makes its blocks flex columns, grid's) leaves it a grid
   of its own, its rows as many as its parts ask */
.ar-slide .ar-stat-inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: subgrid; grid-row: 1 / -1; row-gap: 0;
  min-width: 0;
}
/* the figure and the delta: the value, and the delta its first part in the page (read after the
   value, before the label, wherever it is drawn); laid out as the grid's own items (display:
   contents), the delta in its row under the label */
.ar-slide .ar-stat-figure { display: contents; }
.ar-slide .ar-stat-value { grid-row: 2; }
.ar-slide .ar-stat-label { grid-row: 3; }
.ar-slide .ar-stat-delta-row { grid-row: 4; }
.ar-slide .ar-stat-caption { grid-row: 5; }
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
/* the delta: a Badge (Badge.vue: its pill, its tint, its edge, its weight, its line trimmed),
   soft, in its tone (good success, bad danger, neutral neutral: the Stat's own colours, below),
   its mark before its words, one piece (it never breaks inside). What a Stat sets over the
   Badge's (more specific, and later: Stat comes after Badge, src/plugin.ts): its size, the
   label's times --ar-stat-delta-size (not a label's size in the text around it), its line
   trimmed to its capitals' height and that height centred whatever its words (a figure, its sign
   and its mark are as tall as capitals, so they sit in its middle whatever the font; a unit's
   small letters, pt, ms, do not move it to the short letters' height, and the ink the Badge
   measures, --_ar-badge-ink, is not used: its figures are lining, which the canvas it is measured
   on does not draw, Badge.vue), its padding, a
   little narrower at its sides, its words as written (a theme's --ar-badge-case does not reach a
   delta's unit), its figures of one width, a figure and its unit a little closer than words
   ("−42 ms": nearer a thin space), its place. Its row is one line as tall as the pill, no room
   above or below it of its own, so the pill sits where the text is aligned: at the start;
   centred in a centred slide; at the end in text aligned to the end */
.ar-slide .ar-stat-delta-row { line-height: 0; }
/* the ratio registered as a number: a length written there (.8em) is no number,
   and is taken as its initial value, 1 (the label's size), not as an invalid font size */
@property --ar-stat-delta-size { syntax: '<number>'; inherits: true; initial-value: 1; }
.ar-slide .ar-badge.ar-stat-delta {
  --_ar-badge-edge: cap; --_ar-badge-band: 1cap; --_ar-badge-ink: initial !important;
  vertical-align: top;
  margin-top: .5em;
  padding: .4em .46em;
  font-size: var(--_ar-stat-label) !important;
  font-size: calc(var(--_ar-stat-label) * var(--ar-stat-delta-size)) !important;
  text-transform: none !important;
  font-variant-numeric: tabular-nums lining-nums;
  word-spacing: -.06em;
  white-space: nowrap;
}
/* its tone in the Stat's own colours: --ar-stat-good-color, -bad-color, -neutral-color (tokens.css: each its tone's
   colour unless set), and its tint, the tone's, or, where the Stat's colour is set, that colour at
   12 %, so that the fill follows it (--_ar-stat-tint exists only there: its var() has no
   fallback, so where the colour is unset it is invalid, and the fill falls back) */
.ar-slide .ar-badge.ar-stat-good {
  --_ar-stat-tint: color-mix(in srgb, var(--ar-stat-good-color) 12%, transparent);
  --_ar-badge-tone: var(--_ar-stat-good-color); --_ar-badge-tone-tint: var(--_ar-stat-tint, var(--_ar-success-tint));
}
.ar-slide .ar-badge.ar-stat-bad {
  --_ar-stat-tint: color-mix(in srgb, var(--ar-stat-bad-color) 12%, transparent);
  --_ar-badge-tone: var(--_ar-stat-bad-color); --_ar-badge-tone-tint: var(--_ar-stat-tint, var(--_ar-danger-tint));
}
.ar-slide .ar-badge.ar-stat-neutral {
  --_ar-stat-tint: color-mix(in srgb, var(--ar-stat-neutral-color) 12%, transparent);
  --_ar-badge-tone: var(--_ar-stat-neutral-color); --_ar-badge-tone-tint: var(--_ar-stat-tint, var(--_ar-neutral-tint));
}
/* the mark, in the delta's colour, standing on its baseline and as tall as its capitals (the cap
   unit: the font's own, whatever the theme's), so it runs from the baseline to the top of its
   figures, as they do; close before them. Its shape the trend's icon, a token (--ar-stat-icon-up,
   -down, -flat: tokens.css; a triangle up or down, a bar for flat), any CSS image, drawn as the
   table's marks and the pros' are (utilities.css): the delta's colour through it (a mask: its
   alpha is the shape), as large as fits the box, in its middle. Read on the mark, so that one set
   on a theme, a slide, a block or a Stat counts. A browser without the cap unit gets .68em, near
   it. Decorative (aria-hidden): the delta's text, its sign, says it */
.ar-slide .ar-stat-mark {
  display: inline-block;
  width: .72em; height: .68em;
  width: calc(1cap * 1.06); height: 1cap;
  margin-right: .18em;
  background: currentColor;
  -webkit-mask: var(--_ar-stat-icon) center / contain no-repeat;
  mask: var(--_ar-stat-icon) center / contain no-repeat;
}
.ar-slide .ar-stat-up > .ar-stat-mark { --_ar-stat-icon: var(--ar-stat-icon-up); }
.ar-slide .ar-stat-down > .ar-stat-mark { --_ar-stat-icon: var(--ar-stat-icon-down); }
.ar-slide .ar-stat-flat > .ar-stat-mark { --_ar-stat-icon: var(--ar-stat-icon-flat); }
.ar-slide .ar-stat-caption {
  margin-top: .7em;
  font-size: .62em;
  line-height: 1.3;
  color: var(--ar-muted-color);
}
.ar-slide .ar-stat-caption > :last-child { margin-bottom: 0; }

/* where the delta is: --ar-stat-delta-place, a keyword read
   with a container style query. The query asks the
   delta row's parent (its figure: display: contents, but a container of styles all the same),
   which inherits the token from the Stat. below, the default (and what any other word, or a
   browser without style queries, draws): the rules before these, its row the fourth. Each place
   is a row of its own (the figure, the label and the caption keep theirs), so Stats side by side
   that share their rows (below) may each have their own place: their figures, their labels and
   their captions still line up, and each delta is where its place says, next to its part. What
   a Stat has not, and a neighbour has, is room it keeps level with it: above its figure, the
   height of a neighbour's top-end delta; under its label, a neighbour's delta below it.
   top-end: the first row, above the figure, the pill at its end and at its foot (a card's top
   padding is in that row too, for a plain Stat beside it), as far above the figure as below's is
   under the label */
@container style(--ar-stat-delta-place: top-end) {
  .ar-slide .ar-stat-delta-row { grid-row: 1; justify-self: end; align-self: end; }
  .ar-slide .ar-stat-delta-row > .ar-stat-delta { margin: 0 0 .5em; }
}
/* bottom-end: the last row, at the foot, under the caption, the pill at its end and at its top
   (a card's bottom padding is in that row too, for a plain Stat beside it) */
@container style(--ar-stat-delta-place: bottom-end) {
  .ar-slide .ar-stat-delta-row { grid-row: 6; justify-self: end; align-self: start; }
  .ar-slide .ar-stat-delta-row > .ar-stat-delta { margin-top: .6em; }
}

/* Stats side by side share their rows: in columns (.cols, .cols-2, -3, -4) that hold a Stat, or
   a block that holds one alone (a Card with a Stat in it), every child spans six rows of the
   columns, and a Stat, or the block that holds it, takes them as its own (grid-template-rows:
   subgrid): its parts each on its row of the columns. Each row is as tall as the tallest
   part in it across the row of Stats: one with a delta or a caption the others have not leaves
   theirs level, and every card (StatCard's) as tall as its neighbours'. Its own padding is room
   at the edges of the rows it spans (a subgrid's). The columns' rows are then their content's
   (grid-auto-rows auto, not cols-N's equal rows, which would make every part's row as tall as
   the tallest; the last of each six 1fr, so that a block beside them that is not a Stat, as
   tall as the six rows it spans, makes the last row taller, not every part's: its content as
   high as it needs, the room left under the Stat), with no gap between them (a gap would open
   between a Stat's parts, and wider where a row is empty): a row of Stats after the first is the gap apart by its own top margin
   (--ar-gap-md, or the gap-sm, gap or gap-lg class's). No bottom margin there: a subgrid's margin
   is room in its last row, which WebKit leaves out of the columns' height (what is in that row
   would stick out of them), and the columns' own margin is the room under them. In a Compare,
   options that are Stats (a StatCard, a Stat in a block) do the same (Compare.vue) */
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4):has(> .ar-stat, > * > .ar-stat:only-child) {
  --_ar-stat-rows-gap: var(--ar-gap-md);
  grid-auto-rows: auto auto auto auto auto 1fr; row-gap: 0;
}
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4).gap-sm:has(> .ar-stat, > * > .ar-stat:only-child) { --_ar-stat-rows-gap: var(--ar-gap-sm); }
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4).gap-lg:has(> .ar-stat, > * > .ar-stat:only-child) { --_ar-stat-rows-gap: var(--ar-gap-lg); }
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4):has(> .ar-stat, > * > .ar-stat:only-child) > * { grid-row: span 6; }
.ar-slide .cols-2:has(> .ar-stat, > * > .ar-stat:only-child) > :nth-child(n + 3),
.ar-slide .cols-3:has(> .ar-stat, > * > .ar-stat:only-child) > :nth-child(n + 4),
.ar-slide .cols-4:has(> .ar-stat, > * > .ar-stat:only-child) > :nth-child(n + 5) { margin-top: var(--_ar-stat-rows-gap); }
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4) > :has(> .ar-stat:only-child) {
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: subgrid; row-gap: 0;
}
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4) > .ar-stat,
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4) > * > .ar-stat:only-child {
  grid-template-rows: subgrid; grid-row: span 6; row-gap: 0;
  margin-bottom: 0;
}

/* straight in the body of a slide aligned across (Slide(align="center"), align="end": Slide.vue's
   data-ar-align-x), as wide as its content, in the middle or at the end */
.ar-slide[data-ar-align-x="center"] > .ar-body > .ar-stat { align-self: center; }
.ar-slide[data-ar-align-x="end"] > .ar-body > .ar-stat { align-self: end; }
</style>
