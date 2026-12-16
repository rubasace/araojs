<!-- Qr, issue #142: what it is, in real slides. A closing slide in the default look; its tile, drawn
     only where it is needed or asked for; the presets,
     blocks of tokens to paste; a logo of each kind on its plate; a dark theme; the shape props, a
     default a theme's token overrides; the lint on a bad code; its props and tokens. The theme: the
     bar at the top right, or t: every slide is drawn again in it (the dark theme's slide wears
     dark whatever the board wears). Its codes are decoded, and their ink measured against their
     tile, on every slide in every theme by scripts/qr-board-check.mjs; every look of it, in every
     theme, by scripts/qr-scan.mjs on /qrscan; the lint's fixture is /qrlint. -->
<template lang="pug">
Deck(:themes="THEMES")
  ProgressBar
  SlideNumber
  ThemeBar
  template(#footer)
    span Qr · issue #142

  //- ---------------------------------------------------------------- the cover
  Slide(layout="split" layout-columns="1fr auto")
    h1 Qr: a QR code, in the core
    div.middle
      p.kicker Issue #142
      p For a closing slide or a link: dark on light in every theme, its look all tokens, a logo on a plate, and a lint that says when a camera may not read it.
      p.muted.text-sm The theme: the bar at the top right, or #[kbd t]. Every slide is drawn again in it.
    div.middle
      Qr.elevated(:value="SHORT" logo="qr/arao.svg" style="--ar-qr-size: 11em")

  //- ---------------------------------------------------------------- a closing slide, as it comes
  Slide(layout="split" layout-columns="1fr auto")
    .middle.qb-closing-words
      h1 Thank you
      p.kicker Scan for the slides
      p.text-lg rubasace.github.io/araojs
      p.muted Ana García · @anagarcia
    .middle
      Qr(:value="SHORT" logo="qr/arao.svg" style="--ar-qr-size: 15em")
    Notes The default look, nothing set: Qr(value logo), sized 15em in its own style. The split layout places it.

  //- ---------------------------------------------------------------- the tile
  Slide.qb-board(:footer="false")
    h2 Its tile: only where it is needed or asked for
    h3 In a light theme the code sits on the slide; raised, on a card's surface. In a dark theme its tile is the light a camera needs.
    .qb-tiles
      figure
        Qr(:value="SHORT" logo="qr/arao.svg")
        figcaption
          b Nothing set
          pre.qb-code Qr(value="…")
          p.qb-line(data-ar-wrap-ok)
            span.qb-light No tile: the code on the slide, the slide's colour its quiet zone.
            span.qb-darkish A dark theme: the theme's text colour its tile, its background the ink.
      figure
        Qr.elevated(:value="SHORT" logo="qr/arao.svg")
        figcaption
          b Raised: Qr.elevated
          pre.qb-code Qr.elevated(value="…")
          p.qb-line(data-ar-wrap-ok)
            span.qb-light A card's surface: a card's fill (a tint of the ink), its edge and the theme's shadow.
            span.qb-darkish The light tile, raised by the theme's shadow.
      figure
        Qr(:value="SHORT" logo="qr/arao.svg" style="--ar-qr-bg-color: #fff")
        figcaption
          b A tile a token paints
          pre.qb-code .ar-qr { --ar-qr-bg-color: #fff; }
          p.qb-line(data-ar-wrap-ok)
            span.qb-light Close to the slide's colour: a card's edge round it, so it reads as a surface.
            span.qb-darkish Far from the slide's colour: no edge needed.

  //- ---------------------------------------------------------------- the presets
  Slide.qb-board(:footer="false")
    h2 The presets: blocks of tokens to paste
    h3 Not an API: a theme writes one once ([data-theme="x"] .ar-qr), or a deck in its CSS. The default needs nothing.
    .qb-presets
      .qb-preset(v-for="v in PRESETS" :key="v.key")
        Qr(:class="v.key === 'accent' ? 'qb-accent' : undefined" :style="v.key === 'accent' ? undefined : styleOf(v)" :value="SHORT" logo="qr/arao.svg" :data-qb-expect="v.key === 'squircle' ? 'fragile' : undefined")
        div
          b {{ v.name }}
          pre.qb-code {{ v.key === 'accent' ? ACCENT_CSS : cssOf(v) }}
          p.qb-note.qb-warn(v-if="v.key === 'squircle'" data-ar-wrap-ok) Fragile: its squircle eyes are missed at slide sizes (no read at 210–260px in some themes; jsQR 8 of 12 at 400px).
          p.qb-note(v-if="v.key === 'accent'" data-ar-wrap-ok) For a light theme: in a dark one the accent is light on the tile. Here: #[span.qb-light on]#[span.qb-darkish off, a dark theme].

  //- ---------------------------------------------------------------- the logo
  Slide.qb-board(:footer="false")
    h2 A logo on its plate
    h3 Qr(logo="…") or its #logo template. Every module within a module of the plate left out whole; the picture contained or covering it, clipped to its shape; the error correction pays.
    .qb-kinds
      .qb-kind-col(v-for="k in KINDS" :key="k.key")
        b {{ k.name }}
        //- the picture as it comes, on a checkerboard (what is transparent shows), then on its plate
        .qb-kind-src
          Img(:file="k.logo" fit="contain" :alt="k.name")
        //- a theme of its own: its tokens on the box ([data-theme] sets them on any element), painted
        //- in its colours, whatever the board wears
        .qb-kind(:data-theme="k.theme" :class="{ 'qb-kind-themed': k.theme }")
          Qr(:style="styleOf(k)" :value="SHORT" :logo="k.logo")
        pre.qb-code {{ k.tokens.length ? k.tokens.map(([t, x]) => `${t}: ${x}`).join('\n') : k.theme ? `theme: ${k.theme}\nnothing to set` : 'nothing to set' }}
        p.qb-line(data-ar-wrap-ok) {{ k.from }}

  //- ---------------------------------------------------------------- a dark theme
  Slide.qb-board(:footer="false" data-theme="dark")
    h2 In a dark theme
    h3 This slide wears dark, whatever the board wears. A camera reads dark on light: unset, the tile is the theme's text colour and the ink its background.
    .qb-dark
      figure.qb-dark-one
        Qr(:value="SHORT" logo="qr/arao.svg")
        figcaption
          b The theme's two colours, swapped
          pre.qb-code Qr(value="…" logo="logo.svg")
          p.qb-line(data-ar-wrap-ok) The default: nothing to set, in every dark theme.
      figure.qb-dark-one
        Qr.elevated(:value="SHORT" logo="qr/arao.svg" style="--ar-qr-bg-color: #fff")
        figcaption
          b A white tile, raised: Qr.elevated
          pre.qb-code {{ ELEVATED_CODE }}
          p.qb-line(data-ar-wrap-ok) The tile is the surface, its shadow the theme's; the ink, unset, the darker colour of the two.

  //- ---------------------------------------------------------------- the shape props
  Slide.qb-board(:footer="false")
    h2 Shapes: a prop for the default, a token wins
    h3 A spring deck draws its codes in leaves with props; a conference's theme sets its own shapes with tokens, and they win.
    .qb-shapes
      figure
        Qr(:value="SHORT" logo="qr/arao.svg")
        figcaption
          b Nothing set
          pre.qb-code Qr(value="…")
          p.qb-line(data-ar-wrap-ok) R's shapes: rounded.
      figure
        Qr(:value="SHORT" logo="qr/arao.svg" module="dots" eye-outer="leaf" eye-inner="leaf")
        figcaption
          b The deck's props
          pre.qb-code {{ SPRING_CODE }}
          p.qb-line(data-ar-wrap-ok) Defaults: its shapes unless a token says others.
      figure.qb-conference
        Qr(:value="SHORT" logo="qr/arao.svg" module="dots" eye-outer="leaf" eye-inner="leaf")
        figcaption
          b A theme's tokens win
          pre.qb-code {{ CONFERENCE_CODE }}
          p.qb-line(data-ar-wrap-ok) The same Qr, its props unchanged, in the theme's shapes (here the rule is on a box round it).
    p.qb-rule(data-ar-wrap-ok) #[b Content props] (value, logo, ecc, label) say what it says: no token changes them. #[b Look props] (module, eye-outer, eye-inner) are defaults: a token wins. #[b No placement prop]: the layout places it.

  //- ---------------------------------------------------------------- the lint
  Slide.qb-board(:footer="false")
    h2 Readability, linted as the slide is made
    h3 From tokens and geometry, no decoding: the console, the export, and --strict-layout fails on it.
    .qb-lint
      div
        Findings
          ClosingScene(:qr-style="styleOf(BAD)" logo="qr/arao.svg" unreadable)
      .qb-lint-rules
        table.compact
          thead
            tr
              th Rule
              th Says so when
          tbody
            tr(v-for="r in LINT_RULES" :key="r[0]")
              td: b {{ r[0] }}
              td {{ r[1] }}
        pre.qb-code {{ checkDeckCode }}
        p.qb-note(data-ar-wrap-ok) check-deck decodes every QR it shows with jsQR (a development dependency, never in the bundle) and lists those that do not read, or read as another value.

  //- ---------------------------------------------------------------- props and tokens
  Slide.qb-board(:footer="false")
    h2 Its props and tokens
    h3 Core: registered with the rest; its code (encoder, geometry, lint rules) a chunk of its own, fetched when a slide shows a QR.
    .qb-api
      div
        table.compact
          thead
            tr
              th Prop
              th What it is
          tbody
            tr(v-for="p in PROPS" :key="p[0]")
              td: code {{ p[0] }}
              td {{ p[1] }}
        p.qb-note(data-ar-wrap-ok) Content props win; look props are the shape tokens' defaults (a token, then the prop, then rounded); a word that names no shape falls back, with a warning in development. A deck without a QR: +1.0 KB of JS, +2.6 KB of CSS; the chunk, 28.7 KB (11.2 KB gzip), never fetched.
      table.compact(v-for="(half, i) in tokenHalves" :key="i")
        thead
          tr
            th Token
            th Unset
        tbody
          tr(v-for="t in half" :key="t[0]")
            td: code {{ t[0] }}
            td {{ t[1] }}
</template>

<script setup>
import { ProgressBar, SlideNumber } from 'araojs'
import ClosingScene from './qr-board/ClosingScene.vue'
import Findings from './qr-board/Findings.vue'
import ThemeBar from './qr-board/ThemeBar.vue'
import { BAD, INNERS, KINDS, LOOKS, MODULES, OUTERS, SHORT, THEMES, cssOf, styleOf } from './qr-board/variants'

// the presets: every look but the default
const PRESETS = LOOKS.filter((v) => v.key !== 'default')
const ACCENT_CSS = `/* a light theme's, under its [data-theme] */
[data-theme="meridian"] .ar-qr {
  --ar-qr-eye-inner-color: var(--ar-accent-color);
}`

const ELEVATED_CODE = `Qr.elevated(value="…" logo="logo.svg")

.ar-qr.elevated { --ar-qr-bg-color: #fff; }`
const SPRING_CODE = `Qr(value="…" module="dots"
  eye-outer="leaf" eye-inner="leaf")`
const CONFERENCE_CODE = `[data-theme="conference"] .ar-qr {
  --ar-qr-module: square;
  --ar-qr-eye-outer: square;
  --ar-qr-eye-inner: square;
}`

const checkDeckCode = `$ node check-deck.mjs …/qrlint --strict-layout
QR warnings (…) (2):
  deck "QrLint", slide 2 "A bad QR": a Qr ("rubasace.github.io/
    araojs/") in the body has its modules at 2.1:1 on its
    tile …; has 2 modules of quiet zone …; has a logo plate
    and knock-out that cost one block 12 codewords, past
    the 5 a logo may …
QR codes decoded (jsQR, as drawn on the page):
  2 of 3 read as their value
QR codes that do not decode (…) (1):
  slide 2, QR 1 ("https://rubasace.github.io/araojs/",
    630px): no code found`

const LINT_RULES = [
  ['contrast', `the modules, the gradient's edge or the eyes under 4.5:1 on the tile; or light on dark`],
  ['quiet zone', '--ar-qr-quiet-zone under 4 modules, the standard\'s'],
  ['module size', 'a module under 4px on the 1920×1080 canvas'],
  ['shapes', 'dots under 6px a module; sound or bars eyes (jsQR misses them)'],
  ['logo', 'the plate and its knock-out past two thirds of what a block mends, or over a finder'],
  ['too long', 'no code: the value too long for a QR code'],
]

const PROPS = [
  ['value', 'what the code says: an address, any text'],
  ['logo', 'a logo on a plate: a file of the images folder, or a URL'],
  ['#logo', 'or anything in this template: an Icon'],
  ['ecc', 'L · M · Q · H: M; Q with a logo, raised where it fits'],
  ['label', 'its name for a screen reader: its value'],
  ['module', `the modules' shape: ${MODULES.join(' · ')}`],
  ['eye-outer', `the eyes' outer part: ${OUTERS.join(' · ')}`],
  ['eye-inner', `their inner part: ${INNERS.join(' · ')}`],
]

const TOKENS = [
  ['--ar-qr-size', '9em: the tile, quiet zone in'],
  ['--ar-qr-color', 'of the slide\'s two colours, the one farther from the tile'],
  ['--ar-qr-bg-color', 'light theme: none (elevated: a card\'s fill); dark: its text colour'],
  ['--ar-qr-border', 'a card\'s edge on a tile near the slide\'s colour'],
  ['--ar-qr-edge-color', 'none (set: a radial gradient)'],
  ['--ar-qr-eye-outer-color', '--ar-qr-color'],
  ['--ar-qr-eye-inner-color', '--ar-qr-eye-outer-color'],
  ['--ar-qr-radius', 'nested round the eyes'],
  ['--ar-qr-quiet-zone', '4 modules'],
  ['--ar-qr-module', 'the module prop, else rounded'],
  ['--ar-qr-eye-outer', 'the eye-outer prop, else rounded'],
  ['--ar-qr-eye-inner', 'the eye-inner prop, else rounded'],
  ['--ar-qr-eye-outer-radius', '2.5 modules (rounded)'],
  ['--ar-qr-eye-inner-radius', '1 module (rounded)'],
  ['--ar-qr-logo-shape', 'rounded · circle · square'],
  ['--ar-qr-logo-radius', '.22 of its side (rounded)'],
  ['--ar-qr-logo-size', 'auto: what the error correction pays for'],
  ['--ar-qr-logo-gap', '1 module of knock-out'],
  ['--ar-qr-logo-background', 'none: the tile through it'],
  ['--ar-qr-logo-border', 'none'],
  ['--ar-qr-logo-padding', '.12 of the plate'],
  ['--ar-qr-logo-fit', 'contain · cover'],
]
const tokenHalves = [TOKENS.slice(0, 11), TOKENS.slice(11)]
</script>

<style>
/* The board's own look, around its codes (never inside a Scene: what is set here on an element that
   holds one would reach its slide) */
.ar-slide.qb-board { padding: 44px 64px 48px; }
.ar-slide.qb-board > .ar-header { margin-bottom: 22px; }
.ar-slide.qb-board .ar-subtitle { font-size: 28px; }
.qb-code {
  margin: 0; padding: 8px 12px; border-radius: 10px; overflow: hidden;
  font: 16px/1.4 var(--ar-font-mono); white-space: pre;
  background: color-mix(in srgb, var(--ar-fg-color) 7%, transparent);
}
.qb-line { margin: 0; font-size: 18px; line-height: 1.3; }
.qb-note { margin: 0; font-size: 18px; line-height: 1.35; color: var(--ar-muted-color); }
.qb-ok { color: var(--ar-success-color); }
.qb-warn { color: var(--ar-warning-color); }
.qb-closing-words h1 { margin: 0 0 .3em; }
.qb-closing-words p { margin: .15em 0; }

/* the tile */
.qb-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 48px; }
.qb-tiles figure { display: grid; justify-items: center; align-content: start; gap: 18px; margin: 0; }
.qb-tiles .ar-qr { --ar-qr-size: 320px; }
.qb-tiles figcaption { display: grid; gap: 8px; justify-self: stretch; font-size: 21px; }

/* the presets */
/* each 260px: the squircle eyes (Sidevoice's) want 5px a module or more, which a decoder reads */
.qb-presets { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 34px 36px; }
.qb-preset { display: flex; gap: 18px; align-items: start; font-size: 20px; }
.qb-preset .ar-qr { --ar-qr-size: 260px; }
.qb-preset > div { display: grid; gap: 8px; min-width: 0; }
.qb-preset .qb-code { font-size: 13px; white-space: pre-wrap; }
/* the accent preset, as a deck writes it: its light themes only */
:is([data-theme="base"], [data-theme="meridian"], [data-theme="folio"]) .qb-accent { --ar-qr-eye-inner-color: var(--ar-accent-color); }
.qb-light { display: none; }
:is([data-theme="base"], [data-theme="meridian"], [data-theme="folio"]) .qb-light { display: inline; }
:is([data-theme="base"], [data-theme="meridian"], [data-theme="folio"]) .qb-darkish { display: none; }

/* the logo */
.qb-kinds { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 22px; align-items: start; }
.qb-kind-col { display: grid; gap: 10px; min-width: 0; font-size: 20px; }
.qb-kind-src {
  display: grid; place-items: center; height: 120px; padding: 10px; border-radius: 12px;
  background: repeating-conic-gradient(color-mix(in srgb, var(--ar-fg-color) 12%, transparent) 0 25%, transparent 0 50%) 0 0 / 20px 20px;
}
.qb-kind-src .ar-img { width: 100%; height: 100%; }
.qb-kind { display: grid; place-items: center; padding: 12px 0; border-radius: 12px; }
.qb-kind .ar-qr { --ar-qr-size: 290px; }
.qb-kind-themed { background: var(--ar-bg-color); color: var(--ar-fg-color); }
.qb-kind-col .qb-code { font-size: 13px; white-space: pre-wrap; }

/* a dark theme: the slide wears it (its colours, painted) */
.ar-slide.qb-board[data-theme] { background-color: var(--ar-bg-color); color: var(--ar-fg-color); }
.qb-dark { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 64px; }
.qb-dark-one { display: flex; gap: 32px; align-items: center; margin: 0; }
.qb-dark-one .ar-qr { --ar-qr-size: 330px; }
.qb-dark-one figcaption { display: grid; gap: 12px; font-size: 22px; min-width: 0; }
.qb-dark-one .qb-code { white-space: pre-wrap; }

/* the shape props */
.qb-shapes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 40px; }
.qb-shapes figure { display: grid; justify-items: center; align-content: start; gap: 14px; margin: 0; }
.qb-shapes .ar-qr { --ar-qr-size: 300px; }
.qb-shapes figcaption { display: grid; gap: 8px; justify-self: stretch; font-size: 21px; }
/* what a conference's theme writes under its [data-theme]: here on a box */
.qb-conference .ar-qr { --ar-qr-module: square; --ar-qr-eye-outer: square; --ar-qr-eye-inner: square; }
.qb-rule { margin: 26px 0 0; font-size: 22px; line-height: 1.35; }

/* the lint */
.qb-lint { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 36px; align-items: start; }
.qb-findings { display: grid; gap: 10px; }
.qb-findings-list { margin: 0; padding-left: 1.1em; font-size: 16px; line-height: 1.28; }
.qb-findings-list li { margin: .25em 0; }
.qb-lint-rules { display: grid; gap: 14px; font-size: 19px; }
.qb-lint-rules table { font-size: 19px; }
.qb-lint-rules .qb-code { font-size: 14px; }

/* props and tokens */
.qb-api { display: grid; grid-template-columns: 1.15fr 1fr 1fr; gap: 28px; align-items: start; font-size: 17px; }
.qb-api table { font-size: 17px; }
.qb-api > div { display: grid; gap: 14px; }
</style>
