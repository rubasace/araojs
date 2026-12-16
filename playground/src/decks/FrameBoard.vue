<!-- The A/B board of issue #138, a Frame component (src/components/Frame.vue, a prototype): one
     slide per open decision, its options labelled A, B or C, each drawn on a real slide (the
     board's own, or a slide drawn small: frame-board/Scene.vue), with its Pug and the pick and
     why under them; then the picks at full size, in a side of split, the blocks of grid, the body
     under a title and the full layout. The theme: the bar at the top right, or t; every option is
     drawn again in it.
     The API (3) is taken: the owner chose Frame(kind="…"), every look value a token; its slide
     shows it with the rule it sets for the others.
     The options are switched by what the board writes: Frame's board-only look prop (2A real,
     2B flat), and two stand-ins below for APIs that draw the same as another option (5B
     Img(frame), 5C Img.phone). Nothing here is merged. -->
<template lang="pug">
Deck
  ProgressBar
  SlideNumber
  ThemeBar
  template(#footer)
    span Frame · issue #138 · A/B board

  //- ---------------------------------------------------------------- cover and summary
  Slide(kind="cover")
    .bar
    h1 Frame: five decisions, one taken
    p.muted Issue #138 · a device or a window drawn around anything: a picture, text, a slide
    p.muted.text-sm The theme: the bar at the top right, or t. Every option is drawn again in it.

  Slide.fb-board(:footer="false")
    h2 The picks, at a glance
    table.compact.fb-summary
      thead
        tr
          th #
          th Decision
          th Options
          th Pick
      tbody
        tr(v-for="d in summary" :key="d.n")
          td {{ d.n }}
          td {{ d.what }}
          td.muted {{ d.options }}
          td #[Badge(tone="accent" look="solid") {{ d.pick }}] {{ d.short }}

  Slide.fb-board(:footer="false")
    h2 The base: daisyUI's mockups, devices.css's measures
    h3 Read in each repository: what it draws, how, and under which licence.
    table.compact.fb-libs
      thead
        tr
          th Library
          th Frames
          th Built with
          th Content
          th Licence
      tbody
        tr.fb-base
          td #[b daisyUI] mockups
          td browser, window, code, phone
          td CSS, the theme's tokens
          td anything
          td.yes MIT
        tr.fb-base
          td #[b devices.css]
          td 23 devices: phones, tablets, laptops, watch
          td CSS, fixed px and colours
          td anything
          td.yes MIT
        tr
          td Magic UI
          td Safari, iPhone, Android
          td SVG, fixed colours and shape
          td a picture or a video
          td.yes MIT
        tr
          td Flowbite
          td phone, tablet, laptop, desktop, watch
          td Tailwind classes, px
          td anything
          td.yes MIT
        tr
          td browser-window
          td browser
          td a web component, custom properties
          td anything
          td.yes MIT
        tr
          td html5-device-mockups
          td 136 devices
          td PNG and SVG pictures
          td anything
          td.partial MIT; its PNGs: others' art
    p.fb-rec
      Badge(tone="accent" look="solid") Base
      span daisyUI draws as Arao does: no colour of its own, any content, a shape in proportions. devices.css gives the tablet, laptop and the rest their measures. Both MIT: the notice is in Frame.vue.

  //- ---------------------------------------------------------------- 1 · the kinds
  Slide.fb-board(:footer="false")
    h2 1 · Which kinds: three, the six asked for, or eight
    .fb-sets
      .fb-set(v-for="s in sets" :key="s.letter" :class="{ 'fb-picked': s.picked }")
        .fb-head
          span.fb-letter {{ s.letter }}
          b {{ s.title }}
          Badge(v-if="s.picked" tone="accent") Recommended
          span.fb-sub {{ s.sub }}
        .fb-strip
          .fb-cell(v-for="k in s.kinds" :key="k" :style="{ '--fb-r': ratio[k] }")
            Frame(:kind="k" :url="k === 'browser' ? 'lumen.app' : undefined" :name="nameOf(k)")
              Img(v-if="shotOf(k)" :file="shotOf(k)" alt="")
              pre(v-else) {{ termShort }}
            span.fb-kind {{ k }}
    p.fb-rec
      Badge(tone="accent" look="solid") Pick B
      span The six asked for: a site, a desktop app, a command line, a mobile app, a tablet, a slide on a laptop. Desktop and watch can come later.

  //- ---------------------------------------------------------------- 2 · the chrome, windows
  Slide.fb-board(:footer="false")
    h2 2 · The chrome, windows: the libraries' look or Arao's
    h3 Each kind with chrome="light", chrome="dark", and with none (it follows the theme).
    .fb-two
      .fb-option(v-for="o in looks" :key="o.letter" :class="{ 'fb-picked': o.picked }")
        .fb-head
          span.fb-letter {{ o.letter }}
          b {{ o.title }}
          Badge(v-if="o.picked" tone="accent") Recommended
          span.fb-sub {{ o.sub }}
        .fb-matrix
          span.fb-col light
          span.fb-col dark
          span.fb-col none: the theme
          template(v-for="k in ['browser', 'window', 'terminal']" :key="k")
            .fb-mcell(v-for="c in chromes" :key="c || 'auto'")
              Frame(:kind="k" :look="o.look" :chrome="c" :url="k === 'browser' ? 'https://lumen.app/' : undefined" :name="nameOf(k)")
                Img(v-if="shotOf(k)" :file="shotOf(k)" alt="")
                pre(v-else) {{ termShort }}
        pre.fb-code {{ o.code }}
    p.fb-rec
      Badge(tone="accent" look="solid") Pick B
      span The chrome is a frame for the content, not content: in every colour of the theme it stays behind what it frames. Its lights are a code window's, so a Frame beside a Snippet is one family.

  //- ---------------------------------------------------------------- 2 · the chrome, devices
  Slide.fb-board(:footer="false")
    h2 2 · The chrome, devices: the libraries' look or Arao's
    h3 The same three palettes. A device keeps its own corners in every theme (terminal's too).
    .fb-two
      .fb-option(v-for="o in looks" :key="o.letter" :class="{ 'fb-picked': o.picked }")
        .fb-head
          span.fb-letter {{ o.letter }}
          b {{ o.title }}
          Badge(v-if="o.picked" tone="accent") Recommended
          span.fb-sub {{ o.sub }}
        .fb-devs
          .fb-dcell(v-for="c in chromes" :key="'p' + c" :style="{ '--fb-r': ratio.phone }")
            Frame(kind="phone" :look="o.look" :chrome="c")
              Img(file="frame/app.svg" alt="")
          .fb-dcell(v-for="c in chromes" :key="'t' + c" :style="{ '--fb-r': ratio.tablet }")
            Frame(kind="tablet" :look="o.look" :chrome="c")
              Img(file="frame/reader.svg" alt="")
        .fb-devs.fb-laptops
          .fb-dcell(v-for="c in chromes" :key="'l' + c" :style="{ '--fb-r': ratio.laptop }")
            Frame(kind="laptop" :look="o.look" :chrome="c")
              Img(file="frame/dashboard.svg" alt="")
        p.fb-note light · dark · none, in each row
    p.fb-rec
      Badge(tone="accent" look="solid") Pick B
      span Metal and a lens look right on one theme and wrong on the six others. Flat, the device's outline is in the text colour, so it stands out on any slide, dark or light.

  //- ---------------------------------------------------------------- 3 · the API: decided
  Slide.fb-board(:footer="false")
    h2 3 · How it is written: decided
    h3 The owner's call: the kind is a prop of Frame, and every look value a token.
    .fb-decided
      .fb-option.fb-picked
        .fb-head
          span.fb-letter ✓
          b Frame(kind="…")
          Badge(tone="accent" look="solid") Decided
        Scene
          Slide(layout="split")
            h2 The new dashboard
            div
              p.kicker Release 4.2
              p Every chart now reads a live source, and the page loads in half the time.
            Frame(kind="browser" url="https://lumen.app/dashboard")
              Img(file="frame/dashboard.svg" alt="Lumen's dashboard")
        pre.fb-code {{ apiCode }}
      .fb-rules
        p.fb-rules-head The rule, for every decision on this board
        ul
          li #[b A closed choice of one component is a prop.] kind, as Card's look and Badge's tone: one name, the choices in its docs, and a kind it does not know warns (and draws a browser).
          li #[b A class only for a modifier that works on any element:] rule-start, elevated, kicker. Frame.browser would decide what is drawn, and only on a Frame: it is not one.
          li #[b Every look value is a token:] #[code --ar-frame-light-color], #[code --ar-frame-dark-color], #[code --ar-frame-radius], #[code --ar-frame-aspect], #[code --ar-frame-elevation], #[code --ar-frame-min-text]…

  //- ---------------------------------------------------------------- 4 · an Img inside
  Slide.fb-board(:footer="false")
    h2 4 · A screenshot inside: how it fits
    h3 A long page and a long app screen, in a browser and a phone. Only the Img's props change.
    .fb-options(style="--fb-rows: 3")
      .fb-option(v-for="o in fits" :key="o.letter" :class="{ 'fb-picked': o.picked }")
        .fb-head
          span.fb-letter {{ o.letter }}
          b {{ o.title }}
          Badge(v-if="o.picked" tone="accent") Recommended
          span.fb-sub {{ o.sub }}
        Scene
          Slide(layout="split" layout-columns="5fr 2fr")
            h2 Lumen, on every screen
            Frame(kind="browser" url="https://lumen.app/")
              Img(file="frame/landing.svg" alt="Lumen's home page" v-bind="o.img")
            Frame(kind="phone")
              Img(file="frame/app.svg" alt="Lumen's app" v-bind="o.img")
        pre.fb-code {{ o.code }}
    p.fb-rec
      Badge(tone="accent" look="solid") Pick A
      span A screenshot is read from its top, as a page opens: cover from the top is the default. C is Img's own position, nothing new to learn; contain leaves a long page a strip.

  //- ---------------------------------------------------------------- 5 · a shortcut on Img
  Slide.fb-board(:footer="false")
    h2 5 · Frame alone, or a shortcut on Img too
    h3 A phone with a caption, and a browser with its address, written each way.
    .fb-options(style="--fb-rows: 4")
      .fb-option(v-for="o in shortcuts" :key="o.letter" :class="{ 'fb-picked': o.picked }")
        .fb-head
          span.fb-letter {{ o.letter }}
          b {{ o.title }}
          Badge(v-if="o.picked" tone="accent") Recommended
        Scene
          Slide(layout="split")
            Frame(kind="browser" :url="o.letter === 'C' ? undefined : 'https://lumen.app/'")
              Img(file="frame/landing.svg" alt="Lumen's home page")
            Frame(kind="phone" caption="The new home screen")
              Img(file="frame/app.svg" alt="Lumen's app")
        pre.fb-code {{ o.code }}
        p.fb-note {{ o.note }}
    p.fb-rec
      Badge(tone="accent" look="solid") Pick A
      span One way to write it. Frame takes the caption, as Img does (#130): an Img's own caption would be drawn inside the screen. A class on Img cannot hold an address, text or a slide.

  //- ---------------------------------------------------------------- 6 · the address
  Slide.fb-board(:footer="false")
    h2 6 · A browser's address: a prop, a template, or both
    h3 The plain address, and one with the part the talk is about set apart.
    .fb-options(style="--fb-rows: 4")
      .fb-option(v-for="o in urls" :key="o.letter" :class="{ 'fb-picked': o.picked }")
        .fb-head
          span.fb-letter {{ o.letter }}
          b {{ o.title }}
          Badge(v-if="o.picked" tone="accent") Recommended
          span.fb-sub {{ o.sub }}
        Scene
          Slide
            h2 Reports keep their range
            Frame(v-if="o.letter === 'A'" kind="browser" url="https://lumen.app/reports?range=30d")
              Img(file="frame/dashboard.svg" alt="A report")
            Frame(v-else kind="browser")
              template(#url) lumen.app/reports#[mark ?range=30d]
              Img(file="frame/dashboard.svg" alt="A report")
        .fb-closeup(data-ar-bleed)
          Frame(v-if="o.letter === 'A'" kind="browser" url="https://lumen.app/reports?range=30d")
            Img(file="frame/dashboard.svg" alt="")
          Frame(v-else kind="browser")
            template(#url) lumen.app/reports#[mark ?range=30d]
            Img(file="frame/dashboard.svg" alt="")
        pre.fb-code {{ o.code }}
    p.fb-rec
      Badge(tone="accent" look="solid") Pick C
      span Img's caption already works this way (#130): a prop for plain text, a template for markup, and the template wins. The same pattern here, nothing new to learn.

  //- ---------------------------------------------------------------- the picks, at full size
  Slide(kind="section")
    h2 The picks, at full size
    p A side of split, the blocks of grid, the body under a title, the full layout

  Slide(layout="split")
    h2 The new dashboard
    div
      p.kicker Release 4.2
      p Every chart now reads a live source, and the page loads in half the time.
      ul
        li Sources refresh every minute
        li Alerts in the same place
    Frame(kind="browser" url="https://lumen.app/dashboard")
      Img(file="frame/dashboard.svg" alt="Lumen's dashboard")

  Slide(layout="grid")
    h2 One app, three screens
    Frame(kind="phone")
      Img(file="frame/app.svg" alt="The home screen")
    Frame(kind="phone")
      Img(file="frame/app.svg" alt="The activity list" position="center 38%")
    Frame(kind="phone" chrome="light")
      Img(file="frame/app.svg" alt="This month's chart" position="center 80%")

  Slide
    h2 Last quarter, as it was presented
    Frame(kind="laptop")
      MiniDeck
        Slide(kind="cover")
          .bar
          h1 Q3 review
          p.muted Platform team · October 2026

  Slide(layout="split" layout-columns="2fr 3fr")
    h2 Start in one line
    div
      p Create a talk, pick a theme, and it is served with hot reload.
      p.muted.text-sm Node 22 or newer.
    Frame(kind="terminal" name="zsh — my-talk")
      pre {{ term }}

  Slide
    h2 Inside the app: three plans
    Frame(kind="window" name="Lumen — Billing")
      .cols-3
        Card
          h3 Free
          p.muted.text-sm One dashboard
        Card(tone="accent")
          h3 Team
          p.muted.text-sm Shared sources
        Card
          h3 Business
          p.muted.text-sm Audit and SSO

  Slide(layout="split" layout-columns="1fr 1fr")
    h2 Reading, on a tablet
    Frame(kind="tablet" caption="The Long Read, in the reader")
      Img(file="frame/reader.svg" alt="An article in the reader")
    div
      p Long articles fit the screen, and the picture stays at the top.
      p.muted.text-sm A tablet keeps its shape: the side gives it room at both sides.

  Slide(layout="full")
    h2 Full: the browser is the slide
    Frame(kind="browser" url="https://lumen.app/" chrome="dark")
      Img(file="frame/landing.svg" alt="Lumen's home page")
</template>

<script setup>
import { h } from 'vue'
import { Badge, Card, Img, ProgressBar, SlideNumber } from 'araojs'
import Frame from '../../../src/components/Frame.vue'
import MiniDeck from './frame-board/MiniDeck.vue'
import Scene from './frame-board/Scene.vue'
import ThemeBar from './frame-board/ThemeBar.vue'

const chromes = ['light', 'dark', undefined]
// a device's width over its height (Frame.vue), for the cells that hold one at a set height
const ratio = { browser: 1.3, window: 1.3, terminal: 1.3, phone: 0.4931, tablet: 0.7198, laptop: 1.7584, desktop: 1.3187, watch: 0.5618 }
const shots = { browser: 'frame/landing.svg', window: 'frame/dashboard.svg', phone: 'frame/app.svg', tablet: 'frame/reader.svg', laptop: 'frame/dashboard.svg', desktop: 'frame/dashboard.svg', watch: 'frame/app.svg' }
const shotOf = (k) => shots[k]
const nameOf = (k) => (k === 'terminal' ? 'zsh' : k === 'window' ? 'Lumen' : undefined)

const termShort = `$ npm create arao@latest
✔ Theme › meridian
$ npm run dev`
const term = `$ npm create arao@latest my-talk
✔ Template › minimal
✔ Theme › meridian
$ cd my-talk && npm run dev
  VITE ready in 412 ms
  ➜ Local: http://localhost:5173/`

const summary = [
  { n: 1, what: 'Which kinds', options: 'A three · B six · C eight', pick: 'B', short: 'the six asked for' },
  { n: 2, what: 'The chrome', options: "A the libraries' look · B Arao's, flat", pick: 'B', short: 'every colour a token' },
  { n: 3, what: 'How it is written', options: 'decided by the owner', pick: 'Decided', short: 'Frame(kind="…"), looks as tokens' },
  { n: 4, what: 'A screenshot inside', options: 'A cover from the top · B contain · C a point', pick: 'A', short: 'C is the Img\'s position' },
  { n: 5, what: 'A shortcut on Img', options: 'A Frame alone · B Img(frame) · C Img.phone', pick: 'A', short: 'one way; Frame takes the caption' },
  { n: 6, what: 'The address', options: 'A prop · B template · C both', pick: 'C', short: "Img's caption pattern" },
]

const sets = [
  { letter: 'A', title: 'Three', sub: 'a web page, a mobile app, a desktop app', kinds: ['browser', 'phone', 'window'] },
  { letter: 'B', title: 'Six: the ones asked for', sub: '+ terminal, tablet, laptop', kinds: ['browser', 'window', 'terminal', 'phone', 'tablet', 'laptop'], picked: true },
  { letter: 'C', title: 'Eight', sub: '+ desktop, watch (devices.css draws them well)', kinds: ['browser', 'window', 'terminal', 'phone', 'tablet', 'laptop', 'desktop', 'watch'] },
]

const looks = [
  { letter: 'A', title: "The libraries' look, as it is", sub: 'fixed colours: macOS, metal, a lens', look: 'real',
    code: `Frame(kind="browser" url="https://lumen.app/" chrome="dark")
//- its colours in Frame.vue, the same in every theme` },
  { letter: 'B', title: "Arao's, flat", sub: 'every colour a token', look: 'flat', picked: true,
    code: `Frame(kind="browser" url="https://lumen.app/" chrome="dark")
//- a theme: --ar-frame-dark-color: #1e1f24` },
]

const apiCode = `Frame(kind="browser" url="lumen.app/dashboard")
  Img(file="dashboard.png" alt="…")
Frame(kind="phone")
  Img(file="app.png" alt="…")
Frame(kind="terminal" name="zsh")
  pre npm create arao@latest`

const fits = [
  { letter: 'A', title: 'Cover, from the top', sub: 'the default in a Frame', img: {}, picked: true,
    code: `Frame(kind="browser" url="https://lumen.app/")
  Img(file="landing.png" alt="…")` },
  { letter: 'B', title: 'Contain', sub: 'the whole page, made small', img: { fit: 'contain' },
    code: `Frame(kind="browser" url="https://lumen.app/")
  Img(file="landing.png" alt="…" fit="contain")` },
  { letter: 'C', title: 'Scrolled to a point', sub: "Img's own position", img: { position: 'center 62%' },
    code: `Frame(kind="browser" url="https://lumen.app/")
  Img(file="landing.png" alt="…"
    position="center 62%")` },
]

const shortcuts = [
  { letter: 'A', title: 'Frame alone', picked: true,
    code: `Frame(kind="browser" url="https://lumen.app/")
  Img(file="landing.png" alt="…")
Frame(kind="phone" caption="The new home screen")
  Img(file="app.png" alt="…")`,
    note: 'Two lines for a framed picture. The caption is the Frame\'s, under it.' },
  { letter: 'B', title: 'And Img(frame="…")',
    code: `Img(file="landing.png" alt="…"
  frame="browser" url="https://lumen.app/")
Img(file="app.png" alt="…"
  frame="phone" caption="The new home screen")`,
    note: 'One line, but two ways to write the same, and Img takes url, name and chrome too.' },
  { letter: 'C', title: 'And a class: Img.phone',
    code: `Img.browser(file="landing.png" alt="…")
Img.phone(file="app.png" alt="…"
  caption="The new home screen")`,
    note: "The issue's first idea: CSS only. No address (a class has no text to show), no text or slide inside." },
]

const urls = [
  { letter: 'A', title: 'A prop', sub: 'plain text', code: `Frame(kind="browser"
  url="https://lumen.app/reports?range=30d")` },
  { letter: 'B', title: 'A template', sub: 'markup: a part set apart', code: `Frame(kind="browser")
  template(#url) lumen.app/reports#[mark ?range=30d]` },
  { letter: 'C', title: 'Both; the template wins', sub: "as Img's caption (#130)", picked: true, code: `Frame(kind="browser" url="https://lumen.app/reports")
//- or, with a part set apart:
Frame(kind="browser")
  template(#url) lumen.app/reports#[mark ?range=30d]` },
]
</script>

<style>
/* The board's own look, around the options (never inside a Scene: what is set here on an element
   that holds one would reach its slide, so the options' boxes set nothing that is inherited) */
.ar-slide.fb-board { padding: 44px 72px 52px; }
.ar-slide.fb-board > .ar-header { margin-bottom: 20px; }
.ar-slide.fb-board .ar-subtitle { font-size: 30px; }
.fb-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 36px; row-gap: 12px; align-items: start; }
.fb-option, .fb-set {
  display: grid; grid-row: span var(--fb-rows, 2); grid-template-rows: subgrid; align-content: start; min-width: 0;
  padding: 14px; border-radius: 16px;
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ar-fg-color) 14%, transparent);
}
.fb-option.fb-picked, .fb-set.fb-picked {
  box-shadow: inset 0 0 0 4px var(--ar-accent-color);
  background: color-mix(in srgb, var(--ar-accent-color) 7%, transparent);
}
.fb-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; font-size: 26px; line-height: 1.2; }
.fb-letter {
  flex: none; display: grid; place-items: center; width: 1.7em; height: 1.7em;
  border-radius: 10px; font-weight: 800;
  background: var(--ar-fg-color); color: var(--ar-bg-color);
}
.fb-picked .fb-letter { background: var(--ar-accent-color); color: var(--ar-accent-foreground); }
.fb-sub { color: var(--ar-muted-color); font-size: .85em; }
.fb-scene { border-radius: 8px; overflow: hidden; box-shadow: 0 0 0 1px color-mix(in srgb, var(--ar-fg-color) 22%, transparent), 0 6px 18px rgb(0 0 0 / .12); }
.fb-code {
  margin: 0; padding: 10px 14px; border-radius: 10px; overflow: hidden;
  font: 16px/1.45 var(--ar-font-mono); white-space: pre;
  background: color-mix(in srgb, var(--ar-fg-color) 7%, transparent);
}
.fb-note { margin: 0; font-size: 21px; line-height: 1.3; color: var(--ar-muted-color); }
.fb-rec { display: flex; align-items: baseline; gap: 18px; margin: auto 0 0; padding-top: 16px; font-size: 26px; line-height: 1.3; }
.fb-rec .ar-badge { flex: none; }
.fb-summary, .fb-libs { font-size: 28px; }
.fb-summary td:first-child { font-weight: 700; }
.fb-libs { font-size: 25px; }
.fb-libs tr.fb-base td { background: color-mix(in srgb, var(--ar-accent-color) 9%, transparent); }

/* 3: the decision taken, and the rule beside it */
.fb-decided { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 40px; align-items: start; }
.fb-decided > .fb-option { display: flex; flex-direction: column; gap: 12px; }
.fb-rules { font-size: 28px; line-height: 1.35; }
.fb-rules-head { margin: 0 0 .6em; font-weight: 700; color: var(--ar-accent-color); }
.fb-rules li { margin-bottom: .6em; }
.fb-rules code { white-space: nowrap; font-size: .8em; }

/* the frames drawn small (1, 2): their chrome at the scale they are drawn at, as a picture of a
   frame at full size would be (a board-only zoom: Frame's own floor keeps a real one legible) */
.fb-cell, .fb-mcell { --ar-frame-min-text: 0px; }
.fb-cell .ar-frame-shell, .fb-mcell .ar-frame-shell { --_ar-frame-u: .4px; }
.fb-closeup .ar-frame-shell { --_ar-frame-u: .7px; }
/* 6: the top of the same browser at full size, its address as the audience reads it */
.fb-closeup { height: 96px; overflow: hidden; border-radius: 12px; }
.fb-closeup > .ar-frame { flex: none; height: 380px; }

/* 1: the sets, one under another, each a strip of its kinds at one height */
.fb-sets { display: flex; flex-direction: column; gap: 14px; }
.fb-set { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; }
.fb-strip { --fb-h: 160px; display: flex; align-items: flex-end; gap: 16px; }
.fb-cell { display: flex; flex-direction: column; align-items: center; gap: 6px; width: calc(var(--fb-h) * var(--fb-r)); height: calc(var(--fb-h) + 30px); }
.fb-kind { font: 600 19px/1 var(--ar-font-mono); color: var(--ar-muted-color); }

/* 2: two options side by side; in each, a matrix of kinds × palettes */
.fb-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px; }
.fb-two > .fb-option { display: flex; flex-direction: column; gap: 12px; }
.fb-matrix { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 16px; }
.fb-col { font: 600 18px/1 var(--ar-font-mono); color: var(--ar-muted-color); text-align: center; }
.fb-mcell { display: flex; height: 160px; }
.fb-devs { display: flex; justify-content: space-between; align-items: flex-end; height: 215px; }
.fb-devs.fb-laptops { height: 150px; }
.fb-dcell { display: flex; height: 100%; width: calc(215px * var(--fb-r)); }
.fb-laptops .fb-dcell { width: calc(150px * var(--fb-r)); }
.fb-two .fb-code { font-size: 15px; }
</style>
