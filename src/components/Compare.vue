<!-- Options side by side, to choose between: two to four CompareOptions, each headed by its name.
       Compare(marker="vs")
         CompareOption
           h3 Build
           ul.pros(aria-label="Pros")
             li Fits our process
         CompareOption(v-step="2")
           Card(tone="accent")
             Badge(tone="accent" pin) Recommended
             h3 Buy
             ul.pros(aria-label="Pros")
               li Live next quarter
     It holds CompareOptions only (CompareOption.vue); an option holds what it is: its name, the
     h3 it starts with (after a Badge or two and a .kicker), then a p, a list (ul.pros, ul.cons),
     an h4 a small heading of its own (a label), a Card, a StatCard, a Callout, a table. One
     column each, of equal width, as tall as the tallest; with three or more, their text a step
     smaller (every option written counts, revealed or not: the size stays the same from step to
     step). An option's content runs from its top, centred across (a list a block in the middle,
     its items at their start; a table and a card in their own alignment), or at its start
     (--ar-compare-align: start, on the Compare or on one option). Compare draws no box: an option
     that wants one holds a card (as tall as the option, when it is all the option holds), and the
     one to pick is said by what is in it, as anywhere (a Card(tone="accent"), a
     Badge(tone="accent") over its name, a Badge(pin) on the card's edge). Its props:
       marker    a sign between two options, in a disc of one size, centred on the gap and on the
                 row of options, whatever their heights and the theme's font: short words, on one
                 line (it never wraps: two or three letters, vs, or); an arrow (→, ←, ↔, ↑, ↓,
                 ↕, the diagonals, their double and long forms, ->, =>, <->) is drawn as an
                 icon, for a before and an after (never the font's). none, or not given: no sign
       divider   a faint line between two options (true by default; :divider="false" for none)
     Options that are a Stat or a StatCard, or hold one alone, share their rows: their figures on
     one line, their labels on the next, then their deltas and captions (a part one has and
     another has not leaves the rest level). v-step on an option reveals it, the sign and the line
     before it with it: they stand between two options shown (one collapsed by v-step.collapse
     takes no column until it shows). Drawn left to right: the sign and the line on an option's
     left edge. Its sizes are in em and from the theme's tokens: Slide(fit) and the scales shrink
     it whole. The same on any slide. -->
<template>
  <div :class="['ar-compare', { 'ar-compare-divided': divider }]"><slot /></div>
</template>

<script setup lang="ts">
import { computed, provide } from 'vue'
import { COMPARE, arrowOf } from './compare'

defineOptions({ name: 'Compare' })

const props = defineProps({
  // a sign between two options ("vs"; "→", "↔"… an arrow); none, or not given: none
  marker: String,
  // a faint line between two options; :divider="false" for none
  divider: { type: Boolean, default: true },
})

const marker = computed(() => {
  const sign = (props.marker ?? '').trim()
  return sign && sign !== 'none' ? sign : null
})
provide(COMPARE, { marker, arrow: computed(() => arrowOf(marker.value)) })
</script>

<style>
/* Its look, in any slide. Its tokens (tokens.css), each with its default, set by a theme, the
   project's :root, a slide or the Compare in its style:
     --ar-compare-gap                the space between its options, a length (1.5 times
                                     --ar-gap-lg: room for the marker on the line)
     --ar-compare-align              an option's content across: center (the default) or start;
                                     one option's own in its style
     --ar-compare-divider            the line, a CSS border (.05em, the text colour at 22 %)
     --ar-compare-marker-bg-color    the marker's disc (--ar-accent-color)
     --ar-compare-marker-fg-color    its sign (--ar-accent-foreground)
     --ar-compare-marker-ring-color  the ring that parts it from the line (--ar-bg-color)
   A grid, a column per option, every one as wide (grid-auto-flow: column), in one row as tall
   as the tallest. Its gap is worked out on it (registered: em there
   is its text), so the options, whose text may be smaller, place the marker and the line in it
   alike. How it lays its options out is its own, also where a layout lays out its blocks (a side
   of split is a column, (0,3,0)): (0,3,1). An option is a column of its own; it does not clip:
   its marker and the line before it are drawn in the gap, outside it, and a long word wraps. A
   hidden option is no option (:not([hidden])). */
@property --_ar-compare-gap { syntax: '<length>'; inherits: true; initial-value: 0px; }
.ar-slide div.ar-compare {
  display: grid;
  grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr);
  column-gap: var(--_ar-compare-gap);
}
/* an option: a column, its content from the top, a little room over its first line (the line
   beside it starts there); no margin (a cell of the row: a Callout's or a Stat's own bottom margin
   would make it shorter than the row) and no border (border-width 0, which its pseudo-elements
   inherit, rather than the initial medium a border-style of none leaves to inherit): its padding
   box, where the marker and the line are placed, is its whole box, the row's height and its left
   edge. Its content across: centred, or at its start (read on it, so one option may say its own) */
.ar-slide .ar-compare > .ar-compare-option {
  --_ar-compare-disc: 2.1em;
  --_ar-compare-glyph: 1.3em;
  position: relative;
  display: flex; flex-direction: column;
  min-width: 0; min-height: 0;
  box-sizing: border-box;
  margin: 0;
  border-width: 0;
  padding: .85em 0 0;
  overflow-wrap: break-word;
  text-align: var(--_ar-compare-align);
}
/* with three options or more, their text a step smaller (their names keep their size, from the
   title's token): every option written counts, one collapsed until a later step too */
.ar-slide .ar-compare:has(> :nth-child(3 of .ar-compare-option:not([hidden]))) > .ar-compare-option { font-size: .85em; }
/* its content across: a list a block in the middle, as wide as its longest item, its items at
   their start; a table keeps its own alignment, as a card does (put back at its start, of no
   specificity, so that a class on it, .center, says otherwise). A card (a StatCard) or a Callout
   that is all an option holds is as tall as the option, from its top: the boxes of a row of
   options are as tall as each other */
.ar-slide .ar-compare-option > :is(ul, ol) { align-self: var(--_ar-compare-align); max-width: 100%; text-align: start; }
.ar-slide .ar-compare-option > table { text-align: start; }
.ar-slide .ar-compare-option > .ar-badge { align-self: var(--_ar-compare-align); }
:where(.ar-slide .ar-compare-option > .ar-badge:not(:last-child, .ar-badge-pin)) { margin-bottom: .6em; }
:where(.ar-slide .ar-compare-option > :is(.ar-card, .ar-callout)) { text-align: start; }
.ar-slide .ar-compare > .ar-compare-option:has(> :is(.ar-card, .ar-callout):only-child) { padding-top: 0; }
.ar-slide .ar-compare-option > :is(.ar-card, .ar-callout):only-child { flex: 1 1 auto; }
/* a card that is all an option holds is the option's box: its content is laid out as an option's
   (a column, its name, its h4s, its lists, the block that fills the rest: below), at its start */
.ar-slide .ar-compare-option > .ar-card:only-child { display: flex; flex-direction: column; }
/* its name: the h3 it starts with, after a Badge or two and a .kicker if it has them (an h3
   after a plain p is a heading of its text); an h4 a small heading inside it (Pros, Cons), a label
   (--ar-label-size, -case, -tracking, -weight and -color: tokens.css); its lists closer to the
   text than the slide's are; no margin before its first line or after its last. In the option, or
   in the card that is all it holds */
.ar-slide :is(.ar-compare-option, .ar-compare-option > .ar-card:only-child) > h3:nth-child(1 of :not(.ar-badge, .kicker)) {
  margin: 0 0 .4em;
  font-size: calc(var(--ar-title) * .5);
  line-height: 1.15;
}
.ar-slide :is(.ar-compare-option, .ar-compare-option > .ar-card:only-child) > h4 {
  margin: .5em 0 .1em;
  font-size: var(--ar-label-size); font-weight: var(--ar-label-weight);
  letter-spacing: var(--ar-label-tracking); text-transform: var(--ar-label-case);
  color: var(--_ar-label-color);
}
.ar-slide :is(.ar-compare-option, .ar-compare-option > .ar-card:only-child) > :is(ul, ol) { margin: .1em 0 .5em; }
.ar-slide :is(.ar-compare-option, .ar-compare-option > .ar-card:only-child) > :first-child { margin-top: 0; }
.ar-slide :is(.ar-compare-option, .ar-compare-option > .ar-card:only-child) > :last-child { margin-bottom: 0; }
/* a block placed with top / middle / bottom / center (utilities.css) straight in an option (or in
   the card that is all it holds) fills the height left in it, so it has room to place its content
   (a price at the bottom) */
.ar-slide :is(.ar-compare-option, .ar-compare-option > .ar-card:only-child) > :is(.top, .middle, .bottom, .center) { flex: 1 1 auto; min-height: 0; }

/* the marker: its sign (data-ar-marker, CompareOption.vue) in a disc of one size
   (--_ar-compare-disc, in its own text's em), on the left edge of every option with another in a
   column before it, in the middle of the gap and of the row (the option is as tall as the row, its
   padding box its whole box), drawn by that option (so v-step reveals it with it): its right side
   at the option's left edge (right: 100%), the gap's half less the disc's apart, its fill inside
   the option's own side borders (none, but what a class on it gives: background-clip), round (the
   pill step: a theme with square pills has a square marker), a ring of the backdrop around it,
   which parts it from the line. Its text one line (it never wraps), trimmed to its letters'
   height (text-box: from its x-height to its baseline, the height of vs, or, +), in the middle of
   the disc whatever the theme's font; a browser without text-box centres the line (flex) */
.ar-slide .ar-compare > .ar-compare-option[data-ar-marker]:nth-child(n + 2 of .ar-compare-option:not([hidden], .ar-step-collapsed))::before {
  content: attr(data-ar-marker);
  position: absolute; z-index: 2;
  top: 50%; right: 100%;
  translate: 0 -50%;
  box-sizing: content-box;
  width: var(--_ar-compare-disc); height: var(--_ar-compare-disc);
  margin-right: calc(var(--_ar-compare-gap) / 2 - var(--_ar-compare-disc) / 2);
  border: 0 solid transparent; border-left-width: inherit; border-right-width: inherit;
  border-radius: min(var(--ar-radius-pill), 50%);
  background: var(--_ar-compare-marker-bg-color) padding-box;
  color: var(--_ar-compare-marker-fg-color);
  box-shadow: 0 0 0 .2em var(--_ar-compare-marker-ring-color);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--ar-font-heading, inherit);
  font-size: .66em; font-weight: 700; line-height: 1; letter-spacing: 0; text-transform: none;
  text-align: center;
  white-space: nowrap;
  opacity: var(--_ar-compare-between, 1);
  transition: opacity var(--ar-step-duration) ease;
}
@supports (text-box: trim-both ex alphabetic) {
  .ar-slide .ar-compare > .ar-compare-option[data-ar-marker]:nth-child(n + 2 of .ar-compare-option:not([hidden], .ar-step-collapsed))::before {
    display: block; align-content: center;
    text-box: trim-both ex alphabetic;
  }
}
/* an arrow (data-ar-arrow, CompareOption.vue: its direction, compare.ts), drawn as an icon, not
   a character of the theme's font (which sits at its own height in each font): strokes with round
   ends, in the sign's colour on the disc, as an icon set's arrows are drawn (24 units a side,
   strokes of 2.5), each part a gradient in the disc's middle (--_ar-compare-glyph a side, in the
   marker's em), so it is centred by its geometry. Three drawings: → (the shaft from 5 to 19 at
   12, the head from 12,5 to the point at 19,12 and back to 12,19), ↔ (the same shaft, a head of 5
   at each end) and ↗ (the head from 7,7 to the corner at 17,7 and down to 17,17, the shaft from
   7,17 to 17,7); every other direction is one of them turned a quarter or a half (the disc, round
   or the square of a theme with square pills, turns into itself). It has no text: a screen
   reader reads the options alone */
