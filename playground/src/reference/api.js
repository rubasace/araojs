// The components' API, read from the library's own sources at runtime (review branch only): nothing
// here is written by hand, so the reference shows what the branch has, and goes stale with nothing.
//   propsOf(name)        a component's props: its runtime definition (names, types, defaults) and,
//                        from its source, the comment over or after each, and the words a typed
//                        one takes
//   slotsOf(name)        the slots a component declares (defineSlots), each with the comment over it
//   classGroup(name)     a documented group of classes (utilities.css, styles/modifiers/*.css):
//                        { name, summary, classes: [{ name, description }] }
//   tokens(prefixes)     tokens.css's tokens whose name starts with one of the prefixes:
//                        { name, value, about, derived, themes }
import { COMPONENTS } from './tree.js'

// ---- sources ------------------------------------------------------------------------------------
const raw = import.meta.glob(['../../../src/components/*.{vue,ts}', '../../../src/core/sequence.ts', '../../../src/state/stage.ts'], { query: '?raw', import: 'default', eager: true })
const src = (file) => Object.entries(raw).find(([p]) => p.endsWith('/' + file))?.[1] ?? ''
import calloutTypes from '../../../vite/callout-types.js?raw'
import tokensCss from '../../../src/styles/tokens.css?raw'
import utilitiesCss from '../../../src/styles/utilities.css?raw'

const modifierFiles = import.meta.glob('../../../src/styles/modifiers/*.css', { query: '?raw', import: 'default', eager: true })
const themeFiles = import.meta.glob(['../../../themes/*.css', '../themes/*.css'], { query: '?raw', import: 'default', eager: true })
const layoutFiles = import.meta.glob('../../../layouts/*.css', { query: '?raw', import: 'default', eager: true })
const base = (path) => path.split('/').pop().replace(/\.css$/, '')

