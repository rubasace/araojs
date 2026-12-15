// A slide as data, for the component reference (review branch only, not the library): one tree per
// slide, drawn by Vue (render) and written as Pug (toPug) from the same nodes, so the Pug the panel
// shows is exactly what the slide draws.
//   n('Card', { attrs: { tone: 'accent' }, class: ['rule-top'], style: {…}, step: 2 }, ...children)
//   n('p.kicker', 'Part 2')                      a tag with classes, then its children
//   note('a comment')                            a Pug comment line (//-), drawn as nothing
// A child is a node, a string (text), or null/false (skipped). `inline: true` on a node writes it
// as #[…] inside its parent's text line when its siblings are text or inline too.
// Attributes: a string is written plain (tone="accent"), true bare (pin), a number or false bound
// (:current="2", :divider="false"); bind(expr, fn) is a value worked out from the slide's step,
// written :current="step - 1" and drawn with the step of a Slide(v-slot="{ step }") (scoped: true
// on the Slide node).
//   slot('caption', ...children)                 a named template of its component, written
//                                                template(#caption); its children, that slot
import { h, withDirectives } from 'vue'
import {
  Agenda, Background, Badge, Callout, Card, Compare, CompareOption, Icon, Img, Notes, Process, ProcessStep,
  Quote, Slide, Snippet, Stat, StatCard, Statement, Table, Timeline, TimelineItem, step as stepDirective, stepFrom,
} from 'araojs'

export const COMPONENTS = {
  Agenda, Background, Badge, Callout, Card, Compare, CompareOption, Icon, Img, Notes, Process, ProcessStep,
  Quote, Slide, Snippet, Stat, StatCard, Statement, Table, Timeline, TimelineItem,
}

const isOpts = (o) => o != null && typeof o === 'object' && !Array.isArray(o) && !o.tag && !o.comment

export function n(sel, opts, ...kids) {
  if (!isOpts(opts)) {
    kids.unshift(opts)
    opts = {}
  }
  const [tag, ...base] = sel.split('.')
  const classes = [...base, ...(opts.class ?? [])].filter(Boolean)
  return {
    tag: tag || 'div',
    classes: [...new Set(classes)],
    attrs: Object.fromEntries(Object.entries(opts.attrs ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== '')),
    style: Object.fromEntries(Object.entries(opts.style ?? {}).filter(([, v]) => v != null && v !== '')),
    step: opts.step ?? null,
    stepFrom: opts.stepFrom ?? null,
    collapse: !!opts.collapse,
    inline: !!opts.inline,
    scoped: !!opts.scoped,
    slot: opts.slot ?? null,
    kids: kids.flat(Infinity).filter((k) => k != null && k !== false && k !== ''),
  }
}

// a Pug comment line
export const note = (text) => ({ comment: text })
// a bound value worked out from the slide's step
export const bind = (expr, fn) => ({ bound: expr, fn })
// a named template of the component it is in (an Img's caption): its children are that slot
export const slot = (name, ...kids) => n('template', { slot: name }, ...kids)
const isSlot = (k) => typeof k === 'object' && k.slot != null

const styleText = (style) => Object.entries(style).map(([k, v]) => `${k}: ${v}`).join('; ')

// ---- Vue ------------------------------------------------------------------------------------------
export function render(node, ctx = {}) {
  if (typeof node === 'string') return node
  if (node.comment) return null
  const type = COMPONENTS[node.tag] ?? node.tag
  const props = {}
  for (const [k, v] of Object.entries(node.attrs)) props[k] = v && typeof v === 'object' && 'bound' in v ? v.fn(ctx.step ?? 1) : v
  if (node.classes.length) props.class = node.classes
  if (Object.keys(node.style).length) props.style = node.style
  let v
  if (typeof type === 'string') v = h(type, props, node.kids.map((k) => render(k, ctx)).filter((k) => k != null))
  else if (node.scoped) v = h(type, props, { default: (slot) => node.kids.map((k) => render(k, { ...ctx, step: slot?.step })).filter((k) => k != null) })
  else {
    // its named templates, each a slot drawn when the component asks for it; the rest its default
    const slots = {}
    for (const t of node.kids.filter(isSlot)) slots[t.slot] = () => t.kids.map((k) => render(k, ctx)).filter((k) => k != null)
    const kids = node.kids.filter((k) => !isSlot(k)).map((k) => render(k, ctx)).filter((k) => k != null)
    if (kids.length) slots.default = () => kids
    v = h(type, props, Object.keys(slots).length ? slots : undefined)
  }
  const dirs = []
  if (node.step != null) dirs.push([stepDirective, node.step, undefined, node.collapse ? { collapse: true } : {}])
  if (node.stepFrom != null) dirs.push([stepFrom, node.stepFrom])
  if (dirs.length) v = withDirectives(v, dirs)
  return v
}

