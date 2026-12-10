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

  //- a kicker right before the title is the header's (utilities.css): the title still names the slide
  Slide(layout="section")
    p.kicker.pill Part 1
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
    p.kicker.line Part 2
    h1 Building blocks

  //- after the second section: the first done, the second current, the third upcoming
  Slide
    h2 Where we are
    Agenda

  //- a kicker: the line right before the title, in the header with it; its three looks
  Slide
    p.kicker Part 2 · Building blocks
    h2 A kicker above the title
    h3 Where the talk is, in a word or two
    p The line right before the title is part of the header; the title still names the slide.
    p.muted Anything else before the title makes the whole slide its body, as it always has.

  Slide(layout="grid" align="start")
    p.kicker.pill Variants
    h2 Three kickers
    div
      p.kicker Plain
      h3 In capitals
      p Small, spaced out, in the accent
    div
      p.kicker.pill Pill
      h3 On a tint
      p As wide as its words
    div
      p.kicker.line Line
      h3 A rule before it
      p In the kicker's colour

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

  //- cards (utilities.css, Cards): a surface for one block, straight in columns, each look a step
  Slide
    h2 Cards
    .cols-4
      .card(v-for="(c, i) in cardLooks" :key="c.name" :class="c.look" v-step="i + 1")
        Icon(:name="c.icon" size="64")
        h3 {{ c.name }}
        p.text-sm {{ c.what }}

  //- three plans, the one recommended an accent card, a badge on top of it
  Slide
    h2 Plans
    .cols-3
      .card(v-for="p in plans" :key="p.name" :class="{ accent: p.recommended }")
        span.badge.accent(v-if="p.recommended") Recommended
        h3 {{ p.name }}
        p
          span.text-xl {{ p.price }}
          br
          span.text-sm.muted {{ p.per }}
        ul.text-sm
          li(v-for="f in p.features" :key="f") {{ f }}

  //- cards as the blocks of grid (its rows, its icons), elevated; a badge in a heading
  Slide(layout="grid")
    h2 The team
    .card.elevated(v-for="m in team" :key="m.name")
      Icon(:name="m.icon")
      h3 {{ m.name }} #[span.badge.accent(v-if="m.badge") {{ m.badge }}]
      p {{ m.role }}

  //- cards as split's sides (its divider gives way to them), an icon beside its text in a row
  Slide(layout="split" divider="2px solid color-mix(in srgb, currentColor 20%, transparent)")
    h2 Two cards side by side
    .card.outlined
      h3 Before
      .stack.gap-sm
        .row
          Icon.muted(name="lucide:clock" size="56")
          p.grow Two days to set up a talk
        .row
          Icon.muted(name="lucide:files" size="56")
          p.grow A slide file per talk
        .row
          Icon.muted(name="lucide:paintbrush" size="56")
          p.grow Its look, slide by slide
    .card.accent(v-step="2")
      h3 After
      .stack.gap-sm
        .row
          Icon.accent(name="lucide:zap" size="56")
          p.grow One command to start
        .row
          Icon.accent(name="lucide:file-code" size="56")
          p.grow One Vue file per talk
        .row
          Icon.accent(name="lucide:palette" size="56")
          p.grow Its look, the theme's

  //- badges (utilities.css, Badges): in the title, in text, in a table's cells
  Slide
    h2 Release 2.0 #[span.badge.accent New]
    p The exporter #[span.badge Beta] writes a page per step; the presenter view #[span.badge.outlined Preview] shows the next one.
    table
      thead
        tr
          th Feature
          th Status
      tbody
        tr(v-for="s in statuses" :key="s.name")
          td {{ s.name }}
          td: span.badge(:class="s.look") {{ s.status }}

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

  //- tables: plain HTML, the classes of utilities.css (Tables). A feature matrix: marks, a
  //- highlighted column, a caption as its source line
  Slide
    h2 Plans compared
    table.highlight-3
      caption Prices per seat and month, billed yearly.
      thead
        tr
          th Feature
          th Starter
          th Team
          th Enterprise
      tbody
        tr
          th Price
          td $0
          td $12
          td Custom
        tr
          th Single sign-on
          td.no No
          td.yes Yes
          td.yes Yes
        tr
          th Audit log
          td.no No
          td.partial 30 days
          td.yes Yes
        tr
          th Uptime SLA
          td.no None
          td 99.9%
          td 99.99%
        tr
          th EU data residency
          td.no No
          td.no No
          td.yes Yes

  //- the marks alone: their words kept for a screen reader in a span.visually-hidden (unseen; the
  //- PDF's text has only what is drawn, so the words above are the ones to write when it matters)
  Slide
    h2 Plans compared, marks alone
    table.boxed.highlight-3
      thead
        tr
          th Feature
          th Starter
          th Team
          th Enterprise
      tbody
        tr
          th Single sign-on
          td.no: span.visually-hidden No
          td.yes: span.visually-hidden Yes
          td.yes: span.visually-hidden Yes
        tr
          th Audit log
          td.no: span.visually-hidden No
          td.partial: span.visually-hidden Partial
          td.yes: span.visually-hidden Yes
        tr
          th Custom roles
          td.no: span.visually-hidden No
          td.partial: span.visually-hidden Partial
          td.yes: span.visually-hidden Yes
        tr
          th EU data residency
          td.no: span.visually-hidden No
          td.no: span.visually-hidden No
          td.yes: span.visually-hidden Yes

  //- figures: right-aligned and tabular, a total in tfoot, the current quarter highlighted
  Slide
    h2 Revenue by region
    table.num.highlight-5
      caption Source: finance close, unaudited. € millions.
      thead
        tr
          th Region
          th Q1
          th Q2
          th Q3
          th Q4
          th vs 2024
      tbody
        tr(v-for="r in revenue" :key="r.region")
          th {{ r.region }}
          td(v-for="(q, i) in r.quarters" :key="i") {{ q.toFixed(1) }}
          td {{ r.yoy }}
      tfoot
        tr
          th Total
          td(v-for="(q, i) in totals" :key="i") {{ q.toFixed(1) }}
          td +17%

  //- the variants, one slide each: a class on the table (lined is the look with no class)
  Slide(v-for="v in tableVariants" :key="v")
    h2 Pipeline by stage
    h3 table.{{ v.split(' ').join('.') }}
    table.num(:class="v")
      caption Source: CRM, open and closed deals this quarter.
      thead
        tr
          th Stage
          th Deals
          th Value
          th Win rate
      tbody
        tr
          th Qualified
          td 48
          td €3.2M
          td 18%
        tr
          th Proposal
          td 21
          td €2.4M
          td 34%
        tr.highlight
          th Negotiation
          td 9
          td €1.6M
          td 61%
        tr
          th Closed won
          td 14
          td €1.1M
          td.muted n/a
      tfoot
        tr
          th Total
          td 92
          td €8.3M
          td.muted n/a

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

  //- a Stat never draws a box: plain, or under a rule (rule-top); on a card, StatCard (a .card
  //- with a Stat in it, the card's classes on it)
  Slide
    h2 Four looks
    .cols-4
      Stat(value="42" unit="k" label="plain" delta="+8%") on the slide
      Stat.rule-top(value="42" unit="k" label="rule-top" delta="+8%") under a rule
      StatCard(value="42" unit="k" label="StatCard" delta="+8%") on a card
      StatCard.elevated.rule-top(value="42" unit="k" label="StatCard.elevated.rule-top" delta="+8%") raised, a rule

  //- in a layout: a side of split, a stack of them beside the text
  Slide(layout="split" columns="3fr 2fr")
    h2 Where the money went
    div
      p The platform team moved every service to one runtime in two quarters.
      p.muted Cloud spend fell while traffic grew: the cost per request is a third of what it was.
    .stack
      Stat.rule-top(value="−31%" label="cloud spend" delta="−€26k a month" good="down")
      Stat.rule-top(value="2.4M" label="requests a day" delta="+48%" v-step="2")

  //- callouts (Callout): one message that stands out from the body. A key point after a list,
  //- revealed at step 2; its type is its colour, its icon and the word a screen reader says first
  Slide
    h2 Why one platform
    ul
      li Twelve teams, twelve ways to deploy
      li Every incident started with "which version?"
      li Onboarding took three weeks
    Callout(type="key" title="Takeaway" v-step="2") One starter, one version, one way to ship.

  //- the five types, in each of the three looks (a class on it): the rule down its side (the
  //- default, or .rule), .filled, .outlined
  Slide
    h2 Five types, three looks
    .cols-3.text-sm.gap-sm
      .stack.gap-sm(v-for="look in ['rule', 'filled', 'outlined']" :key="look")
        Callout(v-for="c in callouts" :key="c.type" :class="look" :type="c.type" :title="c.title") {{ look }}

  //- beside a Snippet, in columns: the code fills its column (.grow on the columns), the
  //- callouts a stack beside it; the second one at step 2
  Slide
    h2 Before you call it
    .cols.grow.middle(style="--ar-cols: 3fr 2fr")
      Snippet(file="Hello.java")
      .stack.gap-sm
        Callout(type="tip") Run it with #[code java Hello.java]: no build step since Java 11.
        Callout(type="warning" title="Watch out" v-step="2") The class name must match the file's.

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

  //- options side by side (layouts/compare.css): the recommended one marked, a sign between them;
  //- pros and cons, lists with a check or a cross (utilities.css), said by their aria-label
  Slide(layout="compare" marker="'vs'")
    h2 Build or buy
    div
      h3 #[Icon(name="lucide:hammer")] Build
      p.muted In-house, on our own stack
      ul.pros(aria-label="Pros")
        li Fits our process exactly
        li No licence to pay
      ul.cons(aria-label="Cons")
        li Six months to a first release
        li A team to keep it running
    div.recommended(v-step="2")
      small Recommended
      h3 #[Icon(name="lucide:shopping-cart")] Buy
      p.muted A product, configured for us
      ul.pros(aria-label="Pros")
        li Live next quarter
        li Upgrades are the vendor's
      ul.cons(aria-label="Cons")
        li A licence per seat
        li Some of our process to adapt

  //- a before and an after: two options and an arrow, here as plain columns
  Slide(layout="compare" look="columns" marker="'→'")
    h2 The migration
    div
      small Today
      h3 One monolith
      ul
        li One deploy a week, all of it
        li One database for everything
        li Forty minutes to build
    div.recommended(v-step="2")
      small Next year
      h3 Twelve services
      ul
        li Each team ships on its own
        li A database per service
        li Five minutes to build

  //- three options: their text a step smaller, the middle one recommended
  Slide(layout="compare")
    h2 Three ways out of the monolith
    div
      h3 Rewrite
      p Start again, switch over in one go.
      ul.cons(aria-label="Cons")
        li A year with nothing to show
    div.recommended
      small Our pick
      h3 Strangle
      p Replace it piece by piece, behind one facade.
      ul.pros(aria-label="Pros")
        li Value from the first month
    div
      h3 Wrap
      p Keep it, with an API in front.
      ul.cons(aria-label="Cons")
        li The debt stays where it is

  //- pros and cons in the two sides of a split, each side's heading saying which
  Slide(layout="split" divider="2px solid color-mix(in srgb, currentColor 20%, transparent)")
    h2 Kubernetes, honestly
    div
      h3 Pros
      ul.pros
        li Scales by itself
        li One way to deploy everything
        li Runs on any cloud
    div(v-step="2")
      h3 Cons
      ul.cons
        li A platform team to run it
        li A lot to learn
        li Overkill for three services

  //- a badge as an option's label (on its top edge, in the badge's own fill) and a kicker over
  //- its name: the h3 after them is still the option's name
  Slide(layout="compare" marker="'vs'")
    h2 Where the orders go
    div
      span.badge Today
      p.kicker Option A
      h3 A document store
      ul.pros(aria-label="Pros")
        li No schema to migrate
      ul.cons(aria-label="Cons")
        li Joins written by hand
    div.recommended(v-step="2")
      span.badge.accent Recommended
      p.kicker Option B
      h3 Postgres
      ul.pros(aria-label="Pros")
        li A database we already run
      ul.cons(aria-label="Cons")
        li Migrations to plan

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