.ar-slide .ar-compare > .ar-compare-option[data-ar-arrow]:nth-child(n + 2 of .ar-compare-option:not([hidden], .ar-step-collapsed))::before {
  --_u: calc(var(--_ar-compare-glyph) / 24);
  --_h: calc(var(--_u) * 1.25);
  --_o: calc((var(--_ar-compare-disc) - var(--_ar-compare-glyph)) / 2);
  --_aa: .02em;
  --_fg: var(--_ar-compare-marker-fg-color);
  content: "";
  background:
    linear-gradient(var(--_fg), var(--_fg)) calc(var(--_o) + var(--_u) * 5) calc(var(--_o) + var(--_u) * 12 - var(--_h)) / calc(var(--_u) * 14) calc(var(--_h) * 2) no-repeat content-box,
    linear-gradient(45deg, transparent calc(50% - var(--_h) - var(--_aa)), var(--_fg) calc(50% - var(--_h) + var(--_aa)) calc(50% + var(--_h) - var(--_aa)), transparent calc(50% + var(--_h) + var(--_aa))) calc(var(--_o) + var(--_u) * 12) calc(var(--_o) + var(--_u) * 5) / calc(var(--_u) * 7) calc(var(--_u) * 7) no-repeat content-box,
    linear-gradient(135deg, transparent calc(50% - var(--_h) - var(--_aa)), var(--_fg) calc(50% - var(--_h) + var(--_aa)) calc(50% + var(--_h) - var(--_aa)), transparent calc(50% + var(--_h) + var(--_aa))) calc(var(--_o) + var(--_u) * 12) calc(var(--_o) + var(--_u) * 12) / calc(var(--_u) * 7) calc(var(--_u) * 7) no-repeat content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 5) calc(var(--_o) + var(--_u) * 12), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 12) calc(var(--_o) + var(--_u) * 5), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 19) calc(var(--_o) + var(--_u) * 12), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 12) calc(var(--_o) + var(--_u) * 19), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    var(--_ar-compare-marker-bg-color) padding-box;
}
.ar-slide .ar-compare > .ar-compare-option:is([data-ar-arrow="left-right"], [data-ar-arrow="up-down"]):nth-child(n + 2 of .ar-compare-option:not([hidden], .ar-step-collapsed))::before {
  background:
    linear-gradient(var(--_fg), var(--_fg)) calc(var(--_o) + var(--_u) * 5) calc(var(--_o) + var(--_u) * 12 - var(--_h)) / calc(var(--_u) * 14) calc(var(--_h) * 2) no-repeat content-box,
    linear-gradient(45deg, transparent calc(50% - var(--_h) - var(--_aa)), var(--_fg) calc(50% - var(--_h) + var(--_aa)) calc(50% + var(--_h) - var(--_aa)), transparent calc(50% + var(--_h) + var(--_aa))) calc(var(--_o) + var(--_u) * 14) calc(var(--_o) + var(--_u) * 7) / calc(var(--_u) * 5) calc(var(--_u) * 5) no-repeat content-box,
    linear-gradient(135deg, transparent calc(50% - var(--_h) - var(--_aa)), var(--_fg) calc(50% - var(--_h) + var(--_aa)) calc(50% + var(--_h) - var(--_aa)), transparent calc(50% + var(--_h) + var(--_aa))) calc(var(--_o) + var(--_u) * 14) calc(var(--_o) + var(--_u) * 12) / calc(var(--_u) * 5) calc(var(--_u) * 5) no-repeat content-box,
    linear-gradient(135deg, transparent calc(50% - var(--_h) - var(--_aa)), var(--_fg) calc(50% - var(--_h) + var(--_aa)) calc(50% + var(--_h) - var(--_aa)), transparent calc(50% + var(--_h) + var(--_aa))) calc(var(--_o) + var(--_u) * 5) calc(var(--_o) + var(--_u) * 7) / calc(var(--_u) * 5) calc(var(--_u) * 5) no-repeat content-box,
    linear-gradient(45deg, transparent calc(50% - var(--_h) - var(--_aa)), var(--_fg) calc(50% - var(--_h) + var(--_aa)) calc(50% + var(--_h) - var(--_aa)), transparent calc(50% + var(--_h) + var(--_aa))) calc(var(--_o) + var(--_u) * 5) calc(var(--_o) + var(--_u) * 12) / calc(var(--_u) * 5) calc(var(--_u) * 5) no-repeat content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 5) calc(var(--_o) + var(--_u) * 12), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 19) calc(var(--_o) + var(--_u) * 12), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 14) calc(var(--_o) + var(--_u) * 7), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 14) calc(var(--_o) + var(--_u) * 17), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 10) calc(var(--_o) + var(--_u) * 7), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 10) calc(var(--_o) + var(--_u) * 17), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    var(--_ar-compare-marker-bg-color) padding-box;
}
.ar-slide .ar-compare > .ar-compare-option:is([data-ar-arrow="up-right"], [data-ar-arrow="down-right"], [data-ar-arrow="down-left"], [data-ar-arrow="up-left"]):nth-child(n + 2 of .ar-compare-option:not([hidden], .ar-step-collapsed))::before {
  background:
    linear-gradient(var(--_fg), var(--_fg)) calc(var(--_o) + var(--_u) * 7) calc(var(--_o) + var(--_u) * 7 - var(--_h)) / calc(var(--_u) * 10) calc(var(--_h) * 2) no-repeat content-box,
    linear-gradient(var(--_fg), var(--_fg)) calc(var(--_o) + var(--_u) * 17 - var(--_h)) calc(var(--_o) + var(--_u) * 7) / calc(var(--_h) * 2) calc(var(--_u) * 10) no-repeat content-box,
    linear-gradient(135deg, transparent calc(50% - var(--_h) - var(--_aa)), var(--_fg) calc(50% - var(--_h) + var(--_aa)) calc(50% + var(--_h) - var(--_aa)), transparent calc(50% + var(--_h) + var(--_aa))) calc(var(--_o) + var(--_u) * 7) calc(var(--_o) + var(--_u) * 7) / calc(var(--_u) * 10) calc(var(--_u) * 10) no-repeat content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 7) calc(var(--_o) + var(--_u) * 7), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 17) calc(var(--_o) + var(--_u) * 7), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 17) calc(var(--_o) + var(--_u) * 17), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    radial-gradient(circle at calc(var(--_o) + var(--_u) * 7) calc(var(--_o) + var(--_u) * 17), var(--_fg) calc(var(--_h) - var(--_aa)), transparent calc(var(--_h) + var(--_aa))) content-box,
    var(--_ar-compare-marker-bg-color) padding-box;
}
.ar-slide .ar-compare > .ar-compare-option:is([data-ar-arrow="down"], [data-ar-arrow="up-down"], [data-ar-arrow="down-right"]):nth-child(n + 2 of .ar-compare-option:not([hidden], .ar-step-collapsed))::before { rotate: 90deg; }
.ar-slide .ar-compare > .ar-compare-option:is([data-ar-arrow="left"], [data-ar-arrow="down-left"]):nth-child(n + 2 of .ar-compare-option:not([hidden], .ar-step-collapsed))::before { rotate: 180deg; }
.ar-slide .ar-compare > .ar-compare-option:is([data-ar-arrow="up"], [data-ar-arrow="up-left"]):nth-child(n + 2 of .ar-compare-option:not([hidden], .ar-step-collapsed))::before { rotate: -90deg; }
/* the line: in the middle of the gap before every option with another in a column before it
   (drawn by it, from its top to its bottom, as the marker is: its right side the gap's half from
   the option's left edge, moved by half its own width) */
