// The components' API, read from the library's own sources at runtime (playground only): nothing
// here is written by hand, so the reference shows what main has, and goes stale with nothing.
//   classGroup(name)      utilities.css's documented group (@class lines): { summary, classes }
//   tokens(prefixes)      tokens.css's tokens whose name starts with one of the prefixes:
//                         { name, value, about, derived, themes }
//   statProps()           stat-props.ts, each prop with its comment, type, default, allowed words
//   calloutProps()        Callout.vue's defineProps, the same; types from vite/callout-types.js
//   compareParams()       layouts/compare.css's @param lines
import utilitiesCss from '../../../src/styles/utilities.css?raw'
import tokensCss from '../../../src/styles/tokens.css?raw'
import statPropsTs from '../../../src/components/stat-props.ts?raw'
import calloutVue from '../../../src/components/Callout.vue?raw'
import compareCss from '../../../layouts/compare.css?raw'
import { describeClasses } from '../../../vite/class-docs.js'
import { describeLayout } from '../../../vite/layout-docs.js'
import { CALLOUT_ICONS, CALLOUT_TYPES } from '../../../vite/callout-types.js'

// every theme and layout CSS file of the library, to say which of them tune a token
const themeFiles = import.meta.glob('../../../themes/*.css', { query: '?raw', import: 'default', eager: true })
const layoutFiles = import.meta.glob('../../../layouts/*.css', { query: '?raw', import: 'default', eager: true })

const base = (path) => path.split('/').pop().replace(/\.css$/, '')
const setters = [
  ...Object.entries(themeFiles).map(([p, css]) => ({ who: base(p), kind: 'theme', css })),
  ...Object.entries(layoutFiles).map(([p, css]) => ({ who: base(p), kind: 'layout', css })),
]
// for each token, who sets it (a theme, or a layout for its slides: section and overlay remap the
// accent parts); comments stripped so a token named in prose does not count
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const setBy = new Map()
for (const s of setters) {
  for (const m of strip(s.css).matchAll(/(--ar-[\w-]+)\s*:/g)) {
    const list = setBy.get(m[1]) ?? []
    const tag = s.kind === 'theme' ? s.who : `layout ${s.who}`
    if (!list.includes(tag)) list.push(tag)
    setBy.set(m[1], list)
  }
}

// ---- classes -----------------------------------------------------------------------------------
const { groups } = describeClasses(utilitiesCss)
export function classGroup(name) {
  const g = groups.find((x) => x.name === name)
  if (!g) return { name, summary: `(no group "${name}" in utilities.css)`, classes: [], example: '' }
  return g
}

// ---- tokens ------------------------------------------------------------------------------------
const clean = (c) => c.replace(/\s*\n\s*/g, ' ').trim()
const split = tokensCss.indexOf(':where(*) {')
const rootPart = tokensCss.slice(0, split)
const derivedPart = tokensCss.slice(split)

// declared at the root: a value and the comment after it (on its line, or on lines indented under it)
const declared = new Map()
const rootRe = /^ {2}(--ar-[\w-]+)\s*:\s*([^;]*);(?:[ \t]*\/\*([\s\S]*?)\*\/|[ \t]*\n[ \t]{20,}\/\*([\s\S]*?)\*\/)?/gm
for (const m of rootPart.matchAll(rootRe)) {
  if (declared.has(m[1])) continue
  declared.set(m[1], { name: m[1], value: clean(m[2]), about: clean(m[3] ?? m[4] ?? ''), derived: false })
}
// defaults that are other tokens: --_ar-x: var(--ar-x, <default>)
const derivedRe = /^ {2}--_ar-[\w-]+\s*:\s*var\((--ar-[\w-]+),\s*([\s\S]*?)\);\s*$/gm
// their words live in the comment blocks around :where(*): "--ar-x   words…" or a short "head-color  words…"
const comments = [...tokensCss.matchAll(/\/\*([\s\S]*?)\*\//g)].map((m) => m[1])
function aboutDerived(name) {
  const short = name.replace(/^--ar-table-/, '')
  for (const block of comments) {
    const lines = block.split('\n')
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^\s*(--ar-[\w-]+|[\w-]+(?:, [\w-]+)*)\s{2,}(\S.*)$/)
      if (!m) continue
      const names = m[1].split(', ')
      if (!names.includes(name) && !(short !== name && names.includes(short))) continue
      const indent = lines[i].indexOf(m[2])
      const out = [m[2]]
      for (let j = i + 1; j < lines.length && lines[j].search(/\S/) >= indent; j++) out.push(lines[j].trim())
      return out.join(' ')
    }
  }
  return ''
}
for (const m of derivedPart.matchAll(derivedRe)) {
  if (declared.has(m[1])) continue
  declared.set(m[1], { name: m[1], value: clean(m[2]).replace(/var\(--_ar-/g, 'var(--ar-'), about: aboutDerived(m[1]), derived: true })
}

export function tokens(prefixes, { exclude = [] } = {}) {
  return [...declared.values()]
    .filter((t) => prefixes.some((p) => t.name === p || t.name.startsWith(p)) && !exclude.some((p) => t.name.startsWith(p)))
    .map((t) => ({ ...t, themes: setBy.get(t.name) ?? [] }))
}
export const tokenDefault = (name) => declared.get(name)?.value

// ---- props -------------------------------------------------------------------------------------
// "  // words" lines, then "  name: …" (one line), in a props object
function propsFrom(source, types) {
  const out = []
  let words = []
  for (const line of source.split('\n')) {
    const c = line.match(/^\s*\/\/\s?(.*)$/)
    if (c) { words.push(c[1]); continue }
    const p = line.match(/^\s{2}(\w+):\s*(.+?),?\s*$/)
    if (p) {
      const [, name, rest] = p
      const def = rest.match(/default:\s*'([^']*)'/)?.[1]
      const typeName = rest.match(/PropType<(\w+)>/)?.[1]
      const runtime = rest.match(/type:\s*(\[[^\]]+\]|\w+)/)?.[1] ?? rest.match(/^(\[[^\]]+\]|\w+)/)?.[1]
      out.push({
        name,
        type: (runtime ?? '').replace(/\s+as\s+.*/, ''),
        required: /required:\s*true/.test(rest),
        default: def,
        values: typeName ? types[typeName] : undefined,
        about: words.join(' '),
      })
    }
    words = []
  }
  return out
}

const statTypes = Object.fromEntries([...statPropsTs.matchAll(/export type (\w+) = ([^\n]+)/g)].map((m) => [m[1], [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1])]))
export const statProps = () => propsFrom(statPropsTs.slice(statPropsTs.indexOf('export const statProps')), statTypes)

const calloutBlock = calloutVue.slice(calloutVue.indexOf('defineProps({'), calloutVue.indexOf('})', calloutVue.indexOf('defineProps({')))
export const calloutProps = () => propsFrom(calloutBlock, { CalloutType: [...CALLOUT_TYPES] })
export const calloutIcons = CALLOUT_ICONS

// ---- layout params -------------------------------------------------------------------------------
export const compareParams = () => describeLayout(compareCss, 'compare').params
