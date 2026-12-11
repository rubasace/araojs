# Recipes

Copy and adapt. Every recipe is Pug; translate to HTML tag by tag if the deck is HTML (see the
mental model in SKILL.md). Every prop and slot: `docs/reference/components.md`; `v-step`:
`docs/reference/directives.md`.

## Contents

- Skeleton (Pug and HTML)
- Title slide, section divider, a kicker above a title
- Key figures (Stat): a row of KPIs, one hero figure, the delta's place
- Bullet reveal, step variants, reusable steps
- Code walkthrough, inline code
- Image + text, background image, plain colour
- Two columns, three columns, grids; cards and badges; callouts; a timeline, a process; options
  to compare, pros and cons; inside a block: utility classes; a crowded slide that must fit
- Icons
- Speaker notes
- Body placement
- Footer with slide number
- Table: figures, a total, a feature matrix, variants
- A layout of your own

## Skeleton

```pug
<template lang="pug">
Deck(duration="30m")
  template(#footer="{ number, total }")
    span My talk · Conf 2026
    span {{ number }} / {{ total }}
  ProgressBar

  //- slides go here
</template>

<script setup>
import { ProgressBar } from 'araojs'
</script>
```

The same template in HTML (same `<script setup>`):

```vue
<template>
  <Deck duration="30m">
    <template #footer="{ number, total }">
      <span>My talk · Conf 2026</span>
      <span>{{ number }} / {{ total }}</span>
    </template>
    <ProgressBar />

    <!-- slides go here -->
  </Deck>
</template>
```

The slide number goes in the footer (`{{ number }} / {{ total }}`). The `SlideNumber` addon also
exists, for a deck without a footer; don't use both.

## Title slide
```pug
Slide(layout="cover")
  .bar
  h1 Building a framework
  p.muted Jane Doe · DevConf 2026
```

## Section divider
```pug
Slide(layout="section")
  h1 Why a framework?
```

## A kicker above a title (a part, a category, a step)
```pug
Slide
  p.kicker.line Part 2 · Architecture   //- right before the title: in the header, above it
  h2 Three pillars                       //- still the slide's name
  ul
    li …

Slide(layout="section")
  p.kicker.line Part 2
  h1 Architecture
```
One `p.kicker.line`, right before the heading, on one line; words in normal case (the capitals are
its style). On a section or an overlay it takes the slide's text colour. Muted or in its own case:
the theme's `--ar-kicker-*` tokens, or `p.kicker.line.muted` on one. A pill above a title is a
badge in it (`p.kicker: span.badge.accent Case study`), drawn at the kicker's size. Above a
side's, a card's or a compare option's `h3` it looks the same, and the `h3` stays their heading.

## Bullet reveal (4 steps)
```pug
Slide
  h2 What we wanted
  ul
    li Same defaults in every service
    li(v-step="2") Logging and metrics for free
    li(v-step="3") Upgrades in one place
    li(v-step="4") Nothing to copy and paste
```
Variants: `v-step.only="n"` (only at step n), `v-step.collapse="n"` (takes no space while hidden).

Reusable steps: inside a component, number steps from 1 (`v-step="i + 1"`) and place it in the
slide with `v-step-from`: `Card(v-step-from="5")` shows its step 1 at slide step 5. Works for
`useSlide()` (and so Snippet highlights) too; scopes nest and add up.

## Code walkthrough with highlights per step (3 steps: plain, line 2, then words on lines 8-10)
```pug
Slide
  h2 A debug filter
  Snippet(file="DebugFilter.java" :highlights='{ "2": 2, "8-10:isDebug+++MDC.put": 3 }')
```
Keys: `"4"`, `"4-7"`, `"1,10-14"`, optionally `:word+++word`. Inline code:
`Snippet(code="npm run dev" lang="bash" name="terminal" fit :line-numbers="false")`.

