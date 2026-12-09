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
     the tone follows from the trend and good: a trend the way good says is good, the other way
     bad; flat, none, or good="none", neutral. A hyphen starting the value or the delta is drawn as
     a minus sign (−42 %, not -42 %).
     Its look is a class on it: none (or plain) a figure and its label on the slide; card on a
     surface; bar under a rule in the accent; card and bar together, both. In development it warns
     about a trend or a good it does not know, and about a delta whose sign does not say its trend
     (the mark alone would show it, in no text). -->
<template>
  <div class="ar-stat">
    <div class="ar-stat-value">{{ minus(value) }}<span class="ar-stat-unit" v-if="unit">{{ unit }}</span></div>
    <div class="ar-stat-label" v-if="label">{{ label }}</div>
    <div v-if="hasDelta" :class="['ar-stat-delta', `ar-stat-${tone}`, direction && `ar-stat-${direction}`]">
      <span class="ar-stat-mark" v-if="direction" aria-hidden="true"></span>{{ minus(delta) }}
    </div>
    <div class="ar-stat-caption" v-if="$slots.default"><slot /></div>
  </div>
</template>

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
  // how it changed, as written: its sign is its trend ("+12%", "−42 ms")
  delta: [String, Number],
  // up, down, flat or none (no mark): what the delta's sign says, unless given
  trend: String as PropType<Trend>,
  // the way that is better: up (the default), down (a latency, a cost), none (neither: the delta
  // in the neutral colour)
  good: { type: String as PropType<Good>, default: 'up' },
})

const text = (v: string | number | undefined) => (v == null ? '' : String(v))
// a hyphen-minus starting it is a minus sign, as a figure is set (−42, not -42)
const minus = (v: string | number | undefined) => text(v).replace(/^(\s*)-(?=[\s\d.,])/, '$1−')
// the trend its sign says: + up; −, - or – down; ± flat; none without a sign
const signed = (v: string): Trend | null => {
  const c = v.trimStart()[0]
  return c === '+' ? 'up' : c === '-' || c === '−' || c === '–' ? 'down' : c === '±' ? 'flat' : null
}

const hasDelta = computed(() => text(props.delta).trim() !== '')
const sign = computed(() => signed(text(props.delta)))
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

// said once per page in development (the presenter view and the export draw each slide again)
const said = new Set<string>()
const warn = (message: string) => {
  if (said.has(message)) return
  said.add(message)
  console.warn(`[arao] ${message}`)
}
if (import.meta.env.DEV) watchEffect(() => {
  const what = `Stat "${text(props.value)}"${props.label ? ` (${props.label})` : ''}`
  if (props.trend != null && !TRENDS.includes(props.trend))
    warn(`${what}: trend="${props.trend}" is none of up, down, flat, none: the delta's sign says its trend`)
  if (!GOODS.includes(props.good)) warn(`${what}: good="${props.good}" is none of up, down, none: up is taken`)
  const t = trend.value
  if (hasDelta.value && (t === 'up' || t === 'down') && sign.value !== t)
    warn(sign.value
      ? `${what}: its delta "${text(props.delta)}" says ${sign.value} and its trend ${t}: its mark would contradict its text (what a screen reader and the PDF's text say): make them agree`
      : `${what}: its delta "${text(props.delta)}" has no sign, and its trend is ${t}: the mark alone would show it, in no text (a screen reader, the PDF's text): write the sign in the delta (+ or −)`)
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
     --ar-stat-good         a change for the better (a green mixed with the text colour)
     --ar-stat-bad          a change for the worse (a red mixed with the text colour)
     --ar-stat-neutral      neither: flat, no trend, good="none" (--ar-muted)
     --ar-stat-card-pad     Stat.card's padding (.75em .9em)
     --ar-stat-card-bg      its fill (the text colour at 6 %)
     --ar-stat-card-radius  its corners (2 x --ar-radius)
     --ar-stat-bar-width    Stat.bar's rule: its thickness (.12em)
     --ar-stat-bar-color    its colour (--ar-accent)
   The colours that are other tokens are read through a private --_ar-stat-… (tokens.css). On a
   section, whose background is the accent, the section sets good, bad and the bar to its text
   colour (layouts/section.css): the delta's sign and its mark still say which way it went.
   The parts are divs, never a p or a heading: a layout's rule for the paragraphs of its blocks
   (grid's) does not reach them, and a Stat never names the slide (its first heading does).
   (0,2,0) under .ar-slide: a theme's or a deck's rule as specific, loaded after this file, wins.
   The surface of card and the rule of bar are the look (!important): they win over a layout's
   rule for its own blocks (a Stat that is a block of grid: its padding, its cards). */
:where(.ar-slide .ar-stat) { margin: 0 0 .6em; }
.ar-slide .ar-stat {
  display: flex; flex-direction: column;
  box-sizing: border-box; min-width: 0;
  line-height: 1.25;
}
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
.ar-slide .ar-stat-good { color: var(--ar-stat-good); }
.ar-slide .ar-stat-bad { color: var(--ar-stat-bad); }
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

/* the looks: none (plain, the default) is the figure on the slide; card a surface; bar a rule in
   the accent over it, the room under the rule its own unless a card pads it */
.ar-slide .ar-stat.card {
  padding: var(--ar-stat-card-pad) !important;
  background: var(--ar-stat-card-bg) !important;
  border-radius: var(--_ar-stat-card-radius) !important;
}
.ar-slide .ar-stat.bar { border-top: var(--ar-stat-bar-width) solid var(--_ar-stat-bar-color) !important; }
.ar-slide .ar-stat.bar:not(.card) { padding-top: .5em !important; }

/* straight in a centred slide's body (Slide.center), as wide as its content, in the middle: a
   card's surface or a bar's rule is the figure's, not the slide's width */
.ar-slide.center > .ar-body > .ar-stat { align-self: center; }
</style>
