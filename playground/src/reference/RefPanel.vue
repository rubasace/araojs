<!-- The component reference's panel (playground only, not the library): a sidebar beside the deck,
     teleported to body, the deck's viewport making room for it (as the variant board's on the
     integration branch). For the slide on screen: its section's controls, the exact Pug of the live
     slide as the controls make it, what the layout lint finds on it, and the section's API (classes,
     props, tokens, layout params), read from the library's sources (api.js). At the top: the theme
     switcher and a jump to every section.
     Keys: its buttons never take the focus from a click (mousedown prevented), so the arrows and
     Space stay the deck's; it has no text field. Audience window only. -->
<template>
  <Teleport to="body" v-if="shown">
    <button v-if="!open" type="button" class="rf-tab" data-ar-touch="ignore" @mousedown.prevent @click="open = true">Reference panel</button>
    <aside v-else class="rf" data-ar-touch="ignore" aria-label="Component reference">
      <header class="rf-head">
        <span class="rf-title">Component reference</span>
        <button type="button" class="rf-text" title="Hide the panel" @mousedown.prevent @click="open = false">Hide</button>
      </header>

      <div class="rf-row" role="group" aria-label="Theme">
        <span class="rf-label">Theme</span>
        <button v-for="t in deck.themes.value" :key="t" type="button" class="rf-opt" :class="{ on: deck.theme.value === t }" @mousedown.prevent @click="deck.setTheme(t)">{{ t }}</button>
      </div>
      <nav class="rf-row rf-nav" aria-label="Sections">
        <span class="rf-label">Go to</span>
        <button v-for="s in sections" :key="s.id" type="button" class="rf-chip" :class="{ on: current?.id === s.id }" @mousedown.prevent @click="go(s)">{{ s.title }}</button>
      </nav>

      <template v-if="current">
        <h2 class="rf-h">{{ current.title }} <span v-if="!onLive" class="rf-note">· gallery slide (the controls drive the <button type="button" class="rf-link" @mousedown.prevent @click="go(current)">live slide</button>)</span></h2>
        <p class="rf-sum">{{ current.summary }}</p>

        <section v-if="current.controls.length" class="rf-box">
          <div class="rf-box-head"><span>Controls</span><button type="button" class="rf-text" @mousedown.prevent @click="reset(current.id)">Reset</button></div>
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

        <section class="rf-box">
          <div class="rf-box-head"><span>Pug for the live slide</span><button type="button" class="rf-text" @mousedown.prevent @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button></div>
          <pre class="rf-pug">{{ pug }}</pre>
        </section>

        <section class="rf-box" :class="{ warn: findings.length }">
          <div class="rf-box-head"><span>Layout lint on this slide</span><span class="rf-count">{{ findings.length ? findings.length + ' found' : 'nothing found' }}</span></div>
          <ul v-if="findings.length" class="rf-lint"><li v-for="(f, i) in findings" :key="i"><b>{{ f.kind }}</b> {{ f.box }} {{ f.text }}</li></ul>
          <p v-if="overflow" class="rf-hint">overflow: {{ overflow }}</p>
        </section>

        <section v-for="g in classGroups" :key="g.name" class="rf-box">
          <div class="rf-box-head"><span>Classes · {{ g.name }}</span><span class="rf-src">utilities.css</span></div>
          <p class="rf-hint">{{ g.summary }}</p>
          <table class="rf-t"><tbody><tr v-for="c in g.classes" :key="c.name"><td class="mono">.{{ c.name }}</td><td v-html="md(c.description)"></td></tr></tbody></table>
        </section>

        <section v-if="props.length" class="rf-box">
          <div class="rf-box-head"><span>Props</span><span class="rf-src">{{ current.api.props === 'stat' ? 'stat-props.ts (Stat and StatCard)' : 'Callout.vue' }}</span></div>
          <table class="rf-t">
            <thead><tr><th>prop</th><th>type · default</th><th>what</th></tr></thead>
            <tbody><tr v-for="p in props" :key="p.name">
              <td class="mono">{{ p.name }}<span v-if="p.required" class="rf-req">required</span></td>
              <td class="mono">{{ p.values ? p.values.join(' | ') : p.type }}<br><span class="rf-dim">{{ p.default != null ? 'default ' + p.default : '—' }}</span></td>
              <td>{{ p.about }}</td>
            </tr></tbody>
          </table>
          <p v-if="current.api.props === 'callout'" class="rf-hint">Icons per type (vite/callout-types.js): <span class="mono">{{ calloutIconText }}</span></p>
        </section>

        <section v-if="params.length" class="rf-box">
          <div class="rf-box-head"><span>Layout params (attributes on Slide)</span><span class="rf-src">layouts/compare.css</span></div>
          <table class="rf-t"><tbody><tr v-for="p in params" :key="p.thing">
            <td class="mono">{{ p.thing }}<br><span class="rf-dim">{{ p.values.length ? p.values.join(' | ') : '' }}</span></td><td v-html="md(p.description)"></td>
          </tr></tbody></table>
          <p class="rf-hint">Also as a token: <span class="mono">--ar-layout-compare-&lt;param&gt;</span>.</p>
        </section>

        <section v-if="toks.length" class="rf-box">
          <div class="rf-box-head"><span>Tokens</span><span class="rf-src">tokens.css · who tunes them</span></div>
          <table class="rf-t">
            <thead><tr><th>token · default</th><th>what</th></tr></thead>
            <tbody><tr v-for="t in toks" :key="t.name">
              <td class="mono">{{ t.name }}<br><span class="rf-dim">{{ t.value }}</span><span v-if="t.derived" class="rf-tag" title="its default is another token: declared in the :where(*) block">derived</span></td>
              <td>{{ t.about }}<span v-if="t.themes.length" class="rf-themes"> Set by: {{ t.themes.join(', ') }}</span></td>
            </tr></tbody>
          </table>
        </section>
      </template>
      <p v-else-if="title.startsWith('Check')" class="rf-sum">A check slide: one incoherence of the review list (incoherences.md), drawn live so it can be seen in every theme. Nothing to control here.</p>
      <p v-else-if="title.startsWith('Themes')" class="rf-sum">Every component at once: flip the theme buttons above to compare the six themes on one slide.</p>
      <p v-else class="rf-sum">This slide belongs to no section: pick one above. The theme buttons work on every slide.</p>

      <footer class="rf-foot">API tables are parsed live from main's sources (utilities.css, tokens.css, stat-props.ts, Callout.vue, compare.css, themes/, layouts/). Controls are kept in this browser.</footer>
    </aside>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useDeck } from 'araojs'
