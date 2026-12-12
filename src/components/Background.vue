<!-- A slide's background: anywhere inside a Slide, it is drawn behind all of the slide's content,
     edge to edge, and never catches the pointer.
       Slide
         Background(src="city.jpg" opacity="0.25" position="center 30%" blur="4")
         h2 Built for the city
     src: a picture, as Img's: a URL when it starts with a scheme or a slash (https://…, data:…,
          /from-public.jpg, served under Vite's base), else a file of the images folder, by its
          name there (city.jpg, team/ana.png, "photo (1).jpg"; one not there shows as missing,
          and warns)
     opacity: 0..1 · blur: px · position: what stays in view when cropped, as CSS object-position
     fit: cover (default) or contain
     Without src, its content is the background: a video, an svg, a div with a gradient, several
     of them. Each element of it covers the whole slide, stacked in order (an Img, then a veil
     above it); fit and position apply to its pictures and videos, opacity and blur to all of it
     (not to the tint).
       Background
         video(src="/loop.mp4" autoplay muted loop)
         .veil
     Tint: a colour over the picture (or the content), to help the text over it stand out. It is
     drawn above it, never blurred, and its opacity is its own (the Background's opacity and blur
     are the picture's alone). It never touches the text's colour: how much the text stands out is
     the colour and the opacity picked, and the contrast is the author's to check.
       tint           a colour (#000, rgb(…), var(--x)…), bg (the theme's slide background, --ar-bg-color),
                      or alone (Background(tint)) the theme's tint colour (--ar-background-tint-color,
                      by default the slide background too). Without it, no tint
       tint-opacity   0..1, how strong (--ar-background-tint-opacity, .5)
       tint-from      none (flat: the whole slide, the default), or the side or corner where a
                      gradient is strongest, fading away from it: top, bottom, start, end,
                      top-start, top-end, bottom-start, bottom-end (start and end follow the
                      writing direction where it is written: Background(tint-from="start") in a
                      dir="rtl" element starts on the right)
       tint-reach     how far the gradient goes, a percentage of the slide from that side: 85 or
                      "85%" (--ar-background-tint-reach, 85%)
       tint-soft      0..1, how soon it fades: 0 holds the full tint up to its reach and stops
                      there, 1 fades from the edge on (--ar-background-tint-soft, .6)
       Background(src="city.jpg" tint="#000" tint-opacity=".6" tint-from="bottom")
     The gradient, from its side: the full tint up to reach × (1 − soft), half of it halfway
     between that and reach, none at reach (the CSS below, the tokens in styles/tokens.css).
     Steps: v-step on it (Background(v-step="2")), on an element around it, or inside it, as
     anywhere in the slide. Several Backgrounds stack in the order they are written. A slide with one
     shows it instead of the theme's default background (--ar-slide-bg-*, Slide.vue); a plain
     colour or a gradient needs no Background, it is CSS on the Slide
     (Slide(style="background: #1d2b4a")). Headings in it are not the slide's title.
     The deck's: written in the Deck, outside every Slide, it is drawn on every slide that holds no
     Background of its own, as if it were written in each of them; a slide with one (an empty
     Background too: a slide with no picture at all) shows its own instead, none of the deck's.
     Several stack in the order they are written; steps mean nothing there (v-step warns, as
     anywhere outside a slide).
       Deck
         Background(src="venue.jpg" tint="bg" tint-from="start")
         Slide …
     A class or a style on it goes on what it draws (Background.dim(src="city.jpg")), styled by
     the deck's scoped styles too.
     In development it warns, once per page, about a tint-from it does not know (the tint is
     flat), a tint, tint-opacity, tint-reach or tint-soft it cannot take (the default, as unset),
     and a tint-* without tint (there is no tint to shape).
     How: it renders an empty, hidden element where it is written (its root: what v-step and
     v-step-from apply to), and teleports what it draws into the slide's background layer
     (useSlideLayer, state/slide.ts), where that layer follows the step state of the element and of
     the elements around it (a MutationObserver on their classes), takes the writing direction of
     where it is written (dir: start and end follow it, not the layer's), and stacks in the order
     of those elements in the slide as it is now (z-index: the layers mount in no set order, and a
     keyed v-for moves the elements but not what they teleported: stackIn, below). The deck's
     teleports a copy into the layer of every slide of its stage that draws one and holds no
     Background (useDeckLayers, state/slide.ts: each counts its own), stacked in the order they
     are written in the deck: so every view has it, the presenter view's preview and a thumbnail's
     cover too, and the export prints it as part of each slide. Outside a Deck it warns and draws
     nothing.
     What it draws: .ar-background (its class and style, its stacking order, its direction, its
     step), and in it the picture or the content (opacity, blur) and the tint above them.
     Printing: with src, blur is the picture's (Img's), which the export draws as on screen
     (core/exporter.ts); blur on content is a filter on the whole content, printed as Chromium
     prints it (a darker edge). -->
<template>
  <span class="ar-background-anchor" ref="anchor" hidden>
    <Teleport v-for="target in targets" :key="target.id" :to="target.layer">
      <div class="ar-background" :class="{ 'ar-step-hidden': stepped }" :style="{ zIndex: order }" :dir="dir" v-bind="{ ...$attrs, ...scope }">
        <div class="ar-background-content" :style="content">
          <Img v-if="picture" v-bind="picture" />
          <slot v-else />
        </div>
        <div class="ar-background-tint" v-if="tinted" :data-ar-from="from === 'none' ? undefined : from" :style="tintStyle"></div>
      </div>
    </Teleport>
  </span>
</template>

<script lang="ts">
import { ref, shallowRef, type PropType, type ShallowRef } from 'vue'
import { isBlur, isOpacity } from '../core/image'
import { orderOf, sameOrder, type Placed } from '../core/slide-steps'

/** Where a Background's tint is strongest (tint-from): none, flat; else the side or corner a
 * gradient fades away from (start and end follow the writing direction). */
export type BackgroundTintFrom = 'none' | 'top' | 'bottom' | 'start' | 'end' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'
const FROMS: readonly string[] = ['none', 'top', 'bottom', 'start', 'end', 'top-start', 'top-end', 'bottom-start', 'bottom-end']

// The Backgrounds written in one host (a slide's section; the deck's, its canvas), in the order
// they are written there: the order they stack in. Read when one joins or leaves, and, while the
// host holds two or more, again when its DOM gains an element: a keyed v-for moves them without
// remounting any (as a slide reads the order of its steps again, state/slide.ts, with
// core/slide-steps.ts orderOf). A new order only when it is another
interface Stack { placed: Set<Placed>; order: ShallowRef<Element[]>; watching: MutationObserver | null }
const stacks = new WeakMap<Element, Stack>()
function restack(stack: Stack) {
  const now = orderOf(stack.placed)
  if (!sameOrder(stack.order.value, now)) stack.order.value = now
}
// el joins the Backgrounds of host: their order as it is read, and its leave
function stackIn(host: Element, el: Element) {
  const stack: Stack = stacks.get(host) ?? { placed: new Set(), order: shallowRef([]), watching: null }
  stacks.set(host, stack)
  const placed = { at: () => el }
  stack.placed.add(placed)
  restack(stack)
  if (stack.placed.size > 1 && !stack.watching) {
    stack.watching = new MutationObserver((records) => {
      if (records.some((r) => [...r.addedNodes].some((n) => n.nodeType === 1))) restack(stack)
    })
    stack.watching.observe(host, { childList: true, subtree: true })
  }
  return {
    order: stack.order as Readonly<ShallowRef<Element[]>>,
    leave() {
      stack.placed.delete(placed)
      if (stack.placed.size < 2) {
        stack.watching?.disconnect()
        stack.watching = null
      }
      if (stack.placed.size) restack(stack)
      else stacks.delete(host)
    },
  }
}

const backgroundProps = {
  src: String, // a file of the images folder, or a URL
  opacity: { type: [Number, String], validator: isOpacity },
  position: String,
  blur: { type: [Number, String], validator: isBlur },
  fit: { type: String as PropType<'cover' | 'contain'>, validator: (v: string) => ['cover', 'contain'].includes(v) },
  // a colour over it: a CSS colour, bg (the theme's slide background), or alone the theme's tint
  // colour; absent (false), none
  tint: { type: [Boolean, String] as PropType<boolean | string>, default: false },
  // 0..1 (default --ar-background-tint-opacity)
  tintOpacity: [Number, String],
  // none (flat, the default), or the side or corner the gradient fades away from
  tintFrom: { type: String as PropType<BackgroundTintFrom>, default: 'none' },
  // the gradient's reach from its side: a percentage of the slide, 85 or "85%"
  // (default --ar-background-tint-reach)
  tintReach: [Number, String],
  // 0..1, how soon the gradient fades (default --ar-background-tint-soft)
  tintSoft: [Number, String],
}

// tint-reach: a percentage from 0 to 100 (85, "85", "85%") as CSS ("85%"); undefined when absent
// or invalid
const reachValue = (v: unknown) => {
  if (v == null || v === '') return undefined
  const m = /^\s*(\d*\.?\d+)\s*%?\s*$/.exec(String(v))
  const n = m ? Number(m[1]) : NaN
  return n >= 0 && n <= 100 ? `${n}%` : undefined
}
</script>

<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, onUnmounted, watchEffect } from 'vue'
import { useDeckLayers, useSlideLayer } from '../state/slide'
import { blurStyle, blurValue, isUrl, opacityValue } from '../core/image'
import { warnOnce as warn } from './warn-once'
import Img from './Img.vue'

