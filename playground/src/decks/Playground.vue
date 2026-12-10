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

  //- timelines and processes: classes on a plain ol, an item per step (utilities.css)
  Slide
    h2 Product roadmap
    ol.timeline
      li.done
        strong Q1 · Discovery
        p Twelve customer interviews, one problem worth solving
      li.done(v-step="2")
        strong Q2 · Private beta
        p Three design partners, weekly releases
      li.current(v-step="3" aria-current="step")
        strong Q3 · Public beta
        p Self-serve sign-up, usage-based pricing
      li(v-step="4")
        strong Q4 · General availability
        p SLA, SSO and audit logs
      li(v-step="5")
        strong 2027 · Platform
        p A public API and a marketplace

  Slide
    h2 How we got here
    ol.timeline.horizontal
      li #[strong 2014] A script on one laptop
      li #[strong 2016] The first paying team
      li #[strong 2018] Open-sourced
      li #[strong 2020] Series A, forty people
      li #[strong 2023] Four offices
      li #[strong 2026] One million decks

  Slide
    h2 Our method: circles
    ol.process
      li(v-for="(s, i) in method" :key="s.name" v-step="i + 1")
        strong {{ s.name }}
        p {{ s.what }}

  Slide
    h2 Our method: chevrons
    ol.process.chevrons
      li(v-for="(s, i) in method" :key="s.name" :class="{ current: i === 1 }")
        strong {{ s.name }}
        p {{ s.what }}

  Slide
    h2 Our method: connected
    ol.process.connected
      li(v-for="(s, i) in method" :key="s.name" v-step="i + 1")
        strong {{ s.name }}
        p {{ s.what }}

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

const method = [
  { name: 'Discover', what: 'Interview the people who will use it' },
  { name: 'Define', what: 'One problem, one measure of success' },
  { name: 'Build', what: 'The smallest thing that answers it' },
  { name: 'Measure', what: 'Ship it to a few, then decide' },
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
