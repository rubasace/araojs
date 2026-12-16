// The Quote showcase's state (QuoteShow.vue, QuotePanel.vue): one value per axis of Quote's look,
// each a token (tokens.css, Quote.vue), the theme the slides wear, how many slides a row, and how
// the CSS to paste is scoped. The URL holds it (?mark=behind&align=start…, only what differs
// from the default), so a link shows the same state and a reload keeps it.
//   AXES       each axis: its token, its words (as the panel says them), its default
//   PRESETS    Keynote (decided: Arao's default, nothing to paste), Hanging, Watermark: each a
//              value for every axis, a token set a deck pastes
//   cssFor()   the CSS a deck pastes for the current state: the tokens that differ from the
//              default, on :root (every quote) or on a class (one quote: Quote.<class>)
import { reactive, watch } from 'vue'

export interface Axis {
  key: string // the URL's parameter
  token: string
  label: string
  values: readonly string[]
  words: Record<string, string> // as the panel says each value
  css?: Record<string, string> // the token's value, where it is not the word itself
  def: string
}

// the defaults are Arao's (tokens.css): Keynote
export const AXES: Axis[] = [
  { key: 'mark', token: '--ar-quote-mark-place', label: 'Mark', values: ['inline', 'hang', 'above', 'behind'], words: { inline: 'inline', hang: 'hang', above: 'above', behind: 'behind' }, def: 'inline' },
  { key: 'marks', token: '--ar-quote-marks', label: 'Marks', values: ['both', 'open'], words: { both: 'both', open: 'opening' }, def: 'both' },
  { key: 'color', token: '--ar-quote-mark-color', label: 'Mark colour', values: ['accent', 'text'], words: { accent: 'accent', text: 'text' }, css: { text: 'currentColor' }, def: 'accent' },
  { key: 'align', token: '--ar-quote-align', label: 'Lines', values: ['center', 'start'], words: { center: 'centre', start: 'start' }, def: 'center' },
  { key: 'author', token: '--ar-quote-author-align', label: 'Author', values: ['center', 'start', 'end'], words: { center: 'centre', start: 'start', end: 'end' }, def: 'center' },
  { key: 'weight', token: '--ar-quote-weight', label: 'Weight', values: ['700', '600', 'normal'], words: { 700: 'bold', 600: 'semibold', normal: 'regular' }, def: '700' },
]
// the mark's size: auto (its place's: inline 1, hang 2.2, above 3, behind 7) or a factor of the
// quote's size
export const SIZE = { key: 'size', token: '--ar-quote-mark-size', min: 0.5, max: 9, step: 0.1, auto: { inline: 1, hang: 2.2, above: 3, behind: 7 } as Record<string, number> }

export type SampleKind = 'short' | 'two' | 'medium' | 'long' | 'content' | 'wall'

export type Values = Record<string, string> & { size: string }

export interface Preset {
  id: string
  name: string
  line: string
  decided?: boolean
  values: Values
}
export const DEFAULTS: Values = { ...Object.fromEntries(AXES.map((a) => [a.key, a.def])), size: 'auto' } as Values
export const PRESETS: Preset[] = [
  {
    id: 'keynote', name: 'Keynote', decided: true,
    line: 'Bold centred words between both marks, set in the text in the accent. Arao’s default; best for a quote of a line or two.',
    values: { ...DEFAULTS },
  },
  {
    id: 'hanging', name: 'Hanging',
    line: 'The opening mark hung outside the first line; every line starts on one edge.',
    values: { ...DEFAULTS, mark: 'hang', marks: 'open', align: 'start', author: 'start', weight: 'normal' },
  },
  {
    id: 'watermark', name: 'Watermark',
    line: 'A giant faint mark behind the first line, centred semibold words.',
    values: { ...DEFAULTS, mark: 'behind', marks: 'open', weight: '600' },
  },
]

export const THEMES = ['meridian', 'base', 'folio', 'aurora', 'carbon', 'terminal', 'dark'] as const
export const BUILT_IN = ['base', 'meridian', 'folio', 'aurora', 'carbon', 'terminal']

function fromUrl() {
  const q = new URLSearchParams(location.search)
  const values = { ...DEFAULTS }
  for (const a of AXES) {
    const v = q.get(a.key)
    if (v && a.values.includes(v)) values[a.key] = v
  }
  const size = Number(q.get('size'))
  if (Number.isFinite(size) && size >= SIZE.min && size <= SIZE.max) values.size = String(size)
  const theme = q.get('theme')
  return {
    values,
    theme: theme && (THEMES as readonly string[]).includes(theme) ? theme : 'meridian',
    cols: q.get('cols') === '1' ? 1 : 2,
    scope: q.get('scope') === 'class' ? 'class' : 'root',
    panel: q.get('panel') !== 'off',
  }
}

export const state = reactive(fromUrl())

/** The preset the state is, if it is one. */
export const presetOf = (v: Values) => PRESETS.find((p) => Object.keys(DEFAULTS).every((k) => p.values[k] === v[k])) ?? null

export function apply(p: Preset) {
  Object.assign(state.values, p.values)
}

/** The tokens the state sets, as CSS declarations: only those that differ from the default. */
export function declarations(v: Values): string[] {
  const out: string[] = []
  for (const a of AXES) if (v[a.key] !== a.def) out.push(`${a.token}: ${a.css?.[v[a.key]] ?? v[a.key]};`)
  if (v.size !== 'auto') out.push(`${SIZE.token}: ${v.size};`)
  return out
}

/** What a deck pastes for the state: on :root (every quote), or on a class (one quote). */
export function cssFor(v: Values, scope: string): string {
  const lines = declarations(v)
  const preset = presetOf(v)
  const cls = `quote-${preset ? preset.id : 'custom'}`
  if (!lines.length) return `/* ${preset?.name ?? 'This'} is Arao’s default: nothing to paste. */`
  const head = scope === 'class'
    ? `/* one quote: Quote.${cls}(author="…") … */\n.${cls} {`
    : `/* every quote of the deck${preset ? ` (${preset.name})` : ''} */\n:root {`
  return `${head}\n${lines.map((l) => `  ${l}`).join('\n')}\n}`
}

// the state in the URL: only what differs from the defaults, and the theme
watch(state, () => {
  const url = new URL(location.href)
  for (const a of AXES) {
    if (state.values[a.key] !== a.def) url.searchParams.set(a.key, state.values[a.key])
    else url.searchParams.delete(a.key)
  }
  if (state.values.size !== 'auto') url.searchParams.set('size', state.values.size)
  else url.searchParams.delete('size')
  url.searchParams.set('theme', state.theme)
  if (state.cols === 1) url.searchParams.set('cols', '1')
  else url.searchParams.delete('cols')
  if (state.scope === 'class') url.searchParams.set('scope', 'class')
  else url.searchParams.delete('scope')
  if (!state.panel) url.searchParams.set('panel', 'off')
  else url.searchParams.delete('panel')
  history.replaceState(history.state, '', url)
}, { deep: true })