// its class and style go on the layer it draws, not on its hidden root
defineOptions({ name: 'Background', inheritAttrs: false })

const props = defineProps(backgroundProps)

// In a slide: drawn in its layer, one of its own Backgrounds while it is there. Outside every
// slide, in a deck: the deck's, drawn in the layer of every slide with none of its own
const slide = useSlideLayer()
const release = slide?.own()
onUnmounted(() => release?.())
const deck = slide ? null : useDeckLayers()
if (!slide && !deck) console.warn('[arao] Background used outside a <Deck>: it shows nowhere')
const targets = computed(() => {
  if (!slide) return deck?.value ?? []
  const layer = slide.layer.value
  return layer ? [{ id: 'slide', layer }] : []
})

// the scoped styles of the template it is written in (a deck's <style scoped>) reach the layer
// it draws, as they would its root: the layer is teleported, so it carries their attribute itself
const scopeId = getCurrentInstance()?.vnode.scopeId
const scope = scopeId ? { [scopeId]: '' } : {}

// a picture: an Img of the file or the URL, which takes fit, position and blur itself (a blurred
// img is what the export knows how to print); a blank src is none (the content, if any, instead)
const picture = computed(() => {
  const v = props.src?.trim()
  if (!v) return null
  return { ...(isUrl(v) ? { src: v } : { file: v }), fit: props.fit || 'cover', position: props.position, blur: props.blur }
})
// its place among the Backgrounds written where it is, in the order they are written now: its
// stacking order. A slide's among the slide's; the deck's among the deck's (stackIn, above: it
// joins once mounted)
const anchor = ref<HTMLElement | null>(null)
const stack = shallowRef<Readonly<ShallowRef<Element[]>>>()
const order = computed(() => {
  const el = anchor.value
  return el && stack.value ? Math.max(0, stack.value.value.indexOf(el)) : 0
})
// the writing direction where it is written (the computed direction of its root), not of the layer
// it is teleported into: what start and end follow
const dir = ref<string>()
// opacity on the picture or the content; without a picture, blur too (a blurred layer grows past
// the slide's edges, which clip it: blurStyle), and fit and position reach its pictures and videos
// through private properties (below). Never on the tint, which has its own
const content = computed(() => ({
  opacity: opacityValue(props.opacity),
  ...(picture.value ? {} : {
    ...blurStyle(blurValue(props.blur)),
    '--_ar-bg-fit': props.fit,
    '--_ar-bg-position': props.position,
  }),
}))

