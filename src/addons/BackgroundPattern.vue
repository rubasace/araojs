<!-- Addon: put it anywhere inside <Deck>. It decorates the edges of every slide with shapes drawn
     from a seed, behind the content, in the theme's colours:
       Deck
         BackgroundPattern(type="confetti" seed="q3-review" opacity=".25")
     type: shapes (default), outline, confetti, corner, mixed, gears, polygons, spiral, rosette,
           cubes or dots (pattern.ts says what each draws)
     seed: any word or number; the same seed draws the same shapes, another seed others. Each slide
           draws from the seed and its place in the deck: every slide its own corners and shapes,
           the same ones on every reload, in the presenter view, in a thumbnail and in the PDF (a
           slide inserted before it moves it to another place, and so to other shapes)
     density: how much it draws, 1 the type's own: .5 about half, 2 about twice (0.25..3)
     opacity: 0..1, the strength of all of it (default: the theme's --ar-pattern-opacity, .3), so
           that it never competes with the content
     skip: layouts whose slides it leaves plain: "cover section", or an array of names
     A slide with the class no-pattern is left plain too, and so is one with a Background of its
     own (it takes the place of the deck's look, as of the theme's default background).
     Where: only in the slide's padding (--ar-pad-x, --ar-pad-y, the footer's band at the bottom),
     one or two corners a slide and along their edges, never over the content's box; with the
     footer showing, a bottom corner keeps to the side band. A layout without padding gets none.
     The shapes are glyphs (pattern.ts GLYPHS: a circle, a square, a triangle…), paths drawn in a
     circle of radius 1; drawPattern takes others, which a prop may pass in one day.
     Unlike the other addons it draws nothing over the slides: each slide draws its own, in its
     background layer (PatternLayer.vue), so it fades, prints and shows in the presenter view with
     its slide. No overflow is measured there (core/overflow.ts: the background layer is no zone).
     Its colours and strength are tokens (tokens.css): --ar-pattern-color-1 (the accent),
     --ar-pattern-color-2 (the muted text), --ar-pattern-color-3 (the accent towards the text),
     --ar-pattern-opacity, --ar-pattern-stroke; on a section, its text colour
     (layouts/section.css). -->
<template>
  <PatternLayer
    v-for="s in slides"
    :key="s.id"
    :el="s.el"
    :index="s.index"
    :type="type"
    :seed="String(seed)"
    :density="densityValue"
    :opacity="opacityValue"
  />
</template>

<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { useStage } from '../state/stage'
import { PATTERN_TYPES, type PatternType } from './pattern'
import PatternLayer from './PatternLayer.vue'

defineOptions({ name: 'BackgroundPattern', inheritAttrs: false })

const props = defineProps({
  type: {
    type: String as PropType<PatternType>,
    default: 'shapes',
    validator: (v: string) => (PATTERN_TYPES as readonly string[]).includes(v),
  },
  seed: { type: [String, Number], default: 'arao' },
  density: {
    type: [Number, String],
    default: 1,
    validator: (v: number | string) => Number(v) > 0 && Number(v) <= 3,
  },
  opacity: { type: [Number, String], validator: (v: number | string) => Number(v) >= 0 && Number(v) <= 1 },
  skip: { type: [String, Array] as PropType<string | readonly string[]>, default: '' },
})

const stage = useStage()
if (!stage) console.warn('[arao] BackgroundPattern used outside a <Deck>: it draws nowhere')

const densityValue = computed(() => Number(props.density) || 1)
const opacityValue = computed(() => (props.opacity === undefined || props.opacity === '' ? undefined : clampOpacity(Number(props.opacity))))
const clampOpacity = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : undefined)
const skipped = computed(() => new Set(typeof props.skip === 'string' ? props.skip.split(/[\s,]+/).filter(Boolean) : props.skip))
// every slide of the stage it is drawn in, with its place, but those of a skipped layout
const slides = computed(() => (stage?.list ?? []).flatMap((s, index) => {
  const el = s.el.value
  return el && !skipped.value.has(s.layout.value) ? [{ id: s.id, el, index }] : []
}))
</script>
