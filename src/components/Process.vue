<!-- The steps of a method or a pipeline, across the block: a band of chevrons, one per
     ProcessStep, its number in it, its title and its text under it. Horizontal only (steps down the
     block are a Timeline's items).
       Process(current="2")
         ProcessStep(title="Discover") Who needs it
         ProcessStep(title="Define") One problem worth solving
         ProcessStep(title="Build") The smallest fix
     It holds ProcessSteps only (ProcessStep.vue: its title, its text, its own state); what is
     drawn (a chevron, its number, the pointer under the current one) is the steps' own ::before
     and ::after, so the list keeps its semantics: an ol, an li per step, its numbers the list's
     own count. Its props:
       advance   every step shown, the current one a step further at each step of the slide
                 (core/sequence.ts). It takes a step of the slide per ProcessStep, the next ones in
                 the order the slide is written: after the steps of what comes before it (a
                 v-step, another advancing list), or from the first step of a v-step-from on it or
                 around it. It wins over current (which warns)
       current   where the process stands (core/sequence.ts): the place of the current step,
                 1-based (current="2", :current="step + 1"); false, none current and what shows
                 done. Without it, steps that carry v-step make it automatic: the last one shown is
                 current, those shown before it done. Without either, no state: every chevron in the
                 colour. A step's own state wins (ProcessStep state="…"). Bound to the slide's
                 step, it adds no step to the slide (advance does)
       start     the first step's number, as an ol's (start="4": 04, 05…)
       reversed  its numbers counting down, as an ol's
     Each step carries its state as data-ar-state (done, current, upcoming; none without one) and
     the current one aria-current="step" (components/sequence.ts reads it in each drawing of the
     deck). 3 to 6 steps across the slide, 7 short ones at most; in a side of split, 3 or 4. Its
     columns are of equal width, at most 8em of its text: two or three steps sit together in the
     middle of the block. Left to right, whatever the page's dir. Sizes in em of its text: a
     text-* class on it, Slide(fit) and the scales size it whole. The same on any slide; not raised
     (a band on the slide: put it in a card to raise it). -->
<template>
  <ol ref="el" class="ar-process" :start="start" :reversed="reversed"><slot /></ol>
</template>

<script setup lang="ts">
import { ref, type PropType } from 'vue'
import type { SequenceCurrent } from '../core/sequence'
import { provideSequence } from './sequence'

defineOptions({ name: 'Process' })

const props = defineProps({
  // every step shown, the current one moving with the slide's steps, a step per ProcessStep
  advance: Boolean,
  // the current step: its place, 1-based, or false (none current); unset, automatic with v-step
  current: { type: [Number, String, Boolean] as PropType<SequenceCurrent>, default: undefined },
  // the first step's number, as an ol's start (start="4": 04, 05…)
  start: [Number, String] as PropType<number | `${number}`>,
  // its numbers counting down, as an ol's reversed
  reversed: Boolean,
})

const el = ref<HTMLElement | null>(null)
provideSequence('process', el, 'ar-process-step', () => props.current, () => props.advance, 'Process')
</script>

<style>
/* Its look (the steps' too: ProcessStep.vue draws none of its own), in any slide. Its tokens
   (tokens.css), each with its default, set by a theme, the project's :root, a slide, the Process
   or one step in its style:
     --ar-process-chevron-size            the chevrons' height (1.6em)
     --ar-process-gap             between the steps' columns (1em)
     --ar-process-chevron-gap     the gap between two chevrons along their edge, a length (.3em: em
                                  of the list's text, worked out on the list)
     --ar-process-chevron-shade   a CSS image over each chevron's fill (darker at its start, lighter
                                  at its point; none: flat)
     --ar-process-color           the chevrons, the pointer under the current step, its title
                                  (--ar-accent-color)
     --ar-process-number-color    the numbers in the chevrons (--ar-accent-foreground)
     --ar-process-<state>-color, -chevron-color, -number-color, -opacity, -weight
                                  each state's look (done, current, upcoming): its text (its title
                                  and its text), its chevron's fill, its number, its opacity, its
                                  weight
   The sizes are worked out on the list (registered: em there is the list's text), every step and
   chevron sharing them, the steps' text a size down (.8em, the title back up to the list's):
     --_ar-process-em      1em of the list, the unit of what follows
     --_ar-process-chevron-size    a chevron's height
     --_ar-process-gap     between the steps
     --_ar-process-chevron-gap   the gap between two chevrons (--ar-process-chevron-gap, a length: one
                           that is no length, as .3 alone, is 0)
   The chevrons: a band at the top, one per step, its number centred over the step's column, the gap
   between two the same all along their edge: each reaches past its column on both sides by
   --_ar-process-reach (half the gap, plus half the point's depth, less half that gap), the first
   with a straight edge at its start, the last ending at its column. The list: no marker of the
   browser's (a zero-width one: WebKit drops the list role of a list with none), no indent.
   Specificity (0,2,1) for the list, as an agenda's: a layout's rule for its blocks wins */
@property --_ar-process-em { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_ar-process-chevron-size { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_ar-process-gap { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_ar-process-chevron-gap { syntax: '<length>'; inherits: true; initial-value: 0px; }
.ar-slide ol.ar-process {
  --_ar-process-em: 1em;
  --_ar-process-chevron-size: var(--ar-process-chevron-size);
  --_ar-process-gap: var(--ar-process-gap);
  --_ar-process-chevron-gap: var(--ar-process-chevron-gap);
  --_ar-process-depth: calc(var(--_ar-process-chevron-size) * .4);
  --_ar-process-reach: calc((var(--_ar-process-gap) + var(--_ar-process-depth) - var(--_ar-process-chevron-gap)) / 2);
  --_ar-process-pointer: calc(var(--_ar-process-em) * .3);
  list-style: "\200B";
  margin: 0; padding: 0;
}
/* across the block: a column per step, of equal width, its title and text centred under its
   chevron. How it lays its steps out is its own, also where a layout lays out its blocks (split's
   sides are columns, (0,3,0)): written in the body or a zone, (0,3,1) */
.ar-slide :is(.ar-body, .ar-zone) ol.ar-process { display: grid; }
.ar-slide ol.ar-process {
  display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, calc(var(--_ar-process-em) * 8));
  justify-content: center;
  column-gap: var(--_ar-process-gap);
  text-align: center;
  direction: ltr;
}
/* a step: its text a size down, under its chevron, its marks' colours (read on each step, so that a
   token set on one counts):
     --_ar-process-chevron   its chevron's fill (and the pointer's)
     --_ar-process-numeral   its number's colour, on its fill */
.ar-slide .ar-process > .ar-process-step {
  --_ar-process-chevron: var(--_ar-process-color);
  --_ar-process-numeral: var(--_ar-process-number-color);
  position: relative;
  margin: 0;
  padding-top: calc(var(--_ar-process-chevron-size) + var(--_ar-process-em) * .4);
  font-size: .8em; line-height: 1.3;
  overflow-wrap: break-word;
}
/* its title (ProcessStep's title prop), on a line of its own, bold, at the list's size; its
   text's margins inside it go */
.ar-slide .ar-process-step > .ar-process-title {
  display: block;
  margin: 0 0 .15em;
  font-size: 1.25em; line-height: 1.2; font-weight: 700;
  color: inherit;
  text-wrap: balance;
}
.ar-slide .ar-process-step > p { margin: 0; }
.ar-slide .ar-process-step > p + p { margin-top: .4em; }
.ar-slide .ar-process-step > :last-child:not(.ar-process-title) { margin-bottom: 0; }
/* its chevron, drawn, its number the list's count ("01" is read "1"). First and last of the steps
   laid out: a step collapsed by v-step.collapse (or hidden) takes no column, so the one before it
   can be the last; one hidden by a plain v-step keeps its column, and the chevron before it its
   point. The chevrons have no corners: their points are what they are */
.ar-slide .ar-process > .ar-process-step::before {
  content: counter(list-item, decimal-leading-zero);
  content: counter(list-item, decimal-leading-zero) / counter(list-item);
  position: absolute;
  box-sizing: border-box;
  top: 0; left: calc(-1 * var(--_ar-process-reach)); right: calc(-1 * var(--_ar-process-reach));
  height: var(--_ar-process-chevron-size);
  padding-inline: var(--_ar-process-reach);
  display: flex; align-items: center; justify-content: center;
  background: var(--ar-process-chevron-shade), var(--_ar-process-chevron);
  clip-path: polygon(0 0, calc(100% - var(--_ar-process-depth)) 0, 100% 50%, calc(100% - var(--_ar-process-depth)) 100%, 0 100%, var(--_ar-process-depth) 50%);
  font-size: calc(var(--_ar-process-chevron-size) * .42); font-weight: 700; line-height: 1;
  font-variant-numeric: lining-nums tabular-nums; letter-spacing: .04em;
  color: var(--_ar-process-numeral);
}
.ar-slide .ar-process > .ar-process-step:not(.ar-process-step:not(.ar-step-collapsed, [hidden]) ~ *)::before {
  left: 0; padding-left: 0;
  clip-path: polygon(0 0, calc(100% - var(--_ar-process-depth)) 0, 100% 50%, calc(100% - var(--_ar-process-depth)) 100%, 0 100%);
}
.ar-slide .ar-process > .ar-process-step:not(:has(~ .ar-process-step:not(.ar-step-collapsed, [hidden])))::before {
  right: 0; padding-right: 0;
}
/* no line: the chevrons meet. The current step's chevron has a pointer under it, at its title: in a
   process with a current step, the text of every step starts that much lower */
.ar-slide ol.ar-process:has(> .ar-process-step[data-ar-state="current"]) > .ar-process-step {
  padding-top: calc(var(--_ar-process-chevron-size) + var(--_ar-process-pointer) + var(--_ar-process-em) * .4);
}
.ar-slide .ar-process > .ar-process-step[data-ar-state="current"]::after {
  content: "";
  position: absolute;
  top: calc(var(--_ar-process-chevron-size) - var(--_ar-process-chevron-gap) / 4);
  left: calc(50% - var(--_ar-process-pointer) * 1.3);
  width: calc(var(--_ar-process-pointer) * 2.6); height: calc(var(--_ar-process-pointer) + var(--_ar-process-chevron-gap) / 4);
  background: var(--_ar-process-chevron);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}

/* the states (data-ar-state, components/sequence.ts), each its own tokens (tokens.css): done, its
   chevron in the colour (the progress); current, a pointer under its chevron and its title in the
   colour; still to come, its chevron faint and its text and number muted. With no state, done's
   look. A state is drawn, and the current step carries aria-current="step" (ProcessStep.vue) */
.ar-slide .ar-process > .ar-process-step[data-ar-state="done"] {
  --_ar-process-chevron: var(--_ar-process-done-chevron-color);
  --_ar-process-numeral: var(--_ar-process-done-number-color);
  color: var(--_ar-process-done-color);
  opacity: var(--_ar-process-done-opacity);
  font-weight: var(--_ar-process-done-weight);
}
.ar-slide .ar-process > .ar-process-step[data-ar-state="current"] {
  --_ar-process-chevron: var(--_ar-process-current-chevron-color);
  --_ar-process-numeral: var(--_ar-process-current-number-color);
  color: var(--_ar-process-current-color);
  opacity: var(--_ar-process-current-opacity);
  font-weight: var(--_ar-process-current-weight);
}
.ar-slide .ar-process > .ar-process-step[data-ar-state="current"] > .ar-process-title {
  color: var(--_ar-process-current-title-color);
}
.ar-slide .ar-process > .ar-process-step[data-ar-state="upcoming"] {
  --_ar-process-chevron: var(--_ar-process-upcoming-chevron-color);
  --_ar-process-numeral: var(--_ar-process-upcoming-number-color);
  color: var(--_ar-process-upcoming-color);
  opacity: var(--_ar-process-upcoming-opacity);
  font-weight: var(--_ar-process-upcoming-weight);
}
</style>
