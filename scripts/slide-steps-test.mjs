// What a slide keeps of the steps asked of it (src/core/slide-steps.ts), against cases: what
// requireSteps(n) registers (nothing for 0, or for no number); the highest step asked before an
// element, in document order (not by what holds it nor by what it holds); where advancing lists
// (runs) start and end, one after the other, with an empty one among them or one that loses its
// last item, pinned by a v-step-from, nested (the outer first), and once two of them have swapped
// places in the DOM (the order read again tells it); and releases that run once each and are not kept once run. The elements are this test's own: a tree that answers compareDocumentPosition as
// a browser's DOM does. `npm test` runs it, and `npm run build` runs that first, so CI does too; it
// exits 1 when a case disagrees, listing every one that did. It imports the TypeScript module
// itself: Node 22.18 or newer (as the build).
//   node scripts/slide-steps-test.mjs
import { chain, highestBefore, onceEach, orderOf, sameOrder, stepAsked } from '../src/core/slide-steps.ts'

const wrong = []
let cases = 0
const check = (what, got, want) => {
  cases++
  if (JSON.stringify(got) !== JSON.stringify(want)) wrong.push(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`)
}

// ---- elements, in a tree -------------------------------------------------------------------
// Node.DOCUMENT_POSITION_*: PRECEDING 2, FOLLOWING 4, CONTAINS 8, CONTAINED_BY 16
class El {
  constructor(name, children = []) {
    this.name = name
    this.parent = null
    this.children = []
    for (const c of children) this.append(c)
  }
  // appended last, taken from where it was (as the DOM's appendChild moves a node)
  append(c) {
    if (c.parent) c.parent.children.splice(c.parent.children.indexOf(c), 1)
    c.parent = this
    this.children.push(c)
    return c
  }
  path() {
    const p = []
    for (let e = this; e.parent; e = e.parent) p.unshift(e.parent.children.indexOf(e))
    return p
  }
  compareDocumentPosition(other) {
    if (other === this) return 0
    const a = this.path()
    const b = other.path()
    const within = (x, y) => x.length < y.length && x.every((v, i) => v === y[i])
    if (within(b, a)) return 8 | 2
    if (within(a, b)) return 16 | 4
    for (let i = 0; ; i++) if (a[i] !== b[i]) return b[i] < a[i] ? 2 : 4
  }
}
const asks = (n, el) => ({ n, at: () => el })

// ---- what requireSteps(n) registers -----------------------------------------------------------
const ASKED = [
  // [n, the offset of its v-step-from scope, what is registered (0: nothing)]
  [0, 0, 0],
  [0, 2, 0],
  [-1, 0, 0],
  ['', 0, 0],
  [undefined, 0, 0],
  [null, 0, 0],
  ['many', 0, 0],
  [NaN, 0, 0],
  [1, 0, 1],
  [4, 0, 4],
  ['3', 0, 3],
  [1, 2, 3],
  [3, 2, 5],
]
for (const [n, offset, want] of ASKED) check(`stepAsked(${String(n)}, ${offset})`, stepAsked(n, offset), want)

// ---- the highest step asked before an element -------------------------------------------------
{
  // section
  //   p(v-step="2")
  //   listA                          asks 4
  //   block(v-step="3")              holds listB: places it, starts nothing
  //     listB                        asks 6
  //       item(v-step="5")           inside listB: what it holds
  //   zero(v-step="0"), none(v-step) ask for no step
  //   listC
  const item = new El('item')
  const listB = new El('listB', [item])
  const block = new El('block', [listB])
  const [p, listA, zero, none, listC] = ['p', 'listA', 'zero', 'none', 'listC'].map((n) => new El(n))
  const section = new El('section', [p, listA, block, zero, none, listC])
  const placed = [asks(2, p), asks(4, listA), asks(3, block), asks(6, listB), asks(5, item), asks(0, zero), asks(NaN, none)]
  check('before p: nothing', highestBefore(p, placed), 0)
  check('before listA: p', highestBefore(listA, placed), 2)
  check('before listB: listA, not the block around it nor the item inside it', highestBefore(listB, placed), 4)
  check('before listC: all of them; v-step="0" and a v-step with no value count for nothing', highestBefore(listC, placed), 6)
  check('with only v-step="0" and no value before it: nothing', highestBefore(listC, [asks(0, zero), asks(NaN, none)]), 0)
  check('before the item: not listB nor the block, which hold it', highestBefore(item, placed), 4)
  check('before the item, with what holds it: listB', highestBefore(item, placed, true), 6)
  check('no element: nothing', highestBefore(null, placed), 0)
  check('an element not drawn yet asks from nowhere', highestBefore(listC, [{ n: 9, at: () => null }]), 0)
  check('the order of those that ask', orderOf(placed).map((e) => e.name), ['p', 'listA', 'block', 'listB', 'item', 'zero', 'none'])
  void section
}

// ---- advancing lists, one after the other -----------------------------------------------------
// a run as Process and Timeline give it (state/slide.ts): its element, its items, its pinned first
const run = (name, items, from = null) => {
  const r = { name, el: new El(name), n: items, at: () => r.el, items: () => r.n, from: () => from }
  return r
}
// each run's first and last step, in the order given, and the slide's total with the steps asked
const played = (runs, asks = []) => {
  const got = chain(runs, asks)
  const placed = runs.map((r) => got.get(r) ?? null)
  return { runs: placed.map((c) => c && [c.first, c.last]), total: Math.max(1, ...asks.map((a) => a.n), ...placed.map((c) => c?.last ?? 0)) }
}
{
  const a = run('a', 2)
  const b = run('b', 3)
  new El('section', [a.el, b.el])
  check('two lists: the second after the first', played([a, b]), { runs: [[1, 2], [3, 5]], total: 5 })
  check('the same, given in another order: worked out in document order', played([b, a]), { runs: [[3, 5], [1, 2]], total: 5 })
}
{
  // an empty advancing list, then one of two items: steps 1 and 2, the slide two steps long
  const empty = run('empty', 0)
  const b = run('b', 2)
  new El('section', [empty.el, b.el])
  check('an empty list asks for no step', played([empty, b]), { runs: [[1, 0], [1, 2]], total: 2 })
  // a list that loses its last item: the one after it moves back
  const one = run('one', 1)
  const c = run('c', 2)
  new El('section', [one.el, c.el])
  check('a list of one item', played([one, c]), { runs: [[1, 1], [2, 3]], total: 3 })
  one.n = 0
  check('the same list, its last item gone', played([one, c]), { runs: [[1, 0], [1, 2]], total: 2 })
  // after a p(v-step="2"), an empty list asks for nothing past it
  const p = new El('p')
  const e2 = run('empty2', 0)
  const d = run('d', 2)
  new El('section', [p, e2.el, d.el])
  check('after a v-step="2", an empty list, then two items', played([e2, d], [asks(2, p)]), { runs: [[3, 0], [3, 4]], total: 4 })
}
{
  // a line at step 2, a pinned list (v-step-from="5"), then one chained after it; a list inside a
  // block with v-step="3" (what holds it starts nothing); one not drawn yet
  const p = new El('p')
  const pinned = run('pinned', 2, 5)
  const after = run('after', 2)
  const held = run('held', 1)
  const block = new El('block', [held.el])
  const unseen = { ...run('unseen', 3), at: () => null }
  new El('section', [p, pinned.el, after.el, block])
  check('pinned, then chained after it, then held by a v-step="3"', played([pinned, after, held, unseen], [asks(2, p), asks(3, block)]), { runs: [[5, 6], [7, 8], [9, 9], null], total: 9 })
}
{
  // nested: an advancing list in an item of another plays after it, the outer first; a v-step
  // around the outer one still starts nothing
  const outer = run('outer', 2)
  const inner = run('inner', 2)
  outer.el.append(new El('item', [inner.el]))
  const block = new El('block', [outer.el])
  new El('section', [block])
  check('nested: the outer first, then the inner', played([inner, outer], [asks(2, block)]), { runs: [[3, 4], [1, 2]], total: 4 })
}
{
  // two lists drawn by a keyed v-for, swapped in the DOM without remounting either
  const a = run('a', 2)
  const b = run('b', 2)
  const stack = new El('stack', [a.el, b.el])
  check('a then b', played([a, b]), { runs: [[1, 2], [3, 4]], total: 4 })
  const was = orderOf([a, b])
  stack.append(a.el)
  check('swapped: the order read again is another', sameOrder(was, orderOf([a, b])), false)
  check('swapped: b first, a after it', played([a, b]), { runs: [[3, 4], [1, 2]], total: 4 })
  const now = orderOf([a, b])
  stack.append(a.el)
  check('the last moved to the last place: the same order', sameOrder(now, orderOf([a, b])), true)
}
{
  // forty lists of three, reversed: each worked out once, in one pass
  const many = Array.from({ length: 40 }, (_, i) => run('l' + i, 3))
  const stack = new El('stack', many.map((r) => r.el))
  for (const r of [...many].reverse()) stack.append(r.el)
  const got = played(many)
  check('forty lists reversed: the last given is first', [got.runs[39], got.runs[0], got.total], [[1, 3], [118, 120], 120])
}

// ---- releases, run once each and forgotten once run -------------------------------------------
{
  // two registrants of the same step; one turned on and off many times (Process(:advance))
  const counts = new Map()
  const register = (n) => {
    counts.set(n, (counts.get(n) ?? 0) + 1)
    return () => counts.set(n, counts.get(n) - 1)
  }
  const other = onceEach()
  other.add(register(3))
  const releases = onceEach()
  for (let i = 0; i < 1000; i++) releases.add(register(3))()
  check('1000 turned off early: none held', releases.size, 0)
  check('1000 turned off early: the other\'s step kept', counts.get(3), 1)
  const last = releases.add(register(3))
  last()
  last()
  check('released twice: run once, the other\'s step kept', counts.get(3), 1)
  releases.all()
  check('unmounted after it: the other\'s step kept', counts.get(3), 1)
  releases.add(register(3))
  check('one held, not run yet', releases.size, 1)
  releases.all()
  check('unmounted: the one held run', [releases.size, counts.get(3)], [0, 1])
  other.all()
  check('the other unmounted: no step left', counts.get(3), 0)
}

if (wrong.length) {
  console.error(`[arao] slide steps: ${wrong.length} of ${cases} cases wrong\n  ${wrong.join('\n  ')}`)
  process.exit(1)
}
console.log(`[arao] slide steps: ${cases} cases`)