// The tint: what it does not take is as unset (and warns, below): the token's colour, opacity,
// reach and softness; a flat tint
const tinted = computed(() => props.tint !== false && props.tint != null)
const isColour = (v: string) => typeof CSS === 'undefined' || CSS.supports('color', v)
const tintColour = computed(() => {
  const v = typeof props.tint === 'string' ? props.tint.trim() : ''
  if (!v) return undefined
  if (v === 'bg') return 'var(--ar-bg-color)'
  return isColour(v) ? v : undefined
})
const from = computed(() => (FROMS.includes(props.tintFrom) ? props.tintFrom : 'none'))
// each one given set as its token on the tint (a prop wins over a token set around it)
const tintStyle = computed(() => ({
  '--ar-background-tint-color': tintColour.value,
  '--ar-background-tint-opacity': opacityValue(props.tintOpacity),
  '--ar-background-tint-reach': reachValue(props.tintReach),
  '--ar-background-tint-soft': opacityValue(props.tintSoft),
}))

if (import.meta.env.DEV) watchEffect(() => {
  const given = (v: unknown) => v != null && v !== ''
  const tint = typeof props.tint === 'string' ? props.tint.trim() : ''
  if (tint && tint !== 'bg' && !isColour(tint)) warn(`Background tint="${tint}" is no colour, nor bg: it is the theme's tint colour (--ar-background-tint-color)`)
  if (!FROMS.includes(props.tintFrom)) warn(`Background tint-from="${props.tintFrom}" is none of ${FROMS.join(', ')}: its tint is flat`)
  if (given(props.tintOpacity) && opacityValue(props.tintOpacity) === undefined) warn(`Background tint-opacity="${props.tintOpacity}" is no number from 0 to 1: it is the theme's (--ar-background-tint-opacity)`)
  if (given(props.tintReach) && reachValue(props.tintReach) === undefined) warn(`Background tint-reach="${props.tintReach}" is no percentage from 0 to 100: it is the theme's (--ar-background-tint-reach)`)
  if (given(props.tintSoft) && opacityValue(props.tintSoft) === undefined) warn(`Background tint-soft="${props.tintSoft}" is no number from 0 to 1: it is the theme's (--ar-background-tint-soft)`)
  if (!tinted.value) {
    const shaped = [['tint-opacity', props.tintOpacity], ['tint-from', props.tintFrom === 'none' ? null : props.tintFrom], ['tint-reach', props.tintReach], ['tint-soft', props.tintSoft]]
      .filter(([, v]) => given(v)).map(([name]) => name)
    if (shaped.length) warn(`Background ${shaped.join(', ')} without tint: there is no tint to shape (add tint, a colour or bg)`)
  }
})