import { lintSlide } from '../../../src/core/lint.ts'
import { sections } from './sections.js'
import { state, reset, treeOf } from './store.js'
import { pugOf } from './tree.js'
import { calloutIcons, calloutProps, classGroup, compareParams, statProps, tokens } from './api.js'

const deck = useDeck()
const shown = deck.role === 'audience'
const valueOf = (o) => (typeof o === 'object' ? o.value : o)
const labelOf = (o) => (typeof o === 'object' ? o.label : String(o))

// the section of the slide on screen: the longest section title its title starts with
const titles = computed(() => deck.slides.value.map((s) => s.title))
function sectionOf(title) {
  let best = null
  for (const s of sections) {
    if (!title.startsWith(s.title)) continue
    const next = title.charAt(s.title.length)
    if (next && !' :·'.includes(next)) continue
    if (!best || s.title.length > best.title.length) best = s
  }
  return best
}
const title = computed(() => titles.value[deck.index.value] ?? '')
const current = computed(() => sectionOf(title.value))
const liveIndex = (sec) => titles.value.findIndex((t) => sectionOf(t) === sec)
const onLive = computed(() => current.value && liveIndex(current.value) === deck.index.value)
const go = (sec) => { const i = liveIndex(sec); if (i >= 0) deck.go(i) }

const st = computed(() => (current.value ? state[current.value.id] : {}))
const visibleControls = computed(() => current.value.controls.filter((c) => !c.when || c.when(st.value)))
const pug = computed(() => (current.value ? pugOf(treeOf(current.value.id)) : ''))

