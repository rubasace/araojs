<!-- The component reference's panel (review branch only, not the library): a sidebar beside the
     deck, teleported to body, the deck's viewport making room for it. For the slide on screen: its
     section, the controls of its live slide, the exact Pug of the slide on screen (the controls'
     live slide, a gallery slide, or the forms of "how to write it"), what the layout and modifier
     lints find on it, and the section's API (props, slots, classes, tokens), read from the library's
     sources (api.js). At the top: the theme switcher, a status-colour tweak, a jump to every section.
     Keys: its buttons never take the focus from a click (mousedown prevented), so the arrows and
     Space stay the deck's; it has no text field. Audience window only. -->
<template>
  <Teleport to="body" v-if="shown">
    <button v-if="!open" type="button" class="rf-tab" data-ar-touch="ignore" @mousedown.prevent @click="open = true">Reference panel</button>
    <aside v-else class="rf" data-ar-touch="ignore" aria-label="Component reference">
      <header class="rf-head">
        <span class="rf-title">Arao · component reference</span>
        <button type="button" class="rf-text" title="Hide the panel" @mousedown.prevent @click="open = false">Hide</button>
      </header>

      <div class="rf-row" role="group" aria-label="Theme">
        <span class="rf-label">Theme</span>
        <button v-for="t in deck.themes.value" :key="t" type="button" class="rf-opt" :class="{ on: deck.theme.value === t }" @mousedown.prevent @click="deck.setTheme(t)">{{ t }}</button>
      </div>
      <div class="rf-row" role="group" aria-label="Success colour" title="A tweak for the review: the success tone's colour in every theme (--ar-success-color), over what the theme sets">
        <span class="rf-label">Success</span>
        <button v-for="g in greens" :key="g.value" type="button" class="rf-opt rf-swatch" :class="{ on: green === g.value }" @mousedown.prevent @click="green = g.value"><i v-if="g.value" :style="{ background: g.value }"></i>{{ g.label }}</button>
      </div>
      <nav v-for="g in groupsOf" :key="g.name" class="rf-row rf-nav" :aria-label="g.name">
        <span class="rf-label">{{ g.name }}</span>
        <button v-for="s in g.sections" :key="s.id" type="button" class="rf-chip" :class="{ on: section?.id === s.id }" @mousedown.prevent @click="go(s)">{{ s.title }}</button>
      </nav>

      <template v-if="section">
        <h2 class="rf-h">{{ section.title }} <span class="rf-note">· {{ roleText }}</span></h2>
        <p class="rf-sum">{{ section.summary }}</p>

        <section v-if="entry.role === 'live' && section.controls.length" class="rf-box">
          <div class="rf-box-head"><span>Controls</span><button type="button" class="rf-text" @mousedown.prevent @click="reset(section.id)">Reset</button></div>
          <div v-for="c in visibleControls" :key="c.key" class="rf-ctl">
            <span class="rf-ctl-label" :class="{ mono: c.token }" :title="c.hint">{{ c.label }}</span>
            <div class="rf-opts">
              <template v-if="c.type === 'toggle'">
                <button type="button" class="rf-opt" :class="{ on: !st[c.key] }" @mousedown.prevent @click="st[c.key] = false">off</button>
                <button type="button" class="rf-opt" :class="{ on: st[c.key] }" @mousedown.prevent @click="st[c.key] = true">on</button>
              </template>
              <template v-else>
                <button v-for="o in c.options" :key="String(valueOf(o))" type="button" class="rf-opt" :class="{ on: st[c.key] === valueOf(o), dflt: valueOf(o) === '' }" :title="String(valueOf(o))" @mousedown.prevent @click="st[c.key] = valueOf(o)">{{ labelOf(o) }}</button>
              </template>
            </div>
            <p v-if="c.hint" class="rf-hint">{{ c.hint }}</p>
          </div>
        </section>
        <p v-else-if="entry.role !== 'live'" class="rf-hint">The controls drive the <button type="button" class="rf-link" @mousedown.prevent @click="go(section)">live slide</button> of this section.</p>

        <section v-if="pug" class="rf-box">
          <div class="rf-box-head"><span>{{ pugTitle }}</span><button type="button" class="rf-text" @mousedown.prevent @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button></div>
          <pre class="rf-pug">{{ pug }}</pre>
        </section>

        <section class="rf-box" :class="{ warn: findings.length }">
          <div class="rf-box-head"><span>Lint on this slide</span><span class="rf-count">{{ findings.length ? findings.length + ' found' : 'nothing found' }}</span></div>
          <ul v-if="findings.length" class="rf-lint"><li v-for="(f, i) in findings" :key="i"><b>{{ f.channel }} · {{ f.kind }}</b> {{ f.box }} {{ f.text }}</li></ul>
          <p v-if="overflow" class="rf-hint">overflow: {{ overflow }}</p>
        </section>

        <section v-for="p in propTables" :key="p.name" class="rf-box">
          <div class="rf-box-head"><span>Props · {{ p.name }}</span><span class="rf-src">its source's comments</span></div>
          <table class="rf-t">
            <thead><tr><th>prop</th><th>takes · default</th><th>what</th></tr></thead>
            <tbody><tr v-for="r in p.rows" :key="r.name">
              <td class="mono">{{ r.name }}<span v-if="r.required" class="rf-req">required</span></td>
              <td class="mono">{{ r.values ? r.values.join(' | ') : r.type }}<br><span class="rf-dim">{{ r.default != null ? 'default ' + r.default : '—' }}</span></td>
              <td>{{ r.about }}</td>
            </tr></tbody>
          </table>
          <p v-if="!p.rows.length" class="rf-hint">No props: its content is its slot.</p>
        </section>

        <section v-for="p in slotTables" :key="p.name" class="rf-box">
          <div class="rf-box-head"><span>Slots · {{ p.name }}</span><span class="rf-src">its source's comments</span></div>
          <table class="rf-t">
            <thead><tr><th>template</th><th>what</th></tr></thead>
            <tbody><tr v-for="r in p.rows" :key="r.name">
              <td class="mono">template(#{{ r.name }})</td>
              <td>{{ r.about }}</td>
            </tr></tbody>
          </table>
          <p v-if="p.hint" class="rf-hint">{{ p.hint }}</p>
        </section>

        <section v-for="g in classTables" :key="g.name" class="rf-box">
          <div class="rf-box-head"><span>Classes · {{ g.name }}</span><span class="rf-src">its stylesheet's doc block</span></div>
          <p class="rf-hint">{{ g.summary }}</p>
          <table class="rf-t"><tbody><tr v-for="c in g.classes" :key="c.name"><td class="mono">.{{ c.name }}</td><td v-html="md(c.description)"></td></tr></tbody></table>
        </section>

        <section v-if="toks.length" class="rf-box">
          <div class="rf-box-head"><span>Tokens</span><span class="rf-src">tokens.css · who tunes them</span></div>
          <table class="rf-t">
            <thead><tr><th>token · default</th><th>what</th></tr></thead>
            <tbody><tr v-for="t in toks" :key="t.name">
              <td class="mono">{{ t.name }}<br><span class="rf-dim">{{ t.value }}</span><span v-if="t.derived" class="rf-tag" title="its default is another token">derived</span></td>
              <td>{{ t.about }}<span v-if="t.themes.length" class="rf-themes"> Set by: {{ t.themes.join(', ') }}</span></td>
            </tr></tbody>
          </table>
        </section>
      </template>
      <template v-else>
        <p class="rf-sum">{{ entry?.role === 'agenda' ? 'The sections of this reference: an Agenda of the deck\'s slides of kind section, one per component and modifier.' : 'Pick a section above. The theme buttons work on every slide.' }}</p>
        <section v-if="findings.length" class="rf-box warn">
          <div class="rf-box-head"><span>Lint on this slide</span><span class="rf-count">{{ findings.length }} found</span></div>
          <ul class="rf-lint"><li v-for="(f, i) in findings" :key="i"><b>{{ f.channel }} · {{ f.kind }}</b> {{ f.box }} {{ f.text }}</li></ul>
        </section>
      </template>

      <footer class="rf-foot">Props, slots, classes and tokens are parsed live from this branch's sources (components, utilities.css, styles/modifiers/, tokens.css, themes/, layouts/). Controls are kept in this browser.</footer>
    </aside>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useDeck } from 'araojs'