## Image + text
```pug
Slide(layout="image-right" columns="3fr 2fr")
  template(#image)
    Img(file="demo/landscape.svg" alt="A landscape")
  h2 One picture, one idea
  p The picture fills its side, full height, edge to edge.
  p(v-step="2") The text side is padded like any slide.
```
`image-left` mirrors it. The widths are a parameter, `columns` (`--ar-layout-image-right-columns`,
text then picture; `--ar-layout-image-left-columns`, picture then text; default `1fr 1fr`). The footer
shows over the picture: `.no-footer` hides it on one slide.

## Two sides with a header
```pug
Slide(layout="split")
  h2 Before and after
  div
    h3 Before
    p Every team rolled its own.
  div(v-step="2")
    h3 After
    p One starter, one version.
```
The body's two children are the sides. Uneven: `columns="2fr 1fr"`; `gap="96px"`; a line
between them: `divider="2px solid currentColor"`.

## Features, a quote, a figure, an agenda
The other library layouts read plain HTML; `npx arao layouts` shows each one's form and
parameters. The shapes, in short:
```pug
Slide(layout="grid")            //- each div a block; rows balanced by count
  h2 Ship a talk
  div
    Icon(name="lucide:monitor")
    h3 Any screen
    p One canvas, scaled
Slide(layout="quote")
  blockquote Simplicity is prerequisite for reliability.
  cite Edsger W. Dijkstra
Slide(layout="statement")
  h2 90 %
  p of our releases ship on a Friday
Slide(layout="overlay")
  Background(src="city.jpg")
  h2 Built for the city
Slide(layout="caption")
  figure
    Img(file="city.jpg" alt="The city")
    figcaption The city at night
Slide                           //- the section slides' titles, done / current / upcoming
  h2 Agenda
  Agenda                        //- no layout: its look is its own (by hand: ol.agenda)
//- current: the last section slide at or before it (none on the opening slides: all upcoming).
//- Agenda(:current="2") or Agenda(current="How it works") forces it (a "coming up" slide);
//- Agenda(:current="false") keeps the seen ones marked, no current highlighted;
//- Agenda(:highlight="false") marks no state
```

