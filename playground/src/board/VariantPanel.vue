<!-- The variant board (playground only, not the library): a panel beside the deck with one card
     per open decision, its options as buttons, the chosen one filled, the one its PR recommends
     with a dot; in two sections, Decide (the open look decisions) and Explore (knobs that show a
     placement or a variant, nothing to decide: explore: true). Put it inside Deck, as an addon:
       VariantPanel(:board="board" :decisions="decisions" :uses="uses")
     board      useVariants() (./variants.js): the choices, read and written here
     decisions  what to show, in order: { key, title, options, recommended?, toggles?, hint?,
                root?, explore?, sliders?, slidersWhen?, css? }; the one with `primary: true` is
                the switch at the top (its options may
                carry `letter`, `hint` and `hotkey`, a key that picks it). toggles: on/off
                add-ons ({ key, label?, default?, root? }); hint: a line under the card's title;
                root: the choice is also written on <html> as data-vb-<key>="<value>", for a
                deck's CSS to read (a token set for every slide: :root[data-vb-radius="round"]),
                in every drawing of the deck but a thumbnail; sliders: number knobs ({ key, label,
                min, max, step, unit?, default? }), shown while the decision's value is
                slidersWhen (always without it); css: (state) => a CSS line the card shows, to
                copy (the values the sliders make, as a theme would write them); rootClass: a
                prefix, the class <prefix><value> written on <html> (a lab's CSS reads it on an
                ancestor), in the drawings root writes in
     uses       slide title → the decision keys that slide shows: those cards are marked on it,
                and each card lists the slides that show it, to jump to them
     Where it shows: the audience window only. Not in ?export (the PDF), not in the presenter
     view's copies, not in the deck list's thumbnail (useDeck().role). Teleported to body, outside
     the canvas: open, it is a sidebar and the deck's viewport makes room for it (the canvas
     letterboxes beside it, nothing covered; fullscreen, which shows the viewport alone, hides
     it); closed, a small tab in the corner.
     Keys: its buttons never take the focus from a click (mousedown is prevented), so Space, Enter
     and the arrows stay the deck's (composables/useKeyboard.ts gives a focused button Space and
     Enter); reached with Tab they work as buttons. It has no text field, which would keep every
     key; a slider gives the focus back when let go (blur), so the arrows are the deck's again. The primary decision's hotkeys (A, B) are read on the window, with the deck's rules:
     not with Ctrl, Cmd or Alt, not inside a text field. -->
