<!-- Built-in deck controls: a floating panel (the audience view), or docked under the slide (the
     presenter view). Its buttons, its two lists (the jump list, the themes) and the deck's keys.
     docked: always shown, in the flow of the page (the presenter view places it under the slide).
     auto-hide: shown for 2.5 s after the mouse moves anywhere in the window, then hidden; a tap
       in the middle of the window shows it for 4 s, another hides it (composables/useAutoHide.ts);
       the pointer over it or a list open keeps it shown. Read once, when it mounts: it does not
       change afterwards. Without auto-hide (and not docked) it is always shown.
     Where the deck is and what it does come from useDeck() (the slides' titles and kinds too); the
     themes from useTheme(). Which list is open and what is typed in it are its own.
     The jump list shows the deck by its sections (core/outline.ts): each slide of kind section
     heads a list of its slides, nested under it; the slides outside every section (before the
     first one, a cover, an end, the slides after an end) are at the top; a cover and an end say
     so beside their title. The slide on screen is marked (aria-current="page").
     Its keys: the menu command opens or closes the jump list (a shortcut: g by default,
     composables/useShortcuts.ts, remappable in the project's src/shortcuts.ts); Escape closes any
     list (reserved, not a shortcut). Typing a slide number jumps with no list on screen
     (composables/useSlideNumber.ts, Deck.vue). Keys never show the panel: only the mouse does. -->
<template>
  <nav
    class="ar-controls"
    ref="root"
    :class="{ visible, docked }"
    @mouseenter="hovering = true"
    @mouseleave="hovering = false"
    :aria-label="t('controls')"
    :lang="lang"
  >
    <button class="ar-btn ar-edge" @mousedown.prevent @click="deck.first()" :disabled="atStart" :title="t('first')">
      <svg viewBox="0 0 24 24"><path d="M18 17l-5-5 5-5M11 17l-5-5 5-5" /></svg>
    </button>
    <button class="ar-btn" @mousedown.prevent @click="deck.prev()" :disabled="atStart" :title="t('previous')">
      <svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" /></svg>
    </button>

    <div class="ar-ctl-mid">
      <button class="ar-counter" @mousedown.prevent @click="toggle('slides')" :class="{ active: open === 'slides' }" :title="t('goTo')">
        <span class="cur">{{ deck.index.value + 1 }}</span>
        <span class="sep">/</span>
        <span class="tot">{{ deck.total.value }}</span>
      </button>
      <div class="ar-dots" v-if="deck.steps.value > 1" :aria-label="t('stepOf', deck.step.value, deck.steps.value)">
        <button
          class="ar-dot"
          v-for="s in deck.steps.value" :key="s"
          :class="{ on: s <= deck.step.value }"
          @mousedown.prevent
          @click="deck.go(deck.index.value, s)"
          :title="t('step', s)"
        ></button>
      </div>
    </div>

    <button class="ar-btn" @mousedown.prevent @click="deck.next()" :disabled="atEnd" :title="t('next')">
      <svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" /></svg>
    </button>
    <button class="ar-btn ar-edge" @mousedown.prevent @click="deck.last()" :disabled="atEnd" :title="t('last')">
      <svg viewBox="0 0 24 24"><path d="M6 17l5-5-5-5M13 17l5-5-5-5" /></svg>
    </button>

    <div class="ar-divider"></div>
    <button
      class="ar-btn"
      v-if="themes.length > 1"
      @mousedown.prevent @click="toggle('themes')"
      :class="{ active: open === 'themes' }"
      :title="t('themeButton', theme)"
    >
      <!-- palette -->
      <svg viewBox="0 0 24 24">
        <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.9 1.8-1.9 0-.5-.2-.9-.5-1.3-.3-.3-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z" />
        <circle class="fill" cx="7.5" cy="11" r="1.3" />
        <circle class="fill" cx="10" cy="7" r="1.3" />
        <circle class="fill" cx="14.5" cy="7" r="1.3" />
        <circle class="fill" cx="17" cy="10.5" r="1.3" />
      </svg>
    </button>
    <button class="ar-btn" v-if="!docked" @mousedown.prevent @click="openPresenter()" :title="t('presenterView')">
      <!-- a screen with notes under it -->
      <svg viewBox="0 0 24 24">
        <rect x="3" y="3.5" width="18" height="11" rx="2" />
        <path d="M7 18.5h10M9 21h6" />
      </svg>
    </button>
    <button class="ar-btn" @mousedown.prevent @click="toggleFullscreen()" :title="t(fullscreen ? 'exitFullscreen' : 'fullscreen')">
      <svg v-if="!fullscreen" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
      <svg v-else viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /></svg>
    </button>

    <Transition name="ar-pop">
      <div class="ar-panel ar-slides" v-if="open === 'slides'" role="dialog" :aria-label="t('goToSlide')">
        <input
          class="ar-search"
          ref="search"
          v-model="query"
          :placeholder="t('numberOrTitle')"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter.prevent="matches[sel] && jump(matches[sel].i)"
          @keydown.esc.prevent="close"
        />
        <!-- one slide of the list: its number, its title, and its kind when it is a cover or an end -->
        <DefineItem v-slot="{ row }">
          <button
            class="ar-item"
            :class="{ current: row.i === deck.index.value, sel: row.i === selected, 'ar-group-head': row.kind === 'section' }"
            :aria-current="row.i === deck.index.value ? 'page' : undefined"
            @click="jump(row.i)"
            @mousemove="hover(row.i)"
          >
            <span class="n">{{ row.i + 1 }}</span>
            <span class="t" :id="`${uid}-${row.i}`" :lang="row.t ? deckLang : undefined">{{ row.t || t('untitled') }}</span>
            <span class="ar-item-kind" v-if="row.kind === 'cover' || row.kind === 'end'">{{ t(row.kind === 'cover' ? 'kindCover' : 'kindEnd') }}</span>
          </button>
        </DefineItem>
        <div class="ar-list" ref="listEl">
          <!-- the deck by its sections: each section's slides in a list of their own, under it and
               named by its title -->
          <ul class="ar-outline" role="list" v-if="matches.length">
            <li v-for="e in listed" :key="e.row.i" :class="{ 'ar-group': e.row.kind === 'section' }">
              <ReuseItem v-if="e.row.hit" :row="e.row" />
              <!-- a section that does not match, over its slides that do: their heading, no item -->
              <div class="ar-group-label" v-else>
                <span class="n">{{ e.row.i + 1 }}</span>
                <span class="t" :id="`${uid}-${e.row.i}`" :lang="e.row.t ? deckLang : undefined">{{ e.row.t || t('untitled') }}</span>
              </div>
              <ul v-if="e.rows.length" role="list" :aria-labelledby="`${uid}-${e.row.i}`">
                <li v-for="r in e.rows" :key="r.i"><ReuseItem :row="r" /></li>
              </ul>
            </li>
          </ul>
          <div class="ar-empty" v-else>{{ t('noMatch') }}</div>
        </div>
      </div>
    </Transition>

    <Transition name="ar-pop">
      <div class="ar-panel ar-themes" v-if="open === 'themes'" role="menu" :aria-label="t('theme')">
        <button
          class="ar-item"
          v-for="name in themes" :key="name"
          :class="{ current: name === theme }"
          @mousedown.prevent
          @click="pickTheme(name)"
          role="menuitemradio" :aria-checked="name === theme"
        >
          <span class="swatch" :data-theme="name" data-ar-theme-root></span>
          <span class="t">{{ name }}</span>
          <svg class="check" v-if="name === theme" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" /></svg>
        </button>
      </div>
    </Transition>
  </nav>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { createReusableTemplate } from '@vueuse/core'
import { deckOutline } from '../../core/outline'
import { useDeck } from '../../state/deck'
import type { DeckSlide, SlideKind } from '../../state/stage'
import { useTheme } from '../../state/theme'
import { useKeyboard } from '../../composables/useKeyboard'
import { useShortcuts } from '../../composables/useShortcuts'
import { useAutoHide } from '../../composables/useAutoHide'
import { lang, t } from '../../i18n/i18n'

const props = defineProps({
  docked: Boolean,
  autoHide: Boolean,
})
const deck = useDeck()
const { fullscreen, toggleFullscreen, openPresenter } = deck
const { theme, themes, setTheme } = useTheme()
// the slides' titles are the deck's: in the page's language, not the controls'
const deckLang = document.documentElement.lang

type List = 'slides' | 'themes'
const root = ref<HTMLElement>()
const hovering = ref(false)
const open = ref<List | null>(null)
const atStart = computed(() => deck.index.value === 0 && deck.step.value === 1)
const atEnd = computed(() => deck.index.value === deck.total.value - 1 && deck.step.value === deck.steps.value)

// ---- auto-hide (read once: the prop does not change once it is mounted) ----------------------
const shown = props.autoHide ? useAutoHide({ after: 2500, tap: 4000 }).visible : null
const visible = computed(() => props.docked || !shown || shown.value || hovering.value || !!open.value)

// ---- jump list --------------------------------------------------------------
// The deck by its sections (core/outline.ts): a section's slides nested under it, the slides
// outside every section (before the first, a cover, an end, after an end) at the top. What is
// typed filters it: a slide is listed if it matches, and a section that does not match is still
// shown, as the heading of its slides that do (no item: ↑/↓ and Enter move through the slides
// that match, in the deck's order).
const query = ref('')
const sel = ref(0)
const search = ref<HTMLInputElement>()
const listEl = ref<HTMLElement>()
// the ids of the slides' titles in the list (a section's names the list of its slides)
const uid = useId()
const [DefineItem, ReuseItem] = createReusableTemplate<{ row: Row }>()
// every slide (its title, its kind), read when the list opens
const slides = ref<readonly DeckSlide[]>([])
// a slide of the list: its place (0-based), its title, its kind, and whether it matches
type Row = { i: number; t: string; kind: SlideKind | null; hit: boolean }
// a number matches by slide number prefix; text matches the title; nothing typed, every slide
const matching = (q: string) => (s: DeckSlide) => !q || (/^\d+$/.test(q) ? String(s.index + 1).startsWith(q) : s.title.toLowerCase().includes(q))
// what the list shows: the outline's top entries, each with those of its slides that match (an
// entry that does not match, a section, is shown for those)
const listed = computed(() => {
  const all = slides.value
  const hit = matching(query.value.trim().toLowerCase())
  const row = (i: number): Row => ({ i, t: all[i].title, kind: all[i].kind, hit: hit(all[i]) })
  return deckOutline(all)
    .map((e) => ({ row: row(e.index), rows: e.slides.map(row).filter((r) => r.hit) }))
    .filter((e) => e.row.hit || e.rows.length)
})
// the slides that match, in the list's order (the deck's)
const matches = computed(() => listed.value.flatMap((e) => [e.row, ...e.rows]).filter((r) => r.hit))
// the slide ↑/↓ have selected (Enter goes to it)
const selected = computed(() => matches.value[sel.value]?.i ?? -1)
watch(query, () => { sel.value = 0 })
function hover(i: number) {
  const k = matches.value.findIndex((m) => m.i === i)
  if (k >= 0) sel.value = k
}
function move(d: number) {
  const n = matches.value.length
  if (!n) return
  sel.value = (sel.value + d + n) % n
  nextTick(() => listEl.value?.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }))
}
async function openSlides(initial = '') {
  slides.value = deck.slides.value
  query.value = initial
  open.value = 'slides'
  await nextTick()
  if (!initial) sel.value = Math.max(0, matches.value.findIndex((m) => m.i === deck.index.value))
  search.value?.focus()
  listEl.value?.querySelector(initial ? '.sel' : '.current')?.scrollIntoView({ block: 'center' })
}
function jump(i: number) {
  deck.go(i)
  close()
}

