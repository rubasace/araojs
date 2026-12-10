<!-- A key figure: a number set big, what it is under it, and how it changed. One block, in any
     slide; a row of them in columns (.cols, .cols-3: the figures and the labels on one line), as
     the blocks of a grid, on a side of split, alone in a centred slide.
       Stat(value="98.6%" label="Uptime" delta="+0.4 pt")
       Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down")
       Stat.card(value="€1.2M" label="Saved this year") Finance, Q3 report
     Its parts, in this order, each a class of its own (hooks for a theme's or a deck's CSS):
       ar-stat-value     the figure (value), in the heading font, bold, with tabular figures; its
                         unit after it, smaller (ar-stat-unit)
       ar-stat-label     what it is (label)
       ar-stat-delta     how it changed (delta): its text as written (the sign is what a screen
                         reader and the PDF's text say), after a mark drawn in CSS (ar-stat-mark,
                         aria-hidden: decorative) for its trend, ar-stat-up, ar-stat-down or
                         ar-stat-flat on it; and its tone, ar-stat-good, ar-stat-bad or
                         ar-stat-neutral, which is its colour
       ar-stat-caption   the default slot: a source, a period, a footnote (small, muted)
     The trend is the delta's sign unless trend says (+ up; −, - or – down; ± flat; no sign, none);
     a delta given as a number is written with its sign (:delta="12" is +12; 0 has none). The tone
     follows from the trend and good: a trend the way good says is good, the other way bad; flat,
     none, or good="none", neutral. A hyphen starting the value or the delta, before a figure or a
     currency sign, is drawn as a minus sign (−42 %, −€3); before a word (-n/a) it stays a hyphen,
     and is no sign.
     Its look is a class on it: none (or plain) a figure and its label on the slide; card on a
     surface. With either, the shared modifiers (utilities.css): rule-top (or another side) a bar
     in the accent (on a plain Stat, a line along that side); elevated on a sheet with a shadow (a
     plain one becomes a surface). In development it warns about a trend or a good
     it does not know, and about a delta whose sign does not say its trend: none (the mark alone
     would show it, in no text) or another one (+ or − with trend="flat" too). -->
<template>
  <div class="ar-stat">
    <div class="ar-stat-figure">
      <div class="ar-stat-value">{{ minus(text(value)) }}<span class="ar-stat-unit" v-if="unit">{{ unit }}</span></div>
      <div v-if="hasDelta" :class="['ar-stat-delta', `ar-stat-${tone}`, direction && `ar-stat-${direction}`]"><span class="ar-stat-mark" v-if="direction" aria-hidden="true"></span>{{ change }}</div>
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
import { computed, watchEffect, type PropType } from 'vue'

defineOptions({ name: 'Stat' })

type Trend = 'up' | 'down' | 'flat' | 'none'
type Good = 'up' | 'down' | 'none'
const TRENDS: readonly string[] = ['up', 'down', 'flat', 'none']
const GOODS: readonly string[] = ['up', 'down', 'none']