<template>
  <Teleport to="body" v-if="shown">
    <button
      v-if="!open"
      type="button"
      class="vb-tab"
      data-ar-touch="ignore"
      :title="'Show the variant board' + (primary ? ' (' + primaryLabel + ')' : '')"
      @mousedown.prevent
      @click="open = true"
    >
      <span v-if="primary" class="vb-tab-letter" :class="'vb-v-' + board.state[primary.key]">{{ primaryLetter }}</span>
      <span>Variants</span>
    </button>
    <aside v-else class="vb" data-ar-touch="ignore" aria-label="Variant board">
      <header class="vb-head">
        <span class="vb-title">Variant board</span>
        <button type="button" class="vb-text" title="Every choice back to its default" @mousedown.prevent @click="board.reset()">Reset</button>
        <button type="button" class="vb-close" title="Hide the panel" aria-label="Hide the panel" @mousedown.prevent @click="open = false">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
        </button>
      </header>

      <h2 v-if="primary" class="vb-section">{{ primary.title }}</h2>
      <section v-if="primary" class="vb-primary" role="group" :aria-label="primary.title">
        <button
          v-for="o in primary.options"
          :key="valueOf(o)"
          type="button"
          class="vb-side"
          :class="['vb-v-' + valueOf(o), { on: board.state[primary.key] === valueOf(o) }]"
          :aria-pressed="board.state[primary.key] === valueOf(o)"
          @mousedown.prevent
          @click="board.state[primary.key] = valueOf(o)"
        >
          <span class="vb-side-letter">{{ o.letter ?? labelOf(o) }}</span>
          <span class="vb-side-label">{{ labelOf(o) }}</span>
          <kbd v-if="o.hotkey" class="vb-kbd">{{ o.hotkey.toUpperCase() }}</kbd>
        </button>
      </section>
      <p v-if="primaryHint" class="vb-hint">{{ primaryHint }}</p>

      <template v-for="g in groups" :key="g.title">
      <h2 v-if="g.cards.length" class="vb-section" :class="'vb-section-' + g.title.toLowerCase()">{{ g.title }} <span>· {{ g.sub }}</span></h2>

      <div v-if="g.cards.length" class="vb-cards" :class="['vb-cards-' + g.title.toLowerCase(), { quiet: dimmed }]">
        <section
          v-for="d in g.cards"
          :key="d.key"
          class="vb-card"
          :class="{ here: here.has(d.key) }"
        >
          <div class="vb-card-head">
            <span class="vb-card-title">{{ d.title }}</span>
            <span class="vb-where">
              <button
                v-for="i in slidesOf(d.key)"
                :key="i"
                type="button"
                class="vb-goto"
                :class="{ at: i === index }"
                :title="'Go to slide ' + (i + 1) + ': ' + titles[i]"
                @mousedown.prevent
                @click="deck.go(i)"
              >{{ i + 1 }}</button>
            </span>
          </div>
          <p v-if="d.hint" class="vb-card-hint">{{ d.hint }}</p>
          <div class="vb-options" role="group" :aria-label="d.title">
            <button
              v-for="o in d.options"
              :key="valueOf(o)"
              type="button"
              class="vb-option"
              :class="{ on: board.state[d.key] === valueOf(o), rec: d.recommended === valueOf(o) }"
              :aria-pressed="board.state[d.key] === valueOf(o)"
              :title="d.recommended === valueOf(o) ? 'The PR’s recommendation' : undefined"
              @mousedown.prevent
              @click="board.state[d.key] = valueOf(o)"
            >{{ labelOf(o) }}</button>
            <button
              v-for="t in togglesOf(d)"
              :key="t.key"
              type="button"
              class="vb-option vb-toggle"
              :class="{ on: board.state[t.key], rec: t.recommended }"
              :aria-pressed="board.state[t.key]"
              :title="t.recommended ? 'The PR’s recommendation: on' : undefined"
              @mousedown.prevent
              @click="board.state[t.key] = !board.state[t.key]"
            >+ {{ t.label ?? t.key }}</button>
          </div>
          <div v-if="d.sliders && (!d.slidersWhen || board.state[d.key] === d.slidersWhen)" class="vb-sliders">
            <label v-for="s in d.sliders" :key="s.key" class="vb-slider">
              <span class="vb-slider-label">{{ s.label ?? s.key }}</span>
              <input
                type="range"
                :min="s.min" :max="s.max" :step="s.step ?? 1"
                v-model.number="board.state[s.key]"
                @pointerup="$event.target.blur()"
                @change="$event.target.blur()"
              >
              <output class="vb-slider-value">{{ board.state[s.key] }}{{ s.unit ?? '' }}</output>
            </label>
            <div v-if="d.css && d.css(board.state)" class="vb-css">
              <code>{{ d.css(board.state) }}</code>
              <button type="button" class="vb-text" title="Copy the line" @mousedown.prevent @click="copy(d)">{{ copied === d.key ? 'Copied' : 'Copy' }}</button>
            </div>
          </div>
        </section>
      </div>
      </template>

      <footer class="vb-foot">
        <span><i class="vb-dot" aria-hidden="true"></i> the PR’s recommendation</span>
        <span title="A reload, the presenter view and a PDF printed from this browser (?export) wear the same choices">Kept in this browser, the presenter view and ?export follow</span>
      </footer>
    </aside>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch, watchEffect } from 'vue'
import { useDeck } from 'araojs'
import { optionValue, togglesOf } from './variants.js'

const props = defineProps({
  board: { type: Object, required: true },
  decisions: { type: Array, required: true },
  uses: { type: Object, default: () => ({}) },
  storageKey: { type: String, default: 'arao-board:panel' },
})

const deck = useDeck()
const shown = deck.role === 'audience'
const index = deck.index

const valueOf = optionValue
const labelOf = (o) => (typeof o === 'object' ? o.label ?? String(o.value) : o)

