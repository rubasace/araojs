<!-- The showcase's control panel: docked on the right of the window (the slides take the rest, so
     it never covers one), as the pattern lab's picker is. The presets first (Keynote decided, Arao's
     default: a pinned badge), then one control per axis of the look (each a token), the theme and the
     slides a row, then the CSS a deck pastes for what is shown, with a copy button. h folds it into
     a chip at the top right, and opens it again. Everything it sets is in the URL (state.ts). -->
<template>
  <aside v-if="state.panel" class="qsp" aria-label="Quote look">
    <header class="qsp-head">
      <div>
        <div class="qsp-eyebrow">Quote · look</div>
        <div class="qsp-now" aria-live="polite">{{ now ? now.name : 'Custom' }}<span v-if="now?.decided" class="qsp-now-note"> · decided, Arao’s default</span></div>
      </div>
      <button type="button" class="qsp-fold" aria-label="Hide the panel (h)" title="Hide the panel (h)" @click="state.panel = false">×</button>
    </header>

    <section class="qsp-sec" aria-labelledby="qsp-presets">
      <h2 id="qsp-presets" class="qsp-h">Presets</h2>
      <div class="qsp-presets">
        <button v-for="p in PRESETS" :key="p.id" type="button" class="qsp-preset elevated" :aria-pressed="now?.id === p.id" :title="p.line" @click="apply(p)">
          <Badge v-if="p.decided" tone="success" look="solid" pin="top-end">Decided</Badge>
          <span class="qsp-preset-name">{{ p.name }}</span>
        </button>
      </div>
      <p class="qsp-line">{{ (now ?? PRESETS[0]).line }}</p>
    </section>

    <section class="qsp-sec" aria-labelledby="qsp-axes">
      <h2 id="qsp-axes" class="qsp-h">The look, one token each</h2>
      <fieldset v-for="a in AXES" :key="a.key" class="qsp-axis">
        <legend><span>{{ a.label }}</span> <code>{{ a.token }}</code></legend>
        <div class="qsp-seg">
          <label v-for="v in a.values" :key="v">
            <input type="radio" :name="`qsp-${a.key}`" :value="v" v-model="state.values[a.key]">
            <span>{{ a.words[v] }}</span>
          </label>
        </div>
      </fieldset>
      <fieldset class="qsp-axis">
        <legend><span>Mark size</span> <code>{{ SIZE.token }}</code></legend>
        <div class="qsp-size">
          <label class="qsp-check">
            <input type="checkbox" :checked="state.values.size === 'auto'" @change="autoSize(($event.target as HTMLInputElement).checked)">
            <span>auto ({{ autoNow }}×)</span>
          </label>
          <input type="range" :min="SIZE.min" :max="SIZE.max" :step="SIZE.step" :value="sizeNow" aria-label="Mark size, times the quote's size" @input="state.values.size = ($event.target as HTMLInputElement).value">
          <output>{{ sizeNow }}×</output>
        </div>
      </fieldset>
    </section>

    <section class="qsp-sec qsp-view" aria-label="View">
      <label class="qsp-pick">
        <span>Theme <kbd>t</kbd></span>
        <select v-model="state.theme">
          <option v-for="t in THEMES" :key="t" :value="t">{{ t }}{{ BUILT_IN.includes(t) ? '' : ' (playground)' }}</option>
        </select>
      </label>
      <fieldset class="qsp-axis">
        <legend><span>Slides a row</span></legend>
        <div class="qsp-seg">
          <label><input type="radio" name="qsp-cols" :value="2" v-model="state.cols"><span>2</span></label>
          <label><input type="radio" name="qsp-cols" :value="1" v-model="state.cols"><span>1</span></label>
        </div>
      </fieldset>
    </section>

    <section class="qsp-sec qsp-css" aria-labelledby="qsp-css-h">
      <div class="qsp-css-head">
        <h2 id="qsp-css-h" class="qsp-h">Paste it</h2>
        <div class="qsp-seg qsp-seg-small" role="radiogroup" aria-label="For">
          <label><input type="radio" name="qsp-scope" value="root" v-model="state.scope"><span>every quote</span></label>
          <label><input type="radio" name="qsp-scope" value="class" v-model="state.scope"><span>one quote</span></label>
        </div>
      </div>
      <pre class="qsp-code"><code>{{ css }}</code></pre>
      <div class="qsp-copy-row">
        <button type="button" class="qsp-copy" :disabled="!pasteable" @click="copy">Copy CSS</button>
        <span class="qsp-copied" role="status">{{ copied }}</span>
      </div>
    </section>

    <footer class="qsp-foot"><kbd>h</kbd> hide · <kbd>t</kbd> next theme · the state is in the URL: share the link</footer>
  </aside>
  <button v-else type="button" class="qsp-chip" @click="state.panel = true">Quote look: {{ now ? now.name : 'Custom' }} · <kbd>h</kbd></button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { AXES, BUILT_IN, PRESETS, SIZE, THEMES, apply, cssFor, declarations, presetOf, state } from './state'