import { lintModifiers, lintSlide } from '../../../src/core/lint.ts'
import { sections } from './sections/index.js'
import { entryAt, plan, reset, state, treeOf } from './store.js'
import { pugOf, pugOfAll } from './tree.js'
import { classGroup, propsOf, slotsOf, tokens } from './api.js'

const deck = useDeck()
const shown = deck.role === 'audience'
const valueOf = (o) => (typeof o === 'object' ? o.value : o)
const labelOf = (o) => (typeof o === 'object' ? o.label : String(o))

const groupsOf = ['Components', 'Modifiers', 'Foundation'].map((name) => ({ name, sections: sections.filter((s) => s.group === name) })).filter((g) => g.sections.length)

const entry = computed(() => entryAt(deck.index.value) ?? {})
const section = computed(() => sections.find((s) => s.id === entry.value.section) ?? null)
const roleText = computed(() => ({ divider: 'its section slide', live: 'live slide: the controls below draw it', howto: 'how to write it', gallery: 'gallery: every option, in context' })[entry.value.role] ?? '')
const go = (sec) => { const i = plan.findIndex((p) => p.section === sec.id && p.role === 'live'); if (i >= 0) deck.go(i) }

const st = computed(() => (section.value ? state[section.value.id] : {}))
const visibleControls = computed(() => section.value.controls.filter((c) => !c.when || c.when(st.value)))
const pug = computed(() => {
  const e = entry.value
  if (e.role === 'howto') return pugOfAll(e.code)
  const t = e.section ? treeOf(e) : null
  return t ? pugOf(t) : ''
})
const pugTitle = computed(() => (entry.value.role === 'howto' ? 'How to write it (the Snippet\'s code)' : entry.value.role === 'live' ? 'Pug for the live slide' : 'Pug for this slide'))

