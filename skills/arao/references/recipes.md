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
- A screenshot in its device, a terminal (Frame)
- Image + text, the whole canvas, background image, text over a picture, plain colour
- Two columns, three columns, grids; cards and badges; callouts; a timeline, a process; options
  to compare, pros and cons; inside a block: utility classes; a crowded slide that must fit
  (`fit`, `scale`)
- Icons
- Speaker notes
- Placing the content (`align`)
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

## Title slide, closing slide
```pug
Slide(kind="cover")                  //- the deck's cover: drawn with the cover layout
  .bar
  h1 Building a framework
  p.muted Jane Doe · DevConf 2026

Slide(kind="end")                    //- the deck's last slide: the cover layout too
  h1 Thank you
  p.muted jane@example.com
```

## Section divider
```pug
Slide(kind="section")                //- starts a section: what Agenda lists; drawn with the section layout
  h1 Why a framework?
```
Kind says what the slide is, layout how it looks: each kind draws with its layout unless the
slide names another (`Slide(kind="section" layout="full")` still starts a section). A
`Slide(layout="section")` with no kind is only the look: no `Agenda` lists it. The slides after
a section, up to the next section, cover or end, are its own: the jump menu (`g`) nests them
under it, and so do the PDF's bookmarks (`arao export`); the others (before the first section,
the cover, the end, after the end) are at the top.

## A kicker above a title (a part, a category, a step)
```pug
Slide
  p.kicker Part 2 · Architecture        //- right before the title: in the header, above it
  h2 Three pillars                       //- still the slide's name
  ul
    li …

Slide(kind="section")
  p.kicker.kicker-plain: Badge(tone="accent") Part 2   //- a pill: a badge in a plain kicker
  h1 Architecture
```
One `p.kicker`, right before the heading, on one line; words in normal case (the capitals are
its style). A short rule before its words; `.kicker-plain` leaves them alone (a
pill: a `Badge` in a plain kicker); a theme sets the default (`--ar-kicker-look`). On a section it
is in the section's second accent, which stands out on its background. Muted or in its own case: the theme's
`--ar-kicker-*` tokens, or `p.kicker.muted` on one. A badge in it
(`p.kicker.kicker-plain: Badge(tone="success") Shipped`) is drawn at the kicker's size. Above a
side's, a card's or a `CompareOption`'s `h3` it looks the same, and the `h3` stays their heading.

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
slide with `v-step-from`: `StepList(v-step-from="5")` (a component of the deck's) shows its step 1 at slide step 5. Works for
`useSlide()` (and so Snippet highlights) too; scopes nest and add up.

## Code walkthrough with highlights per step (3 steps: plain, line 1, then words on lines 6-8)
```pug
Slide
  h2 A debug filter
  Snippet(file="DebugFilter.java" :highlights='{ "1": 2, "6-8:isDebug+++MDC.put": 3 }')
```
Keys: `"4"`, `"4-7"`, `"1,10-14"`, optionally `:word+++word`. Inline code:
`Snippet(code="npm run dev" lang="bash" name="terminal" fit :line-numbers="false")`. Long code
shrinks to fit, down to 60% of the theme's code size (`--ar-frame-min-scale`); past that it is cut
and the layout lint says "a Snippet … clips its content": fewer lines (two slides), more room, or
`Snippet(:size="32")`, whose 60% is smaller.

## A screenshot in its device, a terminal (Frame)
```pug
Slide
  h2 The islands, on every screen
  .cols.grow(style="--ar-cols: 3fr 1fr")
    Frame(url="https://example.com/islands/")
      Img(file="cies.svg" alt="The Cíes islands at dusk, on the site's home page")
    Frame(kind="phone")
      Img(file="cies.svg" alt="The Cíes islands at dusk, in the app" position="30% top")

Slide(layout="split")
  h2 Install it
  p One command, then the dev server.
  Frame(kind="terminal" name="zsh")
    pre npm create arao@latest
```
`Frame` fills its box as a `Snippet` does (`.grow` on columns around it); a window (`browser`, the
default, `window`, `terminal`) is the slide's shape up to 1520px, a device (`phone`, `tablet`,
`laptop`, `desktop`, `watch`) its own. An `Img` alone on it fills its screen from the top
(`position` for a lower part). `caption="…"` under it, `chrome="dark"` for a dark body or
terminal screen (a window's bar too where the theme sets no bar colour: `base`; a colour token
wins over it). Its content shrinks to fit down to 60%; past that the layout lint says it "clips
its content".

