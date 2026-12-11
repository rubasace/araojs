// The reference's control state (playground only): one reactive object per section, kept in this
// browser (a reload keeps the controls), a saved value no longer among a control's options
// falling back to its default.
import { defineComponent, reactive, watch } from 'vue'
import { sections, defaultsOf } from './sections.js'
import { render } from './tree.js'

const KEY = 'arao-reference:v1'
const valueOf = (o) => (typeof o === 'object' ? o.value : o)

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
export const treeOf = (id) => {
  const sec = sectionById(id)
  return sec.build(state[id], sec)
}

// LiveSlide(id="tables"): the section's live slide, drawn from its tree (a Slide, rendered here)
export const LiveSlide = defineComponent({
  name: 'LiveSlide',
  props: { id: { type: String, required: true } },
  setup(props) {
    return () => render(treeOf(props.id))
  },
})