const now = computed(() => presetOf(state.values))
const autoNow = computed(() => SIZE.auto[state.values.mark] ?? 2.2)
const sizeNow = computed(() => (state.values.size === 'auto' ? autoNow.value : Number(state.values.size)))
function autoSize(on: boolean) {
  state.values.size = on ? 'auto' : String(autoNow.value)
}
const css = computed(() => cssFor(state.values, state.scope))
const pasteable = computed(() => declarations(state.values).length > 0)

const copied = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
async function copy() {
  try {
    await navigator.clipboard.writeText(css.value)
    copied.value = 'Copied'
  } catch {
    copied.value = 'Copy failed: select the text above'
  }
  clearTimeout(timer)
  timer = setTimeout(() => { copied.value = '' }, 2000)
}

// h folds the panel, t the next theme (not while typing in a field)
useEventListener(window, 'keydown', (e: KeyboardEvent) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const t = e.target as HTMLElement | null
  if (t?.closest?.('input[type="text"], select, textarea')) return
  if (e.key === 'h' || e.key === 'H') state.panel = !state.panel
  else if (e.key === 't') state.theme = THEMES[(THEMES.indexOf(state.theme as (typeof THEMES)[number]) + 1) % THEMES.length]
  else if (e.key === 'T') state.theme = THEMES[(THEMES.indexOf(state.theme as (typeof THEMES)[number]) + THEMES.length - 1) % THEMES.length]
  else return
  e.preventDefault()
})
</script>

<style>
/* the panel: fixed on the right, full height, its own scroll; the engine's colours (the page
   wears no theme), a UI font at a UI size */
.qsp {
  position: fixed; top: 0; right: 0; bottom: 0; width: var(--qsp-w); z-index: 50;
  box-sizing: border-box; overflow: auto;
  background: var(--ar-bg-color); color: var(--ar-fg-color);
  border-left: 1px solid color-mix(in srgb, currentColor 16%, transparent);
  box-shadow: -6px 0 24px rgb(0 0 0 / .06);
  font: 13px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif;
}
.qsp button, .qsp select, .qsp input { font: inherit; color: inherit; }
.qsp kbd, .qsp-chip kbd {
  display: inline-block; min-width: 1.3em; padding: 0 4px; text-align: center; border-radius: 4px;
  font: 600 11px/1.5 var(--ar-font-mono, ui-monospace, monospace);
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
}
.qsp code { font: 11px/1.4 var(--ar-font-mono, ui-monospace, monospace); color: var(--ar-muted-color); }
.qsp-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 14px 16px 6px; }
.qsp-eyebrow, .qsh.ar-slide .qsp .qsp-h { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .07em; color: var(--ar-muted-color); }
.qsp-now { font: 700 20px/1.2 var(--ar-font-heading, inherit); color: var(--ar-accent-color); }
.qsp-now-note { font: 500 12px/1.2 system-ui, sans-serif; color: var(--ar-muted-color); }
.qsp-fold { flex: none; width: 30px; height: 30px; border-radius: 6px; cursor: pointer; font-size: 18px !important; line-height: 1; background: transparent; border: 1px solid color-mix(in srgb, currentColor 22%, transparent); }
.qsp-sec { padding: 10px 16px 12px; border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent); }
.qsp-head + .qsp-sec { border-top: 0; }
.qsh.ar-slide .qsp .qsp-h { margin: 0 0 8px; }

/* the presets: raised buttons (elevated: a surface, so the Recommended badge pins to its edge),
   the one the state is in the accent */
