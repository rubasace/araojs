import { computed, getCurrentInstance, inject, onBeforeUnmount, onMounted, onUpdated, provide, reactive, ref, shallowReactive, shallowRef, toValue, watch, type ComputedRef, type InjectionKey, type MaybeRefOrGetter, type Ref, type ShallowRef, type Slot } from 'vue'
import { addSlide, scopesVersion, stepOffset, sweep, type StepElement } from '../directives/step'
import { chain, onceEach, orderOf, sameOrder, stepAsked, type PlacedStep, type Run } from '../core/slide-steps'
import { titleIn, useStage, type Role, type SlideKind } from './stage'

interface SlideContext {
  id: string
  index: ComputedRef<number>
  step: ComputedRef<number>
  registerStep: (n: number, at?: () => Element | null) => () => void
  addRun: (run: Run) => () => void
  firstOf: (run: Run) => number
  active: ComputedRef<boolean>
  role: Role
  layer: Readonly<ShallowRef<HTMLElement | null>>
  addBackground: () => () => void
}
// what useSlide() gives a component inside a Slide
export interface SlideControls {
  readonly step: ComputedRef<number>
  requireSteps(n: MaybeRefOrGetter<number | string>): () => void
}
// what useSlideSteps() gives Process and Timeline: useSlide()'s, and their steps while they
// advance (state/slide.ts, below)
export interface SlideSteps extends SlideControls {
  /** takes a step of the slide per item (items()), after those asked before it, or from its
   * v-step-from's first; its release */
  advance(items: () => number): () => void
  /** its first step while it advances, in its scope's steps (1 when a v-step-from pins it) */
  readonly first: ComputedRef<number>
}

// One slide's state: its place in the stage it is drawn in, and its steps.
//   const slide = createSlide({ el, layer, layout, kind })
//                                              in Slide.vue: el, a ref to its <section>; layer, a
//                                              ref to its background layer; layout, a getter of its
//                                              layout's name; kind, of its kind (null: none).
//                                              Registers it with its stage (which orders it by its
//                                              place in the template), with its layout, its kind
//                                              and its title (read from its section after
//                                              each of its renders: state/stage.ts titleIn), and
//                                              provides it to what is inside it. drawn: whether
//                                              Slide draws its content (not in a thumbnail, but for
//                                              the cover)
//   useSlide()                                 public: for components inside a Slide (below)
//   useSlideSteps()                            Process and Timeline: useSlide(), or null outside
//                                              a slide (components/sequence.ts)
//   useSlideForNotes()                         Notes: the slide it is in (state/notes.ts)
//   useSlideLayer()                            Background: the slide's background layer (below)
//   useDeckLayers()                            a Background of the deck's, outside every slide:
//                                              the layers it draws in (below)
//   useSlideIndex()                            Agenda: the place of the slide it is in (below)
//   provideFooter(() => slots.footer)          in Deck: its #footer slot, for every slide to draw
// What reaches the slide from inside it: components through useSlide(), Notes through
// useSlideForNotes(), Background through useSlideLayer(), v-step through the DOM
// (directives/step.ts finds the slide by its id).
const KEY: InjectionKey<SlideContext> = Symbol('arao-slide')
const FOOTER: InjectionKey<() => Slot | undefined> = Symbol('arao-footer')
const IN_NOTES: InjectionKey<boolean> = Symbol('arao-in-notes')

export function provideFooter(get: () => Slot | undefined) {
  provide(FOOTER, get)
}