.ar-slide .ar-compare-divided > .ar-compare-option:nth-child(n + 2 of .ar-compare-option:not([hidden], .ar-step-collapsed))::after {
  content: "";
  position: absolute;
  top: 0; bottom: 0; right: 100%;
  width: 0;
  margin-right: calc(var(--_ar-compare-gap) / 2);
  border-left: var(--_ar-compare-divider);
  border-right: 0 solid transparent; border-right-width: inherit;
  translate: 50% 0;
  opacity: var(--_ar-compare-between, 1);
  transition: opacity var(--ar-step-duration) ease;
}
/* while the option in the column before an option waits for its step, that option's marker and
   line wait with it (the option's own fade, base.css's, does not reach them: they are its
   pseudo-elements, faded here the same way). The option before is the one ranked one less among
   those in a column: up to the fourth */
.ar-slide .ar-compare > :nth-child(1 of .ar-compare-option:not([hidden], .ar-step-collapsed)).ar-step-hidden ~ :nth-child(2 of .ar-compare-option:not([hidden], .ar-step-collapsed)),
.ar-slide .ar-compare > :nth-child(2 of .ar-compare-option:not([hidden], .ar-step-collapsed)).ar-step-hidden ~ :nth-child(3 of .ar-compare-option:not([hidden], .ar-step-collapsed)),
.ar-slide .ar-compare > :nth-child(3 of .ar-compare-option:not([hidden], .ar-step-collapsed)).ar-step-hidden ~ :nth-child(4 of .ar-compare-option:not([hidden], .ar-step-collapsed)) {
  --_ar-compare-between: 0;
}

