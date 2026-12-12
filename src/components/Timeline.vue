<!-- Milestones on a line: a roadmap, how we got here. A dot for each TimelineItem, a line from dot
     to dot, down the block or across it.
       Timeline(current="2")
         TimelineItem(label="Q1") Twelve customer interviews
         TimelineItem(label="Q2") A private beta
         TimelineItem(label="Q3") General availability
     It holds TimelineItems only (TimelineItem.vue: its label, its text, its own state); what is
     drawn (the dots, the line) is the items' own ::before and ::after, so the list keeps its
     semantics: an ol, an li per item. Its props:
       direction  vertical (the default): the items down the block, the dot of each beside its
                  label, its text from the start; horizontal: across the block, a column per
                  item, of equal width, the dots on one line, each label and text centred under
                  its dot (3 to 6 items, 7 short ones at most), left to right
       advance    every item shown, the current one a step further at each step of the slide
                  (core/sequence.ts). It takes a step of the slide per TimelineItem, the next
                  ones in the order the slide is written: after the steps of what comes before it
                  (a v-step, another advancing list), or from the first step of a v-step-from on
                  it or around it. It wins over current (which warns)
       current    where the timeline stands (core/sequence.ts): the place of the current item,
                  1-based (current="2", :current="step + 1"); false, none current and what shows
                  done. Without it, items that carry v-step make it automatic: the last one shown
                  is current, those shown before it done. Without either, no state: every dot in
                  the colour on a faint line. An item's own state wins (TimelineItem state="…").
                  Bound to the slide's step, it adds no step to the slide (advance does)
     Each item carries its state as data-ar-state (done, current, upcoming; none without one) and
     the current one aria-current="step" (components/sequence.ts reads it in each drawing of the
     deck: the audience's, the presenter's, the export's pages). Sizes in em of its text: a
     text-* class on it, Slide(fit) and the scales size it whole. In a centred block
     (Slide(align="center"), .center) a vertical one is centred, its text still from the start (at
     the end on a slide aligned at the end). The same on any slide; not
     raised (a line on the slide: put it in a card to raise it). -->
<template>
  <ol ref="el" :class="['ar-timeline', `ar-timeline-${layout}`]"><slot /></ol>
</template>

<script setup lang="ts">
import { computed, ref, type PropType } from 'vue'
import type { SequenceCurrent } from '../core/sequence'
import { provideSequence } from './sequence'
import { warnOnce } from './warn-once'

defineOptions({ name: 'Timeline' })

type TimelineDirection = 'vertical' | 'horizontal'
const DIRECTIONS: readonly TimelineDirection[] = ['vertical', 'horizontal']

const props = defineProps({
  // vertical (the default): down the block; horizontal: across it
  direction: { type: String as PropType<TimelineDirection>, default: 'vertical' },
  // every item shown, the current one moving with the slide's steps, a step per TimelineItem
  advance: Boolean,
  // the current item: its place, 1-based, or false (none current); unset, automatic with v-step
  current: { type: [Number, String, Boolean] as PropType<SequenceCurrent>, default: undefined },
})

const el = ref<HTMLElement | null>(null)
// a direction it does not know is drawn vertical (and warns, once)
const layout = computed<TimelineDirection>(() => {
  if (DIRECTIONS.includes(props.direction)) return props.direction
  warnOnce(`Timeline's direction="${props.direction}" is none of ${DIRECTIONS.join(', ')}: it is drawn vertical`)
  return 'vertical'
})
provideSequence('timeline', el, 'ar-timeline-item', () => props.current, () => props.advance, 'Timeline')
</script>

<style>
/* Its look (the items' too: TimelineItem.vue draws none of its own), in any slide. Its tokens
   (tokens.css), each with its default, set by a theme, the project's :root, a slide, the Timeline
   or one item in its style:
     --ar-timeline-dot-size     the dots (.55em)
     --ar-timeline-gap          between the items (.8em)
     --ar-timeline-line-color         the line from dot to dot (the text colour at 25 %)
     --ar-timeline-color        the dots, the line up to the current item, its label (--ar-accent-color)
     --ar-timeline-<state>-color, -dot-color, -opacity, -weight
                                each state's look (done, current, upcoming): its text (its label
                                and its text), its dot, its opacity, its weight
   The sizes are worked out on the list (registered: em there is the list's text), every item and
   mark sharing them, the items' text a size down (.8em, the label back up to the list's):
     --_ar-timeline-em     1em of the list, the unit of what follows
     --_ar-timeline-dot-size   a dot
     --_ar-timeline-gap    between the items
   then the line's width, the ring around a current dot (and the room kept for it), and the middle
   of an item's first line, where a vertical timeline's dot sits (its label's, when it has one).
   The list: no marker of the browser's (a zero-width one, not none: WebKit drops the list role of
   a list with none, and VoiceOver would not read it as a list), no indent. Specificity (0,2,1)
   for the list, as an agenda's: a layout's rule for its blocks wins (split's margin and padding on
   a right-hand side, for its divider) */
@property --_ar-timeline-em { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_ar-timeline-dot-size { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_ar-timeline-gap { syntax: '<length>'; inherits: true; initial-value: 0px; }
.ar-slide ol.ar-timeline {
  --_ar-timeline-em: 1em;
  --_ar-timeline-dot-size: var(--ar-timeline-dot-size);
  --_ar-timeline-gap: var(--ar-timeline-gap);
  --_ar-timeline-line-width: calc(var(--_ar-timeline-em) * .08);
  --_ar-timeline-halo: calc(var(--_ar-timeline-em) * .15);
  list-style: "\200B";
  margin: 0; padding: 0;
}
/* an item: its text a size down, its marks' colours (read on each item, so that a token set on
   one counts; each set on every item, so that a list inside a current item has none of its ring):
     --_ar-timeline-fill   its dot's fill (an upcoming one is hollow); --_ar-timeline-ring its ring
     --_ar-timeline-glow   the ring around a current dot */
.ar-slide .ar-timeline > .ar-timeline-item {
  --_ar-timeline-mid: calc(var(--_ar-timeline-em) * .52);
  --_ar-timeline-fill: var(--_ar-timeline-color);
  --_ar-timeline-ring: transparent;
  --_ar-timeline-glow: transparent;
  position: relative;
  margin: 0;
  font-size: .8em; line-height: 1.3;
  overflow-wrap: break-word;
}
/* its label (the label prop): on a line of its own, bold, at the list's size; its text's margins
   inside it go */
.ar-slide .ar-timeline > .ar-timeline-item:has(> .ar-timeline-label) { --_ar-timeline-mid: calc(var(--_ar-timeline-em) * .6); }
.ar-slide .ar-timeline-item > .ar-timeline-label {
  display: block;
  margin: 0 0 .15em;
  font-size: 1.25em; line-height: 1.2; font-weight: 700;
  color: inherit;
  text-wrap: balance;
}
.ar-slide .ar-timeline-item > p { margin: 0; }
.ar-slide .ar-timeline-item > p + p { margin-top: .4em; }
.ar-slide .ar-timeline-item > :last-child:not(.ar-timeline-label) { margin-bottom: 0; }
/* the dot, and the line to the next item: drawn, so read by nobody. The dot a disc on the pill
   step (--ar-radius-pill), as a badge's dot is, filled (hollow, an upcoming one) and ringed when
   current */
.ar-slide .ar-timeline > .ar-timeline-item::before {
  content: "";
  position: absolute;
  box-sizing: border-box;
  width: var(--_ar-timeline-dot-size); height: var(--_ar-timeline-dot-size);
  border: var(--_ar-timeline-line-width) solid var(--_ar-timeline-ring);
  border-radius: var(--ar-radius-pill);
  background: var(--_ar-timeline-fill);
  box-shadow: 0 0 0 var(--_ar-timeline-halo) var(--_ar-timeline-glow);
}
.ar-slide .ar-timeline > .ar-timeline-item:not(:last-child)::after {
  content: "";
  position: absolute;
  background: var(--ar-timeline-line-color);
  transition: opacity var(--ar-step-duration) ease;
}

/* vertical: the items down the block, the dot of each beside its first line, the line from dot to
   dot (each item draws the one to the next), its text from the start (in a centred block, the
   list itself centred). How it lays its items out is its own, also where a layout lays out its
   blocks (split's sides are columns, (0,3,0)): written in the body or a zone, (0,3,1) */
.ar-slide :is(.ar-body, .ar-zone) ol.ar-timeline-vertical { display: flex; }
.ar-slide ol.ar-timeline-vertical {
  display: flex; flex-direction: column; gap: var(--_ar-timeline-gap);
  text-align: start;
}
.ar-slide .ar-timeline-vertical > .ar-timeline-item {
  padding-inline-start: calc(var(--_ar-timeline-halo) + var(--_ar-timeline-dot-size) + var(--_ar-timeline-em) * .6);
}
.ar-slide .ar-timeline-vertical > .ar-timeline-item::before {
  top: calc(var(--_ar-timeline-mid) - var(--_ar-timeline-dot-size) / 2);
  inset-inline-start: var(--_ar-timeline-halo);
}
.ar-slide .ar-timeline-vertical > .ar-timeline-item:not(:last-child)::after {
  inset-inline-start: calc(var(--_ar-timeline-halo) + var(--_ar-timeline-dot-size) / 2 - var(--_ar-timeline-line-width) / 2);
  width: var(--_ar-timeline-line-width);
  top: calc(var(--_ar-timeline-mid) + var(--_ar-timeline-dot-size) / 2 + var(--_ar-timeline-halo));
  bottom: calc(var(--_ar-timeline-dot-size) / 2 + var(--_ar-timeline-halo) - var(--_ar-timeline-mid) - var(--_ar-timeline-gap));
}
:where(.ar-slide[data-ar-align-x="center"] > .ar-body, .ar-slide .center) > ol.ar-timeline-vertical {
  width: fit-content; max-width: 100%; margin-inline: auto;
}
:where(.ar-slide[data-ar-align-x="end"] > .ar-body) > ol.ar-timeline-vertical {
  width: fit-content; max-width: 100%; margin-inline-start: auto;
}

/* horizontal: a column per item, of equal width, its label and text centred under its dot (its
   grid its own, as above). A column is at most 8em of the list's text wide (a step's measure):
   items enough to fill the row share it, fewer sit together in its middle, not spread out with
   long lines; in a narrower block they share it again. Left to right whatever the page's dir:
   its line runs that way (Arao has no right-to-left mode). The dot centred at the top of its
   column, the line from dot to dot across the gap */
.ar-slide :is(.ar-body, .ar-zone) ol.ar-timeline-horizontal { display: grid; }
.ar-slide ol.ar-timeline-horizontal {
  display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, calc(var(--_ar-timeline-em) * 8));
  justify-content: center;
  column-gap: var(--_ar-timeline-gap);
  text-align: center;
  direction: ltr;
}
.ar-slide .ar-timeline-horizontal > .ar-timeline-item {
  padding-top: calc(var(--_ar-timeline-halo) * 2 + var(--_ar-timeline-dot-size) + var(--_ar-timeline-em) * .4);
}
.ar-slide .ar-timeline-horizontal > .ar-timeline-item::before {
  top: var(--_ar-timeline-halo);
  left: calc(50% - var(--_ar-timeline-dot-size) / 2);
}
.ar-slide .ar-timeline-horizontal > .ar-timeline-item:not(:last-child)::after {
  top: calc(var(--_ar-timeline-halo) + var(--_ar-timeline-dot-size) / 2 - var(--_ar-timeline-line-width) / 2);
  height: var(--_ar-timeline-line-width);
  left: calc(50% + var(--_ar-timeline-dot-size) / 2 + var(--_ar-timeline-halo));
  width: calc(100% + var(--_ar-timeline-gap) - var(--_ar-timeline-dot-size) - var(--_ar-timeline-halo) * 2);
}

/* the states (data-ar-state, components/sequence.ts), each its own tokens (tokens.css): done, its
   dot in the colour (the progress); current, its dot ringed and its label in the colour; still to
   come, its dot hollow and its text muted. The line in the colour up to the last done or current
   item. With no state, the look of done's dots, on a faint line. A state is drawn, and the current
   item carries aria-current="step" (TimelineItem.vue) */
.ar-slide .ar-timeline > .ar-timeline-item[data-ar-state="done"] {
  --_ar-timeline-fill: var(--_ar-timeline-done-dot-color);
  color: var(--_ar-timeline-done-color);
  opacity: var(--_ar-timeline-done-opacity);
  font-weight: var(--_ar-timeline-done-weight);
}
.ar-slide .ar-timeline > .ar-timeline-item[data-ar-state="current"] {
  --_ar-timeline-fill: var(--_ar-timeline-current-dot-color);
  --_ar-timeline-glow: color-mix(in srgb, var(--_ar-timeline-current-dot-color) 30%, transparent);
  color: var(--_ar-timeline-current-color);
  opacity: var(--_ar-timeline-current-opacity);
  font-weight: var(--_ar-timeline-current-weight);
}
.ar-slide .ar-timeline > .ar-timeline-item[data-ar-state="current"] > .ar-timeline-label { color: var(--_ar-timeline-current-label-color); }
.ar-slide .ar-timeline > .ar-timeline-item[data-ar-state="upcoming"] {
  --_ar-timeline-fill: transparent;
  --_ar-timeline-ring: var(--_ar-timeline-upcoming-dot-color);
  color: var(--_ar-timeline-upcoming-color);
  opacity: var(--_ar-timeline-upcoming-opacity);
  font-weight: var(--_ar-timeline-upcoming-weight);
}
.ar-slide .ar-timeline > .ar-timeline-item:has(~ .ar-timeline-item:is([data-ar-state="done"], [data-ar-state="current"]))::after {
  background: var(--_ar-timeline-color);
}
/* revealed by steps, the line only to an item shown: that of the last item shown goes, until one
   after it shows, and so does one to an item still hidden (steps out of order: 1 and 3 shown, 2
   not yet). To the next item laid out: one collapsed by v-step.collapse (or hidden) takes no
   place, and the line goes past it to the one after (past three at most, to one hidden) */
.ar-slide .ar-timeline > .ar-timeline-item:is(
  :not(:has(~ .ar-timeline-item:not(.ar-step-hidden, .ar-step-collapsed, [hidden]))),
  :has(+ .ar-step-hidden),
  :has(+ :is(.ar-step-collapsed, [hidden]) + .ar-step-hidden),
  :has(+ :is(.ar-step-collapsed, [hidden]) + :is(.ar-step-collapsed, [hidden]) + .ar-step-hidden),
  :has(+ :is(.ar-step-collapsed, [hidden]) + :is(.ar-step-collapsed, [hidden]) + :is(.ar-step-collapsed, [hidden]) + .ar-step-hidden)
)::after {
  opacity: 0;
}
</style>