// ---- themes -----------------------------------------------------------------
function pickTheme(name: string) {
  setTheme(name)
  close()
}

// ---- open / close -----------------------------------------------------------
function toggle(which: List) {
  if (open.value === which) return close()
  if (which === 'slides') openSlides()
  else open.value = which
}
function close() {
  open.value = null
  search.value?.blur()
}
// a press anywhere outside the controls (a click, a tap) closes any open list
function onPointerDown(e: PointerEvent) {
  if (open.value && !root.value?.contains(e.target as Node)) close()
}
onMounted(() => document.addEventListener('pointerdown', onPointerDown, true))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown, true))

// ---- its keys: the menu command (a shortcut) and Escape (reserved: closes any list) -------------
useShortcuts({ menu: () => toggle('slides') })
useKeyboard({ Escape: close })
</script>

<style>
/* frosted glass: strong blur, a light top sheen, a specular edge (the --ar-controls-* tokens,
   tokens.css); window px, not canvas px */
.ar-controls {
  position: absolute; left: 50%; bottom: 48px; z-index: 100;
  display: flex; align-items: center; gap: 4px;
  padding: 8px;
  background: var(--ar-controls-sheen), var(--ar-controls-bg-color);
  backdrop-filter: var(--ar-controls-blur);
  -webkit-backdrop-filter: var(--ar-controls-blur);
  border: 1px solid var(--ar-controls-border-color);
  border-radius: calc(var(--ar-controls-radius) * 2);
  box-shadow: var(--ar-controls-shadow);
  color: var(--ar-controls-fg-color);
  font: 500 var(--ar-ui-text)/1 var(--ar-ui-font);
  font-variant-numeric: tabular-nums;
  opacity: 0;
  transform: translate(-50%, 14px);
  transition: opacity var(--ar-ui-duration-slow) ease, transform var(--ar-ui-duration-slow) ease;
  pointer-events: none;
  user-select: none;
}
.ar-controls.visible { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
.ar-controls.docked { position: relative; left: auto; bottom: auto; transform: none; transition: none; }
/* docked (the presenter view), their accent defaults to their text colour: tokens.css */

.ar-btn {
  display: grid; place-items: center;
  width: 44px; height: 44px; padding: 0;
  border: 0; border-radius: calc(var(--ar-controls-radius) * 1.125); background: transparent; color: inherit;
  cursor: pointer; transition: background var(--ar-ui-duration-fast), opacity var(--ar-ui-duration-fast);
}
.ar-btn:hover:not(:disabled) { background: var(--ar-controls-hover-color); box-shadow: var(--ar-controls-hover-shadow); }
.ar-btn.active { background: var(--ar-controls-active-color); }
.ar-btn:disabled { opacity: .28; cursor: default; }
.ar-btn svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8;
  stroke-linecap: round; stroke-linejoin: round; }