## Image + text
```pug
Slide(layout="image-right" layout-columns="3fr 2fr")
  template(#image)
    Img(file="demo/landscape.svg" alt="A landscape")
  h2 One picture, one idea
  p The picture fills its side, full height, edge to edge.
  p(v-step="2") The text side is padded like any slide.
```
`image-left` mirrors it. The widths are a parameter, `layout-columns`
(`--ar-layout-image-right-columns`, text then picture; `--ar-layout-image-left-columns`, picture
then text; default `1fr 1fr`). The footer shows over the picture: `Slide(:footer="false")` hides
it on one slide.

## The whole canvas (a picture, a video, a page of your own)
```pug
Slide(layout="full")
  h2 The city at night               //- names the slide (jump menu, presenter, screen reader); not drawn
  Img(file="city.jpg" alt="The city at night, from the hill")
```
`full`'s body is the whole slide, edge to edge: no padding, no header drawn, no footer
(`Slide(layout="full" footer)` shows it, over the content). An `Img`, an
`img`, a `picture` or a `video` covers the canvas (`fit="contain"` keeps a picture whole); an
element with `.grow` or a `Snippet` fills it; a `Frame` keeps the slide's padding, centred (an
object on the slide, clear of the footer); anything else sits at the top start (`align` places it). A title
the slide shows is part of its content.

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
The body's two children are the sides. Uneven: `layout-columns="2fr 1fr"`;
`layout-gap="96px"`; a line between them: `layout-divider="2px solid currentColor"`. A side's
content starts at its top: `align="start"` puts it in the middle of the side.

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
Slide(align="center")           //- a quote, a statement: components, in a centred slide
  Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.
Slide(align="center")
  h2.visually-hidden Releases     //- a Statement is no heading: this names the slide
  Statement(value="90 %") of our releases ship on a Friday
Slide(layout="grid" layout-columns="3")  //- people, partners: an Avatar each (logo: a company)
  h2 Thanks to
  Avatar(file="team/ana.jpg" name="Ana García" role="Organiser")
  Avatar(name="Luis Pardo" role="Speakers' host")
  Avatar(logo file="logos/acme.svg" name="Acme" role="Venue partner")
Slide(align="bottom-start")      //- text over a picture: any layout and a Background
  Background(src="city.jpg" opacity="0.3" blur="2")
  h2 Built for the city
Slide                           //- a picture and its caption, filling the room under the title
  h2 The city
  Img(file="city.jpg" alt="The city at night, from the hill" caption="The city at night")
Slide                           //- the titles of the slides of kind section, done / current / upcoming
  h2 Agenda
  Agenda                        //- no layout: its look is its own (by hand: ol.agenda)
//- current: the last section slide at or before it (none on the opening slides: all upcoming).
//- Agenda(:current="2") or Agenda(current="How it works") forces it (a "coming up" slide);
//- Agenda(:current="false") keeps the seen ones marked, no current highlighted;
//- Agenda(:highlight="false") marks no state
```

## Key figures: a row of KPIs, one hero figure (Stat)
```pug
Slide(align="start")            //- the row alone on the slide: in the middle, top to bottom
  h2 Q3 in numbers
  .cols-3                       //- they share rows: figures, labels, deltas, captions level
    Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down") vs Q2
    Stat(value="€1.2M" label="Revenue" delta="+12%" v-step="2") Finance, Q3 report
    Stat(value="98.6%" label="Uptime" delta="0.0 pt" trend="flat" v-step="3") Status page
