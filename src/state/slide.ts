import { computed, getCurrentInstance, inject, onBeforeUnmount, onMounted, onUpdated, provide, reactive, ref, toValue, watch, type ComputedRef, type InjectionKey, type MaybeRefOrGetter, type Ref, type ShallowRef, type Slot } from 'vue'
import { addSlide, scopesVersion, stepOffset, sweep, type StepElement } from '../directives/step'
import { titleIn, useStage, type Role, type SlideKind } from './stage'

interface SlideContext {
  id: string
  index: ComputedRef<number>
  step: ComputedRef<number>
  registerStep: (n: number) => () => void
  active: ComputedRef<boolean>
  role: Role
  layer: Readonly<ShallowRef<HTMLElement | null>>
}
// what useSlide() gives a component inside a Slide
export interface SlideControls {
  readonly step: ComputedRef<number>
  requireSteps(n: MaybeRefOrGetter<number | string>): () => void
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
  const steps = computed(() => Math.max(1, ...counts.keys()))

  // its title as its section shows it, read once it has mounted and after each of its renders
  const title = ref('')
  const readTitle = () => { title.value = titleIn(el.value) }
  onMounted(readTitle)
  onUpdated(readTitle)

  // the stage places it by its position in the template, even when mounted after its neighbours
  const index = stage.register({ id, steps, el, layout: computed(layout), kind: computed(kind), title })
  const active = computed(() => stage.index.value === index.value)
  // whether its content is drawn: always, but in a thumbnail (only the cover shows there, so only
  // the cover mounts what is in it: its pictures, snippets and components)
  const drawn = computed(() => stage.role !== 'thumbnail' || active.value)
  // a slide already passed shows everything; one not reached yet shows step 1
  const step = computed(() =>
    active.value ? stage.step.value : stage.index.value > index.value ? steps.value : 1,
  )

  // the elements with v-step inside it (directives/step.ts), swept after each render: Vue calls no
  // hook when a directive is removed from an element it reuses (an edit, with HMR)
  const elements = new Set<StepElement>()
  onUpdated(() => sweep(elements))

  function registerStep(n: number) {
    counts.set(n, (counts.get(n) || 0) + 1)
    return () => {
      const c = (counts.get(n) ?? 0) - 1
      c > 0 ? counts.set(n, c) : counts.delete(n)
    }
  }
  provide(KEY, { id, index, step, registerStep, active, role: stage.role, layer })
  const removeSlide = addSlide(id, { step, active, still, elements, registerStep })

  onBeforeUnmount(() => {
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
// The slide's total is always the max over every v-step and every requireSteps.
// Inside a v-step-from="n" scope both are relative (step 1 = step n of the slide), like v-step;
// the offset is read from the DOM once the component is mounted.
export function useSlide(): SlideControls {
  const controls = useSlideSteps()
  if (!controls) throw new Error('[arao] useSlide() must be used inside <Slide>')
  return controls
}

// Process and Timeline (components/sequence.ts): useSlide() inside a Slide, null outside one,
// where a component may still be drawn (it then has no step to follow), instead of throwing
export function useSlideSteps(): SlideControls | null {
  const slide = inject(KEY, null)
  if (!slide) return null
  // inside Notes it reads the step but requires none: notes are drawn in the presenter view only,
  // and the audience must count the same steps (as v-step there, directives/step.ts)
  const inNotes = inject(IN_NOTES, false)

  const releases: (() => void)[] = []
  const instance = getCurrentInstance()
  const offset = ref(0)
  if (instance) {
    onBeforeUnmount(() => releases.splice(0).forEach((r) => r()))
    const read = () => {
      let el: Node | null = instance.vnode.el as Node | null
      while (el && el.nodeType !== 1) el = el.parentElement ?? el.nextSibling // fragment/text roots
      // the component's own root may carry v-step-from: it applies to what the component renders
      const root = el as HTMLElement | null
      offset.value = root ? stepOffset(root) + (root.dataset?.arStepFrom ? Number(root.dataset.arStepFrom) - 1 : 0) : 0
    }
    onMounted(() => { read(); watch(scopesVersion, read) })
  }

  return {
    step: computed(() => slide.step.value - offset.value),
    requireSteps(n: MaybeRefOrGetter<number | string>) {
      if (inNotes) return () => {}
      let release = () => {}
      const stop = watch(() => (Number(toValue(n)) || 1) + offset.value, (v) => {
        release()
        release = slide.registerStep(v)
      }, { immediate: true })
      // released once, whether early, on unmount or both: a second release would take away a
      // step that another v-step or component registered
      const dispose = () => { stop(); release(); release = () => {} }
      releases.push(dispose)
      return dispose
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
// edge to edge), once the slide has drawn it; null outside a slide
export function useSlideLayer(): Readonly<ShallowRef<HTMLElement | null>> | null {
  return inject(KEY, null)?.layer ?? null
}

// Agenda: the place of the slide it is in, in the stage it is drawn in (0-based, as
// useDeck().slides counts); null outside a slide
export function useSlideIndex(): ComputedRef<number> | null {
  return inject(KEY, null)?.index ?? null
}
