// What every section of the reference is made of (sections/*.js).
// A section: {
//   id, title, group ('Components' | 'Modifiers' | 'Foundation'), summary,
//   props: ['Card'],                         the components whose props the panel lists
//   controls: [...],                         the live slide's controls (below)
//   build(state, section) → a Slide node     the live slide, from the controls
//   howto: [nodes],                          "how to write it": the forms to write, each drawn
//   gallery: [Slide nodes],                  every option and the edge cases, in context
//   api: { classes: [group names], tokens: [prefixes], exclude: [prefixes], slotHint: 'words' },
//                                            (slotHint: a line under the slots its props' components
//                                            declare, for what their source's comments do not say)
// }
// A control: { key, label, type: 'choice' | 'toggle', options, default, token?, hint?, when? }.
// An option is a value or { value, label }; '' is "not written" (the default: nothing in the Pug).
// A control with `token` sets that custom property, on the element its section puts it on.
import { n } from './tree.js'

export const choice = (key, label, options, def = options[0]?.value ?? options[0], extra = {}) => ({ key, label, type: 'choice', options, default: def, ...extra })
export const toggle = (key, label, def = false, extra = {}) => ({ key, label, type: 'toggle', default: def, ...extra })
export const token = (name, label, values, extra = {}) => choice(name, label, [{ value: '', label: 'default' }, ...values], '', { token: name, ...extra })
export const opt = (value, label) => ({ value, label: label ?? String(value) })

// the custom properties a section's token controls set, for an element's style
export function tokenStyle(section, s, only) {
  const out = {}
  for (const c of section.controls) {
    if (!c.token || !s[c.key]) continue
    if (only && !only.includes(c.key)) continue
    if (c.when && !c.when(s)) continue
    out[c.token] = s[c.key]
  }
  return out
}

export const slide = (attrs, ...kids) => n('Slide', { attrs }, ...kids)
export const range = (k) => Array.from({ length: k }, (_, i) => i + 1)
export const TONES = ['neutral', 'accent', 'info', 'success', 'warning', 'danger']

// a caption over an example in a gallery: what it shows, in the words of its Pug
export const cap = (text) => n('p.ref-cap', text)
// an example in a gallery: its caption, then what it shows
export const ex = (text, ...kids) => n('.stack.gap-sm', cap(text || '\u00a0'), ...kids)