// Steps: whether the hidden root, or an element around it in the slide, is hidden by v-step right
// now (directives/step.ts marks them with these classes); the layer follows, fading as any step.
// The deck's has no slide, and no step. Read with the direction again when a class changes on
// those elements, or a dir on any element around it
const stepped = ref(false)
const STEPPED = '.ar-step-hidden, .ar-step-collapsed'
let observer: MutationObserver | undefined
let leave: (() => void) | undefined
onMounted(() => {
  const el = anchor.value
  if (!el) return
  const host = el.closest<HTMLElement>(slide ? '[data-ar-slide]' : '.ar-canvas')
  if (host) ({ order: stack.value, leave } = stackIn(host, el))
  const section = slide ? host : null
  const check = () => {
    dir.value = getComputedStyle(el).direction
    const hit = section && el.closest(STEPPED)
    stepped.value = !!hit && !!section?.contains(hit)
  }
  observer = new MutationObserver(check)
  let inside = !!section
  for (let e: HTMLElement | null = el; e; e = e.parentElement) {
    if (e === section) inside = false
    observer.observe(e, { attributes: true, attributeFilter: inside ? ['class', 'dir'] : ['dir'] })
  }
  check()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  leave?.()
})
</script>

<style>
/* what it draws: its picture or its content, then its tint above, each covering the slide (it
   sits in the slide's background layer, .ar-slide-bg, whose children all cover it: Slide.vue) */