Slide(align="center")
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
The delta's sign is its trend; `good="down"` makes a fall green. A `Stat` never draws a box: on
a card, `StatCard`. Every prop, the delta's places and sizes: [components.md](components.md#stat-and-statcard).

## Three columns: the grid layout
When columns are the whole slide, that is a layout: `split` for two sides, `grid` for blocks.
```pug
Slide(layout="grid" align="top-start" layout-align="start" layout-text-size="1em")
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
Columns of text: `layout-align="start"` (each block's text left-aligned), `layout-text-size="1em"`
(the slide's text size; a block's `p` is a caption's size by default) and the slide's
`align="top-start"` (the rows under the title, at the start; they sit in the middle otherwise).
`grid` balances its rows by the number of blocks (5 → 3 + 2, the last row centred);
`layout-columns="4"` fixes the count, `layout-icon-size="96px"` sizes a block's leading icon. It
places and sizes its blocks and colours nothing: an icon and a `p` are in the text's colour
(`Icon.accent`, `p.muted` to colour them), and a box per block is a `Card` as the block. Two
uneven sides: `Slide(layout="split" layout-columns="2fr 1fr")`.

## Cards and badges (plans, features, people; labels)
```pug
Slide
  h2 Plans #[Badge Billed yearly]
  .cols-3
    Card
      h3 Starter
      p #[span.text-xl $0] #[br] #[span.text-sm.muted forever]
    Card(tone="accent" v-step="2")
      Badge(tone="accent" look="solid" pin) Recommended
      h3 Team
      p #[span.text-xl $12] #[br] #[span.text-sm.muted a seat, a month]
    Card(look="outlined" v-step="3")
      h3 Enterprise
      p #[span.text-xl Custom]
  .cols-3
    StatCard(value="98.6%" label="Uptime")
      Badge(tone="success" pin="top-end") SLA met   //- in its caption, pinned to the card
```
Cards go straight in `.cols-3` (as tall as each other), raised by default; `tone="accent"` for
the pick, its badge pinned on its edge (`pin` on a `Badge` anywhere in a surface: a card, a
`StatCard`, a `Callout`, a table). Every look, tone and place: [components.md](components.md#card).

## Callouts: a takeaway after a list, a warning beside code (Callout)
```pug
Slide
  h2 Why one platform
  ul
    li Twelve teams, twelve ways to deploy
    li Onboarding took three weeks
  Callout(type="important" title="Takeaway" v-step="2") One starter, one version, one way to ship.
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
    Card
      h3 Starter
      p One deck, a PDF
    Card
      h3 Team
      p Shared themes
    Callout(type="tip" title="Not sure?") Start with Starter: it moves up with you.
Slide(align="center")
  h2 The decision
  Callout(type="important" title="Decision") We move to Postgres in Q3.
