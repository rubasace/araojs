<!-- The components showcase (/components): a short talk that presents Arao's visual components,
     family by family, each in a business or engineering slide. Playground only.
     Every showcase slide is written twice, with the same content: A, the way a deck is written
     with what Arao had before them (layouts, lists, a bare table, text), and B, with the
     components. The variant board (../board/VariantPanel.vue, beside the deck) switches A and B
     on the spot (one flag: each pair is `Slide(v-if="plain")` and `Slide(v-else)`, so the slide
     keeps its place) and picks each open choice; the choices are classes and attributes bound
     below (tableClass, cardClass, v.badge, statClass, calloutClass, v.process, v.compare,
     v.kicker), and the ones that are a token for every slide (radius, rule look, badge depth,
     callout icon) are written on <html> by the board and read by the <style> at the end. The
     lab slides (every badge, what a kicker brings, corners inside corners) are the same in A and B. The choices are kept
     in this browser (../board/variants.js). -->
<template lang="pug">
Deck(:themes="['meridian', 'default', 'carbon', 'aurora', 'folio', 'terminal']")
  ProgressBar
  template(#footer="{ number, total }")
    span Arao · Components that look finished
    span {{ number }} / {{ total }}
  VariantPanel(:board="board" :decisions="decisions" :uses="uses")

  //- ---------------------------------------------------------------- opening
  Slide(layout="cover")
    p.kicker(v-if="!plain" :class="v.kicker") Arao 0.6 · Preview
    .bar(v-else)
    h1 Slides that look finished
    p.muted Seven component families for talks to business, tech leads and conferences
    Notes
      p The cover: layout cover, a p.kicker above the title (B) or the cover's .bar (A).

  Slide(layout="statement")
    h2 Same words. #[br]A finished look.
    p One component or one class per idea, in every theme
    Notes
      p Why: decks looked less finished than a template. Each family below is shown twice: A as written today, B with the component.

  Slide
    h2 Agenda
    Agenda
    Notes
      p Agenda lists the section slides; nothing new here, it frames the talk.

  //- ---------------------------------------------------------------- tables
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 1
    h1 Tables
    p Figures that read from the back row
    Notes
      p Tables: a plain table, styled by the theme; classes vary it.

  Slide(v-if="plain")
    h2 Revenue by region
    table
      thead
        tr
          th Region
          th(v-for="q in quarters" :key="q") {{ q }}
          th YoY
      tbody
        tr(v-for="r in revenue" :key="r.region")
          td {{ r.region }}
          td(v-for="(x, i) in r.q" :key="i") {{ x.toFixed(1) }}
          td {{ r.yoy }}
        tr
          td: strong Total
          td(v-for="(x, i) in totals" :key="i"): strong {{ x.toFixed(1) }}
          td: strong {{ totalYoy }}
    p.muted.text-sm Finance, audited close · € millions
    Notes
      p A: a bare table, the total as a last row, the source as a muted line.
  Slide(v-else)
    h2 Revenue by region
    table.num.highlight-5(:class="tableClass")
      caption Finance, audited close · € millions
      thead
        tr
          th Region
          th(v-for="q in quarters" :key="q") {{ q }}
          th YoY
      tbody
        tr(v-for="r in revenue" :key="r.region")
          td {{ r.region }}
          td(v-for="(x, i) in r.q" :key="i") {{ x.toFixed(1) }}
          td {{ r.yoy }}
      tfoot
        tr
          td Total
          td(v-for="(x, i) in totals" :key="i") {{ x.toFixed(1) }}
          td {{ totalYoy }}
    Notes
      p B: table.num.striped right-aligns every figure column, .highlight-5 marks Q4, tfoot sets the total, caption the source. .elevated raises it on a sheet; .compact tightens it.

  Slide(v-if="plain")
    h2 Which vendor fits
    table
      thead
        tr
          th Requirement
          th(v-for="(name, i) in vendors" :key="name") {{ name }}{{ i === 0 ? ' (our pick)' : '' }}
      tbody
        tr(v-for="f in matrix" :key="f.name")
          td {{ f.name }}
          td(v-for="(m, i) in f.marks" :key="i") {{ markWords[m] }}
    Notes
      p A: the same matrix in words: Yes, No, Partly.
  Slide(v-else)
    h2 Which vendor fits
    table.highlight-2(:class="tableClass")
      thead
        tr
          th Requirement
          th(v-for="(name, i) in vendors" :key="name")
            | {{ name }}{{ i === 0 ? " " : "" }}
            span.badge.accent(v-if="i === 0" :class="v.badge") Our pick
      tbody
        tr(v-for="f in matrix" :key="f.name")
          td {{ f.name }}
          td(v-for="(m, i) in f.marks" :key="i" :class="m")
            span.visually-hidden {{ markWords[m] }}
    Notes
      p B: td.yes, td.no and td.partial draw a check, a cross, a half circle; the words stay in a .visually-hidden span. .highlight-2 marks the pick, a span.badge.accent says it.

  //- ---------------------------------------------------------------- cards & badges
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 2
    h1 Cards & badges
    p One surface per idea
    Notes
      p Cards and badges: .card on any block, .badge on a few words.

  Slide.top(v-if="plain" layout="grid" align="start" text-size="1em")
    h2 Choose a plan
    div(v-for="p in plans" :key="p.name")
      h3 {{ p.name }}{{ p.recommended ? ' (recommended)' : '' }}
      p.muted(v-if="p.tag") {{ p.tag }}
      p
        strong {{ p.price }}
        |  {{ p.per }}
      ul
        li(v-for="f in p.features" :key="f") {{ f }}
    Notes
      p A: columns of text, the grid layout's recipe; "recommended" in the heading.
  Slide.middle(v-else)
    h2 Choose a plan
    .cols-3
      .card(v-for="p in plans" :key="p.name" :class="[cardClass, { accent: p.recommended }]")
        span.badge.accent(v-if="p.recommended" :class="v.badge") Recommended
        span.badge(v-else :class="v.badge") {{ p.tag }}
        h3 {{ p.name }}
        .stack.gap-sm
          p.text-xl: strong {{ p.price }}
          p.muted.text-sm {{ p.per }}
        ul
          li(v-for="f in p.features" :key="f") {{ f }}
    Notes
      p B: a .card per plan in .cols-3; .card.accent is the one that stands out, a span.badge.accent over its heading says why, the others a neutral span.badge. Card look: flat or outlined; .elevated raises any of them.

  Slide(v-if="plain" layout="grid")
    h2 Platform initiatives this half
    div(v-for="i in initiatives" :key="i.name")
      Icon(:name="i.icon")
      h3 {{ i.name }}
      p {{ i.what }} · {{ i.status }}
    Notes
      p A: the grid layout, the status at the end of the caption.
  Slide.middle(v-else)
    h2 Platform initiatives this half
    .cols-3
      .card(v-for="i in initiatives" :key="i.name" :class="cardClass")
        .row
          Icon.accent(:name="i.icon" size="64")
          .grow
          span.badge(:class="[v.badge, i.tone, { dot: v.badgeDot }]") {{ i.status }}
        h3 {{ i.name }}
        p.muted {{ i.what }}
    Notes
      p B: cards with an icon and a status badge: its tone says what it means (success, accent, neutral), .dot marks it as a status.

  Slide
    h2 Every badge
    .stack.gap-sm.text-lg
      .cols.middle(:style="badgeGrid")
        span
        span.muted.text-sm(v-for="t in tones" :key="t.tone") {{ t.tone }}
      .cols.middle(v-for="s in badgeStyles" :key="s" :style="badgeGrid")
        span.muted.text-sm {{ s }}
        span(v-for="t in tones" :key="t.tone")
          span.badge(:class="[s, t.tone, { dot: v.badgeDot }]") {{ t.word }}
    p.muted.text-sm Tone: what it means. Style: how loud it is. Depth and the dot follow the board.
    Notes
      p Lab slide, the same in A and B: every tone (neutral, accent, success, warning, danger) in every style (soft, solid, outlined). .dot and the depth token follow the board.

  //- ---------------------------------------------------------------- key figures
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 3
    h1 Key figures
    p The number first, then the story
    Notes
      p Stat: one key figure, its label, its change and a source.

  Slide(v-if="plain" layout="grid")
    h2 Q3 at a glance
    div(v-for="k in kpis" :key="k.label")
      h3 {{ k.value }}{{ k.unit ?? '' }}
      p {{ k.label }}: {{ k.delta }} {{ k.caption }}
    Notes
      p A: the grid layout, the figure as each block's heading.
  Slide.middle(v-else)
    h2 Q3 at a glance
    .cols-3
      template(v-for="k in kpis" :key="k.label")
        .card(v-if="statInCard" :class="statWrapClass" :style="statWrapStyle")
          Stat(:class="deltaClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
        Stat(v-else :class="statClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    Notes
      p B: Stat(value unit label delta good), its caption the slot. Stat.card.rule-top: its own surface and a rule; or a plain Stat inside a .card.rule-top, the card the surface.

  Slide(v-if="plain")
    h2 Platform reliability
    h3 Last 30 days, against the 30 before
    ul
      li(v-for="k in reliability" :key="k.label") {{ k.label }}: {{ k.value }}{{ k.unit ?? '' }} ({{ k.delta }})
    Notes
      p A: a list, one figure a line.
  Slide.middle(v-else)
    h2 Platform reliability
    h3 Last 30 days, against the 30 before
    .cols-4(:class="{ 'text-sm': statSurface }")
      template(v-for="k in reliability" :key="k.label")
        .card(v-if="statInCard" :class="statWrapClass" :style="statWrapStyle")
          Stat(:class="deltaClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good")
        Stat(v-else :class="statClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good")
    Notes
      p B: four Stats in .cols-4; latency and time to restore have good="down". Four surfaces take .text-sm.

  Slide(v-if="plain")
    h2 Two numbers for the board
    ul
      li(v-for="k in pair" :key="k.label") {{ k.label }}: {{ k.value }}{{ k.unit ?? '' }} ({{ k.delta }} {{ k.caption }})
    Notes
      p A: a list.
  Slide.middle(v-else)
    h2 Two numbers for the board
    .cols-2
      template(v-for="k in pair" :key="k.label")
        .card(v-if="statInCard" :class="statWrapClass" :style="statWrapStyle")
          Stat(:class="deltaClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
        Stat(v-else :class="statClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    Notes
      p B: two Stats in .cols-2: each takes half the row, as any block in columns.

  Slide.middle
    h2 Where the delta goes
    .cols-4
      div(v-for="d in deltaPlacements" :key="d.cls")
        Stat.card(:class="d.cls" value="2.5" unit="s" label="Checkout time, p50" delta="−40%" good="down") June
        p.muted.text-sm(style="margin-top: .8em")
          code {{ d.code }}
    p.muted.text-sm(style="margin-top: 1.2em") The same Stat, its delta in each place: below takes a line of its own; inline, sup and pill sit beside the figure. The board's choice is on every other Stat.
    Notes
      p Lab slide, the same in A and B: the four places a Stat's delta can go, a class on the Stat (delta-inline, delta-sup, delta-pill; none for below). The board's Stat delta choice puts one on every other Stat of the deck.

  //- ---------------------------------------------------------------- callouts
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 4
    h1 Callouts
    p The one line to remember
    Notes
      p Callout: a boxed note, of type note, tip, key, warning or danger.

  Slide(v-if="plain")
    h2 Checkout outage, 14 March
    ul
      li(v-for="f in outage" :key="f") {{ f }}
    p(v-step="2")
      strong Takeaway:
      |  config changes ship through the same pipeline as code.
    Notes
      p A: the takeaway as a bold lead-in.
  Slide(v-else)
    h2 Checkout outage, 14 March
    ul
      li(v-for="f in outage" :key="f") {{ f }}
    Callout(type="key" title="Takeaway" :class="calloutClass" v-step="2") Config changes ship through the same pipeline as code.
    Notes
      p B: Callout(type="key" title="Takeaway"), revealed at step 2. Look: a tint, a ring or an outline; .rule-left and .elevated with any.

  Slide.middle(v-if="plain")
    h2 Before you move to API v2
    p
      strong Breaking change:
      |  v1 tokens stop working on 1&nbsp;March.
    p
      strong Start here:
      |  run the checker, it lists every call to change.
    Notes
      p A: two paragraphs with bold lead-ins.
  Slide.middle(v-else)
    h2 Before you move to API v2
    .cols-2.text-lg
      Callout(type="warning" title="Breaking change" :class="calloutClass") v1 tokens stop working on 1&nbsp;March.
      Callout(type="tip" title="Start here" :class="calloutClass") Run the checker: it lists every call to change.
    Notes
      p B: a warning and a tip side by side in .cols-2, one height. The icon and a hidden word say the type.

  Slide.center(v-if="plain")
    h2 The decision
    p.text-xl Billing moves to Postgres in Q3.
    Notes
      p A: one large line.
  Slide.center(v-else)
    h2 The decision
    Callout.text-xl(type="key" title="Decision" :class="calloutClass") Billing moves to Postgres in Q3.
    Notes
      p B: one Callout alone in Slide.center, as wide as its text.

  //- ---------------------------------------------------------------- timelines & processes
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 5
    h1 Timelines & processes
    p Where we are, and what comes next
    Notes
      p ol.timeline and ol.process: a plain list drawn as a sequence.

  Slide(v-if="plain")
    h2 Migration roadmap
    ul
      li(v-for="m in roadmap" :key="m.when")
        strong {{ m.when }}
        |  {{ m.what }}{{ m.state === 'done' ? ' (done)' : m.state === 'current' ? ' (now)' : '' }}
    Notes
      p A: a list, the state in brackets.
  Slide.middle(v-else)
    h2 Migration roadmap
    ol.timeline.horizontal.text-lg
      li(v-for="m in roadmap" :key="m.when" :class="m.state" :aria-current="m.state === 'current' ? 'step' : undefined")
        strong {{ m.when }}
        | {{ m.what }}
    Notes
      p B: ol.timeline.horizontal; li.done and li.current mark where we are, the rest looks upcoming.

  Slide(v-if="plain")
    h2 From pilot to everyone
    ul
      li(v-for="m in rollout" :key="m.when")
        strong {{ m.when }}
        |  {{ m.what }}{{ m.state === 'done' ? ' (done)' : m.state === 'current' ? ' (now)' : '' }}
    Notes
      p A: a list.
  Slide.middle(v-else)
    h2 From pilot to everyone
    ol.timeline.horizontal.text-lg
      li(v-for="m in rollout" :key="m.when" :class="m.state" :aria-current="m.state === 'current' ? 'step' : undefined")
        strong {{ m.when }}
        | {{ m.what }}
    Notes
      p B: a horizontal timeline of three items, to see how few items sit in the row.

  Slide(v-if="plain")
    h2 How a change ships
    ol
      li(v-for="s in pipeline" :key="s.name")
        strong {{ s.name }}:
        |  {{ s.what }}
    Notes
      p A: a numbered list.
  Slide.middle(v-else)
    h2 How a change ships
    ol.process.text-lg(:class="v.process")
      li(v-for="s in pipeline" :key="s.name")
        strong {{ s.name }}
        | {{ s.what }}
    Notes
      p B: ol.process, a column per step, numbered by the list. Look: circles or chevrons.

  Slide(v-if="plain")
    h2 Onboarding in three steps
    ol
      li(v-for="s in onboarding" :key="s.name")
        strong {{ s.name }}:
        |  {{ s.what }}
    Notes
      p A: a numbered list.
  Slide.middle(v-else)
    h2 Onboarding in three steps
    ol.process.text-lg(:class="v.process")
      li(v-for="s in onboarding" :key="s.name")
        strong {{ s.name }}
        | {{ s.what }}
    Notes
      p B: a process of three steps, to see how few steps sit in the row.

  Slide(v-if="plain")
    h2 How a hotfix ships
    ol
      li(v-for="s in hotfix" :key="s.name")
        strong {{ s.name }}:
        |  {{ s.what }}
    Notes
      p A: a numbered list.
  Slide.middle(v-else)
    h2 How a hotfix ships
    ol.process.text-lg(:class="v.process")
      li(v-for="s in hotfix" :key="s.name")
        strong {{ s.name }}
        | {{ s.what }}
    Notes
      p B: a process of two steps.

  Slide(v-if="plain")
    h2 The outage, minute by minute
    ul
      li(v-for="t in minutes" :key="t.at")
        strong {{ t.at }}
        |  {{ t.what }}
    Notes
      p A: a list with bold times.
  Slide(v-else)
    h2 The outage, minute by minute
    ol.timeline.text-lg
      li(v-for="t in minutes" :key="t.at")
        time {{ t.at }}
        | {{ t.what }}
    Notes
      p B: a vertical ol.timeline, each item's time element its label.

  //- ---------------------------------------------------------------- comparisons
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 6
    h1 Comparisons
    p Two options, one decision
    Notes
      p The compare layout, and ul.pros / ul.cons.

  Slide(v-if="plain" layout="split")
    h2 Build or buy
    div
      h3 Build
      ul
        li(v-for="x in build.pros" :key="x") + {{ x }}
        li(v-for="x in build.cons" :key="x") − {{ x }}
    div(v-step="2")
      h3 Buy (recommended)
      ul
        li(v-for="x in buy.pros" :key="x") + {{ x }}
        li(v-for="x in buy.cons" :key="x") − {{ x }}
    Notes
      p A: split, plus and minus typed in the text.
  Slide.middle(v-else layout="compare" marker="'vs'" :look="v.compare")
    h2 Build or buy
    .card(:class="cardClass")
      h3 Build
      ul.pros(aria-label="Pros")
        li(v-for="x in build.pros" :key="x") {{ x }}
      ul.cons(aria-label="Cons")
        li(v-for="x in build.cons" :key="x") {{ x }}
    .card.accent(:class="cardClass" v-step="2")
      span.badge.accent(:class="v.badge") Recommended
      h3 Buy
      ul.pros(aria-label="Pros")
        li(v-for="x in buy.pros" :key="x") {{ x }}
      ul.cons(aria-label="Cons")
        li(v-for="x in buy.cons" :key="x") {{ x }}
    Notes
      p B: compare lays out two cards; the recommended one is a .card.accent with a badge that says it, not a look of compare's. ul.pros and ul.cons.

  Slide(v-if="plain" layout="split")
    h2 From one monolith to six services
    div
      h3 Today
      ul
        li(v-for="x in today" :key="x") {{ x }}
    div
      h3 Target
      ul
        li(v-for="x in target" :key="x") {{ x }}
    Notes
      p A: split, two headings, two lists.
  Slide.middle(v-else layout="compare" marker="'→'" :look="v.compare")
    h2 From one monolith to six services
    div
      p.kicker Today
      h3 One monolith
      ul.cons(aria-label="Drawbacks")
        li(v-for="x in today" :key="x") {{ x }}
    div
      p.kicker Target
      h3 Six services
      ul.pros(aria-label="Gains")
        li(v-for="x in target" :key="x") {{ x }}
    Notes
      p B: compare with marker="'→'", a before and an after, each named by a kicker over its name.

  Slide(v-if="plain" layout="split")
    h2 Checkout, before and after
    div
      h3 Before: 4.1 s
      p Checkout time, p50 · March
    div
      h3 After: 2.5 s
      p Checkout time, p50 · June (−40%)
    Notes
      p A: split, the figures as headings.
  Slide.middle(v-else layout="compare" marker="'→'" :look="v.compare")
    h2 Checkout, before and after
    div(v-for="k in checkout" :key="k.caption")
      .card(v-if="statInCard" :class="statWrapClass" :style="statWrapStyle")
        Stat.text-lg(:class="deltaClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" good="down") {{ k.caption }}
      Stat.text-lg(v-else :class="statClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" good="down") {{ k.caption }}
    Notes
      p B: compare holds two Stats, each in its option; the Stats bring their own look.

  Slide.top(v-if="plain" layout="grid" align="start" text-size="1em")
    h2 Business or Enterprise
    div(v-for="p in plans.slice(1)" :key="p.name")
      h3 {{ p.name }}
      p
        strong {{ p.price }}
        |  {{ p.per }}
    Notes
      p A: two columns of text.
  Slide.middle(v-else layout="compare" marker="'vs'" :look="v.compare")
    h2 Business or Enterprise
    .card(v-for="p in plans.slice(1)" :key="p.name" :class="[cardClass, { accent: p.recommended }]")
      span.badge.accent(v-if="p.recommended" :class="v.badge") Recommended
      h3 {{ p.name }}
      p.text-xl: strong {{ p.price }}
      p.muted.text-sm {{ p.per }}
      ul
        li(v-for="f in p.features" :key="f") {{ f }}
    Notes
      p B: compare holds two cards; the one that stands out is a .card.accent with its badge.

  Slide(v-if="plain" layout="split")
    h2 Q3 against Q4
    div(v-for="q in halfTables" :key="q.name")
      h3 {{ q.name }}
      table
        tbody
          tr(v-for="r in q.rows" :key="r[0]")
            td {{ r[0] }}
            td {{ r[1] }}
    Notes
      p A: split, two bare tables.
  Slide.middle(v-else layout="compare" marker="'→'" :look="v.compare")
    h2 Q3 against Q4
    div(v-for="q in halfTables" :key="q.name")
      h3 {{ q.name }}
      table.num(:class="tableClass")
        thead
          tr
            th Region
            th € M
        tbody
          tr(v-for="r in q.rows" :key="r[0]")
            td {{ r[0] }}
            td {{ r[1] }}
    Notes
      p B: compare holds two tables, each under its name; the tables keep their look.

  //- ---------------------------------------------------------------- kickers
  Slide(layout="section")
    p.kicker(v-if="!plain" :class="v.kicker") Part 7
    h1 Kickers
    p Context above the title
    Notes
      p p.kicker: a short line above a title. Every section here has one.

  Slide(v-if="plain")
    h2 Northwind cut checkout time by 40%
    h3 Case study · Retail
    ul
      li(v-for="x in caseStudy" :key="x") {{ x }}
      li Checkout time: 2.5 s at p50 (−40%)
    Notes
      p A: the category as a subtitle under the title.
  Slide(v-else)
    p.kicker(:class="v.kicker") Case study · Retail
    h2 Northwind cut checkout time by 40%
    .cols.middle.grow(style="--ar-cols: 3fr 2fr")
      ul
        li(v-for="x in caseStudy" :key="x") {{ x }}
      .card(v-if="statInCard" :class="statWrapClass" :style="statWrapStyle")
        Stat.text-lg(:class="deltaClass" value="2.5" unit="s" label="Checkout time, p50" delta="−40%" good="down") was 4.1 s
      Stat.text-lg(v-else :class="statClass" value="2.5" unit="s" label="Checkout time, p50" delta="−40%" good="down") was 4.1 s
    Notes
      p B: p.kicker right before the h2 joins the header; the h2 still names the slide. Look: plain, pill, line.

  Slide.top(v-if="plain" layout="grid" align="start" text-size="1em")
    h2 Three bets for next year
    div(v-for="(b, i) in bets" :key="b.name")
      h3 Bet {{ i + 1 }}: {{ b.name }}
      p {{ b.what }}
    Notes
      p A: columns of text, the number in the heading.
  Slide.middle(v-else)
    h2 Three bets for next year
    .cols-3
      .card(v-for="(b, i) in bets" :key="b.name" :class="cardClass")
        p.kicker(:class="v.kicker") Bet {{ i + 1 }}
        h3 {{ b.name }}
        p.muted {{ b.what }}
    Notes
      p B: a kicker over each card's heading, anywhere it looks the same.

  Slide.middle
    h2 What a kicker brings
    .cols-3.gap-lg
      div(v-for="h in heads" :key="h.code")
        .stack.gap-sm
          p.kicker(v-if="h.kicker !== undefined" :class="h.kicker") Case study
          span.badge.accent(v-else-if="h.badge" :class="v.badge") Case study
          h3.rule-top(v-if="h.rule" style="--ar-rule-look: short; padding-top: .6em") A faster checkout
          h3(v-else) A faster checkout
        p.muted.text-sm(style="margin-top: .6em")
          code {{ h.code }}
    Notes
      p Lab slide, the same in A and B. A kicker, written right before a slide's title, joins the header: it stays out of the slide's name (the jump menu, the presenter view, the notes pages), the title still names the slide. Its looks are text, a pill, a line. A badge or a rule above the title look alike, but in the body: the badge is part of what it is in (in a heading, of the slide's name).

  //- ---------------------------------------------------------------- corners
  Slide.middle
    h2 Corners inside corners
    .cols-3
      .card(:class="cardClass")
        span.badge.accent(:class="v.badge") Q3
        h3 Margin
        Stat.card(value="64" unit="%" label="Gross margin" delta="+3 pt" :class="[deltaClass, { elevated }]")
      Callout(type="key" title="Takeaway" :class="calloutClass")
        span.badge.accent(:class="v.badge") New
        |  Config ships through the same pipeline as code.
      .card(:class="cardClass")
        h3 By region
        table.num.compact(:class="[v.table, elevated ? 'elevated' : 'boxed']")
          thead
            tr
              th Region
              th € M
          tbody
            tr(v-for="r in halfTables[1].rows" :key="r[0]")
              td {{ r[0] }}
              td {{ r[1] }}
    p.muted.text-sm(style="margin-top: 1.2em") A surface gives what is inside it the corners left inside it: its own, less its padding.
    Notes
      p Lab slide, the same in A and B: a Stat.card in a card, a table in a card, badges in a card and in a Callout. Each inner corner is the outer one less the padding between them (never less than half the theme's small step), so the two run alike; a badge is round and stays round. Try it with the board's radius at round.

  Slide.middle(layout="compare" look="panels" marker="'→'")
    h2 Cards inside panels
    div
      h3 Today
      .card(:class="cardClass")
        span.badge(:class="v.badge") Monolith
        p One release train for every team
    div.recommended
      small Proposed
      h3 Next year
      .card(:class="cardClass")
        span.badge.accent(:class="v.badge") Services
        p Each team ships when it is ready
    Notes
      p Lab slide, the same in A and B: compare's panels (look="panels" whatever the board says) with a card in each. The card takes the corners left inside the panel; in columns, which have no corners, it keeps its own.

  //- ---------------------------------------------------------------- closing
  Slide(layout="cover")
    p.kicker(v-if="!plain" :class="v.kicker") Next step
    .bar(v-else)
    h1 Choose the defaults
    p.muted Every look on these slides is one class away
    Notes
      p Closing: each open choice is on the board beside the deck; its dot is the recommendation.
</template>

<script setup>
import { computed } from 'vue'
import { ProgressBar } from 'araojs'
import VariantPanel from '../board/VariantPanel.vue'
import { useVariants } from '../board/variants.js'

// ---- the board: the open choices (the default is the recommendation, the dot)
const decisions = [
  {
    key: 'ab', title: 'Version', primary: true, default: 'b',
    options: [
      { value: 'a', letter: 'A', label: 'plain Arao', hotkey: 'a', quiet: true, hint: 'The same content, written with what Arao had before: layouts, lists, a bare table, text. The looks below apply to B.' },
      { value: 'b', letter: 'B', label: 'with components', hotkey: 'b' },
    ],
  },
  { key: 'elevation', title: 'Elevation', hint: '.elevated on tables, cards, Stats, Callouts', recommended: 'on', options: ['off', 'on'] },
  { key: 'radius', title: 'Radius', hint: 'the theme’s --ar-radius .35x · as it is · 1.8x: every step follows', root: true, recommended: 'theme', options: ['sharp', { value: 'theme', label: 'theme' }, 'round'] },
  { key: 'rule', title: 'Rule', hint: 'how .rule-* is drawn (--ar-rule-look)', root: true, recommended: 'capsule', options: ['capsule', 'band', 'short'] },
  { key: 'table', title: 'Table', hint: 'striped: decided', recommended: 'striped', options: ['striped'], toggles: [{ key: 'compact', label: 'compact' }] },
  { key: 'card', title: 'Card', hint: 'elevated: none = the sheet alone, flat = its fill on it', recommended: 'flat', options: ['flat', { value: '', label: 'none' }, 'outlined'] },
  { key: 'badge', title: 'Badge style', hint: 'the tone is per use: neutral, accent, success…', recommended: 'soft', options: ['soft', 'solid', 'outlined'], toggles: [{ key: 'badgeDot', label: 'dot', default: true, recommended: true }, { key: 'badgeDepth', label: 'depth', root: true }] },
  { key: 'stat', title: 'Stat', recommended: 'card rule-top', options: ['plain', 'card', { value: 'card rule-top', label: 'card + rule' }, { value: 'in-card', label: 'inside .card' }] },
  { key: 'statDelta', title: 'Stat delta', hint: 'where the delta goes: its own line, or beside the figure (no line of its own)', recommended: 'pill', options: [{ value: 'below', label: 'below' }, { value: 'inline', label: 'inline' }, { value: 'sup', label: 'sup' }, { value: 'pill', label: 'pill' }] },
  { key: 'callout', title: 'Callout', hint: 'ring: the Sidevoice alert', recommended: 'tint', options: ['tint', 'ring', 'outlined'], toggles: [{ key: 'calloutRule', label: 'rule', default: true, recommended: true }] },
  { key: 'calloutIcon', title: 'Callout icon', root: true, recommended: 'centred', options: ['top', 'centred'] },
  { key: 'process', title: 'Process', recommended: 'circles', options: ['circles', 'chevrons'] },
  { key: 'compare', title: 'Compare', recommended: 'columns', options: ['columns', 'panels'] },
  { key: 'kicker', title: 'Kicker', options: [{ value: '', label: 'plain' }, 'pill', 'line'] },
]
const board = useVariants('arao-board:components', decisions)
const v = board.state
const plain = computed(() => v.ab === 'a')

// the classes the choices make
const elevated = computed(() => v.elevation === 'on')
const tableClass = computed(() => [v.table, { compact: v.compact, elevated: elevated.value }])
const cardClass = computed(() => [v.card, { elevated: elevated.value }])
const statInCard = computed(() => v.stat === 'in-card')
// where a Stat's delta goes (a class on every Stat: below is the default, no class)
const deltaClass = computed(() => (v.statDelta === 'below' ? '' : `delta-${v.statDelta}`))
const statClass = computed(() => [v.stat === 'plain' ? '' : v.stat, deltaClass.value, { elevated: elevated.value }])
// a plain Stat inside a .card: the card is the surface, and has the rule
const statWrapClass = computed(() => [cardClass.value, 'rule-top'])
// with the padding a Stat.card has, so that the two compare as surfaces, not as paddings (.card's is
// wider: a €14.3M in default's serif would not fit a third of the row)
const statWrapStyle = '--ar-card-pad: var(--ar-stat-card-pad)'
const statSurface = computed(() => v.stat !== 'plain' || elevated.value)
const calloutClass = computed(() => [v.callout === 'tint' ? '' : v.callout, { 'rule-left': v.calloutRule, elevated: elevated.value }])

// which choices each slide shows (by its title): the board marks them there and jumps to them
const uses = {
  'Slides that look finished': ['kicker'],
  'Revenue by region': ['table', 'elevation'],
  'Which vendor fits': ['table', 'badge'],
  'Choose a plan': ['card', 'badge', 'elevation', 'radius'],
  'Platform initiatives this half': ['card', 'badge'],
  'Every badge': ['badge', 'radius'],
  'Q3 at a glance': ['stat', 'statDelta', 'elevation', 'rule', 'radius'],
  'Platform reliability': ['stat', 'statDelta'],
  'Two numbers for the board': ['stat', 'statDelta'],
  'Where the delta goes': ['statDelta', 'stat'],
  'Checkout outage, 14 March': ['callout', 'calloutIcon'],
  'Before you move to API v2': ['callout', 'calloutIcon', 'rule', 'elevation', 'radius'],
  'The decision': ['callout', 'calloutIcon'],
  'From pilot to everyone': ['process'],
  'How a change ships': ['process'],
  'Onboarding in three steps': ['process'],
  'How a hotfix ships': ['process'],
  'Build or buy': ['compare', 'card', 'badge'],
  'From one monolith to six services': ['compare'],
  'Checkout, before and after': ['compare', 'stat', 'statDelta'],
  'Business or Enterprise': ['compare', 'card'],
  'Q3 against Q4': ['compare', 'table'],
  'Kickers': ['kicker'],
  'Northwind cut checkout time by 40%': ['kicker', 'stat', 'statDelta'],
  'Three bets for next year': ['kicker', 'card'],
  'What a kicker brings': ['kicker', 'badge', 'rule'],
  'Corners inside corners': ['radius', 'card', 'stat', 'callout', 'table', 'elevation'],
  'Cards inside panels': ['radius', 'card', 'compare'],
  'Choose the defaults': ['kicker'],
}

// ---- lab slides
const deltaPlacements = [
  { cls: '', code: 'Stat (below)' },
  { cls: 'delta-inline', code: 'Stat.delta-inline' },
  { cls: 'delta-sup', code: 'Stat.delta-sup' },
  { cls: 'delta-pill', code: 'Stat.delta-pill' },
]
const tones = [
  { tone: 'neutral', word: 'Draft' },
  { tone: 'accent', word: 'New' },
  { tone: 'success', word: 'Shipped' },
  { tone: 'warning', word: 'At risk' },
  { tone: 'danger', word: 'Blocked' },
]
const badgeStyles = ['soft', 'solid', 'outlined']
const badgeGrid = '--ar-cols: 5em repeat(5, minmax(0, 1fr))'
const heads = [
  { code: 'p.kicker', kicker: '' },
  { code: 'p.kicker.pill', kicker: 'pill' },
  { code: 'p.kicker.line', kicker: 'line' },
  { code: 'span.badge.accent', badge: true },
  { code: '.rule-top (short)', rule: true },
  { code: 'h3 alone' },
]

// ---- the content, the same in A and B
const quarters = ['Q1', 'Q2', 'Q3', 'Q4']
const revenue = [
  { region: 'Americas', q: [6.1, 6.4, 6.9, 7.7], yoy: '+12%' },
  { region: 'EMEA', q: [4.2, 4.6, 5.1, 5.8], yoy: '+14%' },
  { region: 'APAC', q: [1.8, 2.0, 2.3, 2.9], yoy: '+31%' },
  { region: 'LATAM', q: [0.9, 1.0, 1.1, 1.3], yoy: '+22%' },
]
const totals = quarters.map((_, i) => revenue.reduce((sum, r) => sum + r.q[i], 0))
const totalYoy = '+16%'

const vendors = ['Northwind', 'Contoso', 'Fabrikam']
const markWords = { yes: 'Yes', no: 'No', partial: 'Partly' }
const matrix = [
  { name: 'Single sign-on', marks: ['yes', 'yes', 'yes'] },
  { name: 'Audit log', marks: ['yes', 'partial', 'no'] },
  { name: 'EU data residency', marks: ['yes', 'no', 'yes'] },
  { name: 'SCIM provisioning', marks: ['yes', 'partial', 'no'] },
  { name: '99.9% uptime SLA', marks: ['yes', 'yes', 'partial'] },
]

const plans = [
  { name: 'Starter', tag: 'Small teams', price: '$0', per: 'Free for one team', features: ['Five projects', 'Community support', 'Weekly backups'] },
  { name: 'Business', price: '$24', per: 'Per user, per month', recommended: true, features: ['Unlimited projects', 'Single sign-on', 'Daily backups'] },
  { name: 'Enterprise', tag: 'Large companies', price: 'Custom', per: 'Billed yearly', features: ['Dedicated region', 'Audit log', '24/7 support'] },
]

// icon names written out here, so the Vite plugin finds and builds them in
const initiatives = [
  { icon: 'lucide:key-round', name: 'Single sign-on', what: 'Every internal tool behind one login', status: 'Shipped', tone: 'success' },
  { icon: 'lucide:gauge', name: 'Faster builds', what: 'From 14 to 4 minutes a pipeline', status: 'In progress', tone: 'accent' },
  { icon: 'lucide:shield-check', name: 'SOC 2 Type II', what: 'The audit window opens in March', status: 'Planned', tone: 'neutral' },
]

const kpis = [
  { value: '€14.3M', label: 'Revenue', delta: '+18%', caption: 'year on year' },
  { value: '64', unit: '%', label: 'Gross margin', delta: '+3 pt', caption: 'vs Q2' },
  { value: '1.8', unit: '%', label: 'Monthly churn', delta: '−0.4 pt', good: 'down', caption: 'vs Q2' },
]
const reliability = [
  { value: '99.95', unit: '%', label: 'Uptime', delta: '+0.03 pt' },
  { value: '120', unit: 'ms', label: 'p95 latency', delta: '−42 ms', good: 'down' },
  { value: '48', label: 'Deploys a day', delta: '+31' },
  { value: '18', unit: 'min', label: 'Time to restore', delta: '−9 min', good: 'down' },
]
const pair = [
  { value: '€2.1M', label: 'Saved this year', delta: '+€0.6M', caption: 'vs plan' },
  { value: '4.6', unit: '/5', label: 'Customer satisfaction', delta: '+0.3', caption: 'vs last year' },
]
const checkout = [
  { value: '4.1', unit: 's', label: 'Checkout time, p50', caption: 'March' },
  { value: '2.5', unit: 's', label: 'Checkout time, p50', delta: '−40%', caption: 'June' },
]

const outage = [
  'A config flag turned off card payments in two regions',
  'Detected in 3 minutes, fixed in 41',
  'No orders lost: 2,300 retried automatically',
]

const roadmap = [
  { when: 'Q1', what: 'Map every dependency', state: 'done' },
  { when: 'Q2', what: 'Write to both stores', state: 'done' },
  { when: 'Q3', what: 'Move reads over', state: 'current' },
  { when: 'Q4', what: 'Switch the old store off' },
]
const rollout = [
  { when: 'Q1', what: 'Pilot with one team', state: 'done' },
  { when: 'Q2', what: 'Every product team', state: 'current' },
  { when: 'Q3', what: 'The whole company' },
]
const onboarding = [
  { name: 'Sign', what: 'The contract, in a day' },
  { name: 'Set up', what: 'Accounts and laptop, in two' },
  { name: 'Ship', what: 'A first change, in week one' },
]
const hotfix = [
  { name: 'Patch', what: 'One reviewer, tests green' },
  { name: 'Release', what: 'Straight out, behind a flag' },
]
const pipeline = [
  { name: 'Plan', what: 'Scoped in one ticket' },
  { name: 'Build', what: 'Reviewed by a peer' },
  { name: 'Test', what: 'Green in CI' },
  { name: 'Release', what: 'Behind a flag' },
  { name: 'Measure', what: 'Watched for a week' },
]
const minutes = [
  { at: '14:02', what: 'A config flag flips in two regions' },
  { at: '14:05', what: 'Alert: card payments failing' },
  { at: '14:21', what: 'Cause found: the flag' },
  { at: '14:43', what: 'Flag reverted, payments back' },
]

const build = { pros: ['Fits our process exactly', 'No licence to renew'], cons: ['Six months to a first release', 'Two engineers to run it'] }
const buy = { pros: ['Live next quarter', 'Support and SLA included'], cons: ['€40k a year in licences', 'Their roadmap, not ours'] }
const halfTables = [
  { name: 'Q3', rows: [['Americas', '6.9'], ['EMEA', '5.1'], ['APAC', '2.3']] },
  { name: 'Q4', rows: [['Americas', '7.7'], ['EMEA', '5.8'], ['APAC', '2.9']] },
]
const today = ['A release every two weeks', 'One failure stops everything', 'Scale all of it, or nothing']
const target = ['Each team ships when ready', 'A failure stays in its service', 'Scale only what is busy']

const caseStudy = ['Six weeks, one team of four', 'No new hardware: a cache and one query', 'Conversion up 6% in the first month']
const bets = [
  { name: 'One platform', what: 'Every team ships the same way' },
  { name: 'Data we trust', what: 'One source for every metric' },
  { name: 'Faster onboarding', what: 'Productive in a week, not a month' },
]
</script>

<style>
/* the board's choices that are a token for every slide (VariantPanel writes data-vb-<key> on
   <html>): over the defaults (tokens.css, at :where(:root)), under any theme that sets them */
/* radius: the theme's own --ar-radius, times a factor, so that each theme keeps its character
   (terminal stays square). Read where the theme sets it, on the element that wears it, and set
   on the slides inside, from which every step is made (tokens.css) */
[data-theme] { --vb-theme-radius: var(--ar-radius); }
:root[data-vb-radius="sharp"] .ar-slide { --ar-radius: calc(var(--vb-theme-radius) * .35); }
:root[data-vb-radius="round"] .ar-slide { --ar-radius: calc(var(--vb-theme-radius) * 1.8); }
:root[data-vb-rule="band"] { --ar-rule-look: band; }
:root[data-vb-rule="short"] { --ar-rule-look: short; }
:root[data-vb-badgedepth="true"] {
  --ar-badge-shadow: inset 0 .08em 0 rgb(255 255 255 / .3), inset 0 -.08em 0 rgb(0 0 0 / .12), 0 .06em .16em rgb(0 0 0 / .2);
}
:root[data-vb-callouticon="centred"] { --ar-callout-icon-align: center; }
</style>
