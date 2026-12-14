// The reference's state (review branch only): the controls of each section, one reactive object per
// section, kept in this browser (a reload keeps them; a saved value no longer among a control's
// options falls back to its default), and the plan: every slide of the deck in order, each with
// its section and its role, so the panel knows what is on screen.
import { defineComponent, reactive, watch } from 'vue'
import { sections } from './sections/index.js'
import { n, pugOfAll, render } from './tree.js'
import { slide } from './kit.js'

const KEY = 'arao-reference:v2'
const valueOf = (o) => (typeof o === 'object' ? o.value : o)

export const defaultsOf = (section) => Object.fromEntries(section.controls.map((c) => [c.key, c.default ?? (c.type === 'toggle' ? false : '')]))

function read() {
  let saved = {}
  try { saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {} } catch { /* the defaults */ }
  const out = {}
  for (const sec of sections) {
    const d = defaultsOf(sec)
    out[sec.id] = {}
    for (const c of sec.controls) {
      const v = saved[sec.id]?.[c.key]
      const ok = c.type === 'toggle' ? typeof v === 'boolean' : c.options.some((o) => valueOf(o) === v)
      out[sec.id][c.key] = ok ? v : d[c.key]
    }
  }
  return out
}

export const state = reactive(read())
watch(state, () => {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* in memory only */ }
}, { deep: true })

export const reset = (id) => Object.assign(state[id], defaultsOf(sections.find((s) => s.id === id)))
export const sectionById = (id) => sections.find((s) => s.id === id)
export const liveTree = (id) => {
  const sec = sectionById(id)
  return sec.build(state[id], sec)
}

// ---- the plan -------------------------------------------------------------------------------------
// a section's divider: what it is, its summary (an Agenda lists it, the jump menu nests under it)
const divider = (sec) => slide({ kind: 'section' },
  n('p.kicker', sec.group === 'Components' ? 'Component' : sec.group === 'Modifiers' ? 'Modifier' : sec.group),
  n('h1', sec.title),
  // prose of two or three lines: one more in another font is fine (the lint would call it fragile)
  n('p', { attrs: { 'data-ar-wrap-ok': true } }, sec.summary),
)
// "how to write it": the forms, as Pug in a Snippet, and what each draws, beside it
const howto = (sec) => ({
  code: sec.howto,
  tree: slide({ layout: 'split', 'layout-columns': sec.howtoColumns ?? '3fr 2fr' },
    n('h2', `${sec.title} · how to write it`),
    n('Snippet', { attrs: { code: pugOfAll(sec.howto), lang: 'pug', name: `${sec.title}.pug`, 'line-numbers': false, fit: true } }),
    n('.stack.ref-howto', { class: sec.howtoClass ?? ['text-sm'] }, sec.howtoShow ?? sec.howto.filter((x) => !x.comment)),
  ),
})

export const plan = [
  { key: 'cover', role: 'cover' },
  { key: 'agenda', role: 'agenda' },
  ...sections.flatMap((sec) => [
    { key: `${sec.id}:divider`, section: sec.id, role: 'divider', tree: divider(sec) },
    { key: `${sec.id}:live`, section: sec.id, role: 'live' },
    ...(sec.howto?.length ? [{ key: `${sec.id}:howto`, section: sec.id, role: 'howto', ...howto(sec) }] : []),
    ...(sec.gallery ?? []).map((tree, i) => ({ key: `${sec.id}:gallery:${i}`, section: sec.id, role: 'gallery', tree })),
  ]),
  { key: 'end', role: 'end' },
]
// the plan's entries in the deck's order: the slides before them in Reference.vue (none)
export const entryAt = (index) => plan[index] ?? null
export const treeOf = (entry) => (entry.role === 'live' ? liveTree(entry.section) : entry.tree ?? null)

// PlanSlide(:entry="p"): one entry of the plan, drawn from its tree
export const PlanSlide = defineComponent({
  name: 'PlanSlide',
  props: { entry: { type: Object, required: true } },
  setup(props) {
    return () => render(treeOf(props.entry))
  },
})