export function createSlide({ el, layer, layout, kind }: { el: Readonly<Ref<HTMLElement | null | undefined>>; layer: Readonly<ShallowRef<HTMLElement | null>>; layout: () => string; kind: () => SlideKind | null }) {
  const stage = useStage()
  if (!stage) throw new Error('[arao] <Slide> must be inside <Deck>')
  // export mode (core/exporter.ts) and thumbnails: no slide transition, no glide of collapsed steps
  const still = stage.role === 'export' || stage.role === 'thumbnail'
  const id = `s${Math.random().toString(36).slice(2, 9)}`

  // step numbers registered by v-step anywhere inside this slide (with multiplicity)
  const counts = reactive(new Map<number, number>())
  // each step asked for, with where it is asked (at: the element of the v-step, the root of the
  // component that requires it; a getter, as a component's root is known once it is mounted), and
  // the advancing lists (runs: Process and Timeline with advance). Every run's first and last step
  // are worked out together, in one pass in document order (core/slide-steps.ts chain): each takes
  // the steps after those of what comes before it. moved is bumped when those that ask change order
  const placed = shallowReactive(new Set<PlacedStep>())
  const runs = shallowReactive(new Set<Run>())
  const moved = ref(0)
  const chained = computed(() => {
    void moved.value
    return chain(runs, placed)
  })
  const steps = computed(() => Math.max(1, ...counts.keys(), ...[...chained.value.values()].map((c) => c.last)))

  // its title as its section shows it, read once it has mounted and after each of its renders
  const title = ref('')
  const readTitle = () => { title.value = titleIn(el.value) }
  onMounted(readTitle)
  onUpdated(readTitle)

  // the Backgrounds of its own (Background.vue), counted: while it holds one, it draws none of the
  // deck's (useDeckLayers, below)
  const backgrounds = ref(0)
  function addBackground() {
    backgrounds.value++
    let held = true
    return () => {
      if (held) backgrounds.value--
      held = false
    }
  }

  // the stage places it by its position in the template, even when mounted after its neighbours
  const index = stage.register({ id, steps, el, layout: computed(layout), kind: computed(kind), title, layer, backgrounds })
  const active = computed(() => stage.index.value === index.value)
  // whether its content is drawn: always, but in a thumbnail (only the cover shows there, so only
  // the cover mounts what is in it: its pictures, snippets and components), and there only once
  // the slides have registered (a cover that is not the first slide is not known before)
  const drawn = computed(() => stage.role !== 'thumbnail' || (stage.settled.value && active.value))
  // its content drawn or dropped re-renders only what is inside its Transition, not the slide:
  // its title is read again then (a cover that starts with .bar has none until drawn)
  watch(drawn, readTitle, { flush: 'post' })
  // a slide already passed shows everything; one not reached yet shows step 1
  const step = computed(() =>
    active.value ? stage.step.value : stage.index.value > index.value ? steps.value : 1,
  )

  // the elements with v-step inside it (directives/step.ts), swept after each render: Vue calls no
  // hook when a directive is removed from an element it reuses (an edit, with HMR)
  const elements = new Set<StepElement>()
  onUpdated(() => sweep(elements))

  function registerStep(n: number, at?: () => Element | null) {
    counts.set(n, (counts.get(n) || 0) + 1)
    const entry = at && { n, at }
    if (entry) placed.add(entry)
    return () => {
      const c = (counts.get(n) ?? 0) - 1
      c > 0 ? counts.set(n, c) : counts.delete(n)
      if (entry) placed.delete(entry)
    }
  }
  // An element that asks can move without a registration changing: a keyed v-for moves the lists
  // it draws, mounting none. While it has a run, the slide watches its own DOM for elements added or
  // moved, and reads the order of those that ask again: moved is bumped only when it is another. A
  // slide with no advancing list watches nothing: it stops when its last run goes, and starts again
  // with the next
  let watching: MutationObserver | null = null
  let order: Element[] = []
  const ordered = () => orderOf([...placed, ...runs])
  function follow() {
    const section = el.value
    if (watching || !section || !runs.size) return
    order = ordered()
    watching = new MutationObserver((records) => {
      if (!records.some((r) => [...r.addedNodes].some((n) => n.nodeType === 1))) return
      const now = ordered()
      if (sameOrder(order, now)) return
      order = now
      moved.value++
    })
    watching.observe(section, { childList: true, subtree: true })
  }
  onMounted(follow)
  function addRun(run: Run) {
    runs.add(run)
    follow()
    return () => {
      runs.delete(run)
      if (runs.size) return
      watching?.disconnect()
      watching = null
    }
  }
  // a run not drawn yet starts where its v-step-from says, or at step 1
  const firstOf = (run: Run) => chained.value.get(run)?.first ?? run.from() ?? 1
  provide(KEY, { id, index, step, registerStep, addRun, firstOf, active, role: stage.role, layer, addBackground })
  const removeSlide = addSlide(id, { step, active, still, elements, registerStep })

  onBeforeUnmount(() => {
    watching?.disconnect()
    removeSlide()
    stage.unregister(id)
  })

  // the Deck's #footer slot as it is now, or undefined (the slots object is updated in place)
  const footer = inject(FOOTER, () => undefined)
  return { id, index, active, drawn, step, steps, still, role: stage.role, total: stage.view.total, footer }
}

// For components inside a <Slide> that change *within* the slide (highlight, dim, count…)
// instead of just appearing: read the slide's step and declare how many steps you need.
//   const slide = useSlide()
//   slide.step.value          → current step of this slide (1-based)
//   slide.requireSteps(4)     → the slide has at least 4 steps (same as a v-step="4")
// requireSteps accepts a number, ref or getter; it follows changes and is released on unmount.
// 0 (or no number) asks for no step.
// The slide's total is always the max over every v-step and every requireSteps (and the last
// step of every advancing Process or Timeline).
// Inside a v-step-from="n" scope both are relative (step 1 = step n of the slide), like v-step;
// the offset is read from the DOM once the component is mounted.
export function useSlide(): SlideControls {
  const controls = useSlideSteps()
  if (!controls) throw new Error('[arao] useSlide() must be used inside <Slide>')
  return { step: controls.step, requireSteps: controls.requireSteps }
}

