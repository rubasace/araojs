// Where a sequence stands: the state of each item of a Process (its ProcessSteps) or a Timeline
// (its TimelineItems), as the Agenda marks its sections. Three states, one meaning each:
//   done       an item before the current one (its marker in the colour: the progress)
//   current    the item the story is at
//   upcoming   an item still to come
// or none at all: a sequence that says nothing of where it stands.
// What decides it, most specific first (sequenceState, below):
//   1. an item's own state prop (state="done"), for that item alone
//   2. the sequence's current prop: a number, the place of the current item, 1-based; those before
//      it done, those after it upcoming (0: none started, all upcoming; past the last: all done).
//      Bound to the slide's step (Slide(v-slot="{ step }"): :current="step") it moves with it.
//      false: none is current, and the items shown are done (the rest upcoming)
//   3. automatic, when the sequence's items carry v-step: the current item is the last one shown,
//      the items shown before it are done, and the rest upcoming (hidden by their v-step, so the
//      upcoming look only shows with 1 or 2). Before any item shows, none is current
//   4. otherwise none: no state
// "Shown" is read from the items as they are drawn (an item that has neither of v-step's classes,
// ar-step-hidden and ar-step-collapsed, nor the hidden attribute), in each drawing of the deck
// alone: the audience's, the presenter's current and next step, the export's pages each have
// their own (components/sequence.ts reads it there). No browser here: scripts/sequence-test.mjs
// checks these against a table of cases.

export type SequenceState = 'done' | 'current' | 'upcoming'
export const SEQUENCE_STATES: readonly SequenceState[] = ['done', 'current', 'upcoming']

/**
 * A sequence's `current` as a template writes it: a number, bound (`:current="2"`, `:current="step"`)
 * or as text (`current="2"`, as Pug and HTML write it), or `false` (`:current="false"`,
 * `current="false"`): none current.
 */
export type SequenceCurrent = number | `${number}` | false | 'false'

/** An item, as the sequence sees it where it is drawn. */
export interface SequenceItem {
  /** it carries v-step (it is revealed by a step of its slide) */
  stepped: boolean
  /** it shows, in this drawing: neither hidden nor collapsed by its v-step, nor hidden */
  shown: boolean
}

/**
 * What `current` says: a place (an integer: 1 the first item), `false` (none current), `undefined`
 * (not given: the items decide, automatic or none), or `null` for a value it does not take (a
 * fraction, a word, `true`), which the component warns about and reads as not given.
 */
export function readCurrent(value: unknown): number | false | undefined | null {
  if (value == null || value === '') return undefined
  if (value === false || value === 'false') return false
  if (typeof value === 'number') return Number.isInteger(value) ? value : null
  if (typeof value === 'string' && /^\s*-?\d+\s*$/.test(value)) return Number(value)
  return null
}

/**
 * The state each item takes from its sequence (rules 2 to 4 above), in order; an item's own
 * state (rule 1) is applied by sequenceState, over this.
 */
export function sequenceStates(items: readonly SequenceItem[], current: number | false | undefined): (SequenceState | null)[] {
  if (typeof current === 'number') {
    return items.map((_, i) => (i < current - 1 ? 'done' : i === current - 1 ? 'current' : 'upcoming'))
  }
  const last = items.findLastIndex((item) => item.shown)
  if (current === false) return items.map((item, i) => (i <= last && item.shown ? 'done' : 'upcoming'))
  if (!items.some((item) => item.stepped)) return items.map(() => null)
  return items.map((item, i) => (i === last ? 'current' : i < last && item.shown ? 'done' : 'upcoming'))
}

/** An item's state: its own, if it says one, else the one its sequence gives it. */
export function sequenceState(own: SequenceState | null | undefined, given: SequenceState | null | undefined): SequenceState | null {
  return own ?? given ?? null
}