const primary = computed(() => props.decisions.find((d) => d.primary))
const rest = computed(() => props.decisions.filter((d) => !d.primary))
// two sections: what is left to decide, and what is only there to look at
const groups = computed(() => [
  { title: 'Decide', sub: 'the open look decisions', cards: rest.value.filter((d) => !d.explore) },
  { title: 'Explore', sub: 'placements and variants to look at, nothing to decide', cards: rest.value.filter((d) => d.explore) },
])
// a card's CSS line, to the clipboard
const copied = ref(null)
async function copy(d) {
  try { await navigator.clipboard.writeText(d.css(props.board.state)) } catch { return /* no clipboard: the line selects whole on a click */ }
  copied.value = d.key
  setTimeout(() => { copied.value = null }, 1200)
}
const primaryOption = computed(() => primary.value?.options.find((o) => valueOf(o) === props.board.state[primary.value.key]))
const primaryLetter = computed(() => primaryOption.value?.letter ?? labelOf(primaryOption.value ?? ''))
const primaryLabel = computed(() => (primaryOption.value ? labelOf(primaryOption.value) : ''))
const primaryHint = computed(() => primaryOption.value?.hint)
// the primary option that says "the looks below do not apply" (A: no components to restyle)
const dimmed = computed(() => !!primaryOption.value?.quiet)

// the slides, and which decisions each shows (by its title, the one the jump menu shows)
const titles = computed(() => deck.slides.value.map((s) => s.title))
const here = computed(() => new Set(props.uses[titles.value[index.value]] ?? []))
function slidesOf(key) {
  const out = []
  titles.value.forEach((t, i) => { if (props.uses[t]?.includes(key)) out.push(i) })
  return out
}

// the choices written on <html> (root: true), for the deck's CSS: in every drawing of the deck
// but a thumbnail (the deck list's, whose page shows other decks too)
const rootKeys = computed(() => props.decisions.flatMap((d) => [
  ...(d.root ? [d.key] : []),
  ...togglesOf(d).filter((t) => t.root).map((t) => t.key),
]))
if (deck.role !== 'thumbnail') {
  const html = document.documentElement
  watchEffect(() => { for (const k of rootKeys.value) html.setAttribute(`data-vb-${k.toLowerCase()}`, String(props.board.state[k])) })
  onBeforeUnmount(() => { for (const k of rootKeys.value) html.removeAttribute(`data-vb-${k.toLowerCase()}`) })
  // a class per value (rootClass): the chosen one on, the others off
  const classed = computed(() => props.decisions.filter((d) => d.rootClass))
  const classesOf = (d) => d.options.map((o) => `${d.rootClass}${valueOf(o)}`)
  watchEffect(() => {
    for (const d of classed.value) for (const c of classesOf(d)) html.classList.toggle(c, c === `${d.rootClass}${props.board.state[d.key]}`)
  })
  onBeforeUnmount(() => { for (const d of classed.value) html.classList.remove(...classesOf(d)) })
}

// open or closed, kept in this browser; open, the deck's viewport makes room for it
const open = ref(shown && localStorage.getItem(props.storageKey) !== 'closed')
watch(open, (o) => {
  try { localStorage.setItem(props.storageKey, o ? 'open' : 'closed') } catch { /* in memory only */ }
})
if (shown) {
  watch(open, (o) => document.documentElement.classList.toggle('vb-docked', o), { immediate: true })
  onBeforeUnmount(() => document.documentElement.classList.remove('vb-docked'))
}

// the primary decision's hotkeys, where a deck reads keys (the audience window, the presenter's)
const OWN = 'input, textarea, select, [contenteditable], [data-ar-own-keys]'
function onKey(e) {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
  if (e.target?.closest?.(OWN)) return
  const p = primary.value
  const o = p?.options.find((x) => typeof x === 'object' && x.hotkey && x.hotkey === e.key.toLowerCase())
  if (!o) return
  props.board.state[p.key] = valueOf(o)
  e.preventDefault()
}
if (deck.role === 'audience' || deck.role === 'presenter') {
  addEventListener('keydown', onKey)
  onBeforeUnmount(() => removeEventListener('keydown', onKey))
}
</script>

<style>
/* Docked: the deck's viewport (base.css: fixed, inset 0) ends where the panel starts, and the
   canvas letterboxes in what is left (Stage.vue refits on resize). Fullscreen shows the viewport
   alone, at the whole screen (the browser's :fullscreen rules win), without the panel. A narrow
   window keeps the whole width for the slide, the panel over it. */
:root { --vb-width: 288px; }
@media (min-width: 960px) {
  :root.vb-docked .ar-viewport:not(.ar-export) { right: var(--vb-width); }
}
</style>