.qsp-presets { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding-top: 10px; }
.qsh.ar-slide .qsp .qsp-preset {
  position: relative; cursor: pointer;
  padding: 12px 6px 9px; border-radius: 8px;
  background: color-mix(in srgb, currentColor 4%, var(--ar-bg-color));
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  font-weight: 700; font-size: 14px;
}
.qsh.ar-slide .qsp .qsp-preset .ar-badge { font-size: 10px; }
.qsp-preset:hover { border-color: var(--ar-accent-color); }
.qsp-preset[aria-pressed="true"] { border: 2px solid var(--ar-accent-color); color: var(--ar-accent-color); padding: 11px 5px 8px; }
.qsp-preset:focus-visible, .qsp-fold:focus-visible, .qsp-copy:focus-visible, .qsp-chip:focus-visible, .qsp select:focus-visible { outline: 3px solid var(--ar-accent-color); outline-offset: 2px; }
.qsp-line { margin-top: 8px !important; color: var(--ar-muted-color); min-height: 2.8em; }

/* an axis: its name and its token, then a segmented switch of native radios (arrow keys move
   between them); the one checked in the accent */
.qsp-axis { margin: 0 0 10px; padding: 0; border: 0; min-width: 0; }
.qsp-axis legend { padding: 0; margin-bottom: 4px; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.qsp-axis legend > span { font-weight: 700; }
.qsp-seg { display: flex; flex-wrap: wrap; gap: 4px; }
.qsp-seg label { position: relative; cursor: pointer; }
.qsp-seg input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
.qsp-seg span {
  display: block; padding: 4px 10px; border-radius: 999px; font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
}
.qsp-seg input:checked + span { background: var(--ar-accent-color); color: var(--ar-accent-foreground); border-color: var(--ar-accent-color); }
.qsp-seg input:focus-visible + span { outline: 3px solid var(--ar-accent-color); outline-offset: 2px; }
.qsp-seg-small span { padding: 2px 8px; font-size: 12px; }
.qsp-size { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 8px; }
.qsp-check { display: flex; align-items: center; gap: 4px; cursor: pointer; }
.qsp-size input[type="range"] { width: 100%; accent-color: var(--ar-accent-color); }
.qsp-size output { font-variant-numeric: tabular-nums; min-width: 3.2em; text-align: end; }

.qsp-view { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 18px; }
.qsp-view .qsp-axis { margin: 0; }
.qsp-pick { display: flex; flex-direction: column; gap: 4px; }
.qsp-pick > span { font-weight: 700; }
.qsp-pick select {
  padding: 4px 6px; border-radius: 6px;
  background: color-mix(in srgb, currentColor 5%, var(--ar-bg-color));
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
}

/* the CSS to paste, and its copy button */
.qsp-css-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.qsh.ar-slide .qsp .qsp-css-head .qsp-h { margin: 0; }
.qsh.ar-slide .qsp .qsp-code {
  margin: 0; padding: 10px 12px; border-radius: 8px; overflow-x: auto; white-space: pre;
  background: color-mix(in srgb, currentColor 7%, transparent);
  font: 12px/1.5 var(--ar-font-mono, ui-monospace, monospace);
}
.qsh.ar-slide .qsp .qsp-code code { font: inherit; color: inherit; }
.qsp-copy-row { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
.qsp-copy {
  cursor: pointer; padding: 6px 14px; border-radius: 6px; font-weight: 700;
  background: var(--ar-accent-color); color: var(--ar-accent-foreground); border: 1px solid var(--ar-accent-color);
}
.qsp-copy:disabled { cursor: default; background: transparent; color: var(--ar-muted-color); border-color: color-mix(in srgb, currentColor 22%, transparent); }
.qsp-copied { color: var(--ar-muted-color); }
.qsp-foot { padding: 10px 16px 16px; color: var(--ar-muted-color); border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent); }

/* folded: a chip at the top right */
.qsp-chip {
  position: fixed; top: 10px; right: 12px; z-index: 50; cursor: pointer;
  padding: 6px 12px; border-radius: 999px;
  background: var(--ar-bg-color); color: var(--ar-fg-color);
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  box-shadow: 0 4px 18px rgb(0 0 0 / .15);
  font: 600 13px/1.2 system-ui, -apple-system, "Segoe UI", sans-serif;
}
</style>