// ---- Pug ------------------------------------------------------------------------------------------
const attrText = ([k, v]) => {
  if (v === true) return k
  if (v && typeof v === 'object' && 'bound' in v) return `:${k}="${v.bound}"`
  if (typeof v === 'number' || v === false) return `:${k}="${v}"`
  // an object (Snippet's highlights): JSON, bound, in single quotes as the docs write it
  if (v && typeof v === 'object') return `:${k}='{ ${Object.entries(v).map(([a, b]) => `"${a}": ${JSON.stringify(b)}`).join(', ')} }'`
  // a string: a JS string literal to Pug, in double quotes, single ones when it has double quotes
  // in it (code="…" with Pug in it); a line break written \n (a literal one does not parse)
  const s = String(v)
  const q = s.includes('"') ? "'" : '"'
  return `${k}=${q}${s.replace(/\\/g, '\\\\').replace(new RegExp(q, 'g'), '\\' + q).replace(/\n/g, '\\n')}${q}`
}

function attrList(node) {
  const attrs = []
  if (node.scoped) attrs.push('v-slot="{ step }"')
  if (node.slot != null) attrs.push(`#${node.slot}`)
  attrs.push(...Object.entries(node.attrs).map(attrText))
  if (Object.keys(node.style).length) attrs.push(`style="${styleText(node.style)}"`)
  if (node.step != null) attrs.push(`v-step${node.collapse ? '.collapse' : ''}="${node.step}"`)
  if (node.stepFrom != null) attrs.push(`v-step-from="${node.stepFrom}"`)
  return attrs
}
const tagOf = (node) => (node.tag === 'div' && node.classes.length ? '' : node.tag) + node.classes.map((c) => '.' + c).join('')
function head(node) {
  const attrs = attrList(node)
  return tagOf(node) + (attrs.length ? `(${attrs.join(' ')})` : '')
}
// a block line too long to read: its attributes over several lines (Pug allows it on a block
// tag, not inside #[…]), the rest of the line after the closing one
const WIDTH = 60
function blockLines(node, pad, rest) {
  const one = pad + head(node) + rest
  const attrs = attrList(node)
  if (one.length <= WIDTH || attrs.length < 2) return [one]
  const lines = []
  let cur = pad + tagOf(node) + '(' + attrs[0]
  for (const a of attrs.slice(1)) {
    if ((cur + ' ' + a).length > WIDTH) { lines.push(cur); cur = pad + '    ' + a } else cur += ' ' + a
  }
  lines.push(cur + ')' + rest)
  return lines
}

const inlineText = (kids) => kids.map((k) => (typeof k === 'string' ? k : `#[${head(k)}${k.kids.length ? ' ' + inlineText(k.kids) : ''}]`)).join('')
const allInline = (kids) => kids.every((k) => typeof k === 'string' || (!k.comment && k.inline && allInline(k.kids)))

export function toPug(node, indent = 0) {
  const pad = ' '.repeat(indent)
  if (typeof node === 'string') return [`${pad}| ${node}`]
  if (node.comment) return [`${pad}//- ${node.comment}`]
  if (!node.kids.length) return blockLines(node, pad, '')
  if (allInline(node.kids)) {
    const text = inlineText(node.kids)
    // a lone inline child, no text: Pug's block expansion (td: Badge Shipped)
    if (node.kids.length === 1 && typeof node.kids[0] !== 'string') return blockLines(node, pad, `: ${head(node.kids[0])}${node.kids[0].kids.length ? ' ' + inlineText(node.kids[0].kids) : ''}`)
    return blockLines(node, pad, ' ' + text)
  }
  return [...blockLines(node, pad, ''), ...node.kids.flatMap((k) => toPug(k, indent + 2))]
}

export const pugOf = (node) => toPug(node).join('\n')
// several nodes, a blank line between them (a comment stays with what follows it)
export const pugOfAll = (nodes) => {
  const out = []
  nodes.forEach((x, i) => {
    if (i && !nodes[i - 1].comment) out.push('')
    out.push(...toPug(x))
  })
  return out.join('\n')
}