```
In a block of `grid`, a `p` in a Callout is the block's small caption: write its text without `p`,
or use `.cols-3`. Another colour of the palette by name: `Callout(type="tip" tone="success")`; the
deck's own colour, a class of its CSS setting `--ar-callout-color` (`.brand { --ar-callout-color:
#0b7285 }`, then `Callout.brand`), never a colour in a prop. Types, props and its one look:
[components.md](components.md#callout).

## A timeline, a process (a roadmap, a history, a method)
```pug
Slide
  h2 Roadmap
  //- down the block: a dot per item, a line from dot to dot; its label bold, its text a size down.
  //- v-step on the items: the last one shown is current, those before it done
  Timeline
    TimelineItem(label="Q1 · Discovery") Twelve interviews
    TimelineItem(label="Q2 · Private beta" v-step="2") Three design partners
    TimelineItem(label="Q3 · General availability" v-step="3") SLA, SSO and audit logs
Slide
  h2 How we got here
  //- across the block: 3 to 6 items; current fixed (before it done, after it upcoming)
  Timeline(direction="horizontal" current="2")
    TimelineItem(label="2014") A script on one laptop
    TimelineItem(label="2018") Open-sourced
    TimelineItem(label="2024") Four offices
Slide
  h2 Our method
  //- a band of chevrons, the step's number in each; every step shown, one further at each step:
  //- advance takes a step per ProcessStep, after those of what comes before it (none here);
  //- with four, the line under it is step 5
  .stack
    Process(advance)
      ProcessStep(title="Discover") Who needs it
      ProcessStep(title="Define") One problem worth solving
      ProcessStep(title="Build") The smallest fix
      ProcessStep(title="Measure") Then decide
    p.muted(v-step="5") Then again, with what we measured
```
`current` is a number or `false` (none current, what shows done); `state="done"` on one item wins.
`advance` takes the steps after those of what comes before it on the slide (two advancing lists
play one after the other); `v-step-from="n"` on the list pins its start at step `n`.
The current item gets `aria-current="step"`; the other states are drawn: say them in the words when
they matter. `.text-sm` on the list makes all of it smaller; it is drawn the same on a section (its
accent there is the section's background: set `--ar-timeline-color` / `--ar-process-color` for
`.layout-section`, or give the slide a `layout-bg-color` of its own). More: [components.md](components.md#timeline-and-process).

## Options to choose between, pros and cons (Compare)
```pug
Slide
  h2 Build or buy
  Compare(marker="vs")
    CompareOption
      Card
        h3 Build
        ul.pros(aria-label="Pros")
          li Fits our process exactly
        ul.cons(aria-label="Cons")
          li Six months to a first release
    CompareOption(v-step="2")
      Card(tone="accent")
        Badge(tone="accent" pin) Recommended   //- the pick, said in words, on the card's edge
        h3 Buy
        ul.pros(aria-label="Pros")
          li Live next quarter
        ul.cons(aria-label="Cons")
          li A licence per seat

Slide
  h2 The migration
  Compare(marker="→")
    CompareOption
      Badge Today
      h3 One monolith
      p One deploy a week
    CompareOption(v-step="2")
      Badge(tone="accent") Next year
      h3 Twelve services
      p Each team ships on its own

Slide
  h2 Two quarters
  Compare(marker="vs")
    CompareOption: StatCard(value="€1.2M" label="Q2 revenue")
    CompareOption: StatCard(value="€1.6M" label="Q3 revenue" delta="+33%")   //- figures and labels stay level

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
Each `CompareOption` is an option (2 to 4), its `h3` its name, all as tall as the tallest. Compare
draws no box and no mark: the pick is said by what is in it (`Card(tone="accent")`, a `Badge(pin)` on its
edge), in the talk's language. `marker` is short words on one line, or an arrow (`→`, `↔`, `->`…) drawn as an icon;
`:divider="false"` drops the line. Every prop and token: [components.md](components.md#compare-pros-and-cons).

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
Slide(fit)
  h2 Everything we shipped
  ul
    li(v-for="item in shipped") {{ item }}

//- the body at a fixed size, any percentage: 80 shrinks it, 120 enlarges a sparse one
Slide(scale="80")
  h2 Every region, every quarter
  table
    thead
      tr
        th Region
        th Q1
        th Q2
        th Q3
        th Q4
    tbody
      tr
        th EMEA
        td 4.1
        td 4.4
        td 4.9
        td 5.3
      tr
        th Americas
        td 5.2
        td 5.6
        td 6.0
        td 7.2

//- a fixed step down on one block: .scale-90, .scale-80, .scale-70
Slide(layout="split")
  h2 Before and after
  div.scale-80
    ul
      li …
  div
    p …
```
with `const shipped = ['Single sign-on', 'Audit log', 'Role-based access', 'Usage-based billing', 'A public API', 'Webhooks', 'Data export', 'Two more regions', 'Dark mode', 'A status page', 'SAML', 'An uptime SLA']`
in `<script setup>`.
Cut first (fewer blocks, two slides); `fit`, `scale` and the scale classes size what is in em
(most text) and what the theme or the layout sizes, a layout's parameters given in px too
(`layout-icon-size="140px"`, `layout-gap`); not a size written in px by hand (a width in a
`style`, in the deck's CSS), and never the header. A scale is no fit: what does not fit at it
still warns (with both, `fit` shrinks the scaled body further). `npm run export` and the dev
console say which slides still overflow.

## Icons (in text: as tall as the text; alone: `size` px)
```pug
Slide(layout="grid" layout-icon-size="120px")
  h2 #[Icon(name="lucide:rocket")] Getting started
  div(v-for="(t, i) in tech" :key="t.icon" v-step="i + 1")
    Icon(:name="t.icon" :label="t.label")
    h3 {{ t.label }}
```
with `const tech = [{ icon: 'simple-icons:vuedotjs', label: 'Vue' }, { icon: 'simple-icons:kubernetes', label: 'Kubernetes' }, { icon: 'simple-icons:openjdk', label: 'Java' }]`
in `<script setup>`. `grid` draws a block's leading icon at its `layout-icon-size`, in the text's
colour. In the accent, there or anywhere: `Icon.accent(name="lucide:flame")`.
Other sets (`npm install -D @iconify-json/<prefix>`, then `<prefix>:<name>`), with a table of well-known ones:
`docs/guide/icons.md#sets`.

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

## Text over a picture (any layout and a Background)
```pug
Slide(align="bottom-start")
  Background(src="city.jpg" opacity="0.3" blur="2")
  h2 Built for the city
  p Every line drawn on the map
```
No layout recolours the text: it keeps the slide's colours, so the picture is faded (`opacity`),
softened (`blur`) or tinted until the text reads over it, in every theme the deck offers. `align`
places the text (`bottom-start`, `center`…); a picture that should stay vivid goes beside the
text instead (`image-left`, `image-right`) or alone (`full`).

A tint: the slide's own background colour over the picture, flat or fading from a side. It helps
the text stand out in every theme, as the text keeps the theme's colours; how much is
`tint-opacity`, picked by the deck and checked on the slide (a busy picture needs more):
```pug
Slide
  Background(src="city.jpg" tint="bg" tint-opacity=".85" tint-from="start")
  h2 Built for the city
  p On the side the tint covers
```
`tint` takes any CSS colour too (`"#000"`: then the slide's text colour is the deck's to set),
or nothing (`Background(tint)`: the theme's `--ar-background-tint-color`, the slide background by
default). `tint-opacity` (.5); `tint-from`: `none` (flat, the default), `top`, `bottom`, `start`,
`end`, `top-start`, `top-end`, `bottom-start`, `bottom-end` (strongest there); `tint-reach` (how far
the gradient goes, % of the slide, 85); `tint-soft` (0..1, .6: 0 holds the full tint to its reach).
The tint is above the picture, never blurred, and `opacity`/`blur` do not touch it.

Layered: give it content instead of `src`; each element covers the slide, in order.
```pug
Slide
  Background
    Img(file="demo/city.svg" blur="6")
    .veil
  h2 A softened background
```
with `.veil { background: color-mix(in srgb, var(--ar-bg-color) 70%, transparent); }`. A video works the
same: `Background` → `video(src="/loop.mp4" autoplay muted loop)`.

## The same background on every slide (the deck's Background)
```pug
Deck
  Background(src="venue.jpg" tint="bg" tint-opacity=".9" tint-from="start")
  Slide(kind="cover")
    h1 Over the venue
  Slide
    Background(src="team.jpg")
    h2 This one shows its own instead
```
A `Background` in the `Deck`, outside every slide, is drawn on every slide that has none of its own
(audience, presenter, the deck's cover in the list, the export). A slide's own replaces it (they do
not stack); an empty `Background` gives a slide no background at all.

## Plain colour or gradient (CSS on the slide, no component)
```pug
Slide(style="background: linear-gradient(135deg, #1d2b4a, #0f1115); --ar-slide-bg-image: none")
  h2 A gradient background
```
`--ar-slide-bg-image: none` drops the theme's own background picture, if any, which is drawn over
the slide's colour. For a colour used more than once, a class: `Slide.dark` with
`.dark { background: var(--ar-fg-color); color: var(--ar-bg-color); }`.

## Speaker notes
```pug
Slide
  h2 Pricing
  p(v-step="2") Three tiers
  Notes
    p Start with the story of the first customer.
    p(v-step="2") Tiers: say why there are exactly three.
```

## Placing the content (`align`: from the top by default; the heading always stays on top)
```pug
Slide
  h2 A long list
  ul
    li Read from the top, right under the title…

Slide(align="center")
  h2 One idea
  p Centred both ways under the title, no CSS.

Slide(align="bottom-start")
  h2 Last words
  p At the bottom, at the start.
```
`align` is one of nine points: `top-start`, `top`, `top-end`, `start`, `center`, `end`,
`bottom-start`, `bottom`, `bottom-end`. The first word is top to bottom (`top`, `bottom`; none:
the middle), the last across (`start`, `end`; none: the centre): `start` is the middle top to
bottom, at the start (its text as it is); `top` the top, centred across; `top-start` the top, at
the start (where the body starts anyway, unless a theme moves it with `--ar-body-align`). Across,
it aligns the text, the title's too; a block keeps its width. In `cover` and `section` it moves
their one group (centred top to bottom without it), in `grid` its rows, in `split` each side's
content. Without it, the layout's placement. On a block inside the slide (a side of `split`, a
column of `.cols`) the classes `.top`, `.middle`, `.bottom`, `.center` place its content within
it; `.center` also centres its text.

## Footer on every slide, with the slide number
```pug
Deck
  template(#footer="{ number, total }")
    span ACME · DevConf 2026
    span {{ number }} / {{ total }}

  Slide(kind="cover" footer)
    h1 Shown on this cover too
  Slide(:footer="false")
    h2 Not on this one
```
Each layout decides whether it shows (covers, sections and `full` hide it); the slide's `footer`
prop decides on one slide: `Slide(footer)` shows it, `Slide(:footer="false")` hides it (bound: Pug drops
`footer=false`). A theme moves and colours it with tokens: `--ar-footer-align: flex-end`,
`--ar-footer-color`, `--ar-footer-size`, `--ar-footer-height`.

## Table (plain HTML; the theme's `--ar-table-*` tokens style it, a class varies it)
Figures: a column of them is right-aligned on its own, digits of one width, header and total
included (every non-blank body cell a figure: `4.2`, `€29`, `12.5%`, `1.2M`; write no class); a
total in `tfoot` (bold, under a strong rule); the source in `caption` (a small line under it);
`th.highlight` on a column's header (in the `thead`) and `tr.highlight` mark the column and the row
the slide is about.
```pug
Slide
  h2 Revenue by region
  table
    caption Source: finance close, unaudited. € millions.
    thead
      tr
        th Region
        th Q1
        th Q2
        th Q3
        th.highlight Q4
    tbody
      tr(v-for="r in rows" :key="r.region" :class="{ highlight: r.region === 'Americas' }")
        th {{ r.region }}
        td(v-for="(q, i) in r.quarters" :key="i") {{ q }}
    tfoot
      tr
        th Total
        td(v-for="(t, i) in totals" :key="i") {{ t }}
```
with, in `<script setup>`:
```js
const rows = [
  { region: 'EMEA', quarters: ['4.1', '4.4', '4.9', '5.3'] },
  { region: 'Americas', quarters: ['5.2', '5.6', '6.0', '7.2'] },
  { region: 'APAC', quarters: ['2.0', '2.3', '2.7', '3.1'] },
]
const totals = ['11.3', '12.3', '13.6', '15.6']
```
A feature matrix: `td.yes`, `td.no`, `td.partial` draw a check, a cross, a half circle in the
theme's colours, before the cell's words. The mark is a picture: write the words (`td.yes Yes`),
which a screen reader and the PDF's text get; for the mark alone, `td.yes: span.visually-hidden Yes`
(read, not seen; not in the PDF's text). A `th` first in a body row is the row's header.
```pug
Slide
  h2 Plans compared
  table
    thead
      tr
        th Feature
        th Starter
        th.highlight Team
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
- A plain table has bands on every other body row and rounded corners, and is raised (a shadow
  under it; inside a card or a `Callout` it lies flat unless `table.elevated`). On the table,
  `compact` for more rows.
- A column that is figures in words (`120 ms`, `Custom` among prices): `th.num` on its header
  cell (or `col.num`). One whose numbers are names (ports, codes, years as labels): `th.text`. A
  cell: `td.num`, `td.text`. What a figure is: `docs/guide/slides-and-layouts.md#figures`.
- `td.muted`, `tr.accent` colour a cell or a row as any text;
  `td.highlight` tints one cell; a `th.highlight` over several columns (`colspan`) highlights each;
  `tr.highlight.highlight-warning` (or `-success`, `-danger`…) in that tone.
- Rows revealed one by one: `tr(v-for="(r, i) in rows" v-step="i + 1")`.
- Too many rows: `table.compact`, then `Slide(fit)`; past that, two slides.
- A line between rows instead of the bands: `--ar-table-border` (a CSS border) and
  `--ar-table-stripe-tint: none`, on the table or the deck.

## A layout of your own (one CSS file, nothing to import)
`src/layouts/epigraph.css` styles `Slide(layout="epigraph")`: the plugin loads every file there, after
the library's layouts and before the themes; one named like a library layout (`cover.css`)
replaces it. Follow the library's convention (`node_modules/araojs/layouts/cover.css`): tokens
named `--ar-layout-<name>-<thing>`, each resolved with its default on the slide. Each token is
an attribute of the layout's slides, `layout-<thing>` (below: `layout-size`), whatever `<thing>`
is (`title`, `align`: the prefix keeps it apart from the slide's own props); a `<thing>` not in
lower-case kebab-case (`titleSize`) is none and Vite warns. A file replacing a library layout
replaces its parameters too. Whether the deck's footer shows is the layout's CSS (below, hidden);
the slide's `footer` prop wins over it. The slide's `align` sets `--ar-body-align` (top to bottom)
and `data-ar-align-x` (`start`, `center`, `end`) on the section: a layout that places a group of
its own reads them.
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
 * Slide(layout="epigraph" layout-size="48px")
 *   h2 Why we test
 *   blockquote Testing shows the presence of bugs, never their absence.
 *   p Edsger W. Dijkstra
 * @param size    the epigraph's size (default .45 x `--ar-title`)
 */
:where(.layout-epigraph) {
  --_ar-layout-epigraph-size: var(--ar-layout-epigraph-size, calc(var(--ar-title) * .45));
}
.layout-epigraph > .ar-body > blockquote {
  align-self: flex-end; max-width: 60%; margin: 0;
  font-size: var(--_ar-layout-epigraph-size); font-style: italic;
}
.layout-epigraph > .ar-body > blockquote + p { align-self: flex-end; margin: .4em 0 1.2em; }
.layout-epigraph > .ar-footer { display: none; }      /* the deck's footer hidden */
```
```pug
Slide(layout="epigraph" layout-size="48px")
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
theme's `--ar-accent-color` would never reach it).
