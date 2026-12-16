<!-- PROTOTYPE (issue #138, night shift 5): its decisions are on an A/B board
     (playground/src/decks/FrameBoard.vue). Not for merge as it is.

     A device or a window drawn around what is in it: a browser, an app window, a terminal, a
     phone, a tablet, a laptop, a desktop screen, a watch. Its content is the default slot, drawn on
     its screen: an Img (a screenshot), text or blocks, or a whole slide (a Deck in it is drawn as a
     picture of its first slide). A Snippet's window is a Frame's (Snippet.vue).
       Frame(kind="browser" url="https://arao.dev/docs")
         Img(file="docs.png" alt="The docs' home page")
       Frame(kind="phone")
         Img(file="app.png" alt="The app's home screen" position="center 40%")
       Frame(kind="terminal" name="zsh")
         pre npm create arao@latest
       Frame(kind="laptop")
         Deck
           Slide(kind="cover")
             h1 Q3 review
     Size: none of its own. It takes the box its container gives it (the rest of the slide under
     the title, a side of split, a block of grid, a zone) and draws in it, centred:
       a window (browser, window, terminal) as a Snippet's: the slide's shape (--ar-frame-aspect,
       16:9, its bar included), as large as fits, up to --ar-frame-width (1520px), so that it has
       the same size and place on every slide; its content at its top start, at its own size,
       shrunk just enough when it would not fit (never grown; as a Snippet's code, down to a quarter);
       with fit, the window hugs its content instead (as large as it needs, up to the box);
       a device (phone, tablet, laptop, desktop, watch) keeps its own shape, as large as fits.
     In a plain block (no height to give), its shape sets its height, as wide as the block. In
     the full layout it keeps the slide's padding: an object on the slide, not a bleed.
     Its props:
       kind     browser (the default), window, terminal, phone, tablet, laptop, desktop, watch
       url      a browser's address, shown as a browser shows it: no https://, no trailing /.
                template(#url) takes it with markup instead (a part in bold), and wins over url.
                None: an empty address field (a browser still)
       name     a window's or a terminal's title, centred in its bar
       fit      a window hugs its content instead of the standard size (a device keeps its shape)
       caption  text under the frame, as Img's (#130): template(#caption) with markup wins.
                Then a figure: the frame takes the room the caption leaves
       chrome   light or dark: the chrome's fixed palette, whatever the theme. None: it follows the
                theme (a window's bar a shade of the slide; a device in the text colour, so that
                its outline stands out on any slide)
     Its look: every value a token (tokens.css, frames: the literal ones; those resolved here are
     below), set by a theme, the project's :root, a slide, a block or one Frame. A window's
     corners are the theme's (its large radius step: square in a square theme); a device's are its
     own in every theme (a phone is round whatever the theme). Raised: its shadow
     (--ar-frame-shadow, else --ar-elevation; none: flat) drawn around its outline, and room kept
     for it where a column or a side would cut it (--ar-frame-shadow-room).
     Its screen: the slide's background and text, padded (--ar-frame-pad); a terminal's, the
     code's colours (--ar-code-bg-color, --ar-code-fg-color) and size in the mono font. One Img,
     img, video or slide alone on it is drawn edge to edge, no padding, and an Img covers it from
     its top (a screenshot is read from its top): Img's position shows a lower part of it.
     Accessibility: the chrome is decoration (aria-hidden); the address and the title are text,
     read as such, and kept at 4.5:1 on their bar by the default palettes.

     The structure follows daisyUI's mockups (mockup-browser, -window, -code, -phone: bars and
     dots, a screen with its own corners inside a bezel); the devices' proportions follow
     devices.css (iPhone 14 Pro, iPad Pro, MacBook Pro), turned into fractions of the device's
     width so that they fit any box. Both are MIT:
       daisyUI      Copyright (c) 2020 Pouya Saadeghi
       devices.css  Copyright (c) 2017 Yan Zhu
     Permission is hereby granted, free of charge, to any person obtaining a copy of this software
     and associated documentation files (the "Software"), to deal in the Software without
     restriction, including without limitation the rights to use, copy, modify, merge, publish,
     distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
     Software is furnished to do so, subject to the following conditions: The above copyright
     notice and this permission notice shall be included in all copies or substantial portions of
     the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
     PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
     LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
     OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
     DEALINGS IN THE SOFTWARE. -->
<template>
  <figure v-if="captioned" class="ar-frame-figure">
    <Frame v-bind="inner"><slot /><template v-if="$slots.url" #url><slot name="url" /></template></Frame>
    <figcaption class="ar-frame-caption"><slot v-if="$slots.caption" name="caption" /><template v-else>{{ caption }}</template></figcaption>
  </figure>
  <div v-else ref="el" :class="['ar-frame', `ar-frame-${shape}`, `ar-frame-family-${family}`, palette && `ar-frame-${palette}`, hugs && 'ar-frame-fit']">
    <div class="ar-frame-shell">
      <span v-if="shape === 'watch'" class="ar-frame-band" aria-hidden="true" />
      <div class="ar-frame-lid">
        <div v-if="family === 'window'" class="ar-frame-bar">
          <span class="ar-frame-lights" aria-hidden="true"><i /><i /><i /></span>
          <span v-if="shape === 'browser'" class="ar-frame-url" :class="{ 'ar-frame-url-empty': !hasUrl }">
            <span class="ar-frame-url-text"><slot name="url">{{ shownUrl }}</slot></span>
          </span>
          <span v-else class="ar-frame-name">{{ name }}</span>
        </div>
        <span v-if="shape === 'phone'" class="ar-frame-island" aria-hidden="true" />
        <span v-if="['tablet', 'laptop', 'desktop'].includes(shape)" class="ar-frame-camera" aria-hidden="true" />
        <div ref="screen" class="ar-frame-screen"><slot /></div>
      </div>
      <span v-if="shape === 'laptop'" class="ar-frame-base" aria-hidden="true" />
      <span v-if="shape === 'desktop'" class="ar-frame-stand" aria-hidden="true"><i /></span>
      <span v-if="shape === 'watch'" class="ar-frame-band" aria-hidden="true" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watchEffect, type PropType } from 'vue'
import { provideThumbnail } from '../state/deck'
import { warnOnce as warn } from './warn-once'

defineOptions({ name: 'Frame' })

const KINDS = ['browser', 'window', 'terminal', 'phone', 'tablet', 'laptop', 'desktop', 'watch'] as const
type Kind = (typeof KINDS)[number]
const WINDOWS: readonly string[] = ['browser', 'window', 'terminal']

const props = defineProps({
  kind: { type: String as PropType<Kind>, default: 'browser' },
  url: String,
  name: String,
  chrome: String as PropType<'light' | 'dark'>,
  fit: Boolean,
  caption: String,
})
const slots = useSlots()

// with a caption (the prop, or the #caption template, which wins), a figure: this Frame without
// it, then the caption under it (as Img does, #130)
const captioned = computed(() => !!slots.caption || !!props.caption)
const inner = computed(() => ({ kind: props.kind, url: props.url, name: props.name, chrome: props.chrome, fit: props.fit }))

const shape = computed<Kind>(() => (KINDS as readonly string[]).includes(props.kind) ? props.kind : 'browser')
const family = computed(() => (WINDOWS.includes(shape.value) ? 'window' : 'device'))
const palette = computed(() => (props.chrome === 'light' || props.chrome === 'dark' ? props.chrome : null))
const hugs = computed(() => props.fit && family.value === 'window')

// the address as a browser shows it: no scheme for https, no trailing slash
const shownUrl = computed(() => (props.url ?? '').trim().replace(/^https:\/\//, '').replace(/\/$/, ''))
const hasUrl = computed(() => !!shownUrl.value || !!slots.url)

// a Deck in it is drawn as a picture of its first slide (internal/Thumbnail.vue)
provideThumbnail({ title: ref('') })

// ---- measured: its bar's scale, and its content shrunk to fit ---------------------------------
// A window's bar is in px at full size (tokens.css): in a window narrower than FULL it is drawn
// at the window's share of it, down to --ar-frame-chrome-min (CSS clamps it: --_ar-frame-k), so
// a small window's bar is as a large one's, smaller. The width is the window's standard one
// (--_ar-frame-w, worked out by the CSS; with fit, the widest it may be), not what it hugs, so
// the bar never changes the size it is measured on.
// Its content, at its own size, shrinks just enough when it would not fit its screen (never
// grows), as a Snippet's code and Slide(fit) do: a factor (--_ar-frame-fit) on the screen's
// text size, which what is in em follows, the largest at which nothing spills, to within 1 %,
// down to FIT_MIN, nearly as far as a Snippet's code shrinks (its content whole rather than
// cut). Done on mount, then on the next frame when a size changes (the box, a picture loaded, a
// theme), what is on the screen does (a step), or a font arrives (text overflows its box
// without changing its size: no observer sees it).
const FULL = 1380
const FIT_MIN = 0.25
const el = ref<HTMLElement>()
const screen = ref<HTMLElement>()
let raf = 0
let ro: ResizeObserver | null = null
let mo: MutationObserver | null = null
// what spills: past the screen, or past one of its children's boxes (a line of text past its
// block runs into the screen's padding first, which the screen's own scroll width does not count)
const over = (e: Element) => e.scrollHeight - e.clientHeight > 1 || e.scrollWidth - e.clientWidth > 1
const spills = (s: HTMLElement) => over(s) || [...s.children].some(over)
function shrink(s: HTMLElement) {
  const set = (v: number) => (v >= 1 ? s.style.removeProperty('--_ar-frame-fit') : s.style.setProperty('--_ar-frame-fit', v.toFixed(3)))
  set(1)
  if (!spills(s)) return
  set(FIT_MIN)
  if (spills(s)) return
  let lo = FIT_MIN
  let hi = 1
  while (hi - lo > 0.01) {
    const mid = (lo + hi) / 2
    set(mid)
    if (spills(s)) hi = mid
    else lo = mid
  }
  set(lo)
}
function measure() {
  raf = 0
  const root = el.value
  if (!root || !root.offsetWidth) return // not drawn (a slide not on screen): measured when it is
  if (family.value === 'window') {
    const shell = root.firstElementChild as HTMLElement
    const w = parseFloat(getComputedStyle(shell).getPropertyValue('--_ar-frame-w')) || shell.offsetWidth
    root.style.setProperty('--_ar-frame-kw', (w / FULL).toFixed(3))
  }
  if (screen.value) shrink(screen.value)
}
const later = () => { raf ||= requestAnimationFrame(measure) }
function watchSizes() {
  ro?.disconnect()
  if (!el.value || !screen.value) return
  ro = new ResizeObserver(later)
  ro.observe(el.value)
  ro.observe(screen.value)
  for (const child of screen.value.children) ro.observe(child)
}
onMounted(() => {
  if (!el.value || !screen.value) return
  measure()
  watchSizes()
  // what is on the screen changes (a step, a child added): its children watched again, measured
  // again; not the factor this sets on the screen itself
  mo = new MutationObserver((records) => {
    if (records.every((r) => r.target === screen.value && r.type === 'attributes')) return
    watchSizes()
    later()
  })
  mo.observe(screen.value, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] })
})
onMounted(() => {
  document.fonts?.addEventListener('loadingdone', later)
  document.fonts?.ready.then(later)
})
onBeforeUnmount(() => {
  document.fonts?.removeEventListener('loadingdone', later)
  ro?.disconnect()
  mo?.disconnect()
  if (raf) cancelAnimationFrame(raf)
})

if (import.meta.env.DEV) watchEffect(() => {
  if (!(KINDS as readonly string[]).includes(props.kind))
    warn(`Frame kind="${props.kind}" is none of ${KINDS.join(', ')}: it is drawn as a browser`)
  if (props.chrome != null && !palette.value)
    warn(`Frame chrome="${props.chrome}" is neither light nor dark: it follows the theme`)
  if (props.url && shape.value !== 'browser') warn(`Frame url="${props.url}": only a browser shows an address`)
  if (props.fit && family.value !== 'window') warn(`Frame kind="${props.kind}" fit: a device keeps its own shape (fit hugs a window's content)`)
})
</script>

<style>
/* with a caption: a figure, a column, the frame taking what the caption leaves; the caption Img's
   (its tokens: --ar-caption-size, --ar-caption-color, --ar-caption-align: tokens.css) */
:where(.ar-frame-figure) {
  flex: 1 1 0; min-height: 0; min-width: 0; width: 100%;
  display: flex; flex-direction: column; margin: 0;
}
.ar-frame-figure > .ar-frame { flex: 1 1 0; height: auto; }
.ar-frame-caption {
  flex: none; margin: .6em 0 0;
  font-size: var(--ar-caption-size, var(--ar-text-small)); line-height: 1.3;
  text-align: var(--ar-caption-align, center); color: var(--ar-caption-color, var(--ar-muted-color));
}

/* ---- its look: the tokens whose default is another token, resolved on the frame (as tokens.css's
   :where(*) block does, here alone: they depend on its kind and its chrome). The literal ones
   are in tokens.css (frames).
     --ar-frame-bar-color        a window's bar: the text colour at 8 % over the slide's (a shade
                                 of the slide, as a card's fill)
     --ar-frame-bar-foreground   its title, its address, its glyphs: the text at 78 % (4.5:1 at
                                 least on its field)
     --ar-frame-field-color      a browser's address field: that foreground at 11 % over the bar
     --ar-frame-field-radius     its corners: the middle radius step (never rounder than a pill)
     --ar-frame-edge-color       a hairline around it, and under the bar: the foreground at 16 %
     --ar-frame-body-color       a device's body (its bezel): the text colour at 88 % over the
                                 slide's (its outline stands out on any slide)
     --ar-frame-body-foreground  what is drawn on it (its camera, its notch): the slide's colour
     --ar-frame-island-color     a phone's island: nearly black, whatever the body (as a real one)
     --ar-frame-camera-color     a camera: the body's foreground at 35 % over the body
     --ar-frame-base-color       a laptop's base, a desktop's stand, a watch's band: the body
                                 with 15 % of its foreground
     --ar-frame-screen-color     under its content: the slide's background
     --ar-frame-screen-foreground  its content's text: the text around it
     --ar-frame-terminal-color   a terminal's screen: the code's (--ar-code-bg-color)
     --ar-frame-terminal-foreground  its text: the code's (--ar-code-fg-color)
     --ar-frame-terminal-font    its font: --ar-font-mono
     --ar-frame-terminal-size    its text's size: the code's (--ar-code-size), shrunk to fit
     --ar-frame-radius           a window's corners: the theme's large radius step
                                 (--ar-radius-lg: square in a square theme)
     --ar-frame-shadow           its shadow, around its outline: --ar-elevation (none: flat)
     --ar-frame-font             a title's and an address's font: --ar-font-sans
   A device's corners are its own, in every theme (tokens.css: --ar-frame-<kind>-radius) */
.ar-frame {
  --_ar-frame-bar: var(--ar-frame-bar-color, color-mix(in srgb, var(--ar-fg-color) 8%, var(--ar-bg-color)));
  --_ar-frame-bar-fg: var(--ar-frame-bar-foreground, color-mix(in srgb, var(--ar-fg-color) 78%, var(--ar-bg-color)));
  --_ar-frame-body: var(--ar-frame-body-color, color-mix(in srgb, var(--ar-fg-color) 88%, var(--ar-bg-color)));
  --_ar-frame-body-fg: var(--ar-frame-body-foreground, var(--ar-bg-color));
  --_ar-frame-screen: var(--ar-frame-screen-color, var(--ar-bg-color));
  --_ar-frame-ink: var(--ar-frame-screen-foreground, currentColor);
  --_ar-frame-radius: var(--ar-frame-radius, var(--_ar-radius-lg));
  --_ar-frame-shadow: var(--ar-frame-shadow, var(--ar-elevation));
  --_ar-frame-font: var(--ar-frame-font, var(--ar-font-sans));
}
.ar-frame-terminal {
  --_ar-frame-screen: var(--ar-frame-terminal-color, var(--ar-code-bg-color));
  --_ar-frame-ink: var(--ar-frame-terminal-foreground, var(--ar-code-fg-color));
}
/* chrome="light" | "dark": the fixed palettes, a window's bar and a device's body alike (a
   terminal's screen with them) */
.ar-frame.ar-frame-light {
  --_ar-frame-bar: var(--ar-frame-chrome-light-color); --_ar-frame-bar-fg: var(--ar-frame-chrome-light-foreground);
  --_ar-frame-body: var(--ar-frame-chrome-light-color); --_ar-frame-body-fg: var(--ar-frame-chrome-light-foreground);
}
.ar-frame.ar-frame-dark {
  --_ar-frame-bar: var(--ar-frame-chrome-dark-color); --_ar-frame-bar-fg: var(--ar-frame-chrome-dark-foreground);
  --_ar-frame-body: var(--ar-frame-chrome-dark-color); --_ar-frame-body-fg: var(--ar-frame-chrome-dark-foreground);
}
.ar-frame-terminal.ar-frame-light { --_ar-frame-screen: var(--ar-frame-chrome-light-screen-color); --_ar-frame-ink: var(--ar-frame-chrome-light-screen-foreground); }
.ar-frame-terminal.ar-frame-dark { --_ar-frame-screen: var(--ar-frame-chrome-dark-screen-color); --_ar-frame-ink: var(--ar-frame-chrome-dark-screen-foreground); }
/* and those made of the ones above (resolved with whichever of them won) */
.ar-frame {
  --_ar-frame-field: var(--ar-frame-field-color, color-mix(in srgb, var(--_ar-frame-bar-fg) 11%, transparent));
  --_ar-frame-field-radius: var(--ar-frame-field-radius, var(--_ar-radius-md));
  --_ar-frame-edge: var(--ar-frame-edge-color, color-mix(in srgb, var(--_ar-frame-bar-fg) 16%, transparent));
  --_ar-frame-island: var(--ar-frame-island-color, color-mix(in srgb, var(--_ar-frame-body) 12%, #000));
  --_ar-frame-camera: var(--ar-frame-camera-color, color-mix(in srgb, var(--_ar-frame-body-fg) 35%, var(--_ar-frame-body)));
  --_ar-frame-base: var(--ar-frame-base-color, color-mix(in srgb, var(--_ar-frame-body) 85%, var(--_ar-frame-body-fg)));
  --_ar-frame-term-font: var(--ar-frame-terminal-font, var(--ar-font-mono));
  --_ar-frame-term-size: var(--ar-frame-terminal-size, var(--ar-code-size));
}
.ar-frame-family-device { --_ar-frame-edge: var(--ar-frame-edge-color, color-mix(in srgb, var(--_ar-frame-body-fg) 16%, transparent)); }
/* .elevated on it (modifiers/elevation.css, which draws no box-shadow on it): its outline raised
   with the system's elevation, whatever its own token says */
.ar-slide .ar-frame.elevated { --_ar-frame-shadow: var(--ar-elevation); }

/* ---- its size. No size of its own: it fills the box it is given, zero specificity (a class on
   it wins), and is a size container, so that what it draws is measured on that box (its
   content box: the room for its shadow, below, is padding). What it draws there is centred
   (--_ar-frame-justify: a side of split places it as its content instead, layouts/split.css):
   a window as a Snippet's (its shape, as large as fits, up to its width; with fit, as large as
   its content); a device its own shape, as large as fits. Where the box has no height to give
   (a plain block), the shape sets it, as wide as the block. --_ar-frame-w is the window's or
   the device's width: a device's every part is a fraction of it; --_ar-frame-k, the window
   bar's scale (Frame's script) */
@property --_ar-frame-w { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_ar-frame-h { syntax: '<length>'; inherits: true; initial-value: 0px; }
:where(.ar-frame) {
  position: relative; box-sizing: border-box;
  flex: 1 1 0; width: 100%; height: 100%; min-width: 0; min-height: 0;
  aspect-ratio: var(--_ar-frame-ratio);
}
.ar-frame {
  container-type: size;
  display: flex; align-items: center; justify-content: var(--_ar-frame-justify, center);
  --_ar-frame-ratio: var(--ar-frame-aspect);
  --_ar-frame-k: clamp(var(--ar-frame-chrome-min), var(--_ar-frame-kw, 1), 1);
  --_ar-frame-bar-h: calc(var(--ar-frame-bar-size) * var(--_ar-frame-k));
}
.ar-frame-phone { --_ar-frame-ratio: var(--ar-frame-phone-aspect); }
.ar-frame-tablet { --_ar-frame-ratio: var(--ar-frame-tablet-aspect); }
.ar-frame-laptop { --_ar-frame-ratio: var(--ar-frame-laptop-aspect); }
.ar-frame-desktop { --_ar-frame-ratio: var(--ar-frame-desktop-aspect); }
.ar-frame-watch { --_ar-frame-ratio: var(--ar-frame-watch-aspect); }
/* in the columns or rows of the utility classes (.cols, .cols-*, .rows), or in a zone (they clip
   what is wider than them: styles/utilities.css, Slide.vue) it keeps room beside it for its
   shadow, so the shadow is never cut at the column's edge (only sideways: they clip no
   height); a side of split, the same (layouts/split.css) */
:where(.cols, .cols-2, .cols-3, .cols-4, .rows, .ar-zone) .ar-frame { box-sizing: border-box; padding-inline: var(--ar-frame-shadow-room); }
.ar-frame-shell {
  position: relative; box-sizing: border-box; flex: none;
  display: flex; flex-direction: column; align-items: center;
  --_ar-frame-w: min(100cqw, 100cqh * (var(--_ar-frame-ratio)));
  --_ar-frame-h: calc(var(--_ar-frame-w) / (var(--_ar-frame-ratio)));
  width: var(--_ar-frame-w); height: var(--_ar-frame-h);
}
/* a window: Snippet's frame, the slide's shape, as large as fits, up to --ar-frame-width */
.ar-frame-family-window > .ar-frame-shell {
  --_ar-frame-w: min(100cqw, var(--ar-frame-width), 100cqh * (var(--ar-frame-aspect)));
  --_ar-frame-h: calc(var(--_ar-frame-w) / (var(--ar-frame-aspect)));
}
/* fit: it hugs its content, as large as it needs, up to the box (and --ar-frame-width) */
.ar-frame-fit > .ar-frame-shell {
  --_ar-frame-w: min(100cqw, var(--ar-frame-width));
  --_ar-frame-h: 100cqh;
  width: auto; height: auto; max-width: var(--_ar-frame-w); max-height: 100cqh;
}
.ar-frame-fit .ar-frame-lid, .ar-frame-fit .ar-frame-screen { flex: 1 1 auto; }

/* ---- the lid: a window's bar and screen, a device's body around its screen. Its shadow drawn
   on it, so that it follows its corners (a phone's), with a hairline inside its edge */
.ar-frame-lid {
  position: relative; box-sizing: border-box;
  display: flex; flex-direction: column;
  width: 100%; flex: 1 1 0; min-height: 0;
  background: var(--_ar-frame-body);
  box-shadow: var(--_ar-frame-shadow);
  outline: 1px solid var(--_ar-frame-edge); outline-offset: -1px;
}
/* the screen: a column, as a zone (grow on a child fills the rest), its corners its own; its text
   times the factor it is shrunk by to fit (Frame's script) */
.ar-frame-screen {
  position: relative; box-sizing: border-box;
  display: flex; flex-direction: column;
  flex: 1 1 0; min-height: 0; overflow: hidden;
  padding: var(--ar-frame-pad);
  background: var(--_ar-frame-screen); color: var(--_ar-frame-ink);
  font-size: calc(var(--_ar-frame-fit, 1) * 1em);
}
.ar-frame-screen > :first-child { margin-top: 0; }
.ar-frame-screen > :last-child { margin-bottom: 0; }
/* one picture, video or slide alone on it: edge to edge, and an Img covers it from its top
   (zero specificity past the screen: the Img's fit and position, inline, win) */
.ar-frame-screen:has(> :is(.ar-img, .ar-img-figure, .ar-thumb, img, video, iframe):only-child) { padding: 0; }
.ar-frame-screen > .ar-img > img { object-fit: cover; object-position: center top; }
.ar-frame-screen > :is(img, video, iframe) { display: block; flex: 1 1 0; min-height: 0; width: 100%; object-fit: cover; object-position: center top; border: 0; }
/* a slide in it (a Deck: internal/Thumbnail.vue) letterboxed in the screen's colour */
.ar-frame-screen > .ar-thumb { background: var(--_ar-frame-screen); }

/* ---- windows: a bar, then the screen. Its corners the theme's. The bar: the lights at its start,
   a title centred on the window (Snippet's: the lights' width kept on both sides), or the
   address field after the lights, taking the rest (an address cut short hides its end). Its
   sizes are the tokens' times its scale, --_ar-frame-k */
.ar-frame-family-window .ar-frame-lid { background: var(--_ar-frame-bar); border-radius: var(--_ar-frame-radius); overflow: hidden; }
.ar-frame-bar {
  --_ar-frame-lights: calc((var(--ar-frame-light-size) * 3 + var(--ar-frame-light-gap) * 2) * var(--_ar-frame-k));
  flex: none; box-sizing: border-box;
  display: grid; grid-template-columns: minmax(var(--_ar-frame-lights), 1fr) minmax(0, auto) minmax(var(--_ar-frame-lights), 1fr);
  align-items: center; column-gap: calc(var(--ar-frame-bar-pad) * .8 * var(--_ar-frame-k));
  height: var(--_ar-frame-bar-h); padding: 0 calc(var(--ar-frame-bar-pad) * var(--_ar-frame-k));
  background: var(--_ar-frame-bar); color: var(--_ar-frame-bar-fg);
  font: 400 calc(var(--ar-frame-text-size) * var(--_ar-frame-k)) / 1.2 var(--_ar-frame-font);
  box-shadow: 0 1px 0 var(--_ar-frame-edge);
  position: relative; z-index: 1;
}
.ar-frame-browser .ar-frame-bar { grid-template-columns: max-content minmax(0, 1fr); }
.ar-frame-lights { display: flex; gap: calc(var(--ar-frame-light-gap) * var(--_ar-frame-k)); }
.ar-frame-lights i { width: calc(var(--ar-frame-light-size) * var(--_ar-frame-k)); aspect-ratio: 1; border-radius: 50%; background: var(--ar-frame-light-1-color); }
.ar-frame-lights i:nth-child(2) { background: var(--ar-frame-light-2-color); }
.ar-frame-lights i:nth-child(3) { background: var(--ar-frame-light-3-color); }
.ar-frame-name { grid-column: 2; min-width: 0; text-align: center; }
.ar-frame-url {
  grid-column: 2; min-width: 0;
  display: flex; align-items: center; justify-content: center;
  box-sizing: border-box; width: 100%; height: calc(var(--ar-frame-field-size) * var(--_ar-frame-k));
  padding: 0 .8em; border-radius: min(var(--_ar-frame-field-radius), calc(var(--ar-frame-field-size) * var(--_ar-frame-k) / 2));
  background: var(--_ar-frame-field);
}
.ar-frame-url-text, .ar-frame-name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.ar-frame-url-text :is(b, strong, mark) { font-weight: 700; }
.ar-frame-url-text mark { background: color-mix(in srgb, var(--ar-accent-color) 22%, transparent); color: inherit; border-radius: .2em; padding: 0 .15em; }
/* a terminal: the code's text, mono, at the code's size, its lines as written: never wrapped, the
   text shrunk to fit instead (as a Snippet's code: the two side by side read alike) */
.ar-frame-terminal .ar-frame-screen {
  font-family: var(--_ar-frame-term-font); line-height: 1.5;
  font-size: calc(var(--_ar-frame-term-size) * var(--_ar-frame-fit, 1));
}
.ar-frame-terminal .ar-frame-screen :is(pre, code) { margin: 0; font: inherit; background: none; padding: 0; color: inherit; white-space: pre; }

/* ---- devices: a body (the lid) with the screen in it, its corners the device's own in every
   theme; every part a fraction of its width (tokens.css: --ar-frame-<kind>-…) */
.ar-frame-phone .ar-frame-lid { padding: calc(var(--_ar-frame-w) * var(--ar-frame-phone-bezel)); border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-phone-radius)); }
.ar-frame-phone .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-phone-screen-radius)); }
.ar-frame-island {
  position: absolute; z-index: 2; left: 50%; top: calc(var(--_ar-frame-w) * var(--ar-frame-phone-island-top));
  width: calc(var(--_ar-frame-w) * var(--ar-frame-phone-island-width)); height: calc(var(--_ar-frame-w) * var(--ar-frame-phone-island-height));
  translate: -50% 0; border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-phone-island-height) / 2);
  background: var(--_ar-frame-island);
}
.ar-frame-tablet .ar-frame-lid { padding: calc(var(--_ar-frame-w) * var(--ar-frame-tablet-bezel)); border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-tablet-radius)); }
.ar-frame-tablet .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-tablet-screen-radius)); }
.ar-frame-camera {
  position: absolute; z-index: 2; left: 50%; top: calc(var(--_ar-frame-w) * (var(--ar-frame-tablet-bezel) - var(--ar-frame-tablet-camera)) / 2);
  width: calc(var(--_ar-frame-w) * var(--ar-frame-tablet-camera)); aspect-ratio: 1; translate: -50% 0; border-radius: 50%;
  background: var(--_ar-frame-camera);
}
/* a laptop: the lid (--ar-frame-laptop-lid of its width) on its base */
.ar-frame-laptop .ar-frame-lid {
  width: calc(var(--ar-frame-laptop-lid) * 100%);
  padding: calc(var(--_ar-frame-w) * var(--ar-frame-laptop-bezel)) calc(var(--_ar-frame-w) * var(--ar-frame-laptop-bezel)) calc(var(--_ar-frame-w) * var(--ar-frame-laptop-chin));
  border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-laptop-radius)) calc(var(--_ar-frame-w) * var(--ar-frame-laptop-radius)) 0 0;
}
.ar-frame-laptop .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-laptop-screen-radius)) calc(var(--_ar-frame-w) * var(--ar-frame-laptop-screen-radius)) 0 0; }
.ar-frame-laptop .ar-frame-camera { top: calc(var(--_ar-frame-w) * var(--ar-frame-laptop-bezel) * .35); width: calc(var(--_ar-frame-w) * var(--ar-frame-laptop-bezel) * .5); }
.ar-frame-base {
  position: relative; flex: none; width: 100%; height: calc(var(--_ar-frame-w) * var(--ar-frame-laptop-base));
  margin-top: calc(var(--_ar-frame-w) * -.004);
  border-radius: calc(var(--_ar-frame-w) * .003) calc(var(--_ar-frame-w) * .003) calc(var(--_ar-frame-w) * var(--ar-frame-laptop-base) * .57) calc(var(--_ar-frame-w) * var(--ar-frame-laptop-base) * .57);
  background: var(--_ar-frame-base);
  box-shadow: var(--_ar-frame-shadow);
  outline: 1px solid var(--_ar-frame-edge); outline-offset: -1px;
}
/* the notch to open it, in the base's middle */
.ar-frame-base::after {
  content: ""; position: absolute; left: 50%; top: 0; translate: -50% 0;
  width: calc(var(--ar-frame-laptop-notch) * 100%); height: 40%; border-radius: 0 0 calc(var(--_ar-frame-w) * .01) calc(var(--_ar-frame-w) * .01);
  background: var(--_ar-frame-camera);
}
/* a desktop screen: the monitor (a 16:9 screen, a chin), its stand */
.ar-frame-desktop .ar-frame-lid {
  padding: calc(var(--_ar-frame-w) * var(--ar-frame-desktop-bezel)) calc(var(--_ar-frame-w) * var(--ar-frame-desktop-bezel)) calc(var(--_ar-frame-w) * var(--ar-frame-desktop-chin));
  border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-desktop-radius));
}
.ar-frame-desktop .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-desktop-screen-radius)); }
.ar-frame-desktop .ar-frame-camera { top: calc(var(--_ar-frame-w) * var(--ar-frame-desktop-bezel) * .3); width: calc(var(--_ar-frame-w) * var(--ar-frame-desktop-bezel) * .4); }
.ar-frame-stand { flex: none; display: flex; flex-direction: column; align-items: center; width: 100%; }
.ar-frame-stand::before { content: ""; width: calc(var(--ar-frame-desktop-stand-width) * 100%); height: calc(var(--_ar-frame-w) * var(--ar-frame-desktop-stand-height)); background: var(--_ar-frame-base); }
.ar-frame-stand i {
  width: calc(var(--ar-frame-desktop-foot-width) * 100%); height: calc(var(--_ar-frame-w) * .018);
  border-radius: calc(var(--_ar-frame-w) * .009) calc(var(--_ar-frame-w) * .009) calc(var(--_ar-frame-w) * .004) calc(var(--_ar-frame-w) * .004);
  background: var(--_ar-frame-body); box-shadow: var(--_ar-frame-shadow);
}
/* a watch: its case between the two halves of its band */
.ar-frame-watch .ar-frame-lid { flex: none; height: calc(var(--_ar-frame-w) * 1.18); padding: calc(var(--_ar-frame-w) * var(--ar-frame-watch-bezel)); border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-watch-radius)); }
.ar-frame-watch .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * var(--ar-frame-watch-screen-radius)); }
.ar-frame-band { flex: 1 1 0; width: calc(var(--ar-frame-watch-band) * 100%); background: var(--_ar-frame-base); box-shadow: var(--_ar-frame-shadow); }
.ar-frame-band:first-child { border-radius: calc(var(--_ar-frame-w) * .1) calc(var(--_ar-frame-w) * .1) 0 0; margin-bottom: calc(var(--_ar-frame-w) * -.02); }
.ar-frame-band:last-child { border-radius: 0 0 calc(var(--_ar-frame-w) * .1) calc(var(--_ar-frame-w) * .1); margin-top: calc(var(--_ar-frame-w) * -.02); }
</style>
