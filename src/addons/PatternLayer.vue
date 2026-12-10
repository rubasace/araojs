<!-- BackgroundPattern's drawing on one slide (internal: BackgroundPattern.vue draws one per slide).
     el: the slide's section. It measures the slide (its size, its padding, whether its footer
     shows: what the shapes keep to) once it is there, and again when the theme changes or the
     slide's class or style does; draws the shapes of its seed and place (pattern.ts); and
     teleports them into the slide's background layer (.ar-slide-bg, Slide.vue), behind the
     content, where they fade, print and show in the presenter view with their slide. A slide
     whose content is not drawn (a thumbnail's, but its cover) has no layer: nothing is drawn. -->
<template>
  <Teleport v-if="layer && shapes.length" :to="layer">
    <svg class="ar-pattern" :viewBox="`0 0 ${box!.w} ${box!.h}`" preserveAspectRatio="none" focusable="false" :style="strength">
      <template v-for="(s, i) in shapes" :key="i">
        <circle v-if="s.d === undefined" :cx="s.x" :cy="s.y" :r="s.size" :class="['c' + s.tone, s.paint]" :opacity="s.alpha" />
        <path v-else :d="s.d" :transform="`translate(${s.x} ${s.y}) rotate(${s.turn ?? 0}) scale(${s.size})`" :class="['c' + s.tone, s.paint]" :opacity="s.alpha" />
      </template>
    </svg>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch, type PropType } from 'vue'
import { useDeck } from '../state/deck'
import { drawPattern, type PatternBox, type PatternType } from './pattern'

const props = defineProps({
  el: { type: Object as PropType<HTMLElement>, required: true },
  index: { type: Number, required: true },
  type: { type: String as PropType<PatternType>, required: true },
  seed: { type: String, required: true },
  density: { type: Number, required: true },
  // 0..1, the strength of all of it: --ar-pattern-opacity for this drawing (the theme's without it)
  opacity: Number,
})
const strength = computed(() => (props.opacity === undefined ? undefined : { '--ar-pattern-opacity': String(props.opacity) }))

const deck = useDeck()
const layer = shallowRef<HTMLElement | null>(null)
const box = shallowRef<PatternBox | null>(null)

const px = (v: string) => parseFloat(v) || 0
// Measured on a slide not on screen too (v-show: display none, no box of its own), so that every
// slide is drawn already when it shows (a transition, the presenter's preview, the export's
// page): its size is the canvas's, as Stage.vue sets it; its padding and its footer's display are
// the computed style's, which needs no box.
function measure() {
  const el = props.el
  if (!el.isConnected) return
  layer.value = el.querySelector<HTMLElement>(':scope > .ar-slide-bg')
  const cs = getComputedStyle(el)
  const footer = el.querySelector(':scope > .ar-footer')
  const canvas = el.closest<HTMLElement>('.ar-canvas')
  const next: PatternBox = {
    w: px(canvas?.style.width ?? '') || el.offsetWidth, h: px(canvas?.style.height ?? '') || el.offsetHeight,
    top: px(cs.paddingTop), right: px(cs.paddingRight), bottom: px(cs.paddingBottom), left: px(cs.paddingLeft),
    footer: !!footer && getComputedStyle(footer).display !== 'none',
  }
  const was = box.value
  if (!was || (Object.keys(next) as (keyof PatternBox)[]).some((k) => next[k] !== was[k])) box.value = next
}

// again when what it measures may have changed: the theme (on the stage, around the slide), the
// slide's class and style (a layout, no-footer), its children (the footer, the layer)
let observer: MutationObserver | undefined
watch(() => props.el, (el) => {
  observer?.disconnect()
  observer = new MutationObserver(measure)
  observer.observe(el, { attributes: true, attributeFilter: ['class', 'style'], childList: true })
  measure()
}, { immediate: true, flush: 'post' })
watch(deck.theme, measure, { flush: 'post' })
onBeforeUnmount(() => observer?.disconnect())

const shapes = computed(() => box.value
  ? drawPattern({ type: props.type, seed: props.seed, index: props.index, density: props.density, box: box.value })
  : [])
</script>

<style>
/* BackgroundPattern's drawing (BackgroundPattern.vue), one per slide, in the slide's background
   layer (Slide.vue .ar-slide-bg: its children cover the slide), over the theme's default
   background. Its shapes in three colours (c1, c2, c3: --ar-pattern-color-1..3), filled or
   stroked (--ar-pattern-stroke wide), all of it at --ar-pattern-opacity (tokens.css) */
.ar-slide-bg > .ar-pattern { width: 100%; height: 100%; opacity: var(--ar-pattern-opacity); }
.ar-pattern .c1 { color: var(--_ar-pattern-1); }
.ar-pattern .c2 { color: var(--_ar-pattern-2); }
.ar-pattern .c3 { color: var(--_ar-pattern-3); }
.ar-pattern .fill { fill: currentColor; stroke: none; fill-rule: evenodd; } /* a gear's hole stays a hole */
.ar-pattern .stroke {
  fill: none; stroke: currentColor; stroke-width: var(--ar-pattern-stroke);
  stroke-linecap: round; stroke-linejoin: round;
  vector-effect: non-scaling-stroke; /* a glyph is drawn at a scale: its line keeps the token's width */
}
/* none on a slide with a Background of its own, which takes the place of the deck's look (as it
   takes the theme's default background's), nor on a slide with the class no-pattern */
.ar-slide-bg:has(> .ar-background) > .ar-pattern,
.ar-slide.no-pattern > .ar-slide-bg > .ar-pattern { display: none; }
</style>