<style scoped>
.vb, .vb-tab {
  --vb-bg: #101318;
  --vb-card: #171b22;
  --vb-line: rgb(255 255 255 / .09);
  --vb-fg: #e7e9ee;
  --vb-muted: #8b94a5;
  --vb-accent: #5ccbe3;
  --vb-a: #f0b45a;
  font: 13px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--vb-fg);
  -webkit-font-smoothing: antialiased;
}
/* a button in the panel takes the panel's font and colour; the tab, a button straight in body, keeps
   its own (above: inherited, it would be the page's, a serif at 16px) */
.vb button { font: inherit; color: inherit; cursor: pointer; }
.vb-tab { cursor: pointer; }
.vb button:focus-visible, .vb-tab:focus-visible { outline: 2px solid var(--vb-accent); outline-offset: 2px; }

/* closed: a tab in the corner, quiet until hovered */
.vb-tab {
  position: fixed; top: 14px; right: 14px; z-index: 2147483000;
  display: flex; align-items: center; gap: 8px;
  padding: 5px 12px 5px 5px; border: 1px solid var(--vb-line); border-radius: 999px;
  background: color-mix(in srgb, var(--vb-bg) 88%, transparent);
  opacity: .6; transition: opacity .15s;
}
.vb-tab:hover, .vb-tab:focus-visible { opacity: 1; }
.vb-tab-letter {
  display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%;
  font-weight: 700; color: var(--vb-bg); background: var(--vb-fg);
}
.vb-tab-letter.vb-v-a { background: var(--vb-a); }
.vb-tab-letter.vb-v-b { background: var(--vb-accent); }

/* open: a sidebar, the whole height */
.vb {
  position: fixed; top: 0; right: 0; bottom: 0; z-index: 2147483000;
  width: var(--vb-width); box-sizing: border-box;
  display: flex; flex-direction: column; gap: 8px;
  padding: 12px 12px 10px; overflow-y: auto; overscroll-behavior: contain;
  background: var(--vb-bg); border-left: 1px solid var(--vb-line);
  scrollbar-width: thin; scrollbar-color: #2a303b transparent;
}
@media (max-width: 959px) {
  .vb { box-shadow: -12px 0 40px rgb(0 0 0 / .45); }
}

.vb-head { display: flex; align-items: center; gap: 6px; }
.vb-title { flex: 1; font-weight: 650; letter-spacing: .02em; }
.vb-text {
  padding: 4px 9px; border: 1px solid var(--vb-line); border-radius: 7px; background: none;
  color: var(--vb-muted) !important;
}
.vb-text:hover { color: var(--vb-fg) !important; border-color: rgb(255 255 255 / .22); }
.vb-close {
  display: grid; place-items: center; width: 28px; height: 28px; padding: 0;
  border: 0; border-radius: 7px; background: none;
}
.vb-close:hover { background: rgb(255 255 255 / .07); }
.vb-close svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

/* the primary switch: A / B, two large halves */
.vb-primary { display: flex; flex-direction: column; gap: 5px; }
.vb-side {
  display: flex; align-items: center; gap: 10px;
  padding: 6px 8px; border: 1px solid var(--vb-line); border-radius: 10px;
  background: var(--vb-card); text-align: left;
}
.vb-side:hover { border-color: rgb(255 255 255 / .2); }
.vb-side-letter {
  display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%;
  font-size: 15px; font-weight: 750; background: rgb(255 255 255 / .08); color: var(--vb-muted);
}
.vb-side-label { flex: 1; font-weight: 600; color: var(--vb-muted); }
.vb-kbd {
  padding: 0 5px; border-radius: 4px;
  font: 600 10.5px/1.4 ui-monospace, monospace; color: var(--vb-muted);
  border: 1px solid var(--vb-line);
}
.vb-side.on { border-color: transparent; }
.vb-side.on .vb-side-label { color: var(--vb-fg); }
.vb-side.on.vb-v-a { background: color-mix(in srgb, var(--vb-a) 16%, var(--vb-card)); box-shadow: inset 0 0 0 1.5px var(--vb-a); }
.vb-side.on.vb-v-b { background: color-mix(in srgb, var(--vb-accent) 16%, var(--vb-card)); box-shadow: inset 0 0 0 1.5px var(--vb-accent); }
.vb-side.on.vb-v-a .vb-side-letter { background: var(--vb-a); color: var(--vb-bg); }
.vb-side.on.vb-v-b .vb-side-letter { background: var(--vb-accent); color: var(--vb-bg); }
.vb-hint { margin: 0 2px; color: var(--vb-muted); font-size: 12px; }
.vb-section { margin: 4px 2px -2px; font-size: 11px; font-weight: 650; letter-spacing: .08em; text-transform: uppercase; color: var(--vb-muted); }
.vb-section span { font-weight: 500; letter-spacing: .02em; text-transform: none; }

