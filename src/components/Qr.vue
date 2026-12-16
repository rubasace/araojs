<!-- A QR code: for a closing slide ("scan for the slides") or a link. Ported from the QR of
     Sidevoice's design system (qr/encode.ts and qr/shapes.ts say from where).
       Qr(value="https://…")                      the code; its look is the tokens'
       Qr(value="…" logo="logo.svg")              a logo on a plate in its centre: a file of the
                                                  images folder or a URL; or anything in its #logo
                                                  template (an Icon)
       Qr.elevated(value="…")                     on a card's surface, raised (styles/modifiers/elevation.css)
       Qr(value="…" style="--ar-qr-size: 6em")    one code changed: any token, on it
       Qr(value="…" eye-outer="leaf" eye-inner="leaf")   its shapes' defaults: a theme's token wins
     Its content props say what the code says: value, logo, ecc (L, M, Q, H) and label (its name
     for a screen reader, its value by default); no token changes them. Everything it looks like is
     a token (styles/tokens.css), set once by a theme or the deck's CSS for every code, and on one
     code by its style or a class of the deck's own: no preset classes. Its look props, module, eye-outer and
     eye-inner, are the shape tokens' defaults, no more: a deck draws its codes in leaves with them,
     and a theme or a stylesheet that sets --ar-qr-module, --ar-qr-eye-outer or --ar-qr-eye-inner
     wins over them (a token, then the prop, then R's: rounded). It has no placement prop: the
     slide's layout places it, as any block.
     One SVG in module units (crisp at any size and in the PDF export), drawn by script from the
     value and the tokens, the same for the same value and tokens. Its tile is a box --ar-qr-size
     wide, the quiet zone inside it. Error correction: M, raised to Q with a logo (each raised
     further where a higher level fits in the same version), and the version raised where a logo
     needs it to fit; the plate as large as the error correction affords, unless
     --ar-qr-logo-size says.
     It is a chunk of its own, with its encoder (qr/encode.ts, uqr), its geometry (qr/shapes.ts) and
     its lint's rules (qr/lint.ts): the plugin registers it as an async component (qr/lazy.ts) that
     fetches it when a slide first renders a QR, so a deck without one never loads any of it. Until
     then a placeholder holds its place: the same box (its CSS is in the library's stylesheet: its
     size and its tile at once) carrying data-ar-busy, so the export waits for it; then, until it has
     read its tokens and drawn, and while its logo loads, it carries data-ar-busy itself.
     The shapes and numbers are read from its computed style, as Badge reads its case: once
     mounted, and again when a class or a style on it changes, when the deck wears another theme
     (data-theme) and when its slide is entered; a token changed on a block around it is read on
     the next of those. A shape it does not know is the next one's (a token's, the prop; a prop's,
     R's), with a development warning (qr/tokens.ts).
     Its colours, unset, are the slide's, and its tile is drawn only where it is needed or asked
     for. In a light theme it has none: the code sits on the slide, its quiet zone the slide's
     colour; Qr.elevated raises it on a card's surface (a card's fill, a tint of the ink, its edge
     and the shadow). In a dark theme its tile is the theme's text colour (the two swapped: a camera
     reads dark on light). A tile a token sets is drawn as it says, with a card's edge where it is
     close to the slide's colour (white on a cream slide), so that it reads as a surface and not as
     a shadow. The ink, of the slide's two colours, the one farther from the tile (the slide, with
     none); where neither is 3:1 from it, black or white. So it is dark on light in every theme, on
     any tile, and never the tile's colour. Its text colour is the ink: currentColor, in a token set
     on it, is the ink (a logo of the #logo template inherits it).
     The QR lint (core/lint.ts, lintQr) reads it as drawn: its contrast, its quiet zone, its
     modules' size on the canvas, its shapes and what its logo costs the error correction; it
     publishes for it what CSS does not hold: data-ar-qr-value, -version, -ecc, -logo (the plate's
     side, in modules), -logo-use (what the plate and its knock-out cost: qr/encode.ts, logoUse)
     and -none (no code: empty, or long). -->
<template>
  <div
    ref="root"
    class="ar-qr"
    role="img"
    :aria-label="label || value"
    :style="vars"
    :data-ar-busy="busy ? 'qr' : undefined"
    :data-ar-qr-value="value"
    :data-ar-qr-version="drawn?.version"
    :data-ar-qr-ecc="drawn?.ecc"
    :data-ar-qr-logo="plate || undefined"
    :data-ar-qr-logo-use="drawn?.use || undefined"
    :data-ar-qr-none="none"
  >
    <svg v-if="drawn" class="ar-qr-symbol" :viewBox="`0 0 ${drawn.symbol.side} ${drawn.symbol.side}`" aria-hidden="true" focusable="false">
      <defs v-if="tokens.gradient">
        <radialGradient :id="gradientId" gradientUnits="userSpaceOnUse" :cx="drawn.symbol.side / 2" :cy="drawn.symbol.side / 2" :r="n(drawn.symbol.size / 2 * Math.SQRT2)">
          <stop offset="0.3" class="ar-qr-stop-centre" />
          <stop offset="1" class="ar-qr-stop-edge" />
        </radialGradient>
      </defs>
      <path class="ar-qr-modules" :d="drawn.symbol.path" :style="tokens.gradient ? { fill: `url(#${gradientId})` } : undefined" :shape-rendering="crisp(tokens.look.module)" />
      <template v-for="(eye, i) in drawn.symbol.eyes" :key="i">
        <path class="ar-qr-eye-outer" :d="eye.frame" fill-rule="evenodd" :shape-rendering="crisp(tokens.look.eyeOuter)" />
        <path class="ar-qr-eye-inner" :d="eye.pupil" :shape-rendering="crisp(tokens.look.eyeInner)" />
      </template>
    </svg>
    <span v-if="plate" class="ar-qr-logo" :style="plateBox" aria-hidden="true">
      <span class="ar-qr-logo-mark">
        <slot name="logo"><img v-if="logoUrl" :src="logoUrl" alt="" @load="logoLoaded = logoUrl" @error="logoLoaded = logoUrl" /></slot>
      </span>
    </span>
  </div>
</template>

<script lang="ts">
// once, as its chunk loads: the QR lint's rules, for core/lint.ts (lintQr) to ask
import { registerQrLint } from '../core/lint'
import { checkQr } from './qr/lint'

registerQrLint(checkQr)
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId, useSlots, watch, type PropType } from 'vue'
import { useSlideActive } from '../state/slide'
import { fileUrl, isUrl, withBase } from '../core/image'
import { warnOnce } from './warn-once'
import { drawQr } from './qr/draw'
import { DEFAULT_LOOK, n, plateCorner, readTokens, type InnerShape, type ModuleShape, type OuterShape, type QrEcc, type QrTokens } from './qr/tokens'