/* Stats side by side share their rows: when an option is a Stat, or holds one alone (a StatCard,
   a card with a Stat in it), every option spans six rows of the Compare (the Stat's: a delta above
   its figure, its figure, its label, a delta under it, its caption, a delta at its foot:
   Stat.vue), and passes them down (grid-template-rows: subgrid) to the Stat, which places each
   part in its row. Each row is as tall as the tallest part in it across the options: a delta or a
   caption one Stat has and another has not leaves the others' parts level, every option as tall
   as the row. Its padding (an option's, a card's) is room at the edges of the rows it spans. The
   last row of each six is 1fr, as in .cols (Stat.vue): an option beside them that is no Stat and
   is taller makes that row taller, not every part's. An option collapsed until a later step does
   not turn the rows on */
.ar-slide .ar-compare:has(> .ar-compare-option:not([hidden], .ar-step-collapsed) > .ar-stat:only-child:not(.ar-step-collapsed), > .ar-compare-option:not([hidden], .ar-step-collapsed) > :only-child:not(.ar-step-collapsed) > .ar-stat:only-child:not(.ar-step-collapsed)) {
  grid-auto-rows: auto auto auto auto auto 1fr; row-gap: 0;
}
.ar-slide .ar-compare:has(> .ar-compare-option:not([hidden], .ar-step-collapsed) > .ar-stat:only-child:not(.ar-step-collapsed), > .ar-compare-option:not([hidden], .ar-step-collapsed) > :only-child:not(.ar-step-collapsed) > .ar-stat:only-child:not(.ar-step-collapsed)) > .ar-compare-option {
  grid-row: span 6;
}
.ar-slide .ar-compare > .ar-compare-option:has(> .ar-stat:only-child, > :only-child > .ar-stat:only-child),
.ar-slide .ar-compare > .ar-compare-option > :only-child:has(> .ar-stat:only-child) {
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: subgrid; grid-row: span 6; row-gap: 0;
}
.ar-slide .ar-compare > .ar-compare-option > .ar-stat:only-child,
.ar-slide .ar-compare > .ar-compare-option > :only-child > .ar-stat:only-child {
  grid-template-rows: subgrid; grid-row: span 6; row-gap: 0;
  margin-bottom: 0;
}
</style>
