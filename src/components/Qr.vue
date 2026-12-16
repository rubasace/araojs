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
     a token (below), set once by a theme or the deck's CSS for every code, and on one code by its
     style or a class of the deck's own: no preset classes. Its look props, module, eye-outer and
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
/* The tokens. Each public one unset by default, its default here, on the QR, where it is read:
   so a token set as another token or currentColor (the ink, below) is worked out on the code.
     --ar-qr-size            the tile's side, quiet zone included: 9em (of the text around it, so
                             Slide(fit) and the scales size it with the rest)
     --ar-qr-color           the ink, the modules: of the slide's text and background colours,
                             the one farther from the tile as painted, or the slide with no tile
                             (the darker; black or white where neither is 3:1 from a tile set
                             here) (its currentColor too)
     --ar-qr-bg-color        the tile: in a light theme none (the slide's colour round the code),
                             elevated a card's fill (--ar-card-tint: the ink at 6 %); in a dark
                             theme the theme's text colour (dark on light there too: the theme's
                             own two colours, swapped)
     --ar-qr-border          the tile's edge, a CSS border: a card's (--ar-card-border) on a tile
                             close to the slide's colour (elevated in a light theme, or a light
                             tile set on a light slide), so it reads as a surface; else none
     --ar-qr-edge-color      unset: none; set, the modules in a radial gradient from the ink in the
                             middle to this at the corners
     --ar-qr-eye-outer-color the eyes' outer parts: the ink
     --ar-qr-eye-inner-color the eyes' inner parts: --ar-qr-eye-outer-color
     --ar-qr-radius          the tile's corners: unset, each nested round what sits in it (an eye's
                             outer corner + the quiet zone; the bottom right round the data's
                             square corner); a CSS length or percentage for any other
   Read by script (Qr.vue, qr/tokens.ts), each a word or a number. The three shapes' defaults
   are the code's look props (module, eye-outer, eye-inner), else R's, rounded: a token set
   anywhere (a theme, the deck's CSS, a block round it, its style) wins over the prop:
     --ar-qr-module          rounded | square | dots
     --ar-qr-eye-outer       rounded | square | circle | squircle | pill | leaf | drop | cut
     --ar-qr-eye-inner       rounded | square | circle | squircle | leaf | drop | cut | sound | bars
     --ar-qr-eye-outer-radius   the rounded outer part's corner, in modules (0 to 3.5): 2.5
     --ar-qr-eye-inner-radius   the rounded inner part's corner, in modules (0 to 1.5): 1
     --ar-qr-quiet-zone      the light round the symbol, in modules (the standard asks for 4): 4
   The logo's: it sits on a plate, a shape of its own in the code's centre, the picture inside
   it, clipped to it; round it its knock-out: every module nearer the plate than the gap left out
   whole, so none is cut and the light round it is even (the error correction pays for them):
     --ar-qr-logo-shape      the plate: rounded | circle | square (read by script: the knock-out
                             follows it, and the error correction pays for it): rounded
     --ar-qr-logo-radius     a rounded plate's corners, a share of its side (0 to .5): .22
     --ar-qr-logo-size       the plate's side, a share of the symbol's (.25), or auto: as large as
                             the error correction affords (at most .36 with its knock-out): auto
     --ar-qr-logo-gap        the light round the plate, in modules (its knock-out): 1
     --ar-qr-logo-background the plate's fill, a CSS background: none (the tile, or the slide,
                             through it: no plate seen but the light round the picture)
     --ar-qr-logo-border     the plate's edge, a CSS border: none
     --ar-qr-logo-padding    the room between the plate's edge and the picture, a share of the
                             plate's side (0 to .4): .12
     --ar-qr-logo-fit        the picture in that room: contain (whole, the plate's shape round it)
                             | cover (filling it, cut by the plate's shape: a photo): contain */
:where(.ar-qr) {
  --_ar-qr-size: var(--ar-qr-size, 9em);
  --_ar-qr-color: var(--ar-qr-color, var(--_ar-qr-auto-ink));
  --_ar-qr-bg-color: var(--ar-qr-bg-color, var(--_ar-qr-auto-paper));
  --_ar-qr-border: var(--ar-qr-border, var(--_ar-qr-auto-border, none));
  --_ar-qr-edge-color: var(--ar-qr-edge-color, currentColor);
  --_ar-qr-eye-outer-color: var(--ar-qr-eye-outer-color, currentColor);
  --_ar-qr-eye-inner-color: var(--ar-qr-eye-inner-color, var(--_ar-qr-eye-outer-color));
  --_ar-qr-radius: var(--ar-qr-radius, var(--_ar-qr-nested));
  --_ar-qr-module: var(--ar-qr-module, var(--_ar-qr-module-default, rounded));
  --_ar-qr-eye-outer: var(--ar-qr-eye-outer, var(--_ar-qr-eye-outer-default, rounded));
  --_ar-qr-eye-inner: var(--ar-qr-eye-inner, var(--_ar-qr-eye-inner-default, rounded));
  --_ar-qr-eye-outer-radius: var(--ar-qr-eye-outer-radius, 2.5);
  --_ar-qr-eye-inner-radius: var(--ar-qr-eye-inner-radius, 1);
  --_ar-qr-quiet-zone: var(--ar-qr-quiet-zone, 4);
  --_ar-qr-logo-shape: var(--ar-qr-logo-shape, rounded);
  --_ar-qr-logo-radius: var(--ar-qr-logo-radius, .22);
  --_ar-qr-logo-size: var(--ar-qr-logo-size, auto);
  --_ar-qr-logo-gap: var(--ar-qr-logo-gap, 1);
  --_ar-qr-logo-background: var(--ar-qr-logo-background, none);
  --_ar-qr-logo-border: var(--ar-qr-logo-border, none);
  --_ar-qr-logo-padding: clamp(0, var(--ar-qr-logo-padding, .12), .4);
  --_ar-qr-logo-fit: var(--ar-qr-logo-fit, contain);
}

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