const props = defineProps({
  /** What the code says: an address, any text. */
  value: { type: String, required: true },
  /** A logo on a plate in the centre: a file of the images folder (logo.svg) or a URL (https://…,
   *  /logo.svg from public/). The #logo template wins over it. */
  logo: { type: String, default: undefined },
  /** The error correction, L, M, Q or H: M by default, Q with a logo (never lower with one). */
  ecc: { type: String as PropType<QrEcc>, default: undefined, validator: (v: string) => ['L', 'M', 'Q', 'H'].includes(v) },
  /** Its name for a screen reader: its value by default. */
  label: { type: String, default: undefined },
  /** The modules' shape, rounded, square or dots: a default, which --ar-qr-module wins over. */
  module: { type: String as PropType<ModuleShape>, default: undefined },
  /** The eyes' outer parts' shape: a default, which --ar-qr-eye-outer wins over. */
  eyeOuter: { type: String as PropType<OuterShape>, default: undefined },
  /** The eyes' inner parts' shape: a default, which --ar-qr-eye-inner wins over. */
  eyeInner: { type: String as PropType<InnerShape>, default: undefined },
})
defineSlots<{ logo?: () => unknown }>()
const slots = useSlots()

const root = ref<HTMLElement>()
const gradientId = `ar-qr-${useId().replace(/[^\w-]/g, '')}`
const crisp = (shape: string) => (shape === 'square' ? 'crispEdges' : undefined)

// ---- the tokens, read from the computed style (above: when)
const tokens = shallowRef<QrTokens>({ look: DEFAULT_LOOK, logoSize: 'auto', gradient: false, ink: 'var(--ar-fg-color)', paper: 'transparent', edge: 'none' })
const read = ref(false)
let said = ''
function readAll() {
  if (!root.value) return
  const next = readTokens(root.value)
  const key = JSON.stringify(next)
  if (key !== said) {
    said = key
    tokens.value = next
  }
  read.value = true
}
let observers: MutationObserver[] = []
onMounted(() => {
  readAll()
  const el = root.value
  if (!el) return
  // a class or a style on it (its own inline tokens among them: reading them again changes
  // nothing unless a token did)
  const own = new MutationObserver(readAll)
  own.observe(el, { attributeFilter: ['class', 'style'] })
  observers = [own]
  const themed = el.closest('[data-theme]')
  if (themed) {
    const theme = new MutationObserver(readAll)
    theme.observe(themed, { attributeFilter: ['data-theme'] })
    observers.push(theme)
  }
})
const active = useSlideActive()
if (active) watch(active, (on) => { if (on) readAll() }, { flush: 'post' })
onBeforeUnmount(() => { for (const o of observers) o.disconnect() })

