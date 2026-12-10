// The variant board's store (playground only, not the library): the choices a deck leaves open,
// as one reactive object a deck binds into its classes and attributes.
//   const board = useVariants('arao-board:components', [
//     { key: 'ab', options: ['a', 'b'], default: 'b' },
//     { key: 'table', options: ['lined', 'striped'], toggles: [{ key: 'compact' }] },
//   ])
//   const v = board.state      →  table(:class="[v.table, { compact: v.compact }]")
// It returns { state, defaults, reset }: the reactive choices, their defaults, and a function
// that puts every one back to its default.
// Each decision's value is one of its options (a string, or { value, label }); its default is
// `default`, else `recommended`, else its first option; a toggle (`toggles`, or one `toggle`) is a
// boolean, its `default` or false; a slider (`sliders`) a number, its `default` or its `min`.
// Saved to localStorage on every change and read back on load, so a reload, the presenter window
// and a PDF printed from this browser (?export) wear the same choices; another window of the same
// browser that changes them is followed (the storage event). A saved value that is no longer one
// of the options falls back to the default.
import { getCurrentScope, onScopeDispose, reactive, watch } from 'vue'

export const optionValue = (o) => (typeof o === 'object' ? o.value : o)

export const togglesOf = (d) => d.toggles ?? (d.toggle ? [d.toggle] : [])

export function defaultsOf(decisions) {
  const out = {}
  for (const d of decisions) {
    const values = d.options.map(optionValue)
    out[d.key] = d.default ?? d.recommended ?? values[0]
    for (const t of togglesOf(d)) out[t.key] = t.default ?? false
    for (const s of d.sliders ?? []) out[s.key] = s.default ?? s.min ?? 0
  }
  return out
}

export function useVariants(storageKey, decisions) {
  const defaults = defaultsOf(decisions)
  const valid = (key, value) => {
    const d = decisions.find((x) => x.key === key)
    if (d) return d.options.map(optionValue).includes(value)
    if (decisions.some((x) => (x.sliders ?? []).some((s) => s.key === key))) return typeof value === 'number' && Number.isFinite(value)
    return decisions.some((x) => togglesOf(x).some((t) => t.key === key)) && typeof value === 'boolean'
  }
  const read = () => {
    let saved = {}
    try { saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') ?? {} } catch { /* a bad entry: the defaults */ }
    const out = {}
    for (const [key, d] of Object.entries(defaults)) out[key] = valid(key, saved[key]) ? saved[key] : d
    return out
  }

  const state = reactive(read())
  let following = false // applying another window's change: not saved back
  watch(state, () => {
    if (following) return
    try { localStorage.setItem(storageKey, JSON.stringify(state)) } catch { /* private mode: in memory only */ }
  }, { deep: true, flush: 'sync' })

  const onStorage = (e) => {
    if (e.key !== storageKey) return
    following = true
    Object.assign(state, read())
    following = false
  }
  addEventListener('storage', onStorage)
  if (getCurrentScope()) onScopeDispose(() => removeEventListener('storage', onStorage))

  return { state, defaults, reset: () => Object.assign(state, defaults) }
}