.ar-background > :is(.ar-background-content, .ar-background-tint) { position: absolute; inset: 0; }
/* every element of its content covers the slide, stacked in order */
.ar-background-content > * { position: absolute; inset: 0; width: 100%; height: 100%; }
/* the pictures and videos of its content cover it unless fit says contain; position is what
   stays in view (an Img's own fit or position, given to it directly, still wins) */
.ar-background-content > :is(img, video),
.ar-background-content .ar-img > img {
  object-fit: var(--_ar-bg-fit, cover);
  object-position: var(--_ar-bg-position, center);
}
/* a missing picture: framed inside the slide, its name in the top-right corner (the bottom
   corners belong to the addons) */
.ar-background-content > .ar-img-missing { inset: 24px; width: auto; height: auto; align-items: flex-start; justify-content: flex-end; }

/* The tint (tokens: styles/tokens.css): its colour, flat over the whole slide, at its opacity (the
   element's: the colour and the gradient's stops are drawn whole, then faded together). From a
   side or a corner (data-ar-from), a gradient away from it: the full colour up to
   reach × (1 − soft), half of it halfway between that and reach, nothing from reach on. */
.ar-background-tint {
  opacity: var(--ar-background-tint-opacity);
  background: var(--_ar-background-tint-color);
}
.ar-background-tint[data-ar-from] {
  --_ar-tint-hold: calc(var(--ar-background-tint-reach) * (1 - var(--ar-background-tint-soft)));
  background: linear-gradient(var(--_ar-tint-to),
    var(--_ar-background-tint-color) 0%,
    var(--_ar-background-tint-color) var(--_ar-tint-hold),
    color-mix(in srgb, var(--_ar-background-tint-color) 50%, transparent) calc((var(--_ar-tint-hold) + var(--ar-background-tint-reach)) / 2),
    transparent var(--ar-background-tint-reach));
}
/* away from its side; start and end follow the writing direction where it is written (the dir
   it carries: it is teleported out of what is around it) */
.ar-background-tint[data-ar-from="top"] { --_ar-tint-to: to bottom; }
.ar-background-tint[data-ar-from="bottom"] { --_ar-tint-to: to top; }
.ar-background-tint[data-ar-from="start"] { --_ar-tint-to: to right; }
.ar-background-tint[data-ar-from="end"] { --_ar-tint-to: to left; }
.ar-background-tint[data-ar-from="top-start"] { --_ar-tint-to: to bottom right; }
.ar-background-tint[data-ar-from="top-end"] { --_ar-tint-to: to bottom left; }
.ar-background-tint[data-ar-from="bottom-start"] { --_ar-tint-to: to top right; }
.ar-background-tint[data-ar-from="bottom-end"] { --_ar-tint-to: to top left; }
.ar-background-tint[data-ar-from="start"]:dir(rtl) { --_ar-tint-to: to left; }
.ar-background-tint[data-ar-from="end"]:dir(rtl) { --_ar-tint-to: to right; }
.ar-background-tint[data-ar-from="top-start"]:dir(rtl) { --_ar-tint-to: to bottom left; }
.ar-background-tint[data-ar-from="top-end"]:dir(rtl) { --_ar-tint-to: to bottom right; }
.ar-background-tint[data-ar-from="bottom-start"]:dir(rtl) { --_ar-tint-to: to top left; }
.ar-background-tint[data-ar-from="bottom-end"]:dir(rtl) { --_ar-tint-to: to top right; }
</style>