// ---- the logo
const hasLogo = computed(() => !!slots.logo || !!props.logo)
const logoUrl = computed(() => {
  if (slots.logo || !props.logo) return undefined
  if (isUrl(props.logo)) return withBase(props.logo)
  const url = fileUrl(props.logo)
  if (!url) warnOnce(`Qr: no file "${props.logo}" in the images folder: no logo`)
  return url
})
const logoLoaded = ref<string>()

// ---- the drawing (qr/draw.ts): the symbol, and the plate the error correction affords
const result = computed(() => {
  if (!read.value) return null
  const { look, logoSize } = tokens.value
  return drawQr({ value: props.value, ecc: props.ecc, logo: hasLogo.value, look, logoSize })
})
const drawn = computed(() => (result.value && !('none' in result.value) ? result.value : null))
const none = computed(() => (result.value && 'none' in result.value ? result.value.none : undefined))
watch(result, (r) => {
  if (r && 'none' in r && r.none === 'long') warnOnce(`Qr: "${props.value.slice(0, 40)}…" is too long for a QR code at ${r.level}`)
})
const plate = computed(() => (drawn.value && hasLogo.value ? drawn.value.symbol.logo : 0))

// ---- what CSS draws with: the colours' defaults, the shapes' (the look props: the tokens'
// defaults, read back with them), the tile's corners, the plate's box and corners
const pct = (modules: number) => `${n((modules / (drawn.value?.symbol.side ?? 1)) * 100)}%`
const vars = computed(() => ({
  '--_ar-qr-auto-ink': tokens.value.ink,
  '--_ar-qr-auto-paper': tokens.value.paper,
  '--_ar-qr-auto-border': tokens.value.edge,
  '--_ar-qr-module-default': props.module || undefined,
  '--_ar-qr-eye-outer-default': props.eyeOuter || undefined,
  '--_ar-qr-eye-inner-default': props.eyeInner || undefined,
  '--_ar-qr-nested': drawn.value ? drawn.value.symbol.corners.map(pct).join(' ') : '0',
}))
const plateBox = computed(() => {
  const s = drawn.value!.symbol
  const at = pct((s.side - s.logo) / 2)
  return { left: at, top: at, width: pct(s.logo), '--_ar-qr-plate-corner': n(plateCorner(tokens.value.look)) }
})

const busy = computed(() => !read.value || !result.value || (!!logoUrl.value && !!plate.value && logoLoaded.value !== logoUrl.value))
</script>

<style>
/* Its tokens, each with its default: styles/tokens.css (A QR code), resolved on the code into the
   private --_ar-qr-… read here and by script (qr/tokens.ts). */
.ar-qr {
  position: relative; flex: none; box-sizing: border-box;
  width: var(--_ar-qr-size); max-width: 100%; aspect-ratio: 1;
  color: var(--_ar-qr-color);
  background: var(--_ar-qr-bg-color); border: var(--_ar-qr-border); border-radius: var(--_ar-qr-radius);
  /* a camera reads the colours the deck chose: never a forced-colours mode's, printed as they are */
  forced-color-adjust: none; print-color-adjust: exact; -webkit-print-color-adjust: exact;
}
.ar-qr-symbol { display: block; width: 100%; height: 100%; }
.ar-qr-modules { fill: currentColor; }
.ar-qr-stop-centre { stop-color: currentColor; }
.ar-qr-stop-edge { stop-color: var(--_ar-qr-edge-color); }
.ar-qr-eye-outer { fill: var(--_ar-qr-eye-outer-color); }
.ar-qr-eye-inner { fill: var(--_ar-qr-eye-inner-color); }
/* the plate: its shape's corners (--_ar-qr-plate-corner, a share of its side: Qr.vue), its fill and
   its edge; inside it, the picture's room, its padding in, its corners nested in the plate's (a
   circle in a circle), what is in it clipped to them. What the #logo template puts there is sized
   from the room (an Icon, 1em: 70 % of it) */
.ar-qr-logo {
  position: absolute; box-sizing: border-box; aspect-ratio: 1; overflow: hidden;
  border-radius: calc(var(--_ar-qr-plate-corner) * 100%);
  background: var(--_ar-qr-logo-background); border: var(--_ar-qr-logo-border);
}
.ar-qr-logo-mark {
  position: absolute; inset: calc(var(--_ar-qr-logo-padding) * 100%);
  display: grid; place-items: center; overflow: hidden; container-type: size;
  border-radius: calc(max(0, var(--_ar-qr-plate-corner) - var(--_ar-qr-logo-padding)) / (1 - 2 * var(--_ar-qr-logo-padding)) * 100%);
}
.ar-qr-logo-mark > img { display: block; width: 100%; height: 100%; object-fit: var(--_ar-qr-logo-fit); }
.ar-qr-logo-mark > :where(:not(img)) { font-size: 70cqmin; }
</style>
