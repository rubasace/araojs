<!-- For developing the library (npm run dev): one slide per moving part, every library layout
     (default, cover, section, split, grid, image-left, image-right, full) and component among
     them. The real decks live in the slides projects that use the library. -->
<template lang="pug">
Deck
  ProgressBar
  SlideNumber
  //- on every slide but the cover and the sections (the last one asks for it)
  template(#footer)
    span Arao · playground

  //- what a slide is, its kind: cover, section, end (an Agenda lists the sections; the jump menu,
  //- g, nests each section's slides under it, and so do the exported PDF's bookmarks); each gives
  //- it a layout (cover, section, cover), which layout= changes, the kind staying what it is
  Slide(kind="cover")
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

  //- the deck's sections, its slides of kind section, each marked from here (Agenda, in
  //- any slide: its look is its own): before the first section, none current, all upcoming
  Slide
    h2 Agenda
    Agenda

  //- a kicker right before the title is the header's (styles/modifiers/kicker.css): the title still
  //- names the slide. Its look, a line by default, here plain, a pill: a Badge in it
  Slide(kind="section")
    p.kicker.kicker-plain: Badge(tone="neutral") Part 1
    h1 Layouts

  Slide(align="center")
    h2 A centred body
    h3 A subtitle: the h3 right after the title
    p The body starts under the title on every slide; align="center" centres it both ways.
    p.muted align="bottom" puts it at the bottom, top-start back at the top.

  Slide(layout="grid")
    h2 A grid of blocks
    div(v-for="(f, i) in features" :key="f.icon" v-step="i + 1")
      Icon(:name="f.icon")
      h3 {{ f.name }}
      p {{ f.what }}

  Slide(layout="split" layout-divider="2px solid color-mix(in srgb, currentColor 20%, transparent)")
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

  //- a quote and a statement: components, placed by the slide (a centred one: align="center")
  Slide(align="center")
    Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.

  //- a quote beside text: centred in its own box, which the side places (at its start)
  Slide(layout="split")
    h2 Why it is small
    div
      p Every feature is a cost: to learn, to test, to keep.
      p.muted A short list of things it does well.
    Quote(author="Antoine de Saint-Exupéry") Perfection is achieved when there is nothing left to take away.

  //- a Statement names no slide: the hidden h2 is its name in the jump menu (a header with
  //- nothing to show takes no room: the Statement in the middle, as on a slide with no title)
  Slide(align="center")
    h2.visually-hidden The shape of a talk
    Statement(value="90 %") of the slides of a talk are a title and three points

  //- people and companies: an Avatar each, a block of grid. No picture: its initials, neutral or
  //- in a tone; a company's logo whole in its tile (logo), or its initials in that tile
  Slide(layout="grid" layout-columns="4")
    h2 Who to ask
    Avatar(name="Ana García" role="Platform") @anagarcia
    Avatar(name="Luis Pardo" role="Infrastructure" tone="info")
    Avatar(logo name="Northwind Traders" role="Hosting partner")
    Avatar(logo file="shapes.svg" name="Shapes Inc." initials="S" role="Design partner")

  //- a quote's author with its picture: an Avatar in the author template (inline: beside it)
  Slide(align="center")
    Quote We stopped arguing about who broke the deploy, and started asking how fast we noticed.
      template(#author)
        Avatar(inline name="Ana García" role="Staff engineer")

  //- text over a picture: any layout, a Background under it, its opacity and its blur keeping
  //- the text legible (nothing recolours the text)
  Slide(align="bottom-start")
    Background(src="cies.svg" opacity="0.3" blur="2")
    h2 Text over a picture
    p A Background under any layout; its opacity and blur keep the text legible.

  //- a picture and its caption: an Img with a caption fills the room under the title, the
  //- picture taking what the caption leaves
  Slide
    h2 A picture and its caption
    Img(file="cies.svg" alt="The Cíes islands at dusk" caption="The Cíes islands, drawn in flat bands")

  //- a caption with markup: the caption template (over the prop), in a side of split, which the
  //- figure fills
  Slide(layout="split")
    h2 A caption with markup
    div
      p The caption prop is plain text.
      p.muted The caption template takes markup: bold, an icon, a link.
    Img(file="shapes.svg" alt="Three shapes")
      template(#caption) #[Icon(name="lucide:shapes")] #[strong Three shapes], drawn #[em for the examples]

  Slide(layout="image-right" layout-columns="3fr 2fr")
    template(#image)
      Img(file="shapes.svg" alt="Shapes")
    h2 A picture
    p It fills its side edge to edge, top to bottom; the footer stays, over it.

  Slide(kind="section")
    p.kicker Part 2
    h1 Building blocks

  //- on a section the accent is the theme's second one (--ar-accent-alt-color; unset, the
  //- section's background with its lightness flipped, at 4.5:1 on it), inside it alone: its
  //- kicker, an accent badge, a highlight, the current item of an Agenda, a Process and a
  //- Timeline are in it, and none of them knows. Only the look of a section (no kind: no Agenda
  //- lists it)
  Slide(layout="section")
    p.kicker The second accent
    h1 On a section
    .stack.gap-sm
      p
        Badge(tone="accent") Soft
        | #[Badge(tone="accent" look="solid") Solid] #[Badge(tone="accent" look="outlined") Outlined]
        | and a #[span.highlight highlight]
      Agenda
      .cols-2.gap-sm
        Process(current="2")
          ProcessStep(title="Plan")
          ProcessStep(title="Build")
          ProcessStep(title="Ship")
        Timeline(direction="horizontal" current="2")
          TimelineItem(label="Q1") Plan
          TimelineItem(label="Q2") Build
          TimelineItem(label="Q3") Ship

  //- after the second section: the first done, the second current
  Slide
    h2 Where we are
    Agenda

  //- a kicker: the line right before the title, in the header with it, above the title (a line
  //- before its words, the default; kicker-plain the other look)
  Slide
    p.kicker Part 2 · Building blocks
    h2 A kicker above the title
    h3 Where the talk is, in a word or two
    p The line right before the title is part of the header; the title still names the slide.
    p.muted Anything else before the title makes the whole slide its body, as it always has.

  Slide
    h2 A snippet
    Snippet(file="Hello.java" :highlights='{ "4": 2, "5:println": 3 }')

  //- frames (components/Frame.vue): a window or a device drawn around anything, a picture or text;
  //- each block of grid holds one, as large as fits (a device in its own shape)
  Slide(layout="grid")
    h2 Frames
    Frame(kind="browser" url="https://example.com/islands")
      Img(file="cies.svg" alt="The Cíes islands at dusk")
    Frame(kind="phone")
      Img(file="cies.svg" alt="The Cíes islands at dusk" position="30% top")
    Frame(kind="terminal" name="zsh")
      pre npm create arao@latest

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
        p Mark a #[span.highlight word] (#[span.highlight.highlight-info a tone]), say it in #[span.accent the accent], or #[span.upper.muted label] it.
    div(v-step="2")
      h3 Columns
      .cols.grow.middle(style="--ar-cols: 3fr 2fr")
        Snippet(code="npm install\nnpm run dev" lang="bash" name="terminal" fit :line-numbers="false")
        ul.text-sm
          li Code beside a list
          li.muted Each centred in its column

  //- cards (components/Card.vue): a surface for one block, raised above the slide, straight in
  //- columns, each look a step
  Slide
    h2 Cards
    .cols-4
      Card(v-for="(c, i) in cardLooks" :key="c.name" :tone="c.tone" :look="c.look" :class="c.rule" v-step="i + 1")
        Icon(:name="c.icon" size="64")
        h3 {{ c.name }}
        p.text-sm {{ c.what }}

  //- three plans, the one recommended an accent card, a badge pinned on its edge (out of its
  //- flow: its text where the others' is)
  Slide
    h2 Plans
    .cols-3
      Card(v-for="p in plans" :key="p.name" :tone="p.recommended ? 'accent' : undefined")
        Badge(v-if="p.recommended" tone="accent" look="solid" pin) Recommended
        h3 {{ p.name }}
        p
          span.text-xl {{ p.price }}
          br
          span.text-sm.muted {{ p.per }}
        ul.text-sm
          li(v-for="f in p.features" :key="f") {{ f }}

  //- cards as the blocks of grid (its rows, its icons); a badge in a heading
  Slide(layout="grid")
    h2 The team
    Card(v-for="m in team" :key="m.name")
      Icon(:name="m.icon")
      h3 {{ m.name }} #[Badge(v-if="m.badge" tone="accent") {{ m.badge }}]
      p {{ m.role }}

  //- cards as split's sides (its divider gives way to them), an icon beside its text in a row
  Slide(layout="split" layout-divider="2px solid color-mix(in srgb, currentColor 20%, transparent)")
    h2 Two cards side by side
    Card(look="outlined")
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
    Card(tone="accent" v-step="2")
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

  //- badges (components/Badge.vue): in the title, in text, in a table's cells, a status dot
  Slide
    h2 Release 2.0 #[Badge(tone="accent" look="solid") New]
    p The exporter #[Badge Beta] writes a page per step; the presenter view #[Badge(look="outlined") Preview] shows the next one.
    Table
      thead
        tr
          th Feature
          th Status
      tbody
        tr(v-for="s in statuses" :key="s.name")
          td {{ s.name }}
          td: Badge(:tone="s.tone" :look="s.look" :dot="s.dot") {{ s.status }}

  //- every badge: its tone down, its look across (soft, the default; solid; outlined), a dot
  Slide
    h2 Badges
    table
      thead
        tr
          th Tone
          th Soft
          th Solid
          th Outlined
          th With a dot
      tbody
        tr(v-for="t in badgeTones" :key="t")
          td {{ t }}
          td: Badge(:tone="t") {{ t }}
          td: Badge(:tone="t" look="solid") {{ t }}
          td: Badge(:tone="t" look="outlined") {{ t }}
          td: Badge(:tone="t" dot) {{ t }}

  //- a pinned badge on the edge of its nearest surface, wherever it is written in it: straight in
  //- a card, in a StatCard's caption, in a Callout's text, in a table's header cell; a place each
  Slide
    h2 Pinned badges
    .cols-4.text-sm(style="margin-top: 1em")
      Card(tone="accent")
        Badge(tone="accent" look="solid" pin) Most popular
        h3 Team
        p Every deck, one theme
      StatCard(value="98.6%" label="Uptime" delta="+0.4 pt")
        Badge(tone="success" pin="top-end") SLA met
      Callout(type="warning" title="Code freeze")
        Badge(tone="warning" look="solid" pin="bottom-end") Friday
        | No deploys after noon.
      Table
        thead
          tr
            th Plan #[Badge(tone="info" look="solid" pin="top-start") New]
            th Price
        tbody
          tr
            td Starter
            td €0
          tr
            td Team
            td €12

  //- a rule on a card: rule (the start), each side by class, and a
  //- tone class beside it for its colour (rule-success: that card's rule alone)
  Slide
    h2 Rules
    .cols-2
      Card(v-for="r in ruleSides" :key="r" :class="r")
        h3 {{ r }}
        p.text-sm A bar along one side of the card, inside it

  //- a rule on each surface (a card, a StatCard, a Callout, a table, a block .elevated, padded
  //- through its token, the rule's room added to it on its side): on anything else it draws
  //- nothing, and the layout lint says so
  Slide(fit)
    h2 A rule on each surface
    .cols-2
      StatCard.rule-top(value="€14.3M" label="Revenue" delta="+18%")
      Callout.rule-start(type="note" title="On a Callout") In the colour of its type.
      table.rule-start
        thead
          tr
            th Plan
            th Seats
        tbody
          tr
            td Starter
            td 12
          tr
            td Team
            td 48
      .elevated.rule-bottom.text-sm(style="padding-top: 1em; padding-inline: 1em; --ar-elevated-pad-y: 1em")
        p A block made a surface by elevated: a shadow, and its rule

  //- key figures (Stat): a row of three in columns, figures and labels on one line; each delta's
  //- colour says better or worse (a latency down is better: good="down"), its sign and mark which
  //- way it went; the caption is the default slot. The row alone on the slide: in the middle
  Slide(align="start")
    h2 Q3 in numbers
    .cols-3
      Stat(value="120" unit="ms" label="p95 latency, checkout" delta="−42 ms" good="down") vs Q2, at the edge
      Stat(value="€1.2M" label="Revenue" delta="+12%" v-step="2") Finance, Q3 report
      Stat(value="98.6%" label="Uptime" delta="0.0 pt" trend="flat" v-step="3") Status page, 90 days

  //- one figure for the whole slide: a text-* class on the Stat sizes all of it, --ar-stat-size
  //- its figure alone
  Slide(align="center")
    h2 Since the move to the platform
    Stat.text-lg(value="3×" label="faster from merge to production" delta="−18 min per deploy" good="down" style="--ar-stat-size: 4.4em")

  //- on cards (StatCard: a Card with the Stat in it, raised as every card); one without a delta
  //- keeps its row, so the figures and labels stay level. Below, the default place of the delta
  Slide
    h2 Cost, on cards
    .cols-3
      StatCard(value="€14.3M" label="Revenue, this year" delta="+18%") Finance
      StatCard.rule-start(value="64" unit="%" label="Gross margin")
      StatCard(value="€84k" label="Cloud, a month" delta="−9%" good="down") Billing

  //- the delta's other places, a token for the slide (--ar-stat-delta-place): top-end, above
  //- the figure, and bottom-end, at the foot, each in a row of its own; plain Stats (no surface, no rule)
  Slide(style="--ar-stat-delta-place: top-end")
    h2 The delta above, at the end
    .cols-3
      StatCard(value="99.95%" label="Availability" delta="+0.02 pt")
      StatCard(value="1.2k" label="Incidents" delta="−12%" good="down") Since March
      StatCard(value="38" label="Teams on the platform")
  Slide(style="--ar-stat-delta-place: bottom-end")
    h2 The delta at the foot, at the end
    .cols-3
      Stat(value="€14.3M" label="Revenue" delta="+18%") Finance, Q3 report
      Stat(value="72" unit="ms" label="p95 latency")
      Stat(value="98.6%" label="Uptime" delta="+0.4 pt") Status page

  //- in a layout: a side of split, a stack of them beside the text, each on a card with a rule
  Slide(layout="split" layout-columns="3fr 2fr")
    h2 Where the money went
    div
      p The platform team moved every service to one runtime in two quarters.
      p.muted Cloud spend fell while traffic grew: the cost per request is a third of what it was.
    .stack
      StatCard.rule-start(value="−31%" label="cloud spend" delta="−€26k a month" good="down")
      StatCard.rule-start(value="2.4M" label="requests a day" delta="+48%" v-step="2")

  //- callouts (Callout): one message that stands out from the body. A key point after a list,
  //- revealed at step 2; its type is its colour, its icon and the word a screen reader says first
  Slide
    h2 Why one platform
    ul
      li Twelve teams, twelve ways to deploy
      li Every incident started with "which version?"
      li Onboarding took three weeks
    Callout(type="important" title="Takeaway" v-step="2") One starter, one version, one way to ship.

  //- the five types: one look (a strong fill, opaque, its title and its icon in its colour, raised
  //- like a card), the icon on the first line, centred on the title's capitals; a rule is opt-in
  //- (the last one, .rule-start)
  Slide
    h2 Five types
    .stack.gap-sm.text-sm
      Callout(type="note" title="Note") The old pipeline stays read-only until March.
      Callout(type="tip" title="Tip") Run the checker before you push: it takes ten seconds.
      Callout(type="important" title="Important") One starter, one version, one way to ship.
      Callout(type="warning" title="Warning") The free tier stops at 10k requests a day.
      Callout.rule-start(type="caution" title="Caution") Dropping the old schema cannot be undone.

  //- a colour by name instead of the type's, the tone prop (its icon and its word stay its type's),
  //- every name of the palette; and a colour of the deck's own, a class setting --ar-callout-color
  //- (its fill, its title and its icon follow it)
  Slide
    h2 Tones, and a colour of your own
    .cols-2.gap-sm.text-sm
      Callout(v-for="tone in calloutTones" :key="tone" :tone="tone" :title="tone") Callout(tone="{{ tone }}")
      Callout.own-colour(icon="lucide:palette" title="A class of the deck's") It sets --ar-callout-color.

  //- beside cards in columns, as tall as they are (no margin as a cell of a row); one inside a
  //- card, its corners the corners left inside it
  Slide
    h2 Plans
    .cols-3
      Card
        h3 Starter
        p One deck, a PDF.
      Card
        h3 Team
        p Shared themes and a review step.
        Callout(type="note") Billed per seat.
      Callout(type="tip" title="Not sure?") Start with Starter: it moves up with you.

  //- beside a Snippet, in columns: the code fills its column (.grow on the columns), the
  //- callouts a stack beside it; the second one at step 2. Its standard size lowered (size): in
  //- that column its longest line would need less than --ar-frame-min-scale of the theme's, and
  //- be cut
  Slide
    h2 Before you call it
    .cols.grow.middle(style="--ar-cols: 3fr 2fr")
      Snippet(file="Hello.java" :size="32")
      .stack.gap-sm
        Callout(type="tip") Run it with #[code java Hello.java]: no build step since Java 11.
        Callout(type="warning" title="Watch out" v-step="2") The class name must match the file's.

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

  //- tables: plain HTML, set already (bands, rounded corners), the classes of utilities.css
  //- (Tables). A feature matrix: marks, a highlighted column, a caption as its source line
  Slide
    h2 Plans compared
    table
      caption Prices per seat and month, billed yearly.
      thead
        tr
          th Feature
          th Starter
          th.highlight Team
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
  //- PDF's text has only what is drawn, so the words above are the ones to write when it matters),
  //- the table raised above the slide, as every table is
  Slide
    h2 Plans compared, marks alone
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
    table.num
      caption Source: finance close, unaudited. € millions.
      thead
        tr
          th Region
          th Q1
          th Q2
          th Q3
          th.highlight Q4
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

  //- tighter cells: compact on the table; flat, its elevation off (--ar-table-elevation: none);
  //- a highlighted row in a tone of its own (highlight-success with highlight)
  Slide
    h2 Pipeline by stage
    table.num.compact(style="--ar-table-elevation: none")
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
        tr.highlight.highlight-success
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

  Slide(layout="grid" :footer="false" layout-icon-size="120px")
    h2 #[Icon(name="lucide:shapes")] Icons
    div(v-for="(t, i) in tech" :key="t.icon" v-step="i + 1")
      Icon(:name="t.icon" :label="t.label")
      h3 {{ t.label }}

  Slide(layout="epigraph" layout-size="48px")
    h2 A layout of the project's own
    blockquote A layout is a CSS file: this one is src/layouts/epigraph.css.
    p The playground
    p Its doc block, its tokens and its parameters work as the library's do.

  //- a third section: its slides, up to the end, are its own in the jump menu and the bookmarks.
  //- A Callout on it is drawn as on any slide: its fill opaque, its text the theme's
  Slide(kind="section")
    p.kicker Part 3
    h1 Sequences and choices
    Callout(type="tip") Each list knows which item is current.

  //- timelines and processes (Timeline, Process): where they stand, current, fixed, automatic
  //- from their items' v-step, or bound to the slide's step
  Slide
    h2 Product roadmap
    Timeline(current="3")
      TimelineItem(label="Q1 · Discovery") Twelve customer interviews, one problem worth solving
      TimelineItem(label="Q2 · Private beta" v-step="2") Three design partners, weekly releases
      TimelineItem(label="Q3 · Public beta" v-step="3") Self-serve sign-up, usage-based pricing
      TimelineItem(label="Q4 · General availability" v-step="4") SLA, SSO and audit logs
      TimelineItem(label="2027 · Platform" v-step="5") A public API and a marketplace

  //- automatic: the last item shown is current, those before it done
  Slide
    h2 How we got here
    Timeline(direction="horizontal")
      TimelineItem(v-for="(m, i) in milestones" :key="m.year" :label="m.year" v-step="i + 1") {{ m.what }}

  Slide
    h2 Our method
    Process
      ProcessStep(v-for="(s, i) in method" :key="s.name" :title="s.name" v-step="i + 1")
        p {{ s.what }}

  //- advance: every step shown, the current one a step further at each step of the slide; the
  //- Process takes a step of the slide per ProcessStep (four: nothing before it asks for one), and
  //- the line under it is step 5, where all four are done
  Slide
    h2 The method, one step at a time
    .stack.gap-lg
      Process(advance)
        ProcessStep(v-for="s in method" :key="s.name" :title="s.name")
          p {{ s.what }}
      p.muted(v-step="5") Then again, with what we measured.

  //- advance pinned by v-step-from="2": the timeline's steps from the slide's second; at step 1
  //- the line above it shows, none of the quarters current yet
  Slide
    h2 This year, quarter by quarter
    .stack.gap-lg
      p One release a quarter, each one shipped before the next starts.
      Timeline(direction="horizontal" advance v-step-from="2")
        TimelineItem(label="Q1") Twelve customer interviews
        TimelineItem(label="Q2") A private beta
        TimelineItem(label="Q3") The public beta
        TimelineItem(label="Q4") General availability

  //- advancing lists take the next steps in the order they are written: the line before them
  //- first (step 2), then the timeline's three (3 to 5), then the process's three (6 to 8)
  Slide
    h2 First the quarters, then the method
    .stack.gap-lg
      p.muted(v-step="2") Each list takes the next steps, in the order it is written.
      Timeline(direction="horizontal" advance)
        TimelineItem(label="Q1") Interviews
        TimelineItem(label="Q2") A private beta
        TimelineItem(label="Q3") General availability
      Process(advance)
        ProcessStep(title="Discover") Who needs it
        ProcessStep(title="Build") The smallest fix
        ProcessStep(title="Measure") Then decide

  //- options side by side (Compare): a sign between them; the pick said by what is in it (an
  //- accent card, a pinned badge); pros and cons said by their aria-label
  Slide
    h2 Build or buy
    Compare(marker="vs")
      CompareOption
        Card
          h3 #[Icon(name="lucide:hammer")] Build
          p.muted In-house, on our own stack
          ul.pros(aria-label="Pros")
            li Fits our process exactly
            li No licence to pay
          ul.cons(aria-label="Cons")
            li Six months to a first release
            li A team to keep it running
      CompareOption(v-step="2")
        Card(tone="accent")
          Badge(tone="accent" pin) Recommended
          h3 #[Icon(name="lucide:shopping-cart")] Buy
          p.muted A product, configured for us
          ul.pros(aria-label="Pros")
            li Live next quarter
            li Upgrades are the vendor's
          ul.cons(aria-label="Cons")
            li A licence per seat
            li Some of our process to adapt

  //- a before and an after: two options and an arrow
  Slide
    h2 The migration
    Compare(marker="→")
      CompareOption
        Badge Today
        h3 One monolith
        ul
          li One deploy a week, all of it
          li One database for everything
          li Forty minutes to build
      CompareOption(v-step="2")
        Badge(tone="accent") Next year
        h3 Twelve services
        ul
          li Each team ships on its own
          li A database per service
          li Five minutes to build

  //- three options that are StatCards: their figures, labels and deltas on shared rows
  Slide
    h2 Three ways to host it
    Compare(marker="vs")
      CompareOption: StatCard(value="€4.2k" label="Our racks, a month")
      CompareOption: StatCard.accent(value="€2.9k" label="Managed cloud, a month" delta="−31%" good="down")
      CompareOption: StatCard(value="€3.6k" label="Hybrid, a month" delta="−14%" good="down")

  //- pros and cons in the two sides of a split, each side's heading saying which
  Slide(layout="split" layout-divider="2px solid color-mix(in srgb, currentColor 20%, transparent)")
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

  //- the whole canvas for one picture: no padding, no header drawn (the h2 still names the
  //- slide), no footer
  Slide(layout="full")
    h2 The Cíes islands
    Img(file="cies.svg" alt="The Cíes islands at dusk, drawn in flat bands")

  //- a slide's body at a percentage of its size: scale="120" enlarges it, scale="80" shrinks it
  Slide(scale="120")
    h2 A body at 120%
    p Its text and its gaps a fifth larger; the title as it is.

  //- the deck's end, drawn as a section (layout changes only the look: no Agenda lists it, and it
  //- is in no section: the jump menu and the bookmarks list it at the top), and the footer the
  //- section layout hides
  Slide(kind="end" layout="section" footer)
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

const milestones = [
  { year: '2014', what: 'A script on one laptop' },
  { year: '2016', what: 'The first paying team' },
  { year: '2018', what: 'Open-sourced' },
  { year: '2020', what: 'Series A, forty people' },
  { year: '2023', what: 'Four offices' },
  { year: '2026', what: 'One million decks' },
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
  { icon: 'lucide:square', name: 'Soft', what: 'The default, a faint fill' },
  { look: 'outlined', icon: 'lucide:square-dashed', name: 'Outlined', what: 'An edge, no fill' },
  { tone: 'accent', icon: 'lucide:star', name: 'Accent', what: 'The one to pick' },
  { rule: 'rule', icon: 'lucide:panel-left', name: 'A rule', what: 'A bar on one side' },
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
  { name: 'PDF export', status: 'Shipped', tone: 'success', dot: true },
  { name: 'Presenter view', status: 'Beta', tone: 'accent' },
  { name: 'Themes from packages', status: 'At risk', tone: 'warning', dot: true },
  { name: 'Live polls', status: 'Planned', look: 'outlined' },
  { name: 'Slide sorter', status: 'Dropped', tone: 'danger' },
]

const badgeTones = ['neutral', 'accent', 'info', 'success', 'warning', 'danger']
const calloutTones = ['neutral', 'accent', 'info', 'success', 'warning', 'danger', 'important']
const ruleSides = ['rule', 'rule-top rule-success', 'rule-end rule-warning', 'rule-bottom rule-important']
</script>

<style scoped>
/* classes on a Background go on what it draws, scoped styles included */
.tint { background: rgb(0 0 0 / .08); }
.wash { background: linear-gradient(transparent 60%, color-mix(in srgb, var(--ar-accent-color) 25%, transparent)); }
/* a Callout in a colour of the deck's own: its fill, its title and its icon follow it */
.own-colour { --ar-callout-color: #0b7285; }
</style>