.ar-btn svg .fill { fill: currentColor; stroke: none; }

.ar-ctl-mid { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0 10px; min-width: 88px; }
.ar-counter {
  border: 0; background: transparent; color: inherit; cursor: pointer;
  padding: 6px 12px; border-radius: var(--ar-controls-radius); font: inherit;
  font-size: calc(var(--ar-ui-text) * 1.0625); transition: background var(--ar-ui-duration-fast);
}
.ar-counter:hover { background: var(--ar-controls-hover-color); }
.ar-counter.active { background: var(--ar-controls-active-color); }
.ar-counter .sep, .ar-counter .tot { color: var(--ar-controls-dim-color); }
.ar-counter .sep { margin: 0 5px; }

.ar-dots { display: flex; gap: 5px; }
.ar-dot {
  width: 7px; height: 4px; padding: 0; border: 0; border-radius: 2px;
  background: var(--ar-controls-dim-color); opacity: .45; cursor: pointer; transition: all var(--ar-ui-duration);
}
.ar-dot.on { background: var(--_ar-controls-accent-color); opacity: 1; width: 16px; }

.ar-divider { width: 1px; height: 26px; background: var(--ar-controls-line-color); margin: 0 6px; }

/* popover panels */
.ar-panel {
  position: absolute; bottom: calc(100% + 12px);
  display: flex; flex-direction: column;
  padding: 8px;
  background: var(--ar-controls-sheen), var(--ar-controls-panel-bg-color);
  backdrop-filter: var(--ar-controls-blur);
  -webkit-backdrop-filter: var(--ar-controls-blur);
  border: 1px solid var(--ar-controls-border-color); border-radius: calc(var(--ar-controls-radius) * 2);
  box-shadow: var(--ar-controls-shadow);
}
.ar-slides { left: 50%; transform: translateX(-50%); width: min(380px, calc(100vw - 24px)); }

