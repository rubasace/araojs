// What a slide keeps of the steps asked of it (state/slide.ts), and where they are asked: an
// advancing Process or Timeline (a run) takes the steps after the highest one that what comes
// before it asks for. No Vue and no DOM of its own: the elements are the slide's, compared by their
// place in the document, so scripts/slide-steps-test.mjs checks it with elements of its own.
//   stepAsked(n, offset)     what requireSteps(n) registers: n from its scope's first, or 0
//                            (nothing) when n is no number of 1 or more (a Snippet with no
//                            highlights)
//   highestBefore(el, asks)  the highest step asked before el in document order: by what comes
//                            before it, not by what holds it (a v-step around it shows it, it
//                            starts nothing) nor by what it holds; 0: none. With holders, what
//                            holds it counts too
//   chain(runs, asks)        every run's first and last step, worked out in one pass in document
//                            order: each from the step after the highest asked before it (by asks,
//                            and by the runs before it: a run that holds it is one, so nested
//                            lists play the outer first), or from its v-step-from's first; an
//                            empty run asks for none (last 0)
//   orderOf(placed)          the elements that ask, in document order; sameOrder(a, b) compares
//                            two of them: read again after the slide's DOM changes, a list moved
//                            among them (a keyed v-for, which does not remount it) takes its new
//                            place
//   onceEach()               releases that run once each and are forgotten once run: what a
//                            component releases early (an advance turned off) is not kept until it
//                            unmounts

/** something drawn in the slide, the element it is drawn as (a getter: known once mounted) */
export interface Placed {
  at: () => Element | null
}
/** a step asked for (a v-step, a requireSteps), and where */
export interface PlacedStep extends Placed {
  n: number
}
/** an advancing list: its number of items, and its first step when a v-step-from pins it */
export interface Run extends Placed {
  items: () => number
  /** its first step (absolute) when a v-step-from on it or around it pins it; null: chained */
  from: () => number | null
}
/** where a run stands: its first step and its last (absolute); last 0 when it has no item */
export interface Chained {
  first: number
  last: number
}

// Node.DOCUMENT_POSITION_*: named here, as there is no Node outside a browser
const PRECEDING = 2
const FOLLOWING = 4
const CONTAINS = 8

export function stepAsked(n: unknown, offset: number): number {
  const v = Number(n)
  return v >= 1 ? v + offset : 0
}

export function highestBefore(el: Element | null, asks: Iterable<PlacedStep>, holders = false): number {
  let max = 0
  if (!el) return max
  for (const { n, at } of asks) {
    // 0, or no number (a v-step="0", a v-step with no value): it asks for no step
    if (!(n > max)) continue
    const other = at()
    if (!other || other === el) continue
    const where = el.compareDocumentPosition(other)
    if (where & PRECEDING && (holders || !(where & CONTAINS))) max = n
  }
  return max
}

const byPlace = (a: Element, b: Element) => (a === b ? 0 : a.compareDocumentPosition(b) & FOLLOWING ? -1 : 1)

export function chain(runs: Iterable<Run>, asks: Iterable<PlacedStep>): Map<Run, Chained> {
  const drawn: { run: Run; el: Element }[] = []
  for (const run of runs) {
    const el = run.at()
    if (el) drawn.push({ run, el })
  }
  const out = new Map<Run, Chained>()
  // a slide with no advancing list drawn reads none of its steps
  if (!drawn.length) return out
  drawn.sort((a, b) => byPlace(a.el, b.el))
  const placed = [...asks]
  // the runs worked out so far, as steps asked where they are: for the runs after them
  const before: PlacedStep[] = []
  for (const { run, el } of drawn) {
    const first = run.from() ?? Math.max(highestBefore(el, placed), highestBefore(el, before, true)) + 1
    const items = run.items()
    const last = items > 0 ? first - 1 + items : 0
    out.set(run, { first, last })
    if (last) before.push({ n: last, at: () => el })
  }
  return out
}

export function orderOf(placed: Iterable<Placed>): Element[] {
  const els: Element[] = []
  for (const { at } of placed) {
    const el = at()
    if (el) els.push(el)
  }
  return els.sort(byPlace)
}

export function sameOrder(a: readonly Element[], b: readonly Element[]) {
  return a.length === b.length && a.every((el, i) => el === b[i])
}

export function onceEach() {
  const held = new Set<() => void>()
  return {
    /** run, as a release that runs once and is then forgotten */
    add(run: () => void) {
      const once = () => { if (held.delete(once)) run() }
      held.add(once)
      return once
    },
    /** runs every release not run yet (on unmount) */
    all() { for (const once of [...held]) once() },
    /** how many are held, not run yet */
    get size() { return held.size },
  }
}