// Process and Timeline (components/sequence.ts): useSlide() inside a Slide, null outside one,
// where a component may still be drawn (it then has no step to follow), instead of throwing; and,
// while it advances, its steps: a run of the slide (createSlide, above), its first step where the
// slide works it out, or where a v-step-from on it or around it says
export function useSlideSteps(): SlideSteps | null {
  const slide = inject(KEY, null)
  if (!slide) return null
  // inside Notes it reads the step but requires none: notes are drawn in the presenter view only,
  // and the audience must count the same steps (as v-step there, directives/step.ts)
  const inNotes = inject(IN_NOTES, false)

  const releases = onceEach()
  const instance = getCurrentInstance()
  const offset = ref(0)
  const pinned = ref(false)
  // its root element, once mounted: where the steps it requires are asked, among the slide's
  const root = shallowRef<HTMLElement | null>(null)
  if (instance) {
    onBeforeUnmount(() => releases.all())
    const read = () => {
      let el: Node | null = instance.vnode.el as Node | null
      while (el && el.nodeType !== 1) el = el.parentElement ?? el.nextSibling // fragment/text roots
      // the component's own root may carry v-step-from: it applies to what the component renders
      const r = (root.value = el as HTMLElement | null)
      offset.value = r ? stepOffset(r) + (r.dataset?.arStepFrom ? Number(r.dataset.arStepFrom) - 1 : 0) : 0
      let scoped = false
      for (let e: HTMLElement | null = r; e && !e.dataset.arSlide; e = e.parentElement) if (e.dataset.arStepFrom) scoped = true
      pinned.value = scoped
    }
    onMounted(() => { read(); watch(scopesVersion, read) })
  }

  // its run while it advances (advance, below)
  const run = shallowRef<Run | null>(null)
  return {
    step: computed(() => slide.step.value - offset.value),
    first: computed(() => (run.value ? slide.firstOf(run.value) - offset.value : 1)),
    advance(items: () => number) {
      if (inNotes) return () => {}
      const r: Run = { at: () => root.value, items, from: () => (pinned.value ? offset.value + 1 : null) }
      run.value = r
      const remove = slide.addRun(r)
      return releases.add(() => {
        remove()
        if (run.value === r) run.value = null
      })
    },
    requireSteps(n: MaybeRefOrGetter<number | string>) {
      if (inNotes) return () => {}
      // 0 or less, or no number, asks for no step: none registered, so that nothing after it is
      // pushed further (a Snippet with no highlights)
      let release = () => {}
      const stop = watch(() => stepAsked(toValue(n), offset.value), (v) => {
        release()
        release = v ? slide.registerStep(v, () => root.value) : () => {}
      }, { immediate: true })
      // released once, whether early, on unmount or both (a second release would take away a step
      // that another v-step or component registered), and forgotten once released
      return releases.add(() => { stop(); release() })
    },
  }
}

// Notes: the slide it is in (its id, its step, whether it is the one on screen, the role of its
// stage), or null outside a slide. What is inside the Notes requires no steps (useSlide, above)
export function useSlideForNotes() {
  provide(IN_NOTES, true)
  const s = inject(KEY, null)
  return s && { id: s.id, step: s.step, active: s.active, role: s.role }
}

// Background: the layer of the slide it is in, where it draws itself (behind the slide's content,
// edge to edge), once the slide has drawn it, and own(), which counts it as one of the slide's own
// Backgrounds until its release (a slide with one draws none of the deck's: useDeckLayers, below);
// null outside a slide
export function useSlideLayer(): { layer: Readonly<ShallowRef<HTMLElement | null>>; own: () => () => void } | null {
  const slide = inject(KEY, null)
  return slide && { layer: slide.layer, own: slide.addBackground }
}

// A Background written in the deck, outside every slide (Background.vue): the background layers it
// draws in, each with its slide's id, those of the slides of the stage it is drawn in that draw
// theirs (in a thumbnail, the cover's alone) and hold no Background of their own; null outside
// every stage (outside a Deck)
export function useDeckLayers(): ComputedRef<{ id: string; layer: HTMLElement }[]> | null {
  const stage = useStage()
  if (!stage) return null
  return computed(() => stage.list.flatMap((s) => (s.layer.value && !s.backgrounds.value ? [{ id: s.id, layer: s.layer.value }] : [])))
}

// Badge: whether the slide it is in is the one on screen (it reads its case again on entering
// it); null outside a slide
export function useSlideActive(): ComputedRef<boolean> | null {
  return inject(KEY, null)?.active ?? null
}

// Agenda: the place of the slide it is in, in the stage it is drawn in (0-based, as
// useDeck().slides counts); null outside a slide
export function useSlideIndex(): ComputedRef<number> | null {
  return inject(KEY, null)?.index ?? null
}