// ---- props --------------------------------------------------------------------------------------
// the words a typed prop takes: every `type X = 'a' | 'b'` of the sources, by name
const ALIASES = {}
for (const text of [...Object.values(raw)]) {
  for (const m of text.matchAll(/\btype (\w+) = ((?:'[^']*'\s*\|?\s*)+)$/gm)) ALIASES[m[1]] = [...m[2].matchAll(/'([^']*)'/g)].map((x) => x[1])
}
ALIASES.CalloutType = [...calloutTypes.matchAll(/^\s{2}(\w+): '/gm)].map((m) => m[1])
ALIASES.SequenceCurrent = ['a place (1, 2…)', 'false']

// where each component's props are written: the source and the line its props object starts on
const PROP_SOURCES = {
  Badge: [['Badge.vue', 'export const badgeProps = {']],
  Card: [['card-props.ts', 'export const cardProps = {']],
  Stat: [['stat-props.ts', 'export const statProps = {']],
  StatCard: [['stat-props.ts', 'export const statProps = {'], ['card-props.ts', 'export const cardProps = {']],
  Background: [['Background.vue', 'const backgroundProps = {']],
}
const defineAt = 'defineProps({'

// "  // words" lines, then "  name: …", or "  name: …, // words": a props object's entries
function docsFrom(text, start) {
  const at = text.indexOf(start)
  if (at < 0) return {}
  const out = {}
  let words = []
  for (const line of text.slice(at + start.length).split('\n')) {
    if (/^\}/.test(line)) break
    const c = line.match(/^\s*\/\/\s?(.*)$/)
    if (c) { words.push(c[1]); continue }
    const p = line.match(/^\s{2}(\w+):\s*(.+?)\s*(?:\/\/\s?(.*))?$/)
    if (p) {
      const [, name, rest, after] = p
      const typed = rest.match(/PropType<([^>]+)>/)?.[1]?.trim()
      let values
      if (typed && /^'/.test(typed)) values = [...typed.matchAll(/'([^']*)'/g)].map((x) => x[1])
      else if (typed && ALIASES[typed]) values = ALIASES[typed]
      else if (typed) values = typed.split('|').map((t) => ALIASES[t.trim()] ?? [t.trim()]).flat()
      out[name] = { about: [...words, after].filter(Boolean).join(' '), values }
    }
    words = []
  }
  return out
}

const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase())
const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
const typeName = (t) => (Array.isArray(t) ? t.map(typeName).join(' | ') : t?.name ?? (t == null ? 'any' : String(t))).replace('Boolean', 'boolean').replace('String', 'string').replace('Number', 'number').replace('Object', 'object')

/** A component's props: [{ name (as written in a template), type, default, required, values, about }] */
export function propsOf(name) {
  const comp = COMPONENTS[name]
  if (!comp) return []
  const defs = comp.props ?? {}
  const sources = PROP_SOURCES[name] ?? [[`${name}.vue`, defineAt]]
  const docs = Object.assign({}, ...sources.map(([file, start]) => docsFrom(src(file), start)))
  return Object.entries(defs).map(([key, def]) => {
    const d = def && typeof def === 'object' && !Array.isArray(def) && !def.name ? def : { type: def }
    let dflt = d.default
    if (typeof dflt === 'function' && d.type !== Function) dflt = JSON.stringify(dflt())
    const doc = docs[key] ?? docs[camel(key)] ?? {}
    return { name: kebab(key), type: typeName(d.type), default: dflt === undefined ? undefined : String(dflt), required: !!d.required, values: doc.values, about: doc.about ?? '' }
  })
}

// ---- slots --------------------------------------------------------------------------------------
// what a component declares with defineSlots<{ … }>(): "  // words" lines, then "  name?: (…) => …"
/** A component's declared slots: [{ name, about }] (none when it declares none: its default slot only) */
export function slotsOf(name) {
  const text = src(`${name}.vue`)
  const at = text.indexOf('defineSlots<{')
  if (at < 0) return []
  const out = []
  let words = []
  for (const line of text.slice(at + 'defineSlots<{'.length).split('\n')) {
    if (/^\}/.test(line)) break
    const c = line.match(/^\s*\/\/\s?(.*)$/)
    if (c) { words.push(c[1]); continue }
    const s = line.match(/^\s{2}(\w+)\??\s*:/)
    if (s) out.push({ name: s[1], about: words.join(' ') })
    words = []
  }
  return out
}

// ---- classes ------------------------------------------------------------------------------------
// every /** … */ comment of utilities.css and of the modifiers' files: a group ("Name: summary"
// first), its @class lines (the format vite/class-docs.js reads and the build checks)
const sheets = [utilitiesCss, ...Object.values(modifierFiles)]
const groups = []
for (const css of sheets) {
  for (const m of css.matchAll(/\/\*\*(?![*/])([\s\S]*?)\*\//g)) {
    const lines = m[1].split('\n').map((l) => l.replace(/^\s*\*(?:[ \t]|$)/, ''))
    const head = lines.find((l) => l.trim())?.trim().match(/^([^:]+?):\s*(\S.*)$/)
    if (!head) continue
    const summary = []
    for (const l of lines.slice(lines.findIndex((l) => l.trim()))) {
      if (/^\s*@/.test(l)) break
      summary.push(l.trim())
    }
    const classes = []
    let cur = null
    let inExample = false
    for (const l of lines) {
      const t = l.match(/^@(\w+)(?:\s+(.*))?$/)
      if (t) {
        inExample = t[1] === 'example'
        if (t[1] === 'class') {
          const [cls, ...rest] = (t[2] ?? '').split(/\s+/)
          cur = { name: cls, description: rest.join(' ') }
          classes.push(cur)
        } else cur = null
        continue
      }
      if (cur && !inExample && l.trim()) cur.description += ' ' + l.trim()
    }
    groups.push({ name: head[1].trim(), summary: summary.join(' ').replace(/^[^:]+:\s*/, ''), classes })
  }
}
export function classGroup(name) {
  return groups.find((g) => g.name === name) ?? { name, summary: `(no group "${name}" documented)`, classes: [] }
}
export const classGroups = () => groups.map((g) => g.name)

// ---- tokens -------------------------------------------------------------------------------------
const setters = [
  ...Object.entries(themeFiles).map(([p, css]) => ({ who: base(p), kind: 'theme', css })),
  ...Object.entries(layoutFiles).map(([p, css]) => ({ who: base(p), kind: 'layout', css })),
]
// for each token, who sets it (a theme, or a layout for its slides); comments stripped so a token
// named in prose does not count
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

const clean = (c) => c.replace(/\s*\n\s*/g, ' ').trim()
const split = tokensCss.indexOf('\n:where(*) {')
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
  const short = name.replace(/^--ar-[a-z]+-/, '')
  for (const block of comments) {
    const lines = block.split('\n')
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^\s*(--ar-[\w-]+(?:, --ar-[\w-]+)*|[\w-]+(?:, [\w-]+)*)\s{2,}(\S.*)$/)
      if (!m) continue
      const names = m[1].split(', ')
      if (!names.includes(name) && !names.includes(short)) continue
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

// read, never declared: tokens a component documents in its own <style> comment ("--ar-agenda-gap
// the space between rows (.35em)"), its default in its words; tokens.css's win
const documented = new Map()
for (const [path, src] of Object.entries(raw)) {
  if (!path.endsWith('.vue')) continue
  const file = path.split('/').pop()
  const style = src.slice(src.indexOf('<style'))
  for (const [, block] of style.matchAll(/\/\*([\s\S]*?)\*\//g)) {
    const lines = block.split('\n')
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^\s+(--ar-[\w-]+)\s+([^\s:].*)$/)
      if (!m || declared.has(m[1]) || documented.has(m[1])) continue
      const indent = lines[i].indexOf(m[2])
      const out = [m[2]]
      for (let j = i + 1; j < lines.length && lines[j].search(/\S/) >= indent; j++) out.push(lines[j].trim())
      documented.set(m[1], { name: m[1], value: `read in ${file}`, about: out.join(' '), derived: false })
    }
  }
}

export function tokens(prefixes, { exclude = [] } = {}) {
  return [...declared.values(), ...documented.values()]
    .filter((t) => prefixes.some((p) => t.name === p || t.name.startsWith(p)) && !exclude.some((p) => t.name.startsWith(p)))
    .map((t) => ({ ...t, themes: setBy.get(t.name) ?? [] }))
}
