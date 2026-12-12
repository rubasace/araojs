// What Process and Timeline share with their items (ProcessStep, TimelineItem): where the
// sequence stands (core/sequence.ts), read in the drawing it is in.
//   provideSequence   in Process and Timeline: reads the items it holds (its root's children of
//                     the item's class) as they are drawn, and gives each its state; with advance,
//                     takes a step of its slide per item, the next ones in document order (after
//                     those of what comes before it, state/slide.ts stepsBefore; from its scope's
//                     first with a v-step-from), and follows the slide's step
//   useSequenceState  in ProcessStep and TimelineItem: the item's state, its own state prop first
// The items' steps are read from the DOM, not from the slide's step: whether an item carries
// v-step (directives/step.ts keeps its record on it) and whether it shows (its classes,
// ar-step-hidden and ar-step-collapsed, and the hidden attribute), watched with a
// MutationObserver on the sequence's root. Each drawing of the deck (the audience's, the
// presenter's current and next step, the export's pages) has its own copy of the slide, its own
// components and its own observer: each finds its own items' state, with no registry across
// copies. With advance, the slide's step is read through useSlide() (state/slide.ts), in each
// drawing too: each copy of the slide has its own step. The items carry it as data-ar-state, not
// as a class: v-step's classes are on the same element, and Vue, setting a changed class binding,
// would write over them.
import { computed, inject, onBeforeUnmount, onMounted, provide, ref, watch, type InjectionKey, type Ref } from 'vue'
import { SEQUENCE_STATES, sequencePlace, sequenceState, sequenceStates, type SequenceState } from '../core/sequence'
import type { StepElement } from '../directives/step'
import { useSlideSteps } from '../state/slide'
import { warnOnce } from './warn-once'

interface Sequence {
  /** the state the sequence gives the item drawn as el (null: none, or not one of its items) */
  given(el: Element | null): SequenceState | null
}
/** the two sequences: a ProcessStep is a Process's item, a TimelineItem a Timeline's, never the other's */
export type SequenceKind = 'process' | 'timeline'
const KEYS: Record<SequenceKind, InjectionKey<Sequence>> = { process: Symbol('arao-process'), timeline: Symbol('arao-timeline') }

const SHOWN_NOT = '.ar-step-hidden, .ar-step-collapsed, [hidden]'

/**
 * In a sequence (Process, Timeline): gives its items their state. root is its element, item the
 * class its items carry, current and advance its props, name its component's (for a warning).
 */
export function provideSequence(kind: SequenceKind, root: Ref<HTMLElement | null>, item: string, current: () => unknown, advance: () => boolean, name: string) {
  // bumped when what is read below may have changed: an item added, removed, shown or hidden
  const drawn = ref(0)
  // the slide's step, relative to a v-step-from around it, and what comes before it (null outside
  // a slide)
  const slide = useSlideSteps()
  const items = computed(() => {
    void drawn.value
    return root.value ? [...root.value.children].filter((c) => c.classList.contains(item)) : []
  })
  // advance: its first step. Pinned by a v-step-from, its scope's first (1, in the scope's
  // relative steps); else the one after every step asked for before it in the slide, as a run of
  // v-steps goes on: what comes before it (a v-step, a Snippet's highlights, another advancing
  // list) takes its steps first (absolute: no scope applies)
  const first = computed(() => (slide && !slide.pinned.value ? slide.before.value + 1 : 1))
  const place = computed(() => {
    const value = current()
    const advancing = advance()
    if (advancing && value != null && value !== '') warnOnce(`${name} has both advance and current="${String(value)}": advance moves the current item with the slide's steps, and current is left out`)
    // the step read only when it advances: a list that does not is not worked out again at each
    // step. Counted from its first: 1, its first item current
    const read = sequencePlace(advancing, value, advancing && slide ? slide.step.value - first.value + 1 : null)
    if (read === null) {
      warnOnce(`${name}'s current="${String(value)}" is no place: a whole number (the current item, 1 the first) or false (none current); it is read as not given`)
      return undefined
    }
    return read
  })
  const states = computed(() => {
    const map = new Map<Element, SequenceState | null>()
    const given = sequenceStates(items.value.map((c) => ({ stepped: !!(c as StepElement).__phStep, shown: !c.matches(SHOWN_NOT) })), place.value)
    items.value.forEach((c, i) => map.set(c, given[i]))
    return map
  })
  // advance: a step of its slide per item, from its first, as long as it advances; released when it
  // stops, and on unmount. Registered where it is (its root), for an advancing list after it
  if (slide) {
    let release: (() => void) | null = null
    watch(advance, (on) => {
      release?.()
      release = on ? slide.requireSteps(() => first.value - 1 + items.value.length) : null
    }, { immediate: true })
  }
  let observer: MutationObserver | null = null
  onMounted(() => {
    const el = root.value
    if (!el) return
    // an item's classes or hidden changed, or the items themselves (a v-for): read them again.
    // What changes further in (a v-step inside an item, a Snippet's lines) is no item's
    observer = new MutationObserver((records) => {
      if (records.some((r) => (r.type === 'childList' ? r.target === el : r.target.parentNode === el))) drawn.value++
    })
    observer.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] })
    drawn.value++
  })
  onBeforeUnmount(() => observer?.disconnect())
  provide(KEYS[kind], { given: (el) => (el ? states.value.get(el) ?? null : null) })
}

/**
 * In an item (ProcessStep, TimelineItem): its state, its own (own, its state prop) over the one
 * its sequence gives it. el is its element. Outside its sequence it warns, once, and has only its
 * own.
 */
export function useSequenceState(kind: SequenceKind, el: Ref<Element | null>, own: () => SequenceState | undefined, name: string, parent: string) {
  const sequence = inject(KEYS[kind], null)
  if (!sequence) warnOnce(`${name} outside a ${parent}: it is one of a ${parent}'s items, written inside it`)
  // a state it does not know (Vue's prop check says so, in development) is none of its own
  const known = (s: SequenceState | undefined) => (s && SEQUENCE_STATES.includes(s) ? s : undefined)
  return computed(() => sequenceState(known(own()), sequence?.given(el.value) ?? null))
}
