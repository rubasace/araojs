<!-- PROTOTYPE (issue #138, night shift 5): an A/B board shows its open decisions
     (playground/src/decks/FrameBoard.vue). Not for merge as it is.

     A device or a window drawn around what is in it: a browser, an app window, a terminal, a
     phone, a tablet, a laptop, a desktop screen, a watch. Its content is the default slot, drawn on
     its screen: an Img (a screenshot), text or blocks, or a whole slide (a Deck in it is drawn as a
     picture of its first slide).
       Frame(kind="browser" url="https://arao.dev/docs")
         Img(file="docs.png" alt="The docs' home page")
       Frame(kind="phone")
         Img(file="app.png" alt="The app's home screen")
       Frame(kind="terminal" name="zsh")
         pre npm create arao@latest
       Frame(kind="laptop")
         Deck
           Slide(kind="cover")
             h1 Q3 review
     Size: as an Img, none of its own. It takes the box its container gives it (the rest of the
     slide under the title, a side of split, a block of grid, a zone) and draws in it:
       a window (browser, window, terminal) fills the box, whatever its shape;
       a device (phone, tablet, laptop, desktop, watch) keeps its own shape, as large as fits,
       centred (a phone in a wide side has room at its sides).
     In a plain block (no height to give), a window is 16:10 and a device its own shape, as wide
     as the block.
     Its props:
       kind     browser (the default), window, terminal, phone, tablet, laptop, desktop, watch
       url      a browser's address, shown as a browser shows it: no https://, no trailing /.
                template(#url) takes it with markup instead (a part in bold), and wins over url.
                None: an empty address field (a browser still)
       name     a window's or a terminal's title, centred in its bar (as a Snippet's name)
       caption  text under the frame, as Img's (#130): template(#caption) with markup wins.
                Then a figure: the frame takes the room the caption leaves (not the Img's
                caption, which would be drawn inside the screen)
       chrome   light or dark: the chrome's palette, whatever the theme. None: it follows the
                theme (a window's bar a shade of the slide; a device in the text colour, so that
                its outline stands out on any slide)
       look     BOARD ONLY (decision 2): flat (the default: Arao's, every colour a token) or real
                (the libraries' as they are: coloured lights, metal, a lens; fixed colours)
     Its screen: the slide's background and text, padded (--ar-frame-pad); a terminal's, the code
     window's colours (Snippet) in the mono font. One Img, img, video or slide alone on it is
     drawn edge to edge, no padding, and an Img covers it from its top (a screenshot is read
     from its top; fit and position on the Img say otherwise).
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
  <div v-else :class="['ar-frame', `ar-frame-${shape}`, `ar-frame-family-${family}`, `ar-frame-look-${style}`, palette && `ar-frame-${palette}`]">
    <div class="ar-frame-shell">
      <span v-if="shape === 'watch'" class="ar-frame-band" aria-hidden="true" />
      <div class="ar-frame-lid">
        <div v-if="family === 'window'" class="ar-frame-bar">
          <span class="ar-frame-controls" aria-hidden="true">
            <span class="ar-frame-lights"><i /><i /><i /></span>
            <svg v-if="shape === 'browser' && style === 'real'" class="ar-frame-nav" viewBox="0 0 40 16"><path d="M7 2 1 8l6 6M29 2l6 6-6 6" /></svg>
          </span>
          <span v-if="shape === 'browser'" class="ar-frame-url" :class="{ 'ar-frame-url-empty': !hasUrl }">
            <svg v-if="style === 'real' && hasUrl" class="ar-frame-lock" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="6" width="10" height="7.5" rx="1.6" /><path d="M3.4 6V4.3a2.6 2.6 0 0 1 5.2 0V6" /></svg>
            <span class="ar-frame-url-text"><slot name="url">{{ shownUrl }}</slot></span>
          </span>
          <span v-else-if="name" class="ar-frame-name">{{ name }}</span>
        </div>
        <span v-if="shape === 'phone'" class="ar-frame-island" aria-hidden="true" />
        <span v-if="['tablet', 'laptop', 'desktop'].includes(shape)" class="ar-frame-camera" aria-hidden="true" />
        <div class="ar-frame-screen"><slot /></div>
      </div>
      <span v-if="shape === 'laptop'" class="ar-frame-base" aria-hidden="true" />
      <span v-if="shape === 'desktop'" class="ar-frame-stand" aria-hidden="true"><i /></span>
      <span v-if="shape === 'watch'" class="ar-frame-band" aria-hidden="true" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useSlots, watchEffect, type PropType } from 'vue'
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
  look: { type: String as PropType<'flat' | 'real'>, default: 'flat' }, // board only
  caption: String,
})
const slots = useSlots()

// with a caption (the prop, or the #caption template, which wins), a figure: this Frame without
// it, then the caption under it (as Img does, #130)
const captioned = computed(() => !!slots.caption || !!props.caption)
const inner = computed(() => ({ kind: props.kind, url: props.url, name: props.name, chrome: props.chrome, look: props.look }))

const shape = computed<Kind>(() => (KINDS as readonly string[]).includes(props.kind) ? props.kind : 'browser')
const family = computed(() => (WINDOWS.includes(shape.value) ? 'window' : 'device'))
const palette = computed(() => (props.chrome === 'light' || props.chrome === 'dark' ? props.chrome : null))
const style = computed(() => (props.look === 'real' ? 'real' : 'flat'))

// the address as a browser shows it: no scheme for https, no trailing slash
const shownUrl = computed(() => (props.url ?? '').trim().replace(/^https:\/\//, '').replace(/\/$/, ''))
const hasUrl = computed(() => !!shownUrl.value || !!slots.url)

// a Deck in it is drawn as a picture of its first slide (internal/Thumbnail.vue)
provideThumbnail({ title: ref('') })

if (import.meta.env.DEV) watchEffect(() => {
  if (!(KINDS as readonly string[]).includes(props.kind))
    warn(`Frame kind="${props.kind}" is none of ${KINDS.join(', ')}: it is drawn as a browser`)
  if (props.chrome != null && !palette.value)
    warn(`Frame chrome="${props.chrome}" is neither light nor dark: it follows the theme`)
  if (props.url && shape.value !== 'browser') warn(`Frame url="${props.url}": only a browser shows an address`)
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
/* Its look: every colour, corner and shadow a token, each with its default (a theme sets them, the
   project's :root, a slide or one Frame in its style). The literal ones: */
:where(:root) {
  --ar-frame-light-color: #e3e5e9;        /* chrome="light": its bars, its bezels */
  --ar-frame-light-foreground: #3b3f47;   /* … the address, a title, the glyphs on them */
  --ar-frame-dark-color: #24262b;         /* chrome="dark" */
  --ar-frame-dark-foreground: #c6c9d0;
  --ar-frame-pad: .6em .8em;              /* the screen's padding, around text or blocks (em: of its text) */
  /* --ar-frame-font: below (the UI font, --ar-ui-font: an address is not the slide's prose) */
}
/* and those whose default is another token, resolved on the frame (as tokens.css's :where(*)
   block does, on the frame alone: read nowhere else):
     --ar-frame-color          its chrome: a window's bar, a device's bezel. With no chrome prop,
                               a window's is the text colour at 8 % over the slide's (a shade of
                               the slide, as a card's fill), a device's at 88 % (its outline
                               stands out on any slide); a terminal's, a code window's bar
                               (--ar-code-bar-color, as Snippet)
     --ar-frame-foreground     the address, a title, the glyphs: the text at 78 % on a window's
                               bar (4.5:1 at least on its field), the slide's colour on a device;
                               a terminal's, a code window's title (--ar-code-title-color)
     --ar-frame-field-color    the address field: the foreground at 11 % over the bar
     --ar-frame-edge-color     a hairline around it: the foreground at 16 %
     --ar-frame-screen-color   under its content: the slide's background; a terminal's, a code
                               window's (--ar-code-bg-color), and its text --ar-code-fg-color
     --ar-frame-light-N-color  a window's three lights: a code window's (--ar-code-light-N-color),
                               so that a Frame and a Snippet on one slide are one family
     --ar-frame-radius         a window's corners: the large radius step (--ar-radius-lg), as a
                               code window. A device keeps its own corners (a phone with square
                               corners stops reading as a phone): fractions of its width
     --ar-frame-elevation      its shadow: --ar-elevation (none: flat)
     --ar-frame-font           the address and a title: --ar-ui-font
     --ar-frame-min-text       the least size of the address and a title, however small the
                               window: 20px (a slide is read from the back of the room) */
.ar-frame {
  --_ar-frame-color: var(--ar-frame-color, color-mix(in srgb, var(--ar-fg-color) 8%, var(--ar-bg-color)));
  --_ar-frame-foreground: var(--ar-frame-foreground, color-mix(in srgb, var(--ar-fg-color) 78%, var(--ar-bg-color)));
  --_ar-frame-screen: var(--ar-frame-screen-color, var(--ar-bg-color));
  --_ar-frame-ink: currentColor;
  --_ar-frame-l1: var(--ar-frame-light-1-color, var(--ar-code-light-1-color));
  --_ar-frame-l2: var(--ar-frame-light-2-color, var(--ar-code-light-2-color));
  --_ar-frame-l3: var(--ar-frame-light-3-color, var(--ar-code-light-3-color));
  --_ar-frame-radius: var(--ar-frame-radius, var(--_ar-radius-lg));
  --_ar-frame-elevation: var(--ar-frame-elevation, var(--ar-elevation));
  --_ar-frame-font: var(--ar-frame-font, var(--ar-ui-font));
  --_ar-frame-min-text: var(--ar-frame-min-text, 20px);
}
.ar-frame.ar-frame-family-device {
  --_ar-frame-color: var(--ar-frame-color, color-mix(in srgb, var(--ar-fg-color) 88%, var(--ar-bg-color)));
  --_ar-frame-foreground: var(--ar-frame-foreground, var(--ar-bg-color));
}
.ar-frame-terminal {
  --_ar-frame-color: var(--ar-frame-color, var(--ar-code-bar-color));
  --_ar-frame-foreground: var(--ar-frame-foreground, var(--ar-code-title-color));
  --_ar-frame-screen: var(--ar-frame-screen-color, var(--ar-code-bg-color));
  --_ar-frame-ink: var(--ar-code-fg-color);
}
/* chrome="light" | "dark": the fixed palettes, whatever the theme (a terminal's screen with them) */
.ar-frame.ar-frame-light { --_ar-frame-color: var(--ar-frame-light-color); --_ar-frame-foreground: var(--ar-frame-light-foreground); }
.ar-frame.ar-frame-dark { --_ar-frame-color: var(--ar-frame-dark-color); --_ar-frame-foreground: var(--ar-frame-dark-foreground); }
.ar-frame-terminal.ar-frame-light { --_ar-frame-screen: #f7f8fa; --_ar-frame-ink: #1f2328; }
.ar-frame-terminal.ar-frame-dark { --_ar-frame-screen: #15161a; --_ar-frame-ink: #e4e6eb; }
.ar-frame {
  --_ar-frame-field: var(--ar-frame-field-color, color-mix(in srgb, var(--_ar-frame-foreground) 11%, transparent));
  --_ar-frame-edge: var(--ar-frame-edge-color, color-mix(in srgb, var(--_ar-frame-foreground) 16%, transparent));
}

/* ---- its size. No size of its own (as an Img): it fills the box it is given, zero specificity
   (a class on it wins), and is a size container, so that what it draws is measured on that box.
   What it draws there keeps its shape, as large as fits, centred (as a Snippet's window): a
   device its own; a window a screen of --ar-frame-aspect (16:10, a laptop's screen and most
   screenshots') under its bar, so that a screenshot of that shape is shown whole, and a longer
   one from its top. Where the box has no height to give (a plain block), the shape sets it, as
   wide as the block. --_ar-frame-w, the device's (the screen's, for a window) width, is what a
   device's every part is a fraction of; --_ar-frame-u, a window's unit, a pixel at full size,
   down to .7 of one in a small box (its bar, its lights, its address are so many of it: its
   address never smaller than --ar-frame-min-text) */
@property --_ar-frame-w { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_ar-frame-u { syntax: '<length>'; inherits: true; initial-value: 1px; }
:where(.ar-frame) {
  position: relative; box-sizing: border-box;
  flex: 1 1 0; width: 100%; height: 100%; min-width: 0; min-height: 0;
  aspect-ratio: var(--_ar-frame-ratio);
}
.ar-frame {
  container-type: size;
  display: flex; align-items: center; justify-content: center;
  --_ar-frame-aspect: var(--ar-frame-aspect, 16 / 10);
  --_ar-frame-ratio: 16 / 11.2;
}
.ar-frame-phone { --_ar-frame-ratio: .4931; }     /* 428 × 868, devices.css's iPhone 14 Pro */
.ar-frame-tablet { --_ar-frame-ratio: .7198; }    /* 560 × 778, its iPad Pro */
.ar-frame-laptop { --_ar-frame-ratio: 1.7584; }   /* 740 × 421, its MacBook Pro (lid and base) */
.ar-frame-desktop { --_ar-frame-ratio: 1.3187; }  /* a 16:9 screen, its chin and its stand */
.ar-frame-watch { --_ar-frame-ratio: .5618; }     /* a 45 mm case and its band */
.ar-frame-shell {
  position: relative; box-sizing: border-box;
  display: flex; flex-direction: column; align-items: center;
  --_ar-frame-u: clamp(.7px, min(100cqw, 160cqh) / 1400, 1px);
  --_ar-frame-w: min(100cqw, 100cqh * (var(--_ar-frame-ratio)));
  width: var(--_ar-frame-w); height: calc(var(--_ar-frame-w) / (var(--_ar-frame-ratio)));
}
/* a window: its screen's shape under its bar (--_ar-frame-bar: 72 units for a browser, 64 for
   the others) */
.ar-frame-family-window > .ar-frame-shell {
  --_ar-frame-bar: calc(var(--_ar-frame-u) * 64);
  --_ar-frame-w: max(0px, min(100cqw, (100cqh - var(--_ar-frame-bar)) * (var(--_ar-frame-aspect))));
  height: calc(var(--_ar-frame-w) / (var(--_ar-frame-aspect)) + var(--_ar-frame-bar));
}
.ar-frame-browser > .ar-frame-shell { --_ar-frame-bar: calc(var(--_ar-frame-u) * 72); }
.ar-frame-lid {
  position: relative; box-sizing: border-box;
  display: flex; flex-direction: column;
  width: 100%; flex: 1 1 0; min-height: 0;
  background: var(--_ar-frame-color);
  box-shadow: 0 0 0 1px var(--_ar-frame-edge), var(--_ar-frame-elevation);
}
/* the screen: a column, as a zone (grow on a child fills the rest), its corners its own */
.ar-frame-screen {
  position: relative; box-sizing: border-box;
  display: flex; flex-direction: column;
  flex: 1 1 0; min-height: 0; overflow: hidden;
  padding: var(--ar-frame-pad);
  background: var(--_ar-frame-screen); color: var(--_ar-frame-ink);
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

/* ---- windows: a bar, then the screen. The bar: the lights at its start, the address or the
   title after them. The address field takes all the room after the lights (an address cut short
   hides what the slide is about: its end); a title is centred on the window (its end padded as
   wide as the lights) */
/* its corners the theme's (the large step), never rounder than 40 units: a small window's corners
   no rounder than a large one's would look at its size */
.ar-frame-family-window .ar-frame-lid { border-radius: min(var(--_ar-frame-radius), calc(var(--_ar-frame-u) * 40)); overflow: hidden; }
.ar-frame-bar {
  flex: none; box-sizing: border-box;
  display: grid; grid-template-columns: max-content minmax(0, 1fr); align-items: center;
  column-gap: calc(var(--_ar-frame-u) * 16);
  height: var(--_ar-frame-bar); padding: 0 calc(var(--_ar-frame-u) * 26);
  background: var(--_ar-frame-color); color: var(--_ar-frame-foreground);
  font: 500 max(var(--_ar-frame-min-text), calc(var(--_ar-frame-u) * 28)) / 1.2 var(--_ar-frame-font);
  box-shadow: 0 1px 0 var(--_ar-frame-edge);
  position: relative; z-index: 1;
}
.ar-frame-controls { display: flex; align-items: center; gap: calc(var(--_ar-frame-u) * 22); min-width: 0; }
.ar-frame-lights { display: flex; gap: calc(var(--_ar-frame-u) * 12); flex: none; }
.ar-frame-lights i { width: calc(var(--_ar-frame-u) * 22); height: calc(var(--_ar-frame-u) * 22); border-radius: 50%; background: var(--_ar-frame-l1); }
.ar-frame-lights i:nth-child(2) { background: var(--_ar-frame-l2); }
.ar-frame-lights i:nth-child(3) { background: var(--_ar-frame-l3); }
.ar-frame-url, .ar-frame-name { grid-column: 2; min-width: 0; }
.ar-frame-name { text-align: center; padding-inline-end: calc(var(--_ar-frame-u) * 90); }
.ar-frame-url {
  display: flex; align-items: center; justify-content: center; gap: .45em;
  box-sizing: border-box; width: 100%; height: max(calc(var(--_ar-frame-min-text) * 1.5), calc(var(--_ar-frame-u) * 46));
  padding: 0 .8em; border-radius: min(var(--_ar-radius-md), calc(var(--_ar-frame-u) * 23));
  background: var(--_ar-frame-field);
}
.ar-frame-url-text, .ar-frame-name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.ar-frame-url-text :is(b, strong, mark) { font-weight: 700; color: var(--_ar-frame-ink-strong, inherit); }
.ar-frame-url-text mark { background: color-mix(in srgb, var(--ar-accent-color) 22%, transparent); color: inherit; border-radius: .2em; padding: 0 .15em; }
.ar-frame-name { font-weight: 600; }
.ar-frame-nav, .ar-frame-lock { flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.ar-frame-nav { width: calc(var(--_ar-frame-u) * 46); height: calc(var(--_ar-frame-u) * 18); opacity: .65; }
.ar-frame-lock { width: .55em; height: .65em; opacity: .7; }
/* a terminal: the code window's text, mono, its size the window's (32 units: 32px in a window
   the slide's width, 22px in a small one), its lines wrapped as a terminal wraps them */
.ar-frame-terminal .ar-frame-screen { font-family: var(--ar-font-mono); font-size: calc(var(--_ar-frame-u) * 32); line-height: 1.45; }
.ar-frame-terminal .ar-frame-screen :is(pre, code) { margin: 0; font: inherit; background: none; padding: 0; color: inherit; white-space: pre-wrap; overflow-wrap: anywhere; }

/* ---- devices: a bezel (the lid) with the screen in it, its corners the device's own; parts of
   it fractions of its width (devices.css's measures over its width) */
.ar-frame-phone .ar-frame-lid { padding: calc(var(--_ar-frame-w) * .044); border-radius: calc(var(--_ar-frame-w) * .159); }
.ar-frame-phone .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * .115); }
.ar-frame-island {
  position: absolute; z-index: 2; left: 50%; top: calc(var(--_ar-frame-w) * .068);
  width: calc(var(--_ar-frame-w) * .28); height: calc(var(--_ar-frame-w) * .082);
  translate: -50% 0; border-radius: calc(var(--_ar-frame-w) * .05);
  background: var(--_ar-frame-color);
}
.ar-frame-tablet .ar-frame-lid { padding: calc(var(--_ar-frame-w) * .048); border-radius: calc(var(--_ar-frame-w) * .064); }
.ar-frame-tablet .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * .02); }
.ar-frame-camera {
  position: absolute; z-index: 2; left: 50%; top: calc(var(--_ar-frame-w) * .019);
  width: calc(var(--_ar-frame-w) * .011); aspect-ratio: 1; translate: -50% 0; border-radius: 50%;
  background: color-mix(in srgb, var(--_ar-frame-foreground) 35%, var(--_ar-frame-color));
}
/* a laptop: the lid (.835 of its width; its screen 16:10) on its base */
.ar-frame-laptop .ar-frame-lid {
  width: 83.5%;
  padding: calc(var(--_ar-frame-w) * .0122) calc(var(--_ar-frame-w) * .0122) calc(var(--_ar-frame-w) * .031);
  border-radius: calc(var(--_ar-frame-w) * .027) calc(var(--_ar-frame-w) * .027) 0 0;
}
.ar-frame-laptop .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * .008) calc(var(--_ar-frame-w) * .008) 0 0; }
.ar-frame-laptop .ar-frame-camera { top: calc(var(--_ar-frame-w) * .004); width: calc(var(--_ar-frame-w) * .006); }
.ar-frame-base {
  position: relative; flex: none; width: 100%; height: calc(var(--_ar-frame-w) * .028);
  margin-top: calc(var(--_ar-frame-w) * -.004);
  border-radius: calc(var(--_ar-frame-w) * .003) calc(var(--_ar-frame-w) * .003) calc(var(--_ar-frame-w) * .016) calc(var(--_ar-frame-w) * .016);
  background: color-mix(in srgb, var(--_ar-frame-color) 88%, var(--_ar-frame-foreground));
  box-shadow: 0 0 0 1px var(--_ar-frame-edge), var(--_ar-frame-elevation);
}
/* the notch to open it, in the base's middle */
.ar-frame-base::after {
  content: ""; position: absolute; left: 50%; top: 0; translate: -50% 0;
  width: 16%; height: 40%; border-radius: 0 0 calc(var(--_ar-frame-w) * .01) calc(var(--_ar-frame-w) * .01);
  background: color-mix(in srgb, var(--_ar-frame-foreground) 18%, var(--_ar-frame-color));
}
/* a desktop screen: the monitor (a 16:9 screen, a chin), its stand */
.ar-frame-desktop .ar-frame-lid {
  padding: calc(var(--_ar-frame-w) * .018) calc(var(--_ar-frame-w) * .018) calc(var(--_ar-frame-w) * .06);
  border-radius: calc(var(--_ar-frame-w) * .018);
}
.ar-frame-desktop .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * .004); }
.ar-frame-stand { flex: none; display: flex; flex-direction: column; align-items: center; width: 100%; }
.ar-frame-stand::before { content: ""; width: 14%; height: calc(var(--_ar-frame-w) * .12); background: color-mix(in srgb, var(--_ar-frame-color) 85%, var(--_ar-frame-foreground)); }
.ar-frame-stand i { width: 30%; height: calc(var(--_ar-frame-w) * .018); border-radius: calc(var(--_ar-frame-w) * .009) calc(var(--_ar-frame-w) * .009) calc(var(--_ar-frame-w) * .004) calc(var(--_ar-frame-w) * .004); background: var(--_ar-frame-color); box-shadow: var(--_ar-frame-elevation); }
/* a watch: its case between the two halves of its band */
.ar-frame-watch .ar-frame-lid { flex: none; height: calc(var(--_ar-frame-w) * 1.18); padding: calc(var(--_ar-frame-w) * .07); border-radius: calc(var(--_ar-frame-w) * .24); }
.ar-frame-watch .ar-frame-screen { border-radius: calc(var(--_ar-frame-w) * .17); }
.ar-frame-band { flex: 1 1 0; width: 70%; background: color-mix(in srgb, var(--_ar-frame-color) 80%, var(--_ar-frame-foreground)); }
.ar-frame-band:first-child { border-radius: calc(var(--_ar-frame-w) * .1) calc(var(--_ar-frame-w) * .1) 0 0; margin-bottom: calc(var(--_ar-frame-w) * -.02); }
.ar-frame-band:last-child { border-radius: 0 0 calc(var(--_ar-frame-w) * .1) calc(var(--_ar-frame-w) * .1); margin-top: calc(var(--_ar-frame-w) * -.02); }

/* ---- look="real" (BOARD ONLY, decision 2A): the libraries' look as it is, fixed colours.
   Windows: macOS's lights and bar, a white field, a lock, the arrows (Magic UI's Safari,
   browser-window). Devices: a black glass panel in a metal ring (devices.css): silver with
   chrome="light", the darker metal otherwise */
.ar-frame-look-real {
  --_ar-frame-l1: #ff5f57; --_ar-frame-l2: #febc2e; --_ar-frame-l3: #28c840;
  --_ar-frame-metal: #76726f; --_ar-frame-metal-hi: #a9a5a2;
}
.ar-frame-look-real.ar-frame-light { --_ar-frame-metal: #c9cbce; --_ar-frame-metal-hi: #f4f5f6; }
.ar-frame-look-real.ar-frame-family-window .ar-frame-lid { border-radius: calc(var(--_ar-frame-u) * 14); box-shadow: 0 0 0 1px rgb(0 0 0 / .22), 0 22px 50px -12px rgb(0 0 0 / .45); }
.ar-frame-look-real.ar-frame-family-window .ar-frame-bar { background: linear-gradient(#ebebeb, #d5d5d5); color: #4a4a4a; box-shadow: 0 1px 0 rgb(0 0 0 / .18); }
.ar-frame-look-real.ar-frame-family-window .ar-frame-url { background: #fff; color: #333; box-shadow: 0 0 0 1px rgb(0 0 0 / .08); }
.ar-frame-look-real.ar-frame-family-window.ar-frame-dark .ar-frame-bar { background: linear-gradient(#3d3d40, #2c2c2f); color: #d9d9db; box-shadow: 0 1px 0 rgb(0 0 0 / .5); }
.ar-frame-look-real.ar-frame-family-window.ar-frame-dark .ar-frame-url { background: #1d1d1f; color: #e3e3e5; box-shadow: 0 0 0 1px rgb(255 255 255 / .08); }
.ar-frame-look-real.ar-frame-terminal:not(.ar-frame-light) .ar-frame-bar { background: linear-gradient(#3d3d40, #2c2c2f); color: #d9d9db; }
.ar-frame-look-real.ar-frame-terminal:not(.ar-frame-light) { --_ar-frame-screen: #1e1e1e; --_ar-frame-ink: #f2f2f2; }
.ar-frame-look-real.ar-frame-family-device .ar-frame-lid,
.ar-frame-look-real.ar-frame-family-device .ar-frame-island { background: #0b0b0c; }
.ar-frame-look-real.ar-frame-family-device .ar-frame-lid {
  box-shadow: inset 0 0 0 calc(var(--_ar-frame-w) * .004) color-mix(in srgb, var(--_ar-frame-metal) 70%, #000),
              inset 0 0 calc(var(--_ar-frame-w) * .006) calc(var(--_ar-frame-w) * .01) var(--_ar-frame-metal-hi),
              inset 0 0 0 calc(var(--_ar-frame-w) * .014) var(--_ar-frame-metal),
              0 24px 50px -16px rgb(0 0 0 / .5);
}
.ar-frame-look-real.ar-frame-laptop .ar-frame-lid,
.ar-frame-look-real.ar-frame-desktop .ar-frame-lid { box-shadow: inset 0 0 0 calc(var(--_ar-frame-w) * .0027) var(--_ar-frame-metal), 0 20px 40px -18px rgb(0 0 0 / .5); }
.ar-frame-look-real.ar-frame-desktop .ar-frame-lid { background: linear-gradient(#0b0b0c 0 88%, var(--_ar-frame-metal) 88%); }
/* the island's lens and a tablet's camera: devices.css's lens */
.ar-frame-look-real .ar-frame-island::after, .ar-frame-look-real .ar-frame-camera {
  background: radial-gradient(farthest-corner at 20% 20%, #6074bf 0, transparent 40%),
              radial-gradient(farthest-corner at 80% 80%, #513785 0, #24555e 20%, transparent 50%), #111;
}
.ar-frame-look-real .ar-frame-island::after {
  content: ""; position: absolute; top: 50%; right: 14%; translate: 0 -50%;
  width: 22%; aspect-ratio: 1; border-radius: 50%;
}
/* the side buttons of a phone (devices.css): volume at the left, power at the right */
.ar-frame-look-real.ar-frame-phone .ar-frame-shell::before,
.ar-frame-look-real.ar-frame-phone .ar-frame-shell::after {
  content: ""; position: absolute; width: calc(var(--_ar-frame-w) * .008); border-radius: 2px; background: var(--_ar-frame-metal);
}
.ar-frame-look-real.ar-frame-phone .ar-frame-shell::before { left: calc(var(--_ar-frame-w) * -.007); top: 22%; height: 7%; box-shadow: 0 calc(var(--_ar-frame-w) * .2) var(--_ar-frame-metal); }
.ar-frame-look-real.ar-frame-phone .ar-frame-shell::after { right: calc(var(--_ar-frame-w) * -.007); top: 27%; height: 11%; }
.ar-frame-look-real .ar-frame-base {
  background: radial-gradient(circle at center, var(--_ar-frame-metal-hi) 80%, var(--_ar-frame-metal) 100%);
  box-shadow: inset 0 calc(var(--_ar-frame-w) * -.003) calc(var(--_ar-frame-w) * .01) rgb(0 0 0 / .35), 0 18px 30px -16px rgb(0 0 0 / .55);
}
.ar-frame-look-real .ar-frame-base::after { background: var(--_ar-frame-metal); }
.ar-frame-look-real .ar-frame-stand::before { background: linear-gradient(90deg, var(--_ar-frame-metal), var(--_ar-frame-metal-hi), var(--_ar-frame-metal)); }
.ar-frame-look-real .ar-frame-stand i { background: var(--_ar-frame-metal-hi); }
.ar-frame-look-real .ar-frame-band { background: var(--_ar-frame-metal); }
</style>
