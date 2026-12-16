<!-- One theme, worn by a box inside a slide, whatever the deck wears around it: a miniature of a
     slide (the 1920x1080 canvas, scaled to the box's width) in that theme, for the board's side by
     side slides (a candidate next to its closest built-in theme, both at once).
     A theme rule reaches whatever is inside the element that wears it: inside the deck, the deck's
     theme would leak into the miniature (every token the miniature's theme leaves alone, and the
     deck's rules for a layout: [data-theme="meridian"] .layout-cover would light a chalk cover).
     So the miniature takes its tokens from a probe outside every theme (on the body: the defaults,
     with this theme over them, as a deck wearing it alone has them), its cover's from a cover in
     that probe, and sets them on itself, inline, over any rule. The one rule of a theme for
     elements inside it outside a layout (paper's and night's tighter headings) is put back for the
     other themes in ThemesBoard.vue's style. kind="cover" gives the miniature the cover layout's
     class (its title, its bar); the #title slot is its header (an h2.ar-title, as Slide puts a
     title there). -->
<template>
  <div class="tb-pane-box" :style="{ '--tb-scale': String(scale) }">
    <div class="tb-pane" :data-theme="theme" :class="kind === 'cover' ? 'layout-cover' : null" :style="tokens">
      <div class="tb-pane-bg" aria-hidden="true"></div>
      <div v-if="$slots.title" class="ar-header"><slot name="title" /></div>
      <div class="ar-body"><slot /></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

const props = defineProps<{ theme: string, scale: number, kind?: 'cover' | 'content' }>()

// every --ar-* token a theme's rule declares (its own, or for a layout inside it)
function themeTokens(): string[] {
  const names = new Set<string>()
  const walk = (rules: CSSRuleList) => {
    for (const r of Array.from(rules)) {
      if (r instanceof CSSStyleRule && r.selectorText.includes('[data-theme')) {
        for (const p of Array.from(r.style)) if (p.startsWith('--ar-')) names.add(p)
      } else if ('cssRules' in r && (r as CSSGroupingRule).cssRules) walk((r as CSSGroupingRule).cssRules)
    }
  }
  for (const s of Array.from(document.styleSheets)) {
    try { walk(s.cssRules) } catch { /* another origin's sheet: no theme in it */ }
  }
  return [...names]
}

const tokens = ref<Record<string, string>>({})
onMounted(() => {
  const probe = document.createElement('div')
  probe.dataset.theme = props.theme
  probe.style.cssText = 'position: absolute; visibility: hidden; pointer-events: none'
  const inner = probe.appendChild(document.createElement('div'))
  if (props.kind === 'cover') inner.className = 'layout-cover'
  document.body.append(probe)
  const cs = getComputedStyle(props.kind === 'cover' ? inner : probe)
  // a token unset there: initial, unset here too (what reads it falls back as it does there)
  tokens.value = Object.fromEntries(themeTokens().map((n) => [n, cs.getPropertyValue(n).trim() || 'initial']))
  probe.remove()
})
</script>

<style>
.tb-pane-box { width: calc(1920px * var(--tb-scale)); height: calc(1080px * var(--tb-scale)); position: relative; }
/* the canvas: as .ar-canvas and .ar-slide draw it (Stage.vue, Slide.vue), scaled */
.tb-pane {
  position: absolute; top: 0; left: 0; width: 1920px; height: 1080px;
  transform: scale(var(--tb-scale)); transform-origin: 0 0;
  box-sizing: border-box; overflow: hidden; isolation: isolate;
  display: flex; flex-direction: column;
  padding: var(--ar-pad-y) var(--ar-pad-x) max(var(--ar-pad-y), var(--ar-footer-height));
  background: var(--ar-bg-color); color: var(--ar-fg-color);
  font-family: var(--ar-font-sans); font-size: var(--ar-text-base); line-height: 1.35;
  text-align: start;
  border-radius: 12px;
  box-shadow: 0 0 0 3px rgb(127 127 127 / .35);
}
.tb-pane-bg {
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: var(--ar-slide-bg-image) var(--ar-slide-bg-position) / cover no-repeat;
  opacity: var(--ar-slide-bg-opacity);
}
</style>