const copied = ref(false)
async function copy() {
  try { await navigator.clipboard.writeText(pug.value) } catch { return }
  copied.value = true
  setTimeout(() => { copied.value = false }, 1200)
}

// ---- API ----
const classGroups = computed(() => (current.value?.api.classes ?? []).map((name) => {
  const g = classGroup(name)
  const f = current.value.api.classFilter
  return f ? { ...g, classes: g.classes.filter(f) } : g
}))
const props = computed(() => (current.value?.api.props === 'stat' ? statProps() : current.value?.api.props === 'callout' ? calloutProps() : []))
const params = computed(() => (current.value?.api.params === 'compare' ? compareParams() : []))
const toks = computed(() => (current.value?.api.tokens ? tokens(current.value.api.tokens, { exclude: current.value.api.exclude }) : []))
const calloutIconText = Object.entries(calloutIcons).map(([k, v]) => `${k} ${v}`).join(' · ')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const md = (s) => esc(s ?? '').replace(/`([^`]+)`/g, '<code>$1</code>')

// ---- the layout lint, on the slide on screen, after it has settled ----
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
    findings.value = el ? lintSlide(el) : []
    const body = el?.querySelector(':scope > .ar-body')
    overflow.value = body && body.scrollHeight > body.clientHeight + 1 ? `the body is ${body.scrollHeight - body.clientHeight}px taller than its box` : ''
  }, 700)
}
if (shown) {
  watch([() => deck.index.value, () => deck.step.value, () => deck.theme.value, () => JSON.stringify(st.value)], runLint, { immediate: true })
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
:root { --rf-width: 440px; }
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
.rf-label { width: 46px; color: var(--rf-muted); font-size: 11.5px; }
.rf-nav .rf-label { width: auto; margin-right: 4px; }
.rf-chip { height: 22px; padding: 0 7px; border-radius: 11px; border: 1px solid var(--rf-line); background: none; font-size: 11.5px !important; }
.rf-chip.on { background: var(--rf-accent); color: var(--rf-bg) !important; border-color: transparent; font-weight: 600; }
.rf-h { margin: 6px 0 0; font-size: 16px; font-weight: 650; }
.rf-note { font-size: 11.5px; font-weight: 400; color: var(--rf-muted); }
.rf-link { padding: 0; border: 0; background: none; color: var(--rf-accent) !important; text-decoration: underline; }
.rf-sum { margin: 0; color: var(--rf-muted); }
.rf-box { padding: 8px 9px; border-radius: 8px; background: var(--rf-card); box-shadow: inset 0 0 0 1px var(--rf-line); }
.rf-box.warn { box-shadow: inset 3px 0 0 #f0b45a, inset 0 0 0 1px rgb(240 180 90 / .35); }
.rf-box-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; font-weight: 600; }
.rf-src, .rf-count { font-weight: 400; font-size: 11px; color: var(--rf-muted); }
.rf-ctl { display: grid; grid-template-columns: 128px 1fr; gap: 4px 8px; align-items: start; padding: 3px 0; border-top: 1px solid var(--rf-line); }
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
.rf-t td:first-child { width: 42%; overflow-wrap: anywhere; }
.mono, .rf-t :deep(code) { font-family: ui-monospace, Menlo, monospace; font-size: 11.5px; }
.rf-t :deep(code) { color: #b7e4ee; }
.rf-dim { color: var(--rf-muted); font-size: 11px; }
.rf-tag, .rf-req { display: inline-block; margin-left: 5px; padding: 0 4px; border-radius: 3px; font-size: 10px; background: rgb(255 255 255 / .08); color: var(--rf-muted); }
.rf-req { background: rgb(240 180 90 / .18); color: #f0b45a; }
.rf-themes { color: #b7e4ee; }
.rf-foot { margin-top: auto; padding-top: 8px; border-top: 1px solid var(--rf-line); color: var(--rf-muted); font-size: 11px; }
</style>