/* narrow screens (phones): smaller buttons, no first/last, panels fit the width */
@media (max-width: 560px) {
  .ar-controls { bottom: 20px; gap: 2px; padding: 6px; }
  .ar-btn { width: 40px; height: 40px; }
  .ar-btn.ar-edge { display: none; }
  .ar-ctl-mid { min-width: 64px; padding: 0 4px; }
  .ar-divider { margin: 0 2px; }
}
.ar-themes { right: 0; min-width: 220px; }

.ar-search {
  margin: 0 0 8px; padding: 11px 13px;
  border: 1px solid var(--ar-controls-line-color); border-radius: calc(var(--ar-controls-radius) * 1.125); outline: none;
  background: var(--ar-controls-field-bg-color); color: inherit; font: inherit;
  box-shadow: var(--ar-controls-field-shadow);
}
.ar-search:focus { border-color: color-mix(in srgb, var(--_ar-controls-accent-color) 70%, transparent); }
.ar-search::placeholder { color: var(--ar-controls-dim-color); }
.ar-list { max-height: min(50vh, 440px); overflow-y: auto; scrollbar-width: thin;
  scrollbar-color: var(--ar-controls-scrollbar-color) transparent; }
.ar-empty { padding: 14px; color: var(--ar-controls-dim-color); text-align: center; }