const revenue = [
  { region: 'EMEA', quarters: [4.2, 4.6, 5.1, 5.8], yoy: '+14%' },
  { region: 'Americas', quarters: [6.1, 6.4, 6.9, 7.7], yoy: '+12%' },
  { region: 'APAC', quarters: [1.8, 2.0, 2.3, 2.9], yoy: '+31%' },
]
const totals = [0, 1, 2, 3].map((i) => revenue.reduce((sum, r) => sum + r.quarters[i], 0))

const tableVariants = ['lined', 'striped', 'boxed', 'minimal', 'boxed compact']

const callouts = [
  { type: 'note', title: 'Note' },
  { type: 'tip', title: 'Tip' },
  { type: 'key', title: 'Key point' },
  { type: 'warning', title: 'Warning' },
  { type: 'danger', title: 'Danger' },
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

const cardLooks = [
  { look: '', icon: 'lucide:square', name: 'Flat', what: 'The default: a faint fill of the text colour' },
  { look: 'outlined', icon: 'lucide:square-dashed', name: 'Outlined', what: 'An edge, no fill' },
  { look: 'elevated', icon: 'lucide:layers', name: 'Elevated', what: 'A lighter sheet with a shadow' },
  { look: 'accent', icon: 'lucide:star', name: 'Accent', what: 'The one that stands out' },
]

const plans = [
  { name: 'Starter', price: '$0', per: 'forever', features: ['One deck', 'PDF export', 'Built-in themes'] },
  { name: 'Team', price: '$12', per: 'per seat / month', recommended: true, features: ['Every deck', 'A theme of your own', 'Presenter view'] },
  { name: 'Enterprise', price: 'Custom', per: 'billed yearly', features: ['Single sign-on', 'Audit log', 'Support'] },
]

const team = [
  { icon: 'lucide:compass', name: 'Ana Ruiz', role: 'Product', badge: 'Lead' },
  { icon: 'lucide:code', name: 'Leo Martín', role: 'Engineering' },
  { icon: 'lucide:palette', name: 'Mia Costa', role: 'Design' },
]

const statuses = [
  { name: 'PDF export', status: 'Shipped', look: 'accent' },
  { name: 'Presenter view', status: 'Beta', look: '' },
  { name: 'Themes from packages', status: 'Preview', look: 'outlined accent' },
  { name: 'Live polls', status: 'Planned', look: 'outlined' },
  { name: 'Slide sorter', status: 'Dropped', look: 'muted' },
]
</script>

<style scoped>
/* classes on a Background go on what it draws, scoped styles included */
.tint { background: rgb(0 0 0 / .08); }
.wash { background: linear-gradient(transparent 60%, color-mix(in srgb, var(--ar-accent) 25%, transparent)); }
</style>
