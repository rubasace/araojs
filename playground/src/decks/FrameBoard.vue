<!-- Frame (issue #138), the final prototype: what it is, every decision taken. A Frame is a device
     or a window drawn around anything (src/components/Frame.vue); a Snippet's window is one. The
     deck shows the decisions taken, the eight kinds, each in a real slide (a side of split, the
     blocks of grid, under a title, the full layout; a picture, text, blocks, a slide), the size
     of a window with long and short content, with and without fit, beside a Snippet, content
     too long even shrunk to its floor (cut, and the layout lint's warning), what moved
     from Snippet to Frame, and its tokens. The theme: the bar at the top right, or t. -->
<template lang="pug">
Deck
  ProgressBar
  SlideNumber
  ThemeBar
  template(#footer)
    span Frame · issue #138

  //- ---------------------------------------------------------------- 1 · cover
  Slide(kind="cover")
    .bar
    h1 Frame
    p A device or a window drawn around anything: a picture, text, a whole slide.
    p.muted.text-sm Issue #138 · every decision taken · built on daisyUI's mockups and devices.css's measures (both MIT, notices in Frame.vue) · the theme: the bar at the top right, or t

  //- ---------------------------------------------------------------- 2 · the decisions
  Slide.fb-board(:footer="false")
    h2 Every decision, taken
    .fb-decisions
      Card(v-for="d in decisions" :key="d.what")
        Badge(tone="success" look="solid" pin="top-end") Decided
        h3 {{ d.what }}
        p(data-ar-wrap-ok) {{ d.pick }}
    p.fb-principle(data-ar-wrap-ok) #[b A rule for the whole library:] components are not related to each other, except in very specific cases, such as a Snippet drawing its window with Frame's.

  //- ---------------------------------------------------------------- 3 · the kinds
  Slide.fb-board(:footer="false")
    h2 Eight kinds: three windows, five devices
    .fb-kinds
      .fb-row
        .fb-kcell.fb-win(v-for="k in ['browser', 'window', 'terminal']" :key="k")
          Frame(:kind="k" :url="k === 'browser' ? 'https://lumen.app/' : undefined" :name="nameOf(k)")
            Img(v-if="shotOf(k)" :file="shotOf(k)" alt="")
            pre(v-else) {{ termShort }}
          code {{ k }}
      .fb-row
        .fb-kcell(v-for="k in ['phone', 'tablet', 'laptop', 'desktop', 'watch']" :key="k" :style="{ '--fb-r': ratio[k] }")
          Frame(:kind="k")
            Img(:file="shotOf(k)" alt="")
          code {{ k }}
    p.fb-note A window's corners are the theme's (its large radius step: square in the terminal theme); a device's are its own in every theme, as a phone is round whatever the theme. Every frame is raised: #[code --ar-frame-shadow], else #[code --ar-elevation].

  //- ---------------------------------------------------------------- 4..11 · in real slides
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

  Slide(layout="grid")
    h2 On the desk and on the wrist
    Frame(kind="desktop")
      Img(file="frame/dashboard.svg" alt="The dashboard on a monitor")
    Frame(kind="watch")
      Img(file="frame/app.svg" alt="The app on a watch" position="center 30%")

  Slide(layout="full" :footer="true")
    h2 Full: a window on the slide
    Frame(kind="browser" url="https://lumen.app/")
      Img(file="frame/landing.svg" alt="Lumen's home page")
    p.fb-fullnote(data-ar-wrap-ok) The page is a fixed screenshot: it is the same in every theme. The window's chrome follows the theme (no chrome prop). In full, a Frame keeps the slide's padding, the footer's band and the slide number's corner clear.

  //- ---------------------------------------------------------------- 12 · a tall page
  Slide(layout="split" layout-columns="2fr 3fr")
    h2 A tall page, scrolled with position
    div
      p A screenshot covers the screen from its top. Img's own #[code position] shows a lower part of it: no new prop.
      pre.fb-code {{ scrollCode }}
      p.fb-note Idea, not built: a different position per step would scroll the page on click.
    Frame(kind="browser" url="https://lumen.app/#features")
      Img(file="frame/landing.svg" alt="Lumen's features and analytics" position="center 40%")

  //- ---------------------------------------------------------------- 13, 15 · size and fit
  Slide.fb-board(:footer="false")
    h2 Long content: the window keeps its size, the content shrinks
    .fb-three
      .fb-col
        .fb-head #[code Frame(kind="terminal")]
        Frame(kind="terminal" name="zsh — build")
          pre {{ longLog }}
        p.fb-note The slide's shape, as large as fits; its text shrunk just enough (never grown), down to 60%.
      .fb-col
        .fb-head #[code Frame(kind="terminal" fit)]
        Frame(kind="terminal" name="zsh — build" fit)
          pre {{ longLog }}
        p.fb-note fit: the window hugs its content, as tall as it needs, up to the box.
      .fb-col
        .fb-head #[code Snippet]
        Snippet(:code="longLog" lang="text" name="zsh — build" :line-numbers="false")
        p.fb-note A Snippet: the same window (it is a Frame's), its code shrunk by its own rule.

  //- ---------------------------------------------------------------- 14 · too much: the floor
  Slide(layout="split" layout-columns="1fr 1fr")
    h2 Too much for its screen: shrunk to 60%, then cut
    div(data-ar-wrap-ok)
      p The content shrinks down to #[code --ar-frame-min-scale] (.6, as #[code Slide(fit)]'s floor) and no further: what is left is cut at the screen's edge.
      p.fb-note In development the console says so, naming the slide; #[code arao export --strict-layout] fails on it. As it reads here, in meridian:
      pre.fb-warn {{ floorWarning }}
    Frame(kind="terminal" name="zsh — test")
      pre {{ testLog }}

  Slide.fb-board(:footer="false")
    h2 Short content: fit hugs it, as a Snippet's fit does
    .fb-three
      .fb-col
        .fb-head #[code Frame(kind="window")]
        Frame(kind="window" name="Lumen")
          p Saved. #[span.muted Your dashboard is shared with the team.]
        p.fb-note The standard size: the same on every slide, the content at its top start.
      .fb-col
        .fb-head #[code Frame(kind="window" fit)]
        Frame(kind="window" name="Lumen" fit)
          p Saved. #[span.muted Your dashboard is shared with the team.]
        p.fb-note fit: as large as its content.
      .fb-col
        .fb-head #[code Snippet(fit)]
        Snippet(code="npm run export -- --deck demo" lang="bash" name="zsh" fit :line-numbers="false")
        p.fb-note Snippet's fit, unchanged: Frame's fit.

  //- ---------------------------------------------------------------- 16, 17 · Snippet through Frame
  Slide(layout="split")
    h2 A Snippet draws its window with Frame's
    Snippet(:code="setupCode" lang="bash" name="setup.sh" :highlights='{ "2": 2, "4:dev": 3 }')
    Frame(kind="terminal" name="setup.sh")
      pre {{ setupCode }}

  Slide.fb-board(:footer="false")
    h2 What moved from Snippet to Frame
    .fb-moved
      table.compact.fb-renames
        thead
          tr
            th Snippet's token (removed)
            th Frame's token
        tbody
          tr(v-for="r in renames" :key="r[0]")
            td: code {{ r[0] }}
            td: code {{ r[1] }}
      div
        h3 Breaking, and what changes on screen
        ul.fb-changes
          li(data-ar-wrap-ok) The nine tokens are renamed, no aliases: a theme that set them sets the new names (the six themes are updated).
          li(data-ar-wrap-ok) A Snippet's shadow is a frame's: --ar-frame-shadow, else --ar-elevation. In base and dark it is lighter than the old code shadow; --ar-elevation: none lays Snippets flat too.
          li(data-ar-wrap-ok) The room beside it in a column: 24px by default (it was 70px); the themes with a heavy shadow keep 70 to 90px.
          li(data-ar-wrap-ok) Its bar shrinks with a window narrower than 1380px, down to --ar-frame-chrome-min (.7): in a column, a Snippet has a smaller bar.
          li(data-ar-wrap-ok) Stays Snippet's: --ar-code-theme, -size, -bg-color, -fg-color, -muted-color, -hl-color, -hl-tint, -duration. A Snippet has no chromeless form today, nor now.
          li(data-ar-wrap-ok) Its highlight is Arao's: --ar-code-hl-color, else --ar-highlight-color, else the accent. A theme's highlight colour is its code's too; no theme changes on screen (none sets --ar-highlight-color).

  //- ---------------------------------------------------------------- 18 · the tokens
  Slide.fb-board(:footer="false")
    h2 Every look value is a token
    .fb-tokens
      .fb-tlist
        div(v-for="g in tokenGroups" :key="g.title")
          h3 {{ g.title }}
          code(v-for="t in g.tokens" :key="t") {{ t }}
      .fb-example
        .fb-exframes
          Frame(kind="browser" url="https://lumen.app/" :style="exBrowser")
            Img(file="frame/dashboard.svg" alt="")
          Frame(kind="phone" :style="exPhone")
            Img(file="frame/app.svg" alt="")
        pre.fb-code {{ exCode }}
</template>

<script setup>
import { ProgressBar, SlideNumber } from 'araojs'
import MiniDeck from './frame-board/MiniDeck.vue'
import ThemeBar from './frame-board/ThemeBar.vue'

// a device's width over its height (tokens.css), for the cells that hold one at a set height
const ratio = { phone: 0.4931, tablet: 0.7198, laptop: 1.7584, desktop: 1.3187, watch: 0.5618 }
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
  ➜ Local: localhost:5173`
const longLog = `$ npm run build
> vite build
✓ 214 modules
✓ built, 2.41s
→ dist/ 413 kB`
// too long for a window even at 60%: cut (slide 14)
const testLog = `$ npm test
> my-talk@1.0.0 test
> vitest run
 ✓ slides/cover.test.ts (3 tests) 12ms
 ✓ slides/agenda.test.ts (5 tests) 18ms
 ✓ slides/roadmap.test.ts (4 tests) 15ms
 ✓ slides/team.test.ts (6 tests) 21ms
 ✓ slides/numbers.test.ts (8 tests) 30ms
 ✓ slides/demo.test.ts (2 tests) 9ms
 ✓ slides/pricing.test.ts (7 tests) 26ms
 ✓ slides/faq.test.ts (9 tests) 33ms
 ✓ slides/thanks.test.ts (1 test) 4ms
 Test Files  10 passed (10)
      Tests  52 passed (52)
   Start at  09:41:12
   Duration  1.24s`
const floorWarning = `[arao] layout: deck "FrameBoard", slide 14 "Too much for its screen: shrunk to 60%, then cut": a terminal Frame in the body clips its content: 353px at the bottom and 46px at the right cut off, even shrunk to 60%, its least (--ar-frame-min-scale: 0.6) (put less on it, or give it more room: a larger block, fit on a window; or lower --ar-frame-min-scale). Fix the slide (shorter text, more room, a smaller size), or, if it is meant, mark it data-ar-wrap-ok.`
const setupCode = `#!/bin/sh
npm create arao@latest my-talk
cd my-talk
npm run dev`

const decisions = [
  { what: 'Its kinds', pick: 'All eight: browser, window, terminal, phone, tablet, laptop, desktop, watch' },
  { what: 'Its chrome', pick: "Arao's, flat: every colour a token, no fixed look" },
  { what: 'How it is written', pick: 'Frame(kind="…"): a closed option is a prop; values are tokens' },
  { what: 'A screenshot in it', pick: "Covers the screen from its top; Img's position scrolls it" },
  { what: 'A shortcut on Img', pick: 'None: Frame is its own component, Img is unchanged' },
  { what: 'The address', pick: 'url, a prop, and template(#url), a slot: the slot wins' },
  { what: 'Snippet', pick: "Draws its window with Frame's: one chrome, one token set" },
  { what: 'Its size', pick: "A window, Snippet's logic (fit hugs); a device, its own shape" },
  { what: 'Its corners', pick: "A window, the theme's radius; a device, its own in every theme" },
  { what: 'Raised', pick: "By default, its own shadow token, else the system's elevation; none lays it flat" },
  { what: 'In full', pick: "It keeps the slide's padding: an object on the slide, not a bleed" },
  { what: 'Its look', pick: 'A token for every value: colours, sizes, the bezel, the notch, the aspect' },
]

const scrollCode = `Frame(kind="browser" url="https://lumen.app/#features")
  Img(file="landing.png" alt="…" position="center 40%")`

const renames = [
  ['--ar-code-bar-color', '--ar-frame-bar-color'],
  ['--ar-code-title-color', '--ar-frame-bar-foreground'],
  ['--ar-code-title-size', '--ar-frame-text-size'],
  ['--ar-code-light-1/2/3-color', '--ar-frame-light-1/2/3-color'],
  ['--ar-code-radius', '--ar-frame-radius'],
  ['--ar-code-shadow', '--ar-frame-shadow'],
  ['--ar-code-shadow-room', '--ar-frame-shadow-room'],
  ['--ar-code-aspect', '--ar-frame-aspect'],
  ['--ar-code-width', '--ar-frame-width'],
]

const tokenGroups = [
  { title: 'A window: shape and bar (px at full size)', tokens: ['--ar-frame-aspect', '--ar-frame-width', '--ar-frame-bar-size', '--ar-frame-bar-pad', '--ar-frame-text-size', '--ar-frame-font', '--ar-frame-light-size', '--ar-frame-light-gap', '--ar-frame-light-1/2/3-color', '--ar-frame-field-size', '--ar-frame-field-radius', '--ar-frame-chrome-min', '--ar-frame-radius'] },
  { title: 'Colours', tokens: ['--ar-frame-bar-color', '--ar-frame-bar-foreground', '--ar-frame-field-color', '--ar-frame-edge-color', '--ar-frame-body-color', '--ar-frame-body-foreground', '--ar-frame-island-color', '--ar-frame-camera-color', '--ar-frame-base-color', '--ar-frame-screen-color', '--ar-frame-screen-foreground'] },
  { title: 'chrome="light" | "dark"', tokens: ['--ar-frame-chrome-light-color, -foreground', '--ar-frame-chrome-light-screen-color, -foreground', '--ar-frame-chrome-dark-…: the same four'] },
  { title: 'The screen, a terminal', tokens: ['--ar-frame-pad', '--ar-frame-min-scale', '--ar-frame-terminal-color', '--ar-frame-terminal-foreground', '--ar-frame-terminal-font', '--ar-frame-terminal-size'] },
  { title: 'Raised', tokens: ['--ar-frame-shadow', '--ar-frame-shadow-room'] },
  { title: 'Devices (fractions of their width)', tokens: ['--ar-frame-<kind>-aspect, -bezel, -radius, -screen-radius', '  (phone, tablet, laptop, desktop, watch)', '--ar-frame-phone-island-width, -height, -top', '--ar-frame-tablet-camera', '--ar-frame-laptop-lid, -chin, -base, -notch', '--ar-frame-desktop-chin, -stand-width, -stand-height, -foot-width', '--ar-frame-watch-band'] },
]

const exBrowser = {
  '--ar-frame-bar-color': '#1d2b4a', '--ar-frame-bar-foreground': '#dbe6ff', '--ar-frame-radius': '4px',
  '--ar-frame-light-1-color': '#7aa2f7', '--ar-frame-light-2-color': '#7aa2f7', '--ar-frame-light-3-color': '#7aa2f7',
  '--ar-frame-shadow': '0 30px 50px -24px rgb(29 43 74 / .7)',
}
const exPhone = { '--ar-frame-body-color': '#c2410c', '--ar-frame-phone-radius': '.1', '--ar-frame-phone-screen-radius': '.06', '--ar-frame-shadow': 'none' }
const exCode = `Frame(kind="browser" url="https://lumen.app/" style="
  --ar-frame-bar-color: #1d2b4a;
  --ar-frame-bar-foreground: #dbe6ff;
  --ar-frame-light-1-color: #7aa2f7; /* 2, 3 too */
  --ar-frame-radius: 4px;
  --ar-frame-shadow: 0 30px 50px -24px rgb(29 43 74 / .7)")
Frame(kind="phone" style="
  --ar-frame-body-color: #c2410c;
  --ar-frame-phone-radius: .1;
  --ar-frame-phone-screen-radius: .06;
  --ar-frame-shadow: none")`
</script>

<style>
/* The board's own look, around the frames: a denser slide for the reference pages */
.ar-slide.fb-board { padding: 44px 72px 52px; }
.ar-slide.fb-board > .ar-header { margin-bottom: 20px; }
.fb-code {
  margin: 0; padding: 12px 16px; border-radius: 10px; overflow: hidden;
  font: 16px/1.45 var(--ar-font-mono); white-space: pre;
  background: color-mix(in srgb, var(--ar-fg-color) 7%, transparent);
}
.fb-note { margin: 0; font-size: 22px; line-height: 1.3; color: var(--ar-muted-color); }
.fb-note code { white-space: nowrap; font-size: .9em; }
.fb-head { font-size: 22px; line-height: 1.2; }

/* 2: the decisions, cards with their badge pinned on their top edge */
.fb-decisions { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 30px 24px; padding-top: 12px; }
.fb-decisions .ar-card { padding: 20px 20px 14px; }
.ar-slide .fb-decisions .ar-card h3 { margin: 0 0 .3em; font-size: 30px; line-height: 1.15; }
.fb-decisions p { margin: 0; font-size: 21px; line-height: 1.3; }
.fb-principle { margin: auto 0 0; padding-top: 18px; font-size: 24px; line-height: 1.3; }

/* 3: the kinds, two rows at one height each */
.fb-kinds { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; gap: 18px; }
.fb-row { flex: 1 1 0; min-height: 0; display: flex; justify-content: space-between; gap: 18px; }
.fb-kcell { min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; width: calc((100% - 72px) / 5); }
.fb-kcell.fb-win { width: auto; flex: 1 1 0; }
.fb-kcell > .ar-frame { flex: 1 1 0; }
.fb-kcell > code { font-size: 20px; color: var(--ar-muted-color); }

/* 11: the note on the full slide, in its top padding */
.fb-fullnote {
  position: absolute; top: 30px; left: var(--ar-pad-x); right: 600px; margin: 0;
  font-size: 22px; line-height: 1.3; color: var(--ar-muted-color);
}

/* 14: the warning, as the console says it */
.fb-warn {
  margin: 0; padding: 12px 16px; border-radius: 10px; white-space: pre-wrap;
  font: 17px/1.4 var(--ar-font-mono);
  background: color-mix(in srgb, var(--ar-warning-color) 14%, transparent);
  border-left: 4px solid var(--ar-warning-color);
}

/* 13, 15: three columns, a frame in each at the height left */
.fb-three { flex: 1 1 0; min-height: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; }
.fb-col { display: flex; flex-direction: column; gap: 10px; min-width: 0; min-height: 0; }
.fb-col > :is(.ar-frame, .ar-snippet) { flex: 1 1 0; min-height: 0; }

/* 17: the renames beside what changes */
.fb-moved { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 40px; align-items: start; }
.fb-renames { font-size: 21px; }
.fb-renames code { font-size: 19px; }
.fb-moved h3 { margin: 0 0 .5em; font-size: 28px; }
.fb-changes { font-size: 22px; line-height: 1.3; }
.fb-changes li { margin-bottom: .5em; }

/* 18: the token list beside an example */
.fb-tokens { flex: 1 1 0; min-height: 0; display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 36px; }
.fb-tlist { column-count: 2; column-gap: 28px; line-height: 1.3; }
.fb-tlist > div { break-inside: avoid; margin-bottom: 14px; display: flex; flex-direction: column; align-items: flex-start; }
.ar-slide .fb-tlist h3 { margin: 0 0 4px; font-size: 21px; color: var(--ar-accent-color); }
.fb-tlist code { font-size: 17px; background: none; padding: 0; }
.fb-example { display: flex; flex-direction: column; gap: 14px; min-height: 0; }
.fb-exframes { flex: 1 1 0; min-height: 0; display: grid; grid-template-columns: 3fr 1fr; gap: 10px; }
.fb-example .fb-code { font-size: 15px; }
</style>
