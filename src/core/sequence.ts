// Where a sequence stands: the state of each item of a Process (its ProcessSteps) or a Timeline
// (its TimelineItems), as the Agenda marks its sections. Three states, one meaning each:
//   done       an item before the current one (its marker in the colour: the progress)
//   current    the item the story is at
//   upcoming   an item still to come
// or none at all: a sequence that says nothing of where it stands.
// What decides it, most specific first (sequencePlace and sequenceState, below):
//   1. an item's own state prop (state="done"), for that item alone
//   2. the sequence's advance prop: every item shown, the current one a step further at each step
//      of its slide. It takes a step of its slide per item, the next ones in document order, as a
//      run of v-steps goes on (components/sequence.ts): after every step that what comes before it
//      asks for (a v-step, a Snippet's highlights, another advancing sequence), or from the first
//      step of a v-step-from on it or around it, which pins its start. The place of the current
//      item is the slide's step counted from its first (1: its first item current). Before its
//      first step none is current (all upcoming); past its last, all done. With current too,
//      current is left out (the component warns)
//   3. the sequence's current prop: a number, the place of the current item, 1-based; those before
//      it done, those after it upcoming (0: none started, all upcoming; past the last: all done).
//      Bound to the slide's step (Slide(v-slot="{ step }"): :current="step + 1") it moves with
//      it, and asks for no step: the slide's steps are what else on it asks for.
//      false: none is current, and the items shown are done (the rest upcoming)
//   4. automatic, when the sequence's items carry v-step: the current item is the last one shown,
//      the items shown before it are done, and the rest upcoming (hidden by their v-step, so the
//      upcoming look only shows with 1, 2 or 3). Before any item shows, none is current
//   5. otherwise none: no state
// "Shown" is read from the items as they are drawn (an item that has neither of v-step's classes,
// ar-step-hidden and ar-step-collapsed, nor the hidden attribute), in each drawing of the deck
// alone: the audience's, the presenter's current and next step, the export's pages each have
// their own (components/sequence.ts reads it there), as each has its own step of the slide. No
// browser here: scripts/sequence-test.mjs checks these against a table of cases.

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
 * Where the sequence stands, as its props say (rules 2 and 3 above): with advance, step, the
 * slide's step counted from the sequence's first (1 at its first, 0 or less before it), is the
 * place of the current item; otherwise what current says (readCurrent). Outside a slide (step
 * null) advance has no step to follow, and current decides.
 */
export function sequencePlace(advance: boolean, current: unknown, step: number | null): number | false | undefined | null {
  return advance && step !== null ? step : readCurrent(current)
}

/**
 * The state each item takes from its sequence (rules 2 to 5 above), in order, current the place
 * sequencePlace gives; an item's own state (rule 1) is applied by sequenceState, over this.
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