## Key figures: a row of KPIs, one hero figure (Stat)
```pug
Slide.middle                    //- the row alone on the slide: in the middle
  h2 Q3 in numbers
  .cols-3                       //- they share rows: figures, labels, deltas, captions level
    Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down") vs Q2
    Stat(value="€1.2M" label="Revenue" delta="+12%" v-step="2") Finance, Q3 report
    Stat(value="98.6%" label="Uptime" delta="0.0 pt" trend="flat" v-step="3") Status page
Slide.center
  h2 Since the move to the platform
  Stat.text-lg(value="3×" label="faster from merge to production" style="--ar-stat-size: 4.4em")
Slide(style="--ar-stat-delta-place: top-end")   //- every delta above its figure, at the end
  h2 Cost
  .cols-4.text-sm               //- four cards: a size smaller, or the figures do not fit
    StatCard(value="€84k" label="Cloud, a month" delta="−9%" good="down")
    StatCard(value="31" label="Services moved" delta="+12")
    StatCard(value="4" label="Teams")           //- no delta: its row stays, empty
    StatCard.rule-top(value="€1.2M" label="Saved" delta="+€300k vs plan")
```
The delta's sign is its trend (`+` up, `−` down; its mark is decorative); `good="down"` makes a
fall green, `good="none"` neither. A `Stat` never draws a box: `.rule` or `.rule-top` (or
another side) a line on it; on a card, `StatCard` (a `.card` with the `Stat` in it, raised as
every card, its classes the card's: `outlined`, `accent`, `rule-top`). The delta is a pill of
its colour under the label, at the label's size (`--ar-stat-delta-size`, a ratio of it);
`--ar-stat-delta-place`: `below` (default), `top-end`, `bottom-end`, on the slide or the
columns (`place="bottom-end"` on one Stat). A figure and a line as the whole slide: the
`statement` layout.

## Three columns: the grid layout
When columns are the whole slide, that is a layout: `split` for two sides, `grid` for blocks.
```pug
Slide.top(layout="grid" align="start" text-size="1em")
  h2 Three pillars
  div
    h3 Logging
    p MDC, JSON, levels
  div(v-step="2")
    h3 Metrics
    p Micrometer, tags
  div(v-step="3")
    h3 Clients
    p RestTemplate, WebClient
```
Columns of text: `align="start"` (left-aligned), `text-size="1em"` (the slide's text size; a
block's `p` is a small muted caption by default) and `.top` (under the title; the rows are centred
otherwise). `grid` balances its rows by the number of blocks (5 → 3 + 2, the last row centred);
`columns="4"` fixes the count, `cards="color-mix(in srgb, var(--ar-fg) 6%, var(--ar-bg))"` gives
each block a background, `icon-size="96px"` sizes a block's leading icon. Two uneven sides:
`Slide(layout="split" columns="2fr 1fr")`.

## Cards and badges (plans, features, people; labels)
```pug
Slide
  h2 Plans #[span.badge Billed yearly]
  .cols-3
    .card
      h3 Starter
      p #[span.text-xl $0] #[br] #[span.text-sm.muted forever]
    .card.accent(v-step="2")
      span.badge.accent.solid.pin Recommended
      h3 Team
      p #[span.text-xl $12] #[br] #[span.text-sm.muted a seat, a month]
    .card.outlined(v-step="3")
      h3 Enterprise
      p #[span.text-xl Custom]
```
A `.card` goes straight in `.cols-3` (the cards of a row as tall as each other), or is a side of
`split` or a block of `grid` (`div.card` each): its first heading is the card's, an `Icon` first in
it is in the accent; an icon beside the text is `.card.row`. Every card is raised (a shadow, its
colours as they are; `--ar-elevation: off` on the row around them lays them flat). Looks: flat
(none), `.outlined`, and `.accent` with either for the one that stands out; `.rule` (left, or the
side `--ar-rule-side` says) or `.rule-top`… draws a bar on one side. `span.badge` is a label: its
tone `.accent`, `.success`, `.warning`, `.danger` (neutral by default), its style `.solid` or
`.outlined` (soft by default), `.dot` for a status, `.muted` quieter; in a heading, in text
(`p The exporter #[span.badge Beta]`), in a cell (`td: span.badge.success.dot Shipped`) or straight
in a card above its heading. `.pin` on a badge first in a card puts it on the card's top edge, out
of its flow (`.pin-start`, `.pin-end`, `.pin-bottom` move it).

## Callouts: a takeaway after a list, a warning beside code (Callout)
```pug
Slide
  h2 Why one platform
  ul
    li Twelve teams, twelve ways to deploy
    li Onboarding took three weeks
  Callout(type="key" title="Takeaway" v-step="2") One starter, one version, one way to ship.
Slide
  h2 Before you call it
  .cols.grow.middle(style="--ar-cols: 3fr 2fr")   //- the Snippet fills its column
    Snippet(file="Hello.java")
    .stack.gap-sm
      Callout(type="tip") Run it with #[code java Hello.java].
      Callout(type="warning" title="Watch out" v-step="2") The class name must match the file's.
Slide
  h2 Plans
  .cols-3                                         //- one height: the Callout as tall as the cards
    .card
      h3 Starter
      p One deck, a PDF
    .card
      h3 Team
      p Shared themes
    Callout(type="tip" title="Not sure?") Start with Starter: it moves up with you.
Slide.center
  h2 The decision
  Callout(type="key" title="Decision") We move to Postgres in Q3.
```
Types: `note` (default), `tip`, `key`, `warning`, `danger`. No title unless given (the deck's
words). One look: a faint tint, raised like a card, its icon centred (no class for another look;
`--ar-elevation: off` on a block around it lays it flat). A rule is opt-in: `Callout.rule-left`.
In a block of `grid`, a `p` in it is the block's small caption: write its text without `p`, or use
`.cols-3`.

## A timeline, a process (a roadmap, a history, a method)
```pug
Slide
  h2 Roadmap
  //- down the block: a dot per item, a line from dot to dot; an item's first element (strong,
  //- time, a heading) is its label, the rest its text, a size down
  ol.timeline
    li.done
      strong Q1 · Discovery
      p Twelve interviews
    li.current(v-step="2" aria-current="step")
      strong Q2 · Private beta
      p Three design partners
    //- after the current one: upcoming (a hollow dot, muted)
    li(v-step="3")
      strong Q3 · General availability
Slide
  h2 How we got here
  //- across the block: 3 to 6 items
  ol.timeline.horizontal
    li #[strong 2014] A script on one laptop
    li #[strong 2018] Open-sourced
    li #[strong 2024] Four offices
Slide
  h2 Our method
  //- a band of arrows, the step's number in each; one step per reveal
  ol.process
    li(v-for="(s, i) in steps" :key="s.name" v-step="i + 1")
      strong {{ s.name }}
      p {{ s.what }}
```
`li.current` makes the items before it done and those after it upcoming (on a process: a pointer
under its arrow, the arrows after it faint); `.done` and `.upcoming` mark one by hand. A state is
drawn, not read: say it in the words or add `aria-current="step"`. A process has one look (no
`.circles`, `.chevrons` or `.connected`: those are not classes). In a side of `split`, a vertical
timeline (or a process of 3 or 4 short steps). `.text-sm` on the list makes all of it smaller;
`Slide.fit` shrinks it with the rest. In a card it works as anywhere; on a section it takes the
section's text colour.

## Options to choose between, pros and cons (compare)
```pug
Slide(layout="compare" marker="'vs'")
  h2 Build or buy
  .card
    h3 Build
    ul.pros(aria-label="Pros")
      li Fits our process exactly
    ul.cons(aria-label="Cons")
      li Six months to a first release
  .card.accent(v-step="2")
    span.badge.accent.pin Recommended   //- the pick, said in words, on the card's edge
    h3 Buy
    ul.pros(aria-label="Pros")
      li Live next quarter
    ul.cons(aria-label="Cons")
      li A licence per seat

Slide(layout="compare" marker="'→'")
  h2 The migration
  div
    span.badge Today
    h3 One monolith
    p One deploy a week
  div(v-step="2")
    span.badge.accent Next year
    h3 Twelve services
    p Each team ships on its own

Slide(layout="compare" marker="'vs'")
  h2 Two quarters
  StatCard(value="€1.2M" label="Q2 revenue")
  StatCard(value="€1.6M" label="Q3 revenue" delta="+33%")   //- figures and labels stay level

Slide(layout="split")
  h2 Kubernetes, honestly
  div
    h3 Pros
    ul.pros
      li Scales by itself
  div
    h3 Cons
    ul.cons
      li A platform team to run it
```
Each child of the body is an option (2 to 4), the `h3` it starts with (after a badge or two
and a `.kicker`) its name; plain columns with a faint line between them (`look="panels"`: a faint surface each).
Compare draws no box and no mark: what is in an option keeps its own look, and the option to pick
is said by what is in it, in words you write in the talk's language: a `.card.accent` as the
option, a `.badge.pin` on that card's edge, a `span.badge.accent` over its name. Content is
centred across; `align="start"` for lists and tables (one option:
`style="--ar-layout-compare-align: start"`). `marker` is a CSS string, quotes written: `'vs'`,
`'→'` (an arrow, drawn) for a before and an after (no other layout needed); `marker="vs"` draws
nothing; two or three letters, never wrapped. `gap` is a length, not a percentage. Options that
are `Stat`s (or `StatCard`s) share their rows. An option that is itself a rule
(`StatCard.rule-top`) has no marker before it: wrap it in a `div`. `ul.pros` / `ul.cons`: a
check / a cross before each item; the mark is drawn, so a heading before the list (`h3 Pros`) or
its `aria-label` says which.

## Inside a block: utility classes
```pug
Slide(layout="split")
  h2 Before and after
  div
    h3 Before
    .row
      Icon.accent(name="lucide:git-fork" size="96")
      p.grow Every team rolled its own
  div
    h3 After
    .cols.grow.middle(style="--ar-cols: 3fr 2fr")
      Snippet(file="App.java")
      ul.text-sm
        li One starter
        li.muted One version to bump
```
`.row` (side by side, centred on the line), `.stack` (one under another), `.cols` (a column per
child; uneven with `--ar-cols`), `.cols-2` / `-3` / `-4` (filled row by row), `.rows`; `.top`,
`.middle`, `.bottom`, `.center`; `.gap-sm`, `.gap`, `.gap-lg`; `.grow`; `.text-sm`, `.text-lg`,
`.text-xl`; `.scale-90`, `.scale-80`, `.scale-70`; `.accent`, `.muted`, `.highlight`, `.upper`;
`.visually-hidden` (words only a screen reader reads: a mark's, an icon's).
Each is as tall as its content: a `Snippet` inside needs `.grow` on the columns. `npx arao
layouts` describes every one.

## A crowded slide that must fit
```pug
//- its body shrinks just enough to fit (down to 60%), only when it overflows: the text and
//- everything inside with it (headings, gaps, an Agenda, icons)
Slide.fit
  h2 Everything we shipped
  ul
    li(v-for="item in shipped") {{ item }}

//- a fixed step down, on one block (or on the slide: Slide.scale-80)
Slide(layout="split")
  h2 Before and after
  div.scale-80
    ul
      li …
  div
    p …
```
Cut first (fewer blocks, two slides); `fit` and the scales shrink what is in em (most text), not
sizes in px. `npm run export` and the dev console say which slides still overflow.

## Icons (in text: as tall as the text; alone: `size` px)
```pug
Slide(layout="grid" icon-size="120px")
  h2 #[Icon(name="lucide:rocket")] Getting started
  div(v-for="(t, i) in tech" :key="t.icon" v-step="i + 1")
    Icon(:name="t.icon" :label="t.label")
    h3 {{ t.label }}
```
with `const tech = [{ icon: 'simple-icons:vuedotjs', label: 'Vue' }, { icon: 'simple-icons:kubernetes', label: 'Kubernetes' }, { icon: 'simple-icons:openjdk', label: 'Java' }]`
in `<script setup>`. `grid` draws a block's leading icon at its `icon-size`, in the accent. Accent
colour elsewhere: `Icon.accent(name="lucide:flame")`.

## Background image with opacity
```pug
Slide
  Background(src="demo/city.svg" opacity="0.25")
  h2 Built for the city
  p A photo behind the text, faded into the theme's background.
```
`Background` goes anywhere in the slide and draws behind everything, edge to edge. `src` is a
file of `src/images/` or a URL. Also `position="center 30%"`, `blur="4"`, `fit="contain"`.
It replaces the theme's default background on that slide.

Layered: give it content instead of `src`; each element covers the slide, in order.
```pug
Slide
  Background
    Img(file="demo/city.svg" blur="6")
    .veil
  h2 A softened background
```
with `.veil { background: color-mix(in srgb, var(--ar-bg) 70%, transparent); }`. A video works the
same: `Background` → `video(src="/loop.mp4" autoplay muted loop)`.

## Plain colour or gradient (CSS on the slide, no component)
```pug
Slide(style="background: linear-gradient(135deg, #1d2b4a, #0f1115); --ar-slide-bg-image: none")
  h2 A gradient background
```
`--ar-slide-bg-image: none` drops the theme's own background picture, if any, which is drawn over
the slide's colour. For a colour used more than once, a class: `Slide.dark` with
`.dark { background: var(--ar-fg); color: var(--ar-bg); }`.

## Speaker notes
```pug
Slide
  h2 Pricing
  p(v-step="2") Three tiers
  Notes
    p Start with the story of the first customer.
    p(v-step="2") Tiers: say why there are exactly three.
```

## Body placement (from the top by default; the heading always stays on top)
```pug
Slide
  h2 A long list
  ul
    li Read from the top, right under the title…

Slide.center
  h2 One idea
  p.lead Centred both ways under the title, no CSS.
```
`.bottom` puts the body at the bottom, `.middle` centres it top to bottom (its text as it is),
`.top` back at the top (when a theme centres it with `--ar-body-align`). On a block inside the
slide (a side of `split`, a column of `.cols`) the same classes place its content within it;
`.center` also centres its text.

## Footer on every slide, with the slide number
```pug
Deck
  template(#footer="{ number, total }")
    span ACME · DevConf 2026
    span {{ number }} / {{ total }}

  Slide.with-footer(layout="cover")
    h1 Shown on this cover too
  Slide.no-footer
    h2 Not on this one
```
Each layout decides whether it shows (covers and sections hide it, by a token:
`--ar-layout-cover-footer: flex` shows it on every cover); `.with-footer` and `.no-footer` win on
one slide. A theme moves and colours it with tokens: `--ar-footer-align: flex-end`,
`--ar-footer-color`, `--ar-footer-size`, `--ar-footer-height`.

## Table (plain HTML; the theme's `--ar-table-*` tokens style it, a class varies it)
Figures: `table.num` right-aligns every column but the first (labels) with digits of one width;
a total in `tfoot` (bold, under a strong rule); the source in `caption` (a small line under it);
`table.highlight-<n>` (1 to 6) and `tr.highlight` mark the column and the row the slide is about.
```pug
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
    tbody
      tr(v-for="r in rows" :key="r.region" :class="{ highlight: r.region === 'Americas' }")
        th {{ r.region }}
        td(v-for="(q, i) in r.quarters" :key="i") {{ q }}
    tfoot
      tr
        th Total
        td(v-for="(t, i) in totals" :key="i") {{ t }}
```
A feature matrix: `td.yes`, `td.no`, `td.partial` draw a check, a cross, a half circle in the
theme's colours, before the cell's words. The mark is a picture: write the words (`td.yes Yes`),
which a screen reader and the PDF's text get; for the mark alone, `td.yes: span.visually-hidden Yes`
(read, not seen; not in the PDF's text). A `th` first in a body row is the row's header.
```pug
Slide
  h2 Plans compared
  table.elevated.highlight-3
    thead
      tr
        th Feature
        th Starter
        th Team
        th Enterprise
    tbody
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
```
- A plain table has bands on every other body row and rounded corners. On the table, `compact`
  for more rows and `elevated` to raise it (a shadow under it), alone or together.
- `td.num` right-aligns one cell; `td.muted`, `tr.accent` colour a cell or a row as any text;
  `td.highlight` tints one cell (also for a column past the sixth, or rows with `colspan`).
- Rows revealed one by one: `tr(v-for="(r, i) in rows" v-step="i + 1")`.
- Too many rows: `table.compact`, then `Slide.fit`; past that, two slides.
- A line between rows instead of the bands: `--ar-table-border` (a CSS border) and
  `--ar-table-stripe: none`, on the table or the deck.

## A layout of your own (one CSS file, nothing to import)
`src/layouts/epigraph.css` styles `Slide(layout="epigraph")`: the plugin loads every file there, after
the library's layouts and before the themes; one named like a library layout (`cover.css`)
replaces it. Follow the library's convention (`node_modules/araojs/layouts/cover.css`): tokens
named `--ar-layout-<name>-<thing>`, each resolved with its default on the slide. Each token is
an attribute of the layout's slides, `<thing>` (below: `size`, `footer`); a `<thing>` a slide already
has as an attribute (`title`, `id`, `hidden`, `lang`, `class`, `style`, `key`, `layout`, `on-…`,
`data-…`, `aria-…`) is none and Vite warns: name it `title-size`, say. A file replacing a library
layout replaces its parameters too.
It starts with its doc block (always): the first line says what the layout is for, then
`@example` (a slide of it, in Pug), `@zone <name> <description>` per named template it places
(`.ar-zone-<name>`), `@param <thing> <description>` per token, its default said (`@param <thing>
{a|b|c} <description>` when it takes only those words, two or more, or `{0..1}` a range of
numbers: they become its type, and another value warns in development). `npx arao layouts`
prints it back, with any problem (a `@param` naming no token…); full rules:
`docs/guide/slides-and-layouts.md#its-doc-block`.
Its colours and sizes are the theme's tokens, never literals, in every declaration (defaults,
private `--_ar-…`, rules): a colour is `var(--ar-…)`, `currentColor`, `transparent`, `inherit`
or a `color-mix()` of them (or `rgb(var(--x-rgb) / .5)`: channels from tokens), never `#fff`,
`rgb(0 0 0)`, `hsl()` of numbers or `white`, not even in a gradient, a `var()` fallback or a
mask (a mask reads alpha only: `linear-gradient(currentColor, transparent)`); a length is
a token or relative to one (`var(--ar-gap-md)`, `calc(var(--ar-title) * .45)`, `em`, `%`, `fr`),
never `px`/`pt` (but `0`; a hairline too: `.05em`), `rem` or `vw`. Keywords, unitless
numbers, `fr` tracks, strings, durations are fine. Vite warns about each literal and
`npx arao layouts` lists it: fix it before you finish (`docs/guide/slides-and-layouts.md#its-values`).
```css
/**
 * A slide that opens on an epigraph: a short quotation on the right, its source under it.
 * @example
 * Slide(layout="epigraph" size="48px")
 *   h2 Why we test
 *   blockquote Testing shows the presence of bugs, never their absence.
 *   p Edsger W. Dijkstra
 * @param size    the epigraph's size (default .45 x `--ar-title`)
 * @param footer  the deck's footer: `none` hides it, `flex` shows it (default `none`)
 */
:where(.layout-epigraph) {
  --_ar-epigraph-size: var(--ar-layout-epigraph-size, calc(var(--ar-title) * .45));
  --_ar-epigraph-footer: var(--ar-layout-epigraph-footer, none);
}
.layout-epigraph > .ar-body > blockquote {
  align-self: flex-end; max-width: 60%; margin: 0;
  font-size: var(--_ar-epigraph-size); font-style: italic;
}
.layout-epigraph > .ar-body > blockquote + p { align-self: flex-end; margin: .4em 0 1.2em; }
.layout-epigraph > .ar-footer { display: var(--_ar-epigraph-footer); }
```
```pug
Slide(layout="epigraph" size="48px")
  h2 Why we test
  blockquote Testing shows the presence of bugs, never their absence.
  p Edsger W. Dijkstra
```
The plugin also writes the project's layout names, parameters, zones and doc blocks into
`src/arao-layouts.d.ts`, so that in a TypeScript project the editor completes `layout` and that
layout's attributes and zones, shows their docs on hover, and `vue-tsc` rejects a name that is none,
a named template that is not one of the layout's zones (and, with `strictTemplates`, another
layout's attribute): it is generated (don't edit it), and committed like any source file.
What a slide renders, to style: `.ar-header` (its opening heading), `.ar-body` (the rest),
`.ar-zone-<name>` for each `template(#<name>)`, `.ar-footer`. Defaults that are other tokens go
in the `:where(.layout-<name>)` block, never at `:root` (there `var()` resolves once, and a
theme's `--ar-accent` would never reach it).