const copied = ref(false)
async function copy() {
  try { await navigator.clipboard.writeText(pug.value) } catch { return }
  copied.value = true
  setTimeout(() => { copied.value = false }, 1200)
}

// ---- API ----
const propTables = computed(() => (section.value?.props ?? []).map((name) => ({ name, rows: propsOf(name) })))
// the named slots a component declares (most declare none: their content is the default slot)
const slotTables = computed(() => (section.value?.props ?? []).map((name) => ({ name, rows: slotsOf(name), hint: section.value.api?.slotHint })).filter((p) => p.rows.length))
const classTables = computed(() => (section.value?.api?.classes ?? []).map((name) => {
  const g = classGroup(name)
  const f = section.value.api.classFilter
  return f ? { ...g, classes: g.classes.filter(f) } : g
}))
const toks = computed(() => (section.value?.api?.tokens ? tokens(section.value.api.tokens, { exclude: section.value.api.exclude }) : []))
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const md = (s) => esc(s ?? '').replace(/`([^`]+)`/g, '<code>$1</code>')

// ---- a status-colour tweak, for the review: the success tone in every theme ----
const greens = [
  { value: '', label: "theme's" },
  { value: '#16a34a', label: '#16a34a' },
  { value: '#15803d', label: '#15803d' },
  { value: '#059669', label: '#059669' },
  { value: '#22c55e', label: '#22c55e' },
  { value: '#0d9488', label: '#0d9488' },
]
const green = ref(shown ? localStorage.getItem('arao-reference:green') ?? '' : '')
let tweak = null
if (shown) {
  watch(green, (g) => {
    try { localStorage.setItem('arao-reference:green', g) } catch { /* memory */ }
    tweak ??= document.head.appendChild(document.createElement('style'))
    tweak.textContent = g ? `[data-theme], [data-theme] .ar-slide { --ar-success-color: ${g}; }` : ''
  }, { immediate: true })
  onBeforeUnmount(() => tweak?.remove())
}

// ---- the layout and modifier lints, on the slide on screen, after it has settled ----
const findings = ref([])
const overflow = ref('')
let timer = 0
function activeSlide() {
  return [...document.querySelectorAll('.ar-viewport:not(.ar-export) .ar-stage .ar-slide')].find((el) => getComputedStyle(el).display !== 'none' && !el.classList.contains('ar-slide-leave-active'))
}
function runLint() {
  clearTimeout(timer)
  timer = setTimeout(async () => {
    await nextTick()
    await document.fonts?.ready
    const el = activeSlide()
    findings.value = el ? [...lintSlide(el).map((f) => ({ ...f, channel: 'layout' })), ...lintModifiers(el).map((f) => ({ ...f, channel: 'modifier' }))] : []
    const body = el?.querySelector(':scope > .ar-body')
    overflow.value = body && body.scrollHeight > body.clientHeight + 1 ? `the body is ${body.scrollHeight - body.clientHeight}px taller than its box` : ''
  }, 700)
}
if (shown) {
  watch([() => deck.index.value, () => deck.step.value, () => deck.theme.value, () => JSON.stringify(st.value), green], runLint, { immediate: true })
}
onBeforeUnmount(() => clearTimeout(timer))

// ---- docked: the viewport makes room ----
const open = ref(shown && localStorage.getItem('arao-reference:panel') !== 'closed')
watch(open, (o) => { try { localStorage.setItem('arao-reference:panel', o ? 'open' : 'closed') } catch { /* memory */ } })
if (shown) {
  watch(open, (o) => document.documentElement.classList.toggle('rf-docked', o), { immediate: true })
  onBeforeUnmount(() => document.documentElement.classList.remove('rf-docked'))
}
</script>

<style>
:root { --rf-width: 460px; }
@media (min-width: 1000px) {
  :root.rf-docked .ar-viewport:not(.ar-export) { right: var(--rf-width); }
}
</style>

<style scoped>
.rf, .rf-tab {
  --rf-bg: #101318; --rf-card: #171b22; --rf-line: rgb(255 255 255 / .09); --rf-fg: #e7e9ee;
  --rf-muted: #8b94a5; --rf-accent: #5ccbe3;
  font: 13px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--rf-fg); -webkit-font-smoothing: antialiased;
}
.rf button, .rf-tab { font: inherit; color: inherit; cursor: pointer; }
.rf button:focus-visible { outline: 2px solid var(--rf-accent); outline-offset: 1px; }
.rf-tab {
  position: fixed; top: 12px; right: 12px; z-index: 2147483000; padding: 6px 12px;
  border: 1px solid var(--rf-line); border-radius: 999px; background: color-mix(in srgb, var(--rf-bg) 90%, transparent);
}
.rf {
  position: fixed; top: 0; right: 0; bottom: 0; z-index: 2147483000; width: var(--rf-width); box-sizing: border-box;
  display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; overflow-y: auto; overscroll-behavior: contain;
  background: var(--rf-bg); border-left: 1px solid var(--rf-line); scrollbar-width: thin; scrollbar-color: #2a303b transparent;
}
.rf-head { display: flex; align-items: center; gap: 6px; }
.rf-title { flex: 1; font-weight: 650; letter-spacing: .02em; }
.rf-text { padding: 3px 9px; border: 1px solid var(--rf-line); border-radius: 6px; background: none; color: var(--rf-muted) !important; }
.rf-text:hover { color: var(--rf-fg) !important; }
.rf-row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.rf-nav .rf-label { width: 100%; }
.rf-label { width: 62px; color: var(--rf-muted); font-size: 11.5px; }
.rf-chip { height: 22px; padding: 0 7px; border-radius: 11px; border: 1px solid var(--rf-line); background: none; font-size: 11.5px !important; }
.rf-chip.on { background: var(--rf-accent); color: var(--rf-bg) !important; border-color: transparent; font-weight: 600; }
.rf-swatch i { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 4px; vertical-align: -1px; }
.rf-h { margin: 6px 0 0; font-size: 16px; font-weight: 650; }
.rf-note { font-size: 11.5px; font-weight: 400; color: var(--rf-muted); }
.rf-link { padding: 0; border: 0; background: none; color: var(--rf-accent) !important; text-decoration: underline; }
.rf-sum { margin: 0; color: var(--rf-muted); }
.rf-box { padding: 8px 9px; border-radius: 8px; background: var(--rf-card); box-shadow: inset 0 0 0 1px var(--rf-line); }
.rf-box.warn { box-shadow: inset 3px 0 0 #f0b45a, inset 0 0 0 1px rgb(240 180 90 / .35); }
.rf-box-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; font-weight: 600; }
.rf-src, .rf-count { font-weight: 400; font-size: 11px; color: var(--rf-muted); }
.rf-ctl { display: grid; grid-template-columns: 136px 1fr; gap: 4px 8px; align-items: start; padding: 3px 0; border-top: 1px solid var(--rf-line); }
.rf-ctl:first-of-type { border-top: 0; }
.rf-ctl-label { padding-top: 3px; color: var(--rf-muted); font-size: 12px; overflow-wrap: anywhere; }
.rf-ctl .rf-hint { grid-column: 1 / -1; }
.rf-opts { display: flex; flex-wrap: wrap; gap: 3px; }
.rf-opt { height: 22px; padding: 0 7px; border-radius: 5px; border: 1px solid rgb(255 255 255 / .14); background: none; font-size: 12px !important; white-space: nowrap; }
.rf-opt:hover { border-color: rgb(255 255 255 / .32); }
.rf-opt.dflt { border-style: dashed; }
.rf-opt.on { background: var(--rf-fg); color: var(--rf-bg) !important; border-color: transparent; border-style: solid; font-weight: 600; }
.rf-pug { margin: 0; padding: 7px 8px; border-radius: 6px; background: rgb(0 0 0 / .35); font: 11.5px/1.45 ui-monospace, Menlo, monospace; white-space: pre; overflow-x: auto; user-select: all; }
.rf-lint { margin: 0; padding-left: 16px; font-size: 12px; }
.rf-lint b { color: #f0b45a; font-weight: 600; }
.rf-hint { margin: 4px 0 0; font-size: 11.5px; color: var(--rf-muted); }
.rf-t { width: 100%; border-collapse: collapse; font-size: 12px; }
.rf-t th { text-align: left; font-weight: 600; color: var(--rf-muted); font-size: 11px; padding: 3px 4px; }
.rf-t td { padding: 4px; vertical-align: top; border-top: 1px solid var(--rf-line); }
.rf-t td:first-child { width: 36%; overflow-wrap: anywhere; }
.mono, .rf-t :deep(code) { font-family: ui-monospace, Menlo, monospace; font-size: 11.5px; }
.rf-t :deep(code) { color: #b7e4ee; }
.rf-dim { color: var(--rf-muted); font-size: 11px; }
.rf-tag, .rf-req { display: inline-block; margin-left: 5px; padding: 0 4px; border-radius: 3px; font-size: 10px; background: rgb(255 255 255 / .08); color: var(--rf-muted); }
.rf-req { background: rgb(240 180 90 / .18); color: #f0b45a; }
.rf-themes { color: #b7e4ee; }
.rf-foot { margin-top: auto; padding-top: 8px; border-top: 1px solid var(--rf-line); color: var(--rf-muted); font-size: 11px; }
</style>