/* a card per decision; the ones this slide shows marked */
.vb-cards { display: flex; flex-direction: column; gap: 6px; }
.vb-card {
  padding: 7px 9px 8px; border-radius: 9px; background: var(--vb-card);
  box-shadow: inset 0 0 0 1px var(--vb-line);
}
.vb-card.here { box-shadow: inset 3px 0 0 var(--vb-accent), inset 0 0 0 1px rgb(92 203 227 / .35); }
.vb-cards.quiet .vb-card { opacity: .55; }
.vb-cards.quiet .vb-card:hover { opacity: 1; }
.vb-card-head { display: flex; align-items: flex-start; gap: 6px; margin-bottom: 6px; }
.vb-card-title { flex: 1; font-weight: 600; }
.vb-card-hint { margin: -3px 0 6px; color: var(--vb-muted); font-size: 11.5px; }
.vb-card.here .vb-card-title { color: var(--vb-accent); }
.vb-where { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 3px; }
.vb-goto {
  min-width: 22px; height: 20px; padding: 0 5px; border: 0; border-radius: 5px;
  background: rgb(255 255 255 / .06); color: var(--vb-muted) !important;
  font-size: 11px !important; font-variant-numeric: tabular-nums;
}
.vb-goto:hover { background: rgb(255 255 255 / .14); color: var(--vb-fg) !important; }
.vb-goto.at { background: rgb(92 203 227 / .22); color: var(--vb-accent) !important; }

.vb-options { display: flex; flex-wrap: wrap; gap: 4px; }
.vb-option {
  position: relative; height: 26px; padding: 0 8px; border-radius: 6px; font-size: 12.5px !important;
  border: 1px solid rgb(255 255 255 / .14); background: none; white-space: nowrap;
}
.vb-option:hover { border-color: rgb(255 255 255 / .3); }
.vb-option.on { background: var(--vb-fg); color: var(--vb-bg) !important; border-color: transparent; font-weight: 600; }
/* the PR's recommendation: a dot on the button's corner */
.vb-option.rec::after, .vb-dot {
  content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--vb-accent);
}
.vb-option.rec::after { position: absolute; top: -3px; right: -3px; box-shadow: 0 0 0 2px var(--vb-card); }
.vb-toggle { border-style: dashed; }
.vb-toggle.on { border-style: solid; }

/* Explore: knobs, not decisions, set apart */
.vb-section-explore { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--vb-line); }
.vb-cards-explore .vb-card { background: none; box-shadow: inset 0 0 0 1px var(--vb-line); }
.vb-cards-explore .vb-card.here { box-shadow: inset 3px 0 0 var(--vb-accent), inset 0 0 0 1px rgb(92 203 227 / .35); }

/* sliders, and the CSS line they make */
.vb-sliders { display: flex; flex-direction: column; gap: 4px; margin-top: 8px; }
.vb-slider { display: grid; grid-template-columns: 66px 1fr 54px; align-items: center; gap: 6px; font-size: 12px; }
.vb-slider-label { color: var(--vb-muted); }
.vb-slider input { width: 100%; accent-color: var(--vb-accent); }
.vb-slider-value { text-align: right; font-variant-numeric: tabular-nums; }
.vb-css { display: flex; align-items: flex-start; gap: 6px; margin-top: 4px; }
.vb-css code {
  flex: 1; padding: 5px 7px; border-radius: 6px; background: rgb(0 0 0 / .35);
  font: 11px/1.4 ui-monospace, monospace; color: var(--vb-fg); user-select: all; overflow-wrap: anywhere;
}

.vb-foot {
  margin-top: auto; padding-top: 8px; display: flex; flex-direction: column; gap: 4px;
  color: var(--vb-muted); font-size: 11.5px; border-top: 1px solid var(--vb-line);
}
.vb-dot { display: inline-block; vertical-align: 1px; margin: 0 2px 0 1px; }
</style>
