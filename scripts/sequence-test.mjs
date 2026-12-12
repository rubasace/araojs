// Where a sequence stands (src/core/sequence.ts): the state each item of a Process or a Timeline
// takes, from its own state, the sequence's advance (the slide's step) or current, or the items
// its slide shows, against a table of cases. `npm test` runs it, and `npm run build` runs that first, so CI does too; it
// exits 1 when a case disagrees, listing every one that did. It imports the TypeScript module
// itself: Node 22.18 or newer (as the build).
//   node scripts/sequence-test.mjs
import { readCurrent, sequencePlace, sequenceState, sequenceStates } from '../src/core/sequence.ts'

const wrong = []
let cases = 0
const check = (what, got, want) => {
  cases++
  if (JSON.stringify(got) !== JSON.stringify(want)) wrong.push(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`)
}

// ---- current, as written --------------------------------------------------------------------
const READ = [
  // [as written, what it says]
  [undefined, undefined],
  [null, undefined],
  ['', undefined],
  [2, 2],
  ['2', 2],
  [' 3 ', 3],
  [0, 0],
  ['0', 0],
  [-1, -1],
  [false, false],
  ['false', false],
  [true, null],
  [1.5, null],
  ['1.5', null],
  ['two', null],
  ['How it works', null],
  [Number.NaN, null],
]
for (const [value, want] of READ) check(`readCurrent(${JSON.stringify(value) ?? 'undefined'})`, readCurrent(value), want)

// ---- where it stands: advance (the slide's step) over current ---------------------------------
const PLACE = [
  // [advance, current, the slide's step (null: outside a slide), the place]
  [false, undefined, 1, undefined],
  [false, '2', 3, 2],
  [false, false, 3, false],
  [false, 'two', 3, null],
  // advance: the step is the place, whatever current says
  [true, undefined, 1, 1],
  [true, undefined, 3, 3],
  [true, '2', 3, 3],
  [true, false, 2, 2],
  [true, 'two', 2, 2],
  // inside a v-step-from, before it starts (0 or less): none started; past the last item: all done
  [true, undefined, 0, 0],
  [true, undefined, -2, -2],
  [true, undefined, 9, 9],
  // outside a slide, advance has no step: current decides
  [true, '2', null, 2],
  [true, undefined, null, undefined],
]
for (const [advance, current, step, want] of PLACE) check(`sequencePlace(${advance}, ${JSON.stringify(current) ?? 'undefined'}, ${step})`, sequencePlace(advance, current, step), want)

// ---- the state each item takes from its sequence ----------------------------------------------
// an item as it is drawn: s stepped (v-step on it), shown or not; p plain (no v-step, shown)
const p = { stepped: false, shown: true }
const shown = { stepped: true, shown: true }
const hidden = { stepped: true, shown: false }
const D = 'done', C = 'current', U = 'upcoming'
const STATES = [
  // [what, items, current, the state of each]
  // no current, no v-step: no state at all
  ['plain, no current', [p, p, p], undefined, [null, null, null]],
  ['no item', [], undefined, []],
  // fixed: a place, 1-based
  ['current 1', [p, p, p], 1, [C, U, U]],
  ['current 2', [p, p, p], 2, [D, C, U]],
  ['current 3 (the last)', [p, p, p], 3, [D, D, C]],
  ['current 0: none started', [p, p, p], 0, [U, U, U]],
  ['current -1: none started', [p, p], -1, [U, U]],
  ['current past the last: all done', [p, p, p], 4, [D, D, D]],
  ['current 9: all done', [p, p], 9, [D, D]],
  // the prop beats auto: a place whatever the steps show
  ['current 1 over v-step', [shown, shown, hidden], 1, [C, U, U]],
  ['current 3 over v-step, the third still hidden', [shown, shown, hidden], 3, [D, D, C]],
  // false: none current, what shows done
  ['false, plain', [p, p, p], false, [D, D, D]],
  ['false, the last hidden', [shown, shown, hidden], false, [D, D, U]],
  ['false, none shown yet', [hidden, hidden], false, [U, U]],
  // auto: the last shown is current, the shown ones before it done
  ['auto, the first shown', [shown, hidden, hidden], undefined, [C, U, U]],
  ['auto, two shown', [shown, shown, hidden], undefined, [D, C, U]],
  ['auto, all shown', [shown, shown, shown], undefined, [D, D, C]],
  ['auto, none shown yet', [hidden, hidden, hidden], undefined, [U, U, U]],
  ['auto, a first item with no v-step', [p, hidden, hidden], undefined, [C, U, U]],
  ['auto, a first item with no v-step, the second shown', [p, shown, hidden], undefined, [D, C, U]],
  ['auto, out of order: 1 and 3 shown, 2 not yet', [shown, hidden, shown], undefined, [D, U, C]],
  ['auto, v-step.only gone again: 2 hid after showing', [shown, hidden, hidden], undefined, [C, U, U]],
  ['auto, only the last has v-step, shown', [p, p, shown], undefined, [D, D, C]],
  ['auto, only the last has v-step, hidden', [p, p, hidden], undefined, [D, C, U]],
  // advance: its place the slide's step, every item shown
  ['advance, step 1', [p, p, p, p], 1, [C, U, U, U]],
  ['advance, step 2', [p, p, p, p], 2, [D, C, U, U]],
  ['advance, step 4 (the last)', [p, p, p, p], 4, [D, D, D, C]],
  ['advance, a step past its last (a v-step after it)', [p, p, p, p], 5, [D, D, D, D]],
  ['advance, before its v-step-from starts', [p, p, p, p], 0, [U, U, U, U]],
]
for (const [what, items, current, want] of STATES) check(`sequenceStates, ${what}`, sequenceStates(items, current), want)

// ---- an item's own state wins ----------------------------------------------------------------
const OWN = [
  // [own, given, the item's]
  [undefined, null, null],
  [undefined, D, D],
  [null, C, C],
  [U, null, U],
  [D, C, D],
  [C, U, C],
  [U, D, U],
]
for (const [own, given, want] of OWN) check(`sequenceState(${own}, ${given})`, sequenceState(own, given), want)

if (wrong.length) {
  console.error(`[arao] where a sequence stands (src/core/sequence.ts) disagrees with ${wrong.length} case(s):\n${wrong.map((w) => `  - ${w}`).join('\n')}`)
  process.exit(1)
}
console.log(`[arao] sequence states: ${cases} cases`)