const props = defineProps({
  // the figure, as written ("98.6%", "€1.2M", "3×"; :value="n" for a number)
  value: { type: [String, Number], required: true },
  // a unit after it, drawn smaller ("%", "ms", "k")
  unit: String,
  // what it is
  label: String,
  // how it changed, as written: its sign is its trend ("+12%", "−42 ms"); a number is written
  // with its sign (:delta="12" is +12; 0 has none)
  delta: [String, Number],
  // up, down, flat or none (no mark): what the delta's sign says, unless given
  trend: String as PropType<Trend>,
  // the way that is better: up (the default), down (a latency, a cost), none (neither: the delta
  // in the neutral colour)
  good: { type: String as PropType<Good>, default: 'up' },
})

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
     --ar-stat-good         a change for the better (--ar-success)
     --ar-stat-bad          a change for the worse (--ar-danger)
     --ar-stat-neutral      neither: flat, no trend, good="none" (--ar-muted)
     --ar-stat-card-pad     Stat.card's padding, a length: top and bottom; the sides .15em more
                            (.75em)
     --ar-stat-card-bg      its fill (the text colour at 6 %)
     --ar-stat-card-radius  its corners (the middle step, --ar-radius-md; inside a card or a
                            Callout, the corners left inside it where those are smaller)
     --ar-stat-rule-color   a rule's colour on it (--ar-accent)
   The colours that are other tokens are read through a private --_ar-stat-… (tokens.css). On a
   section, whose background is the accent, the section sets good, bad and the rule to its text
   colour (layouts/section.css): the delta's sign and its mark still say which way it went.
   The parts are divs, never a p or a heading: a layout's rule for the paragraphs of its blocks
   (grid's) does not reach them, and a Stat never names the slide (its first heading does).
   (0,2,0) under .ar-slide: a theme's or a deck's rule as specific, loaded after this file, wins.
   The surface of card is the look (!important): it wins over a layout's rule for its own blocks
   (a Stat that is a block of grid: its padding, its cards). */
:where(.ar-slide .ar-stat) { margin: 0 0 .6em; }
/* a grid of four rows, one per part, each in its own whether the others are there or not: the
   figure, the label, the delta, the caption (a part it has not leaves its row empty, of no
   height). So Stats side by side can share their rows (below: in columns; compare's options,
   layouts/compare.css): each row as tall as its tallest part across them. Its content from its
   top: a Stat as tall as its row (a card's) has the room under it */
.ar-slide .ar-stat {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: repeat(4, auto);
  align-content: start;
  box-sizing: border-box; min-width: 0;
  line-height: 1.25;
}
/* the figure and the delta: the value, and the delta its first part in the page (read after the
   value, before the label); laid out as the grid's own items (display: contents), the delta in
   its row under the label, unless a placement puts it beside the value (below) */
.ar-slide .ar-stat-figure { display: contents; }
.ar-slide .ar-stat-value { grid-row: 1; }
.ar-slide .ar-stat-label { grid-row: 2; }
.ar-slide .ar-stat-delta { grid-row: 3; }
.ar-slide .ar-stat-caption { grid-row: 4; }
/* the figure, one line: big, bold, its digits of one width (a row of figures lines up) */
.ar-slide .ar-stat-value {
  font-family: var(--ar-font-heading, inherit);
  font-size: var(--ar-stat-size);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -.01em;
  font-variant-numeric: tabular-nums lining-nums;
  white-space: nowrap;
  color: var(--ar-stat-value-color);
}
/* its unit, half its size, on its baseline */
.ar-slide .ar-stat-unit { font-size: .5em; font-weight: 600; letter-spacing: 0; margin-left: .08em; }
.ar-slide .ar-stat-label {
  margin-top: .35em;
  font-size: .8em;
  color: var(--ar-stat-label-color);
  text-wrap: balance;
}
/* the delta: its tone is its colour, its mark before it */
.ar-slide .ar-stat-delta {
  margin-top: .5em;
  font-size: .72em;
  font-weight: 600;
  font-variant-numeric: tabular-nums lining-nums;
}
.ar-slide .ar-stat-good { color: var(--_ar-stat-good); }
.ar-slide .ar-stat-bad { color: var(--_ar-stat-bad); }
.ar-slide .ar-stat-neutral { color: var(--_ar-stat-neutral); }
/* the mark, in the delta's colour, standing on its baseline (as tall as its capitals, nearly):
   a triangle up or down, a bar for flat. Decorative: the delta's text says it */
.ar-slide .ar-stat-mark {
  display: inline-block;
  width: .7em; height: .62em;
  margin-right: .32em;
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

/* where the delta goes, a class on the Stat: under the label (none, delta-below: the default),
   or beside the figure, on its line, so it takes no line of its own (its row stays empty):
     delta-inline  after the figure, on its baseline, at its own size
     delta-sup     after the figure, smaller, at the top of its line, as an exponent
     delta-pill    after the figure, in a pill of its colour, on the figure's middle
   The figure is then one line of text (a block in the first row: its value and its delta inline,
   a space apart), so it follows the text's alignment (centred in a centred slide or option) and
   the delta sits on the figure's baseline as text does; a figure too wide for both puts the delta
   on the next line. The value keeps its line height, the delta its colour and its mark */
.ar-slide .ar-stat:is(.delta-inline, .delta-sup, .delta-pill) > .ar-stat-figure {
  display: block; grid-row: 1;
  line-height: 1.05;
}
.ar-slide .ar-stat:is(.delta-inline, .delta-sup, .delta-pill) > .ar-stat-figure > .ar-stat-value { display: inline-block; vertical-align: baseline; }
.ar-slide .ar-stat:is(.delta-inline, .delta-sup, .delta-pill) > .ar-stat-figure > .ar-stat-delta {
  display: inline-block;
  margin: 0 0 0 .5em;
  line-height: 1.2;
  white-space: nowrap;
}
.ar-slide .ar-stat.delta-sup > .ar-stat-figure > .ar-stat-delta {
  margin-left: .35em;
  font-size: .62em;
  vertical-align: top;
  translate: 0 .3em;
}
.ar-slide .ar-stat.delta-pill > .ar-stat-figure > .ar-stat-delta {
  margin-left: .55em;
  padding: .2em .6em .22em;
  border-radius: var(--ar-radius-pill);
  background: color-mix(in srgb, currentColor 14%, transparent);
  font-size: .66em;
  line-height: 1.1;
  vertical-align: .55em;
}
.ar-slide .ar-stat.delta-pill > .ar-stat-figure > .ar-stat-delta > .ar-stat-mark { margin-right: .28em; }

/* Stats side by side share their rows: in columns (.cols, .cols-2, -3, -4) that hold a Stat, or
   a block that holds one alone (a .card with a Stat in it), every child spans four rows of the
   columns, and a Stat, or the block that holds it, takes them as its own (grid-template-rows:
   subgrid): its figure on the columns' first row, its label on the second, its delta and its
   caption on the third and fourth. Each row is as tall as the tallest part in it across the row
   of Stats: one with a delta or a caption the others have not leaves theirs level, and every
   surface (a card's, Stat.card's) as tall as its neighbours'. Its own padding is room at the
   edges of the rows it spans (a subgrid's). The columns' rows are then their content's
   (grid-auto-rows auto, not cols-N's equal rows, which would make every part's row as tall as
   the tallest), with no gap between them (a gap would open between a Stat's parts, and wider
   where a row is empty): a row of Stats after the first is the gap apart by its own top margin
   (--ar-gap-md, or the gap-sm, gap or gap-lg class's). In compare, options that are Stats do
   the same (layouts/compare.css) */
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4):has(> .ar-stat, > * > .ar-stat:only-child) {
  --_ar-stat-rows-gap: var(--ar-gap-md);
  grid-auto-rows: auto; row-gap: 0;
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
}

/* the looks: none (plain, the default) is the figure on the slide; card a surface, its fill
   (--_ar-stat-fill) over the sheet .elevated gives it, under its shadow (--_ar-sheet, --_ar-lift:
   utilities.css, Elevation); elevated, the sheet alone, a surface even on a plain Stat. The
   utility class .card (utilities.css: a card's box, !important too, and later in the CSS) matches
   Stat.card as well: this is more specific, so a Stat's surface is its own, with no edge (a flat
   card's transparent border would pad it by its width) */
.ar-slide .ar-stat:is(.card, .elevated) {
  --_ar-stat-fill: var(--ar-stat-card-bg);
  padding: var(--ar-stat-card-pad) calc(var(--ar-stat-card-pad) + .15em) !important;
  border: 0 !important;
  border-radius: var(--_ar-stat-corner) !important;
  background: linear-gradient(var(--_ar-stat-fill), var(--_ar-stat-fill)) var(--_ar-sheet, transparent) !important;
  box-shadow: var(--_ar-lift, none) !important;
}
.ar-slide .ar-stat.elevated { --_ar-stat-fill: transparent; }
/* its corners: its own (the middle step), or the corners left inside the surface it is in (a
   card, a Callout: --_ar-radius-in, utilities.css, Cards) where those are smaller. What a rule on
   it reads (utilities.css, Rules): its colour, no edge, its corners, its padding; (0,2,1), over
   .card's own (a Stat.card is a .card too). On a plain Stat, which has no corners, a line along
   that side (the band), the room beside it its own */
.ar-slide div.ar-stat {
  --_ar-stat-corner: min(var(--_ar-stat-card-radius), var(--_ar-radius-in, var(--_ar-stat-card-radius)));
  --_ar-rule: var(--_ar-stat-rule-color);
  --_ar-rule-edge: 0px;
  --_ar-rule-radius: var(--_ar-stat-corner);
  --_ar-rule-from: var(--ar-stat-card-pad); --_ar-rule-start: calc(var(--ar-stat-card-pad) + .15em);
}
.ar-slide .ar-stat:not(.card, .elevated) { --ar-rule-look: band; --_ar-rule-radius: 0px; }
.ar-slide .ar-stat.rule-top:not(.card, .elevated) { padding-top: calc(var(--ar-rule-width) + .4em) !important; }
.ar-slide .ar-stat.rule-bottom:not(.card, .elevated) { padding-bottom: calc(var(--ar-rule-width) + .4em) !important; }
.ar-slide .ar-stat.rule-left:not(.card, .elevated) { padding-left: calc(var(--ar-rule-width) + .6em) !important; }
.ar-slide .ar-stat.rule-right:not(.card, .elevated) { padding-right: calc(var(--ar-rule-width) + .6em) !important; }
/* in columns or rows (utilities.css), a Stat with a surface is as tall as its row, as a .card
   beside it is: the gap parts them, its margin under it goes */
.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4, .rows) > .ar-stat:is(.card, .elevated) { margin-bottom: 0; }

/* straight in a centred slide's body (Slide.center), as wide as its content, in the middle: a
   card's surface or a rule's line is the figure's, not the slide's width */
.ar-slide.center > .ar-body > .ar-stat { align-self: center; }
</style>
