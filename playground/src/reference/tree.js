// A slide as data, for the component reference (playground only, not the library): one tree per
// live slide, drawn by Vue (render) and written as Pug (toPug) from the same nodes, so the Pug the
// panel shows is exactly what the slide draws.
//   n('table.compact', { class: [...], attrs: {...}, style: {...}, step: 2 }, ...children)
//   n('Stat', { attrs: { value: '98.6', unit: '%' } })
// A child is a node, a string (text), or null/false (skipped). `inline: true` on a node writes it
// as #[…] inside its parent's text line when its siblings are text or inline too.
import { h, withDirectives } from 'vue'
import { Callout, Icon, Slide, Stat, StatCard, step as stepDirective } from 'araojs'

const COMPONENTS = { Callout, Icon, Slide, Stat, StatCard }

export function n(sel, opts, ...kids) {
  if (opts == null || typeof opts !== 'object' || Array.isArray(opts) || opts.tag) {
    kids.unshift(opts)
    opts = {}
  }
  const [tag, ...base] = sel.split('.')
  const classes = [...base, ...(opts.class ?? [])].filter(Boolean)
  return {
    tag: tag || 'div',
    classes: [...new Set(classes)],
    attrs: opts.attrs ?? {},
    style: Object.fromEntries(Object.entries(opts.style ?? {}).filter(([, v]) => v != null && v !== '')),
    step: opts.step ?? null,
    collapse: !!opts.collapse,
    inline: !!opts.inline,
    kids: kids.flat(Infinity).filter((k) => k != null && k !== false && k !== ''),
  }
}

const styleText = (style) => Object.entries(style).map(([k, v]) => `${k}: ${v}`).join('; ')

// ---- Vue ------------------------------------------------------------------------------------------
export function render(node) {
  if (typeof node === 'string') return node
  const type = COMPONENTS[node.tag] ?? node.tag
  const props = { ...node.attrs }
  if (node.classes.length) props.class = node.classes
  if (Object.keys(node.style).length) props.style = node.style
  const kids = node.kids.map(render)
  let v
  if (typeof type === 'string') v = h(type, props, kids)
  else v = h(type, props, kids.length ? { default: () => kids } : undefined)
  if (node.step != null) v = withDirectives(v, [[stepDirective, node.step, undefined, node.collapse ? { collapse: true } : {}]])
  return v
}

// ---- Pug ------------------------------------------------------------------------------------------
const attrText = ([k, v]) => {
  if (v === true) return k
  if (typeof v === 'number') return `:${k}="${v}"`
  return `${k}="${String(v).replace(/"/g, '&quot;')}"`
}

function head(node) {
  const tag = node.tag === 'div' && node.classes.length ? '' : node.tag
  const cls = node.classes.map((c) => '.' + c).join('')
  const attrs = Object.entries(node.attrs).map(attrText)
  if (Object.keys(node.style).length) attrs.push(`style="${styleText(node.style)}"`)
  if (node.step != null) attrs.push(`v-step${node.collapse ? '.collapse' : ''}="${node.step}"`)
  return tag + cls + (attrs.length ? `(${attrs.join(' ')})` : '')
}

const inlineText = (kids) => kids.map((k) => (typeof k === 'string' ? k : `#[${head(k)}${k.kids.length ? ' ' + inlineText(k.kids) : ''}]`)).join('')
const allInline = (kids) => kids.every((k) => typeof k === 'string' || (k.inline && allInline(k.kids)))

export function toPug(node, indent = 0) {
  const pad = ' '.repeat(indent)
  if (typeof node === 'string') return [`${pad}| ${node}`]
  const line = pad + head(node)
  if (!node.kids.length) return [line]
  if (allInline(node.kids)) {
    const text = inlineText(node.kids)
    // a lone inline child, no text: Pug's block expansion (td: span.badge Shipped)
    if (node.kids.length === 1 && typeof node.kids[0] !== 'string') return [`${line}: ${head(node.kids[0])}${node.kids[0].kids.length ? ' ' + inlineText(node.kids[0].kids) : ''}`]
    return [`${line} ${text}`]
  }
  return [line, ...node.kids.flatMap((k) => toPug(k, indent + 2))]
}

export const pugOf = (node) => toPug(node).join('\n')
