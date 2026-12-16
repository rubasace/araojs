<!-- The A/B board of issue #142: a QR code in Arao's core (components/Qr.vue, a prototype),
     Sidevoice's QR ported, its evaluated looks as token presets and every control a token. One
     slide per decision, its options side by side, each labelled and drawn in a real slide
     (qr-board/ClosingScene.vue: a closing slide, "Scan for the slides"), with a one-line
     recommendation under each and its status pinned to its corner (qr-board/Option.vue: Decided,
     the owner's call; Recommended, this board's pick); then the shapes, the tokens, the lint and
     what two decoders read of every option in every theme (scripts/qr-scan.mjs, its summary in
     qr-board/scan.json). The theme: the bar at the top right, or t. Every option is drawn again
     in it. Nothing here is merged. -->
<template lang="pug">
Deck(:themes="THEMES")
  ProgressBar
  SlideNumber
  ThemeBar
  template(#footer)
    span QR code · issue #142 · A/B board

  //- ---------------------------------------------------------------- cover and summary
  Slide(layout="split" layout-columns="1fr auto")
    h1 A QR code, in the core
    div.middle
      p.kicker Issue #142 · a core component, a prototype
      p The QR of Sidevoice's design system, ported: every control a token, a logo on a plate, and a lint that says when a camera may not read it.
      p.muted.text-sm The theme: the bar at the top right, or #[kbd t]. Every option is drawn again in it.
    div.middle
      Qr.elevated(:value="SHORT" logo="qr/arao.svg" style="--ar-qr-size: 11em")

  Slide.qb-board(:footer="false")
    h2 The decisions, at a glance
    table.compact.qb-summary
      thead
        tr
          th #
          th Decision
          th Options
          th Status
      tbody
        tr(v-for="d in summaryRows" :key="d.n")
          td {{ d.n }}
          td {{ d.what }}
          td.muted {{ d.options }}
          td
            b(:class="d.decided ? 'qb-is-decided' : 'qb-is-recommended'") {{ d.decided ? 'Decided' : 'Recommended' }}
            span.qb-pick {{ d.pick }}
    p.qb-note Source: sidevoice-web, main at e140d204 (2026-12-16; its QR last changed in 2faf04b6): QrCode.tsx, qr-symbol.tsx, qr-eyes.ts, ui/lab/qr-eye-shapes.ts, QrCodeLab.tsx, design-system/qr-editor.ts. Encoder: uqr 0.1.3 (MIT, Nayuki's qrcodegen), as Sidevoice. Decoders, development only: jsQR {{ scan.decoders?.jsqr }} (Apache-2.0) and paulmillr's qr {{ scan.decoders?.paulmillr }} (MIT or Apache-2.0).

  //- ---------------------------------------------------------------- 1 · the API
  Slide.qb-board(:footer="false")
    h2 1 · The API: props say what it says, tokens what it looks like
    h3 A closed option of one component is a prop; a class only for a modifier that works on any element; values are tokens.
    .qb-options(style="--qb-rows: 3")
      Option(letter="1" title="Props: what the code says" status="decided")
        pre.qb-code {{ apiCode.props }}
        p.qb-line(data-ar-wrap-ok) value, logo, ecc and label, and a #logo template. No look or size prop: a theme cannot set a prop.
      Option(letter="2" title="Tokens: what it looks like" status="decided")
        pre.qb-code {{ apiCode.tokens }}
        p.qb-line(data-ar-wrap-ok) Set once by a theme or the deck's CSS; one code by its style or a class of the deck's. Shapes are words, read by script.
      Option(letter="3" title="Modifiers: any element's" status="decided")
        pre.qb-code {{ apiCode.modifiers }}
        p.qb-line(data-ar-wrap-ok) .elevated raises the tile as any surface (its shadow, --ar-elevation). Presets are token blocks to paste, not classes.
    p.qb-rec
      b.qb-rec-label In short
      span Core, not an addon: registered with the rest, its encoder a chunk of its own, fetched when a QR is drawn (13).

  //- ---------------------------------------------------------------- 2 · the looks
  Slide.qb-board(:footer="false")
    h2 2 · The looks: Sidevoice's, as token presets
    h3 Each a block of tokens, in a closing slide. Reads: jsQR · paulmillr, 4 codes × 3 ways × 7 themes.
    .qb-options.qb-four(style="--qb-rows: 4")
      Option(v-for="v in LOOKS" :key="v.key" :letter="v.letter" :title="v.name" :status="v.key === 'default' ? 'recommended' : undefined")
        ClosingScene(:qr-style="styleOf(v)")
        Reads(:of="v.key")
        p.qb-line(data-ar-wrap-ok) {{ LOOK_REC[v.key] }}
      .qb-verdict(style="grid-row: span 4" data-ar-wrap-ok)
        b.qb-rec-label Pick R
        p The default every decoder reads in every theme.
        p Keep squircle, gradient, dots and classic as presets to paste (next slide).
        p Drop pill.

  Slide.qb-board(:footer="false")
    h2 2 · The presets, to paste
    h3 Not an API: what a theme writes once ([data-theme="x"] .ar-qr) or a deck in its CSS. The default needs nothing.
    .qb-presets
      .qb-preset(v-for="v in LOOKS.slice(1)" :key="v.key")
        Qr(:style="styleOf(v)" :value="SHORT" logo="qr/arao.svg")
        div
          b {{ v.letter }} · {{ v.name }}
          pre.qb-code {{ cssOf(v) }}

  //- ---------------------------------------------------------------- 3 · the plate
  Slide.qb-board(:footer="false")
    h2 3 · The logo sits on a plate: its shape
    h3 --ar-qr-logo-shape. The knock-out follows it, and the error correction pays for it: a circle affords the most.
    .qb-options(style="--qb-rows: 4")
      Option(v-for="v in PLATE_SHAPES" :key="v.key" :letter="v.letter" :title="v.name" :sub="v.tokens.length ? `${v.tokens[0][0]}: ${v.tokens[0][1]}` : 'the default'" :status="v.key === 'plate-rounded' ? 'recommended' : undefined")
        .qb-logos
          Qr(v-for="l in LOGOS" :key="l.key" :style="styleOf(v)" :value="SHORT" :logo="l.file")
        Reads(:of="v.key")
        p.qb-line(data-ar-wrap-ok) {{ PLATE_REC[v.key] }}
    p.qb-rec
      b.qb-rec-label In short
      span A plate, its shape a token. Pick A, rounded, as the modules; circle for a photo or a round mark (slide 6).

  Slide.qb-board(:footer="false")
    h2 4 · The plate's fill
    h3 --ar-qr-logo-background, a CSS background. Unset, the tile's colour: the plate shows as its shape alone.
    .qb-options.qb-two(style="--qb-rows: 4")
      Option(v-for="v in PLATE_FILLS" :key="v.key" :letter="v.letter" :title="v.name" :sub="v.tokens.length ? v.tokens[0][1] : 'the tile\\'s colour'" :status="v.key === 'plate-rounded' ? 'recommended' : undefined")
        .qb-logos.qb-logos-big
          Qr(v-for="l in LOGOS" :key="l.key" :style="styleOf(v)" :value="SHORT" :logo="l.file")
        Reads(:of="v.key")
        p.qb-line(data-ar-wrap-ok) {{ PLATE_REC[v.key === 'plate-rounded' ? 'fill-off' : v.key] }}
    p.qb-rec
      b.qb-rec-label Pick A
      span No fill by default: the knock-out already draws the shape. A tint for a wordmark or a mark with no edge of its own.

  Slide.qb-board(:footer="false")
    h2 5 · The plate's edge
    h3 --ar-qr-logo-border, a CSS border. Unset, none.
    .qb-options.qb-two(style="--qb-rows: 4")
      Option(v-for="v in PLATE_EDGES" :key="v.key" :letter="v.letter" :title="v.name" :sub="v.tokens.length ? v.tokens[0][1] : 'none'" :status="v.key === 'plate-rounded' ? 'recommended' : undefined")
        .qb-logos.qb-logos-big
          Qr(v-for="l in LOGOS" :key="l.key" :style="styleOf(v)" :value="SHORT" :logo="l.file")
        Reads(:of="v.key")
        p.qb-line(data-ar-wrap-ok) {{ PLATE_REC[v.key === 'plate-rounded' ? 'edge-off' : v.key] }}
    p.qb-rec
      b.qb-rec-label Pick A
      span No edge: a ring inside the knock-out reads as a second frame round the logo. A token away for a deck that wants one.

  Slide.qb-board(:footer="false")
    h2 6 · Five kinds of logo, each on the plate it wants
    h3 The picture is contained in the plate, or covers it, and clipped to its shape: any logo looks meant.
    .qb-options.qb-five(style="--qb-rows: 5")
      Option(v-for="k in KINDS" :key="k.key" :letter="k.letter" :title="k.name")
        //- the picture as it comes, on a checkerboard (what is transparent shows), then on its plate
        .qb-kind-src
          Img(:file="k.logo" fit="contain" :alt="k.name")
        //- a theme of its own: its tokens on the box ([data-theme] sets them on any element), painted
        //- in its colours, whatever the board wears
        .qb-kind(:data-theme="k.theme" :class="{ 'qb-kind-themed': k.theme }")
          Qr(:style="styleOf(k)" :value="SHORT" :logo="k.logo")
        pre.qb-code {{ k.tokens.length ? k.tokens.map(([t, x]) => `${t}: ${x}`).join('\n') : k.theme ? `theme: ${k.theme}\nnothing to set` : 'nothing to set' }}
        p.qb-line(data-ar-wrap-ok) {{ k.from }}
    p.qb-rec
      b.qb-rec-label In short
      span The defaults for a mark; padding 0 for an app icon; a tint for a wordmark; circle + cover for a photo. Nothing for a dark theme.

  //- ---------------------------------------------------------------- 7 · where it sits
  Slide.qb-board(:footer="false")
    h2 7 · Where it sits
    h3 A closing slide, three ways. The code's size is a token, --ar-qr-size (9em by default).
    .qb-options(style="--qb-rows: 4")
      Option(letter="A" title="Beside the words" sub="split, 15em" status="recommended")
        ClosingScene(place="split" logo="qr/arao.svg")
        pre.qb-code {{ placeCode.split }}
        p.qb-line(data-ar-wrap-ok) The code large, the address readable beside it: what a seat at the back scans.
      Option(letter="B" title="The code is the slide" sub="centred, 12em")
        ClosingScene(place="centre" logo="qr/arao.svg")
        pre.qb-code {{ placeCode.centre }}
        p.qb-line(data-ar-wrap-ok) Its words under it: for the last slide that stays up during questions.
      Option(letter="C" title="In a corner" sub="6em")
        ClosingScene(place="corner")
        pre.qb-code {{ placeCode.corner }}
        p.qb-line(data-ar-wrap-ok) Small beside other words: from the front rows or a recording, not the back.
    p.qb-rec
      b.qb-rec-label Pick A
      span No layout of its own: Qr is a block, so split, a centred slide or any corner place it. A recipe in the docs.

  //- ---------------------------------------------------------------- 8 · dark themes
  Slide.qb-board(:footer="false")
    h2 8 · In a dark theme
    h3 Switch to aurora, carbon, terminal or dark: a camera reads dark on light.
    .qb-options.qb-four(style="--qb-rows: 4")
      Option(v-for="v in COLOURS" :key="v.key" :letter="v.letter" :title="v.cls ? `Qr.${v.cls}` : v.name" :sub="v.cls ? v.name : undefined" :status="v.key === 'swap' ? 'recommended' : v.key === 'elevated' ? 'decided' : undefined")
        ClosingScene(:qr-style="styleOf(v)" :cls="v.cls" :card="v.card")
        Reads(:of="v.key === 'swap' ? 'default' : v.key")
        p.qb-line(data-ar-wrap-ok) {{ COLOUR_REC[v.key] }}
    p.qb-rec
      b.qb-rec-label Pick B, then C
      span The theme's own two colours, swapped, by default. For a white tile, C: the tile is the surface, raised; D boxes it twice.

  //- ---------------------------------------------------------------- 9 · the lint
  Slide.qb-board(:footer="false")
    h2 9 · Readability, linted as the slide is made
    h3 From tokens and geometry, no decoding: the console, the export, and --strict-layout fails on it.
    .qb-lint
      Option(letter="!" title="A bad QR, on purpose" sub="grey on white, a logo .42 of its side, a quiet zone of 2" status="decided")
        Findings
          ClosingScene(:qr-style="styleOf(BAD)" logo="qr/arao.svg")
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
        p.qb-rec.qb-rec-inline
          b.qb-rec-label In short
          span Both levels: the lint in development and the export, always on; check-deck decodes every QR with jsQR, a development dependency.

  //- ---------------------------------------------------------------- 10 · the shapes
  Slide.qb-board(:footer="false")
    h2 10 · Every shape is a token
    h3 Each over the default look, read in {{ scan.shapesTheme || 'meridian' }}: jsQR · paulmillr, of 12.
    .qb-shapes(v-for="row in shapeRows" :key="row.token")
      .qb-shapes-head
        code --ar-qr-{{ row.token }}
      .qb-shape(v-for="s in row.items" :key="s.key")
        Qr(:style="styleOf(s)" :value="SHORT")
        span {{ s.name }}
        span(:class="readClass(s.key)") {{ shapeReads(s.key) }}
    p.qb-rec
      b.qb-rec-label Note
      span Every outer shape and module reads; the sound and bars inner parts lose jsQR when sharp, and the lint says so.

  //- ---------------------------------------------------------------- 11 · the tokens
  Slide.qb-board(:footer="false")
    h2 11 · The tokens
    h3 Every control. Unset, each is its default; a theme, a slide, a class of the deck's or the element sets it.
    .qb-tokens
      table.compact(v-for="(half, i) in tokenHalves" :key="i")
        thead
          tr
            th Token
            th Default
        tbody
          tr(v-for="t in half" :key="t[0]")
            td: code {{ t[0] }}
            td.muted {{ t[1] }}

  //- ---------------------------------------------------------------- 12 · what the decoders read
  Slide.qb-board(:footer="false")
    h2 12 · What the decoders read
    h3 Per theme: jsQR · paulmillr, of 12 (a plate's options: of 24, its 4 logos); the lowest contrast on the tile.
    table.compact.qb-scan
      thead
        tr
          th Option
          th(v-for="t in THEMES" :key="t") {{ t }}
      tbody
        tr(v-for="v in ALL" :key="v.key")
          td #[b {{ groupOf(v) }}{{ v.letter }}] {{ v.name }}
          td(v-for="t in THEMES" :key="t" :class="cellClass(v.key, t)") {{ cellOf(v.key, t) }}
    p.qb-note From scripts/qr-scan.mjs on the scan fixture (/qrscan): {{ SHORT }} ({{ SHORT.length }} characters) and a {{ LONG.length }}-character address, drawn at 400 px (300 with a plate's logos), read as drawn, at 3 px a module and blurred. jsQR is told not to invert: light on dark fails. 2 looks, 3 plates, 8 dark theme.

  //- ---------------------------------------------------------------- 13 · in the core, at no cost
  Slide.qb-board(:footer="false")
    h2 13 · In the core, at no cost to a deck without one
    h3 Qr is registered with the rest; its encoder and geometry are a chunk of their own, fetched when a QR is drawn.
    .qb-options.qb-two(style="--qb-rows: 3")
      Option(letter="A" title="A deck without a QR" status="decided")
        table.compact.qb-bytes
          tbody
            tr(v-for="r in BUNDLE.without" :key="r[0]")
              td {{ r[0] }}
              td {{ r[1] }}
        p.qb-line(data-ar-wrap-ok) {{ BUNDLE.withoutNote }}
      Option(letter="B" title="A deck with a QR")
        table.compact.qb-bytes
          tbody
            tr(v-for="r in BUNDLE.with" :key="r[0]")
              td {{ r[0] }}
              td {{ r[1] }}
        p.qb-line(data-ar-wrap-ok) {{ BUNDLE.withNote }}
    p.qb-rec
      b.qb-rec-label In short
      span {{ BUNDLE.summary }}
</template>

<script setup>
import { ProgressBar, SlideNumber } from 'araojs'
import ClosingScene from './qr-board/ClosingScene.vue'
import Findings from './qr-board/Findings.vue'
import Option from './qr-board/Option.vue'
import Reads from './qr-board/Reads.vue'
import ThemeBar from './qr-board/ThemeBar.vue'
import scan from './qr-board/scan.json'
import bundle from './qr-board/bundle.json'
import { ALL, BAD, COLOURS, INNERS, KINDS, LOGOS, LONG, LOOKS, MODULES, OUTERS, PLATE_EDGES, PLATE_FILLS, PLATE_SHAPES, SHAPES, SHORT, THEMES, cssOf, styleOf } from './qr-board/variants'

// ---- what the decoders read (scan.json, written by scripts/qr-scan.mjs --summary)
const s = (key) => scan.summary?.[key]
function readClass(key) {
  const r = s(key)
  if (!r) return 'muted'
  const all = r.jsqr.reads === r.jsqr.of && r.paulmillr.reads === r.paulmillr.of
  return all ? 'qb-ok' : r.jsqr.reads / r.jsqr.of > 0.6 ? 'qb-some' : 'qb-bad'
}
const shapeReads = (key) => (s(key) ? `${s(key).jsqr.reads} · ${s(key).paulmillr.reads}` : '–')
function cellOf(key, theme) {
  const t = s(key)?.themes?.[theme]
  return t ? `${t.jsqr} · ${t.paulmillr}  ${t.contrast.toFixed(1)}` : '–'
}
function cellClass(key, theme) {
  const t = s(key)?.themes?.[theme]
  if (!t) return 'muted'
  const of = t.of ?? 12
  return t.jsqr === of && t.paulmillr === of ? 'qb-ok' : t.jsqr >= of / 2 && t.paulmillr >= of / 2 ? 'qb-some' : 'qb-bad'
}
// which slide an option is on, in the reads table: 2 looks, 3-5 plates, 8 dark theme
const groupOf = (v) => (LOOKS.includes(v) ? '2' : COLOURS.includes(v) ? '8' : '3')

// ---- the recommendations, one line a card
const LOOK_REC = {
  default: 'Recommended default: Sidevoice\'s rounded modules round the eyes every decoder read; 9em, 4 modules of quiet zone.',
  squircle: 'Keep, as shipped. jsQR misses its sound inner part when sharp, and the lint says so; --ar-qr-eye-inner: rounded reads all.',
  pill: 'Drop: Sidevoice replaced it with the squircle (T55), and it reads the same. A token away: --ar-qr-eye-outer: pill.',
  gradient: 'Keep: the theme\'s accent in the code, mixed into the ink at 45 % so it stays dark enough in every theme.',
  dots: 'Keep as a decorative look: jsQR misses the short code with a logo when sharp; the lint flags dots under 6px a module.',
  classic: 'Keep: the standard\'s, the safest, and the one that suits terminal or a printed handout.',
  accent: 'A token, not a preset: in a dark theme the accent is light, 1.3 to 2.3:1 on the tile, and the code does not read.',
}
const PLATE_REC = {
  'plate-rounded': 'Recommended: corners as the modules\' and the tile\'s; reads every logo, the mark and the app icon most at home.',
  'plate-circle': 'For a photo or a round mark: the knock-out is a circle, the most logo the error correction affords.',
  'plate-square': 'Sharp against rounded modules; costs the most modules. For the classic look only.',
  'fill-off': 'Recommended: the plate is the tile, its shape drawn by the knock-out; a transparent mark sits on paper.',
  'plate-fill': 'A plate seen as one: a wordmark or a thin mark gets a ground; on an opaque icon it adds nothing.',
  'edge-off': 'Recommended: the knock-out is the edge, the light between the plate and the modules.',
  'plate-edge': 'A frame inside a frame: busy next to the eyes; for a plate tinted like the tile it marks the shape.',
}
const COLOUR_REC = {
  'as-is': 'Light on dark in a dark theme: jsQR reads none of them, and many phone apps do not invert either.',
  swap: 'The default: the darker of the theme\'s text and background is the ink, the lighter the tile. Reads in all 7.',
  elevated: 'Decided for a white tile: Qr.elevated, the tile a surface raised by --ar-elevation, white by a token.',
  card: 'The code and its words on one card: two boxes, a tile in a card; worth it only when the words go with it.',
}

const summaryRows = [
  { n: 1, what: 'Where it lives', options: 'an addon · the core', decided: true, pick: 'core, its encoder a chunk fetched when a QR is drawn' },
  { n: 1, what: 'The API', options: 'look prop · preset classes · tokens', decided: true, pick: 'all tokens; props: value, logo, ecc, label' },
  { n: 2, what: 'The default look', options: 'R rounded · A squircle · B pill · C gradient · D dots · E classic', decided: false, pick: 'R rounded: every decoder reads it' },
  { n: 2, what: 'The presets', options: 'Sidevoice\'s looks as token blocks to paste', decided: false, pick: 'squircle, gradient, dots, classic; drop pill' },
  { n: 3, what: 'The logo', options: 'a prop or #logo, on a plate', decided: true, pick: 'a plate, the error correction raised to pay for it' },
  { n: 3, what: 'The plate\'s shape', options: 'A rounded · B circle · C square', decided: false, pick: 'A rounded; circle for a photo' },
  { n: 4, what: 'The plate\'s fill and edge', options: 'none · a tint · an edge', decided: false, pick: 'neither by default; a tint for a wordmark' },
  { n: 7, what: 'Where it sits', options: 'A beside the words · B centred · C a corner', decided: false, pick: 'A: a recipe, not a layout' },
  { n: 8, what: 'In a dark theme', options: 'A as the slide · B swapped · C raised on white · D in a Card', decided: true, pick: 'B by default; a white tile is Qr.elevated (C)' },
  { n: 9, what: 'Readability', options: 'a lint · check-deck decoding', decided: true, pick: 'both: the lint always on, check-deck decodes' },
]

const apiCode = {
  props: `Qr(value="https://…")
Qr(value="https://…" logo="logo.svg")
Qr(value="https://…")
  template(#logo)
    Icon(name="lucide:presentation")`,
  tokens: `[data-theme="folio"] .ar-qr {
  --ar-qr-module: dots;
  --ar-qr-eye-outer: circle;
}
Qr(value="…" style="--ar-qr-size: 6em")`,
  modifiers: `Qr.elevated(value="https://…")

.closing .ar-qr {
  --ar-qr-bg-color: #fff;
}`,
}
const placeCode = {
  split: `Slide(layout="split"
  layout-columns="1fr auto")
  .middle
    h1 Thank you
  .middle
    Qr(value="https://…")`,
  centre: `Slide(align="center")
  h2 Thank you
  Qr(value="https://…")
  p.muted Scan for the slides`,
  corner: `Slide
  h1 Thank you
  .corner
    Qr(value="https://…"
      style="--ar-qr-size: 6em")`,
}
const checkDeckCode = `$ node check-deck.mjs …/qrlint --strict-layout
QR warnings (…) (2):
  deck "QrLint", slide 2 "A bad QR": a Qr
    ("rubasace.github.io/araojs/") in the body
    has its modules at 2.1:1 on its tile …;
    has 2 modules of quiet zone …; has a logo
    plate and knock-out that cost one block
    12 codewords, past the 5 a logo may …
  deck "QrLint", slide 3 "Small, in dots": … draws
    dots 4.6px wide …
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

const byKey = Object.fromEntries(SHAPES.map((x) => [x.key, x]))
const shapeRows = [
  { token: 'eye-outer', items: OUTERS.map((n) => byKey[`outer:${n}`]) },
  { token: 'eye-inner', items: INNERS.map((n) => byKey[`inner:${n}`]) },
  { token: 'module', items: MODULES.map((n) => byKey[`module:${n}`]) },
]

const TOKENS = [
  ['--ar-qr-size', '9em: the tile, quiet zone in'],
  ['--ar-qr-color', 'the darker of the slide\'s text and background'],
  ['--ar-qr-bg-color', 'the lighter of the two'],
  ['--ar-qr-edge-color', 'none (set: a radial gradient)'],
  ['--ar-qr-eye-outer-color', '--ar-qr-color'],
  ['--ar-qr-eye-inner-color', '--ar-qr-eye-outer-color'],
  ['--ar-qr-radius', 'nested round the eyes'],
  ['--ar-qr-quiet-zone', '4 modules'],
  ['--ar-qr-module', 'rounded · square · dots'],
  ['--ar-qr-eye-outer', `rounded · ${OUTERS.filter((f) => f !== 'rounded').join(' · ')}`],
  ['--ar-qr-eye-inner', `rounded · ${INNERS.filter((f) => f !== 'rounded').join(' · ')}`],
  ['--ar-qr-eye-outer-radius', '2.5 modules (rounded)'],
  ['--ar-qr-eye-inner-radius', '1 module (rounded)'],
  ['--ar-qr-logo-shape', 'rounded · circle · square'],
  ['--ar-qr-logo-radius', '.22 of its side (rounded)'],
  ['--ar-qr-logo-size', 'auto: what the error correction pays for'],
  ['--ar-qr-logo-gap', '1 module of knock-out'],
  ['--ar-qr-logo-knockout', 'smooth · modules'],
  ['--ar-qr-logo-background', 'the tile\'s colour'],
  ['--ar-qr-logo-border', 'none'],
  ['--ar-qr-logo-padding', '.12 of the plate'],
  ['--ar-qr-logo-fit', 'contain · cover'],
]
const tokenHalves = [TOKENS.slice(0, 11), TOKENS.slice(11)]

// ---- the bundle (bundle.json: measured by building two projects, one deck each)
const BUNDLE = bundle
</script>

<style>
/* The board's own look, around the options (never inside a Scene: what is set here on an element
   that holds one would reach its slide, so the options' boxes set nothing that is inherited) */
.ar-slide.qb-board { padding: 44px 64px 48px; }
.ar-slide.qb-board > .ar-header { margin-bottom: 20px; }
.ar-slide.qb-board .ar-subtitle { font-size: 28px; }
.qb-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 32px; row-gap: 10px; align-items: start; }
.qb-options.qb-two { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 40px; }
.qb-options.qb-four { grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: 22px; row-gap: 6px; }
.qb-options.qb-five { grid-template-columns: repeat(5, minmax(0, 1fr)); column-gap: 18px; row-gap: 8px; }
.qb-option {
  display: grid; grid-row: span var(--qb-rows, 2); grid-template-rows: subgrid; align-content: start; min-width: 0;
  padding: 14px 12px 12px; border-radius: 16px;
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ar-fg-color) 14%, transparent);
}
.qb-four .qb-option, .qb-five .qb-option { padding: 12px 10px 10px; }
.qb-option.qb-recommended {
  box-shadow: inset 0 0 0 4px var(--ar-accent-color);
  background: color-mix(in srgb, var(--ar-accent-color) 7%, transparent);
}
.qb-option.qb-decided {
  box-shadow: inset 0 0 0 4px var(--ar-success-color);
  background: color-mix(in srgb, var(--ar-success-color) 7%, transparent);
}
.qb-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px; font-size: 24px; line-height: 1.2; padding-right: 7.5em; min-height: 1.7em; }
.qb-four .qb-head, .qb-five .qb-head { font-size: 20px; padding-right: 0; }
.qb-four .qb-recommended .qb-head, .qb-four .qb-decided .qb-head, .qb-five .qb-recommended .qb-head, .qb-five .qb-decided .qb-head { padding-right: 6.5em; }
.qb-letter {
  flex: none; display: grid; place-items: center; width: 1.7em; height: 1.7em;
  border-radius: 10px; font-weight: 800;
  background: var(--ar-fg-color); color: var(--ar-bg-color);
}
.qb-recommended .qb-letter { background: var(--ar-accent-color); color: var(--ar-accent-foreground); }
.qb-decided .qb-letter { background: var(--ar-success-color); color: var(--ar-success-foreground); }
.qb-sub { color: var(--ar-muted-color); font-size: .8em; }
.qb-scene { border-radius: 8px; overflow: hidden; box-shadow: 0 0 0 1px color-mix(in srgb, var(--ar-fg-color) 22%, transparent), 0 6px 18px rgb(0 0 0 / .12); }
.qb-code {
  margin: 0; padding: 8px 12px; border-radius: 10px; overflow: hidden;
  font: 16px/1.4 var(--ar-font-mono); white-space: pre;
  background: color-mix(in srgb, var(--ar-fg-color) 7%, transparent);
}
.qb-line { margin: 0; font-size: 20px; line-height: 1.3; }
.qb-four .qb-line, .qb-five .qb-line { font-size: 16px; }
.qb-reads { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 10px; font-size: 17px; font-weight: 600; }
.qb-ok { color: var(--ar-success-color); }
.qb-some { color: var(--ar-warning-color); }
.qb-bad { color: var(--ar-danger-color); }
.qb-rec { display: flex; align-items: baseline; gap: 18px; margin: auto 0 0; padding-top: 14px; font-size: 24px; line-height: 1.3; }
.qb-rec-label { flex: none; padding: .1em .55em; border-radius: 8px; background: color-mix(in srgb, var(--ar-fg-color) 9%, transparent); }
.qb-rec-inline { margin: 0; padding: 0; font-size: 20px; }
.qb-verdict { display: grid; align-content: center; justify-items: start; gap: 10px; padding: 0 8px; font-size: 22px; line-height: 1.3; }
.qb-verdict p { margin: 0; }
.qb-note { margin: 12px 0 0; font-size: 19px; color: var(--ar-muted-color); }

/* the summary */
.qb-summary { font-size: 22px; }
.qb-summary td:first-child { font-weight: 700; }
.qb-pick { margin-left: .6em; }
.qb-is-decided { color: var(--ar-success-color); }
.qb-is-recommended { color: var(--ar-accent-color); }

/* 2: the presets */
.qb-presets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 40px; }
.qb-preset { display: flex; gap: 16px; align-items: start; font-size: 20px; }
.qb-preset .ar-qr { --ar-qr-size: 220px; }
.qb-preset > div { display: grid; gap: 8px; min-width: 0; }
.qb-preset .qb-code { font-size: 15px; white-space: pre-wrap; }

/* 3-5: the plate, with each logo */
.qb-logos { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; justify-items: center; }
.qb-logos .ar-qr { --ar-qr-size: 228px; }
.qb-logos.qb-logos-big .ar-qr { --ar-qr-size: 264px; }

/* 6: the kinds */
.qb-kind-src {
  display: grid; place-items: center; height: 120px; padding: 10px; border-radius: 12px;
  background: repeating-conic-gradient(color-mix(in srgb, var(--ar-fg-color) 12%, transparent) 0 25%, transparent 0 50%) 0 0 / 20px 20px;
}
.qb-kind-src .ar-img { width: 100%; height: 100%; }
.qb-kind { display: grid; place-items: center; padding: 12px 0; border-radius: 12px; }
.qb-kind .ar-qr { --ar-qr-size: 290px; }
.qb-kind-themed { background: var(--ar-bg-color); color: var(--ar-fg-color); }
.qb-five .qb-code { font-size: 13px; white-space: pre-wrap; }

/* 9: the lint */
.qb-lint { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; align-items: start; }
.qb-lint .qb-option { grid-row: auto; grid-template-rows: none; }
.qb-findings { display: grid; gap: 10px; }
.qb-findings-list { margin: 0; padding-left: 1.1em; font-size: 16px; line-height: 1.28; }
.qb-findings-list li { margin: .25em 0; }
.qb-lint-rules { display: grid; gap: 14px; font-size: 19px; }
.qb-lint-rules table { font-size: 19px; }
.qb-lint-rules .qb-code { font-size: 14px; }

/* 10: the shapes */
.qb-shapes { display: flex; align-items: start; gap: 14px; margin-bottom: 12px; }
.qb-shapes-head { flex: none; width: 230px; padding-top: 56px; font-size: 19px; }
.qb-shape { display: grid; justify-items: center; gap: 2px; font-size: 17px; line-height: 1.2; }
.qb-shape .ar-qr { --ar-qr-size: 150px; }

/* 11: the tokens */
.qb-tokens { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; align-items: start; font-size: 18px; }
.qb-tokens table { font-size: 18px; }

/* 12: the reads */
.qb-scan { font-size: 18px; }
.qb-scan td { white-space: pre; }

/* 13: the bundle */
.qb-bytes { font-size: 20px; }
.qb-bytes td:last-child { text-align: end; font-variant-numeric: tabular-nums; }
</style>
