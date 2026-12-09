<!-- For developing the library (npm run dev): one slide per moving part, every library layout
     among them. The real decks live in the slides projects that use the library. -->
<template lang="pug">
Deck
  ProgressBar
  SlideNumber
  //- on every slide but the cover and the sections (the last one asks for it)
  template(#footer)
    span Arao · playground

  Slide(layout="cover")
    .bar
    h1 Arao playground
    p.muted The library's source, served as a slides project

  Slide
    h2 Steps
    ul
      li From the start
      li(v-step="2") From step 2
      li(v-step="3") From step 3
    Notes
      p Notes show in the presenter view.

  //- the deck's sections, from the slides of layout section, each marked from here (Agenda, in
  //- any slide: its look is its own): before the first section, none current, all upcoming
  Slide
    h2 Agenda
    Agenda

  Slide(layout="section")
    h1 Layouts

  Slide.center
    h2 A centred body
    h3 A subtitle: the h3 right after the title
    p The body starts under the title on every slide; .center centres it both ways.
    p.muted .bottom puts it at the bottom, .top back at the top.

  Slide(layout="grid")
    h2 A grid of blocks
    div(v-for="(f, i) in features" :key="f.icon" v-step="i + 1")
      Icon(:name="f.icon")
      h3 {{ f.name }}
      p {{ f.what }}

  Slide(layout="split" divider="2px solid color-mix(in srgb, currentColor 20%, transparent)")
    h2 Two sides
    div
      h3 #[Icon(name="lucide:git-fork")] Before
      ul
        li Every team rolled its own
        li Twelve ways to log
    div(v-step="2")
      h3 #[Icon(name="lucide:package-check")] After
      ul
        li One starter for all
        li One version to bump

  Slide(layout="quote")
    blockquote Simplicity is prerequisite for reliability.
    cite Edsger W. Dijkstra

  Slide(layout="statement")
    h2 90 %
    p of the slides of a talk are a title and three points

  Slide(layout="overlay" position="top-right")
    Background(src="cies.svg")
    h2 Text over a picture
    p Nine places for the text, each with its own scrim.

  Slide(layout="caption")
    h2 A picture and its caption
    figure
      Img(file="cies.svg" alt="The Cíes islands at dusk")
      figcaption The Cíes islands, drawn in flat bands

  Slide(layout="image-right" columns="3fr 2fr")
    template(#image)
      Img(file="shapes.svg" alt="Shapes")
    h2 A picture
    p It fills its side edge to edge, top to bottom; the footer stays, over it.

  Slide(layout="section")
    h1 Building blocks

  //- after the second section: the first done, the second current, the third upcoming
  Slide
    h2 Where we are
    Agenda

  Slide
    h2 A snippet
    Snippet(file="Hello.java" :highlights='{ "4": 2, "5:println": 3 }')

  Slide
    Background(src="shapes.svg" opacity="0.15")
    h2 A background
    p Behind everything, edge to edge, wherever it is written in the slide.
    //- a tint from step 2 (v-step on it), a wash from step 3 (v-step around it)
    Background.tint(v-step="2")
    div(v-step="3")
      Background.wash

  //- the slide's structure is its layout's; inside a block, the utility classes arrange and mark
  Slide(layout="split")
    h2 Utility classes
    div
      h3 A row, a stack
      .stack
        .row
          Icon.accent(name="lucide:ruler" size="120")
          .stack.gap-sm.grow
            p.text-lg Classes arrange what is inside a block
            p.text-sm.muted row, stack, cols, gap, grow, and the alignments
        p Mark a #[span.highlight word], say it in #[span.accent the accent], or #[span.upper.muted label] it.
    div(v-step="2")
      h3 Columns
      .cols.grow.middle(style="--ar-cols: 3fr 2fr")
        Snippet(code="npm install\nnpm run dev" lang="bash" name="terminal" fit :line-numbers="false")
        ul.text-sm
          li Code beside a list
          li.muted Each centred in its column

  Slide
    h2 A table
    table
      thead
        tr
          th Zone
          th What goes there
      tbody
        tr(v-for="(z, i) in zones" :key="z.name" v-step="i + 1")
          td {{ z.name }}
          td {{ z.what }}

  //- a slide of the project's own: a component that wraps Slide (src/slides/WrappedSlide.vue)
  WrappedSlide
    h2 A slide in a component
    p(v-step="2") It counts as a slide: its place, its title, its steps, its page.

  Slide.no-footer(layout="grid" icon-size="120px")
    h2 #[Icon(name="lucide:shapes")] Icons
    div(v-for="(t, i) in tech" :key="t.icon" v-step="i + 1")
      Icon(:name="t.icon" :label="t.label")
      h3 {{ t.label }}

  Slide(layout="epigraph" size="48px")
    h2 A layout of the project's own
    blockquote A layout is a CSS file: this one is src/layouts/epigraph.css.
    p The playground
    p Its doc block, its tokens and its parameters work as the library's do.

  //- key figures (Stat): a row of three in columns, figures and labels on one line; each delta's
  //- colour says better or worse (a latency down is better: good="down"), its sign and mark which
  //- way it went; the caption is the default slot. The row alone on the slide: in the middle
  Slide.middle
    h2 Q3 in numbers
    .cols-3
      Stat(value="120" unit="ms" label="p95 latency, checkout" delta="−42 ms" good="down") vs Q2, at the edge
      Stat(value="€1.2M" label="Revenue" delta="+12%" v-step="2") Finance, Q3 report
      Stat(value="98.6%" label="Uptime" delta="0.0 pt" trend="flat" v-step="3") Status page, 90 days

  //- one figure for the whole slide: a text-* class on the Stat sizes all of it, --ar-stat-size
  //- its figure alone
  Slide.center
    h2 Since the move to the platform
    Stat.text-lg(value="3×" label="faster from merge to production" delta="−18 min per deploy" good="down" style="--ar-stat-size: 4.4em")

  //- its looks, a class on it: plain (the default), card, rule, and card with rule
  Slide
    h2 Four looks
    .cols-4
      Stat.plain(value="42" unit="k" label="plain" delta="+8%") on the slide
      Stat.card(value="42" unit="k" label="card" delta="+8%") on a surface
      Stat.rule(value="42" unit="k" label="rule" delta="+8%") under a rule
      Stat.card.rule(value="42" unit="k" label="card rule" delta="+8%") both

  //- in a layout: a side of split, a stack of them beside the text
  Slide(layout="split" columns="3fr 2fr")
    h2 Where the money went
    div
      p The platform team moved every service to one runtime in two quarters.
      p.muted Cloud spend fell while traffic grew: the cost per request is a third of what it was.
    .stack
      Stat.rule(value="−31%" label="cloud spend" delta="−€26k a month" good="down")
      Stat.rule(value="2.4M" label="requests a day" delta="+48%" v-step="2")

  Slide.with-footer(layout="section")
    h1 The end
</template>

<script setup>
import { ProgressBar, SlideNumber } from 'araojs'
import WrappedSlide from '../slides/WrappedSlide.vue'

// written out here, so the Vite plugin finds and builds in these icons
const tech = [
  { icon: 'simple-icons:vuedotjs', label: 'Vue' },
  { icon: 'simple-icons:vite', label: 'Vite' },
  { icon: 'lucide:rocket', label: 'Launch' },
]

const features = [
  { icon: 'lucide:file-code', name: 'One Vue file', what: 'Slides as components' },
  { icon: 'lucide:monitor', name: 'Any screen', what: 'One canvas, scaled' },
  { icon: 'lucide:printer', name: 'And a PDF', what: 'Every step a page' },
  { icon: 'lucide:palette', name: 'Themes', what: 'Tokens, not stylesheets' },
  { icon: 'lucide:presentation', name: 'Presenter view', what: 'Notes, timer, next step' },
]

const zones = [
  { name: 'Header', what: 'The heading the slide starts with, and its subtitle' },
  { name: 'Body', what: 'Everything else, from the top unless the slide or the theme says otherwise' },
  { name: 'Footer', what: 'The deck’s #footer, on every slide but covers and sections' },
]
</script>

<style scoped>
/* classes on a Background go on what it draws, scoped styles included */
.tint { background: rgb(0 0 0 / .08); }
.wash { background: linear-gradient(transparent 60%, color-mix(in srgb, var(--ar-accent) 25%, transparent)); }
</style>