.ar-item, .ar-group-label {
  display: flex; gap: 12px; align-items: center; width: 100%;
  padding: 10px 12px; border: 0; border-radius: var(--ar-controls-radius);
  background: transparent; color: inherit; font: inherit; font-size: calc(var(--ar-ui-text) * .9375);
  text-align: left; cursor: pointer;
}
.ar-item:hover, .ar-item.sel { background: var(--ar-controls-hover-color); }
:is(.ar-item, .ar-group-label) .n { color: var(--ar-controls-dim-color); min-width: 1.8em; text-align: right; }
.ar-item.current .n { color: var(--_ar-controls-accent-color); }
.ar-item.current .t { font-weight: 650; }
:is(.ar-item, .ar-group-label) .t { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* the jump list by sections: a section's title a little heavier, its slides nested under it along
   a line that starts under its number; a section shown only as the heading of its slides that
   match is dimmed and no item; a cover or an end says so in a tag after its title */
.ar-outline, .ar-outline ul { margin: 0; padding: 0; list-style: none; }
.ar-outline ul { margin: 0 0 4px calc(12px + .9em); padding-left: 6px; border-left: 1px solid var(--ar-controls-line-color); }
.ar-outline > .ar-group:not(:first-child) { margin-top: 4px; }
.ar-group-head .t, .ar-group-label .t { font-weight: 600; }
.ar-group-label { color: var(--ar-controls-dim-color); cursor: default; }
.ar-item-kind {
  flex: none; padding: 2px 8px; border: 1px solid var(--ar-controls-line-color); border-radius: var(--ar-controls-radius);
  color: var(--ar-controls-dim-color); font-size: .8em; line-height: 1.3;
}
.ar-item .swatch {
  width: 18px; height: 18px; border-radius: calc(var(--ar-controls-radius) * .625); flex: none;
  background: linear-gradient(135deg, var(--ar-bg-color) 50%, var(--ar-accent-color) 50%);
  border: 1px solid var(--ar-controls-line-color);
}
.ar-item .check { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2;
  stroke-linecap: round; stroke-linejoin: round; }

.ar-pop-enter-active, .ar-pop-leave-active { transition: opacity var(--ar-ui-duration), translate var(--ar-ui-duration); }
.ar-pop-enter-from, .ar-pop-leave-to { opacity: 0; translate: 0 6px; }
</style>
