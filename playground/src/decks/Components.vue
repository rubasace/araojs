<!-- The components showcase (/components): a short talk that presents Arao's visual components,
     family by family, each in a business or engineering slide. Playground only.
     Every showcase slide is written twice, with the same content: A, the way a deck is written
     with what Arao had before them (layouts, lists, a bare table, text), and B, with the
     components. The variant board (../board/VariantPanel.vue, beside the deck) switches A and B
     on the spot (one flag: each pair is `Slide(v-if="plain")` and `Slide(v-else)`, so the slide
     keeps its place) and picks each open choice; the choices are classes and attributes bound
     below (tableClass, cardClass, v.badge, statCardClass, deltaClass), and the
     ones that are a token for every slide (badge depth,
     callout icon) are written on <html> by the board and read by the <style> at the end. The
     lab slides (every badge, what a kicker brings, corners inside corners) are the same in A and B. The choices are kept
     in this browser (../board/variants.js). -->
<template lang="pug">
Deck(:themes="['meridian', 'default', 'carbon', 'aurora', 'folio', 'terminal']")
  ProgressBar
  BackgroundPattern(v-if="v.pattern !== 'off'" :type="v.pattern" :density="v.patternDensity" :opacity="v.patternOpacity" :seed="v.patternSeed")
  template(#footer="{ number, total }")
    span Arao · Components that look finished
    span {{ number }} / {{ total }}
  VariantPanel(:board="board" :decisions="decisions" :uses="uses")

  //- ---------------------------------------------------------------- opening
  Slide(layout="cover")
    p.kicker.line(v-if="!plain") Arao 0.6 · Preview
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
    p.kicker.line(v-if="!plain") Part 1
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
      p B: table.num.striped right-aligns every figure column, .highlight-5 marks Q4, tfoot sets the total, caption the source. .elevated lifts it; .compact tightens it.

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
    p.kicker.line(v-if="!plain") Part 2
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
      .card(v-for="p in plans" :key="p.name" :class="[cardClass, { accent: p.recommended }]" :style="p.recommended ? pinStyle : null")
        span.badge.accent(v-if="p.recommended" :class="[v.badge, pinClass]") Recommended
        span.badge(v-if="!p.recommended || pinned" :class="v.badge") {{ p.tag }}
        h3 {{ p.name }}
        .stack.gap-sm
          p.text-xl: strong {{ p.price }}
          p.muted.text-sm {{ p.per }}
        ul
          li(v-for="f in p.features" :key="f") {{ f }}
    Notes
      p B: a .card per plan in .cols-3; .card.accent is the one that stands out, a span.badge.accent says why: over its heading, or pinned on its edge (span.badge.accent.pin, first in the card); the others a neutral span.badge. Card look: flat or outlined; .elevated lifts any of them.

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
          span.badge(:class="[v.badge, i.tone, 'dot']") {{ i.status }}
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
          span.badge(:class="[s, t.tone, 'dot']") {{ t.word }}
    p.muted.text-sm Tone: what it means. Style: how loud it is. Depth and the dot follow the board.
    Notes
      p Lab slide, the same in A and B: every tone (neutral, accent, success, warning, danger) in every style (soft, solid, outlined). .dot and the depth token follow the board.

  //- ---------------------------------------------------------------- key figures
  Slide(layout="section")
    p.kicker.line(v-if="!plain") Part 3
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
      StatCard(v-for="k in kpis" :key="k.label" :class="statCardClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    Notes
      p B: StatCard.rule-left(value unit label delta good), its caption the slot: a .card with a Stat in it, the card's classes on it (.elevated, .rule-left: the rule's band, the default look). A Stat never draws a box.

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
    .cols-4.text-sm
      StatCard(v-for="k in reliability" :key="k.label" :class="statCardClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good")
    Notes
      p B: four StatCards in .cols-4; latency and time to restore have good="down". Four cards take .text-sm.

  Slide.middle
    h2 Deltas, below
    .cols-4.text-sm
      StatCard(v-for="k in belowDeltas" :key="k.label" :class="[cardClass, ruleOn('left')]" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    Notes
      p Lab slide, the same in A and B: the delta below (no delta-* class, the library's default) whatever the board's Stat delta says: a rise for the better (green, up), a fall for the better (good="down": green, down), a rise for the worse (good="down": red, up), and no delta. The colours are --ar-stat-good and --ar-stat-bad (--ar-success, --ar-danger by default), a theme's to retune.

  Slide.middle
    h2 Deltas, corner
    .cols-4.text-sm
      StatCard.delta-corner(v-for="k in belowDeltas" :key="k.label" :class="[cardClass, ruleOn('left')]" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    Notes
      p Lab slide (A/B for the owner), the same in A and B: the same four StatCards as Deltas, below, with .delta-corner, a lab class of this deck (its style block), not the library's: the delta in the top-right corner, a slot of its own above the figure, at the same point in every card whatever the figure's size; the slot is kept in a card without a delta, so the figures stay on one line.

  Slide.middle
    h2 Right-aligned figures
    .cols-4.text-sm
      StatCard.end(v-for="k in belowDeltas" :key="k.label" :class="[cardClass, ruleOn('left')]" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    Notes
      p Lab slide (A/B for the owner), the same in A and B: the same four StatCards with .end, a lab class of this deck: figure, label, delta (below) and caption flush right. The rule stays on the left, the decided side, so only the alignment changes.

  Slide
    h2 With a card and without
    p.muted.text-sm .delta-corner
    .cols-4.text-sm
      template(v-for="c in cardOrNot" :key="'corner' + c.code")
        StatCard.delta-corner(v-if="c.card" :class="[cardClass, ruleOn('left')]" value="72" unit="ms" :label="c.code" :delta="c.delta ? '−40%' : undefined" good="down") vs Q2
        Stat.delta-corner(v-else value="72" unit="ms" :label="c.code" :delta="c.delta ? '−40%' : undefined" good="down") vs Q2
    p.muted.text-sm(style="margin-top: 1.2em") .end (delta below)
    .cols-4.text-sm
      template(v-for="c in cardOrNot" :key="'end' + c.code")
        StatCard.end(v-if="c.card" :class="[cardClass, ruleOn('left')]" value="72" unit="ms" :label="c.code" :delta="c.delta ? '−40%' : undefined" good="down") vs Q2
        Stat.end(v-else value="72" unit="ms" :label="c.code" :delta="c.delta ? '−40%' : undefined" good="down") vs Q2
    Notes
      p Lab slide (A/B for the owner), the same in A and B: one Stat, on a card (StatCard) and plain, each with its delta and without, in the corner (.delta-corner) and right-aligned (.end); lab classes of this deck.

  Slide(v-if="plain")
    h2 Two numbers for the board
    ul
      li(v-for="k in pair" :key="k.label") {{ k.label }}: {{ k.value }}{{ k.unit ?? '' }} ({{ k.delta }} {{ k.caption }})
    Notes
      p A: a list.
  Slide.middle(v-else)
    h2 Two numbers for the board
    .cols-2
      Stat.text-lg(v-for="k in pair" :key="k.label" :class="deltaClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    Notes
      p B: two plain Stats in .cols-2, no box: each takes half the row, as any block in columns.

  Slide.middle
    h2 Where the delta goes
    .cols-4
      div(v-for="d in deltaPlacements" :key="d.cls")
        StatCard(:class="[cardClass, 'rule-left', d.cls]" value="2.5" unit="s" label="Checkout time, p50" delta="−40%" good="down") June
        p.muted.text-sm(style="margin-top: .8em")
          code {{ d.code }}
    p.muted.text-sm(style="margin-top: 1.2em") The same Stat, its delta in each place: below takes a line of its own; inline, sup and pill sit beside the figure. The board's choice is on every other Stat.
    Notes
      p Lab slide, the same in A and B: the four places a Stat's delta can go, a class on the Stat or the StatCard (delta-inline, delta-sup, delta-pill; none for below). The board's Stat delta choice puts one on every other Stat of the deck.

  //- ---------------------------------------------------------------- callouts
  Slide(layout="section")
    p.kicker.line(v-if="!plain") Part 4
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
      p B: Callout(type="key" title="Takeaway"), revealed at step 2: a tint, its icon centred, elevated; a rule (.rule-left) only where the author adds one.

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
    p.kicker.line(v-if="!plain") Part 5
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
    ol.process.chevrons.text-lg
      li(v-for="(s, i) in pipeline" :key="s.name" v-step="i + 1")
        strong {{ s.name }}
        | {{ s.what }}
    Notes
      p B: ol.process, a column per step, numbered by the list, each revealed at its step (v-step="i + 1"). Look: chevrons, their default gradient (darker at the start, lighter at the point).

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
    ol.process.chevrons.text-lg
      li(v-for="(s, i) in onboarding" :key="s.name" v-step="i + 1")
        strong {{ s.name }}
        | {{ s.what }}
    Notes
      p B: a process of three steps, to see how few steps sit in the row, each revealed at its step (v-step="i + 1").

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
    ol.process.chevrons.text-lg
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
    p.kicker.line(v-if="!plain") Part 6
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
  Slide.middle(v-else layout="compare" marker="'vs'" look="columns")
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
  Slide.middle(v-else layout="compare" marker="'→'" look="columns")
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
  Slide.middle(v-else layout="compare" marker="'→'" look="columns")
    h2 Checkout, before and after
    div(v-for="k in checkout" :key="k.caption")
      Stat.text-lg(:class="deltaClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" good="down") {{ k.caption }}
    Notes
      p B: compare holds two plain Stats, each in its option: their rows are shared, so the figures and the labels line up.

  Slide.top(v-if="plain" layout="grid" align="start" text-size="1em")
    h2 Business or Enterprise
    div(v-for="p in plans.slice(1)" :key="p.name")
      h3 {{ p.name }}
      p
        strong {{ p.price }}
        |  {{ p.per }}
    Notes
      p A: two columns of text.
  Slide.middle(v-else layout="compare" marker="'vs'" look="columns")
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
  Slide.middle(v-else layout="compare" marker="'→'" look="columns")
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
    p.kicker.line(v-if="!plain") Part 7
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
    p.kicker.line Case study · Retail
    h2 Northwind cut checkout time by 40%
    .cols.middle.grow(style="--ar-cols: 3fr 2fr")
      ul
        li(v-for="x in caseStudy" :key="x") {{ x }}
      StatCard.text-lg(:class="statCardClass" value="2.5" unit="s" label="Checkout time, p50" delta="−40%" good="down") was 4.1 s
    Notes
      p B: p.kicker right before the h2 joins the header; the h2 still names the slide. Look: .line, a short rule before it.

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
        p.kicker.line Bet {{ i + 1 }}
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
          p.kicker(v-else-if="h.kickerBadge"): span.badge(:class="v.badge") Case study
          span.badge.accent(v-else-if="h.badge" :class="v.badge") Case study
          h3.rule-top(v-if="h.rule" style="--ar-rule-look: short; padding-top: .6em") A faster checkout
          h3(v-else) A faster checkout
        p.muted.text-sm(style="margin-top: .6em")
          code {{ h.code }}
    Notes
      p Lab slide, the same in A and B. A kicker, written right before a slide's title, joins the header: it stays out of the slide's name (the jump menu, the presenter view, the notes pages), the title still names the slide. Its looks: text, or a line before it; a pill above a title is a badge in the kicker (p.kicker: span.badge). A badge or a rule above the title look alike, but in the body: the badge is part of what it is in (in a heading, of the slide's name).

  //- ---------------------------------------------------------------- corners
  Slide.middle
    h2 Corners inside corners
    .cols-3
      .card(:class="cardClass")
        span.badge.accent(:class="v.badge") Q3
        h3 Margin
        StatCard(value="64" unit="%" label="Gross margin" delta="+3 pt" :class="statCardClass")
      Callout(type="key" title="Takeaway" :class="calloutClass")
        span.badge.accent(:class="v.badge") New
        |  Config ships through the same pipeline as code.
      .card(:class="cardClass")
        h3 By region
        table.num.compact.striped.elevated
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
      p Lab slide, the same in A and B: a StatCard in a card, a table in a card, badges in a card and in a Callout. Each inner corner is the outer one less the padding between them (never less than half the outer one, a step down), so the two run alike; a badge is round and stays round.

  Slide.middle
    h2 Every rule side
    .stack.gap-md.text-sm
      .cols-4
        .card(v-for="s in sides" :key="'c' + s" :class="[cardClass, 'rule-' + s]")
          h3 Card
          p.muted .rule-{{ s }}
      .cols-4
        StatCard(v-for="s in sides" :key="'s' + s" :class="[cardClass, 'rule-' + s, deltaClass]" value="64" unit="%" :label="'.rule-' + s" delta="+3 pt")
      .cols-4
        Callout(v-for="s in sides" :key="'k' + s" type="key" title="Takeaway" :class="[calloutLook, 'rule-' + s]") .rule-{{ s }}
    Notes
      p Lab slide, the same in A and B: .rule-top, -right, -bottom and -left on a card, a StatCard and a Callout, side by side, in the rule's default look, band (--ar-rule-look: capsule or short draws the others).

  Slide.middle(layout="compare" look="panels" marker="'→'")
    h2 Cards inside panels
    div
      h3 Today
      .card(:class="cardClass")
        span.badge(:class="v.badge") Monolith
        p One release train for every team
    div
      h3 Next year
      .card.accent(:class="cardClass")
        span.badge.accent(:class="v.badge") Services
        p Each team ships when it is ready
    Notes
      p Lab slide, the same in A and B: compare's panels (look="panels") with a card in each, the one to pick an accent card. The card takes the corners left inside the panel; in columns, which have no corners, it keeps its own.

  //- ---------------------------------------------------------------- closing
  Slide(layout="cover")
    p.kicker.line(v-if="!plain") Next step
    .bar(v-else)
    h1 Choose the defaults
    p.muted Every look on these slides is one class away
    Notes
      p Closing: each open choice is on the board beside the deck; its dot is the recommendation.
</template>

<script setup>
import { computed } from 'vue'
import { BackgroundPattern, ProgressBar } from 'araojs'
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
  { key: 'table', title: 'Table', hint: 'striped and elevated: decided; compact tightens it', options: [], toggles: [{ key: 'compact', label: 'compact' }] },
  { key: 'statDelta', title: 'Stat delta', hint: 'where the delta goes: its own line, or beside the figure (no line of its own)', recommended: 'pill', options: [{ value: 'below', label: 'below' }, { value: 'inline', label: 'inline' }, { value: 'sup', label: 'sup' }, { value: 'pill', label: 'pill' }] },
  {
    key: 'pattern', explore: true, title: 'Background pattern', default: 'off',
    hint: 'the BackgroundPattern addon: shapes on the edges of every slide, its own on each, from a seed (A and B)',
    options: ['off', 'shapes', 'outline', 'confetti', 'mixed', 'gears', 'polygons', 'spiral', 'rosette', 'cubes', 'corner', 'dots'],
    sliders: [
      { key: 'patternOpacity', label: 'opacity', min: 0.05, max: 0.6, step: 0.01, default: 0.3 },
      { key: 'patternDensity', label: 'density', min: 0.5, max: 2.5, step: 0.1, default: 1 },
      { key: 'patternSeed', label: 'seed', min: 1, max: 40, step: 1, default: 1 },
    ],
    css: (s) => (s.pattern === 'off' ? '' : `BackgroundPattern(type="${s.pattern}" seed="${s.patternSeed}" density="${s.patternDensity}" opacity="${s.patternOpacity}")`),
  },
  // explore: knobs to look at placements, nothing to decide
  {
    key: 'pin', title: 'Pinned badge', explore: true, default: 'centre',
    hint: 'Choose a plan: the Recommended badge on the card’s edge (.badge.pin), or in it (off); custom: the tokens by hand',
    options: ['off', 'centre', 'start', 'end', 'bottom', 'custom'],
    slidersWhen: 'custom',
    sliders: [
      { key: 'pinX', label: 'across', min: 0, max: 100, step: 1, unit: '%', default: 50 },
      { key: 'pinY', label: 'edge', min: -50, max: 150, step: 1, unit: '%', default: 0 },
      { key: 'pinDx', label: 'nudge x', min: -2, max: 2, step: 0.05, unit: 'em', default: 0 },
      { key: 'pinDy', label: 'nudge y', min: -2, max: 2, step: 0.05, unit: 'em', default: 0 },
    ],
    css: (state) => pinCss(state),
  },
  { key: 'badgeGrad', title: 'Badge gradient', explore: true, rootClass: 'lab-badge-grad-', default: 'c', recommended: 'c', hint: 'a class on <html>, lab-badge-grad-<choice>, read by the badges', options: ['none', 'a', 'b', 'c'] },
  { key: 'ruleSide', title: 'Rule side', explore: true, hint: 'the side of the StatCards’ .rule-*: as decided (left), or another', default: 'decided', options: [{ value: 'decided', label: 'as decided' }, 'top', 'right', 'bottom', 'left'] },
]
const board = useVariants('arao-board:components', decisions)
const v = board.state
const plain = computed(() => v.ab === 'a')

// the classes the choices make. Decided: elevated cards, tables and Callouts (never a Stat:
// it has no box), striped tables, compare in columns, the kicker's line
const tableClass = computed(() => ['striped', 'elevated', { compact: v.compact }])
const cardClass = computed(() => ['flat', 'elevated'])
// where a Stat's delta goes (a class on every Stat: below is the default, no class)
const deltaClass = computed(() => (v.statDelta === 'below' ? '' : `delta-${v.statDelta}`))
// the side of a rule (Explore: as decided, StatCards on the left, or one side)
const ruleOn = (decided) => `rule-${v.ruleSide === 'decided' ? decided : v.ruleSide}`
// a StatCard: the card's look, elevated, with a rule; its Stat's delta where the board says
const statCardClass = computed(() => [cardClass.value, ruleOn('left'), deltaClass.value])
// the pinned badge (Explore): a class on the badge, or the tokens by hand in the card's style (so
// that the card keeps its room where the badge is)
const pinned = computed(() => v.pin !== 'off')
const pinClass = computed(() => ({ centre: 'pin pin-center', start: 'pin pin-start', end: 'pin pin-end', bottom: 'pin pin-bottom', custom: 'pin' })[v.pin] ?? '')
const pinStyle = computed(() => (v.pin === 'custom' ? pinCss(v) : null))
function pinCss(state) {
  const n = (x) => String(Math.round(x * 1000) / 1000)
  return `--ar-badge-pin-x: ${n(state.pinX / 100)}; --ar-badge-pin-y: ${n(state.pinY / 100)}; --ar-badge-pin-dx: ${n(state.pinDx)}em; --ar-badge-pin-dy: ${n(state.pinDy)}em`
}
// a Callout: decided, its tint (the default look), its icon centred (the <style> below), elevated,
// no rule (an author's opt-in)
const calloutLook = ['elevated']
const calloutClass = calloutLook

// which choices each slide shows (by its title): the board marks them there and jumps to them
const uses = {
  'Revenue by region': ['table'],
  'Which vendor fits': ['table', 'badge'],
  'Choose a plan': ['card', 'badge', 'pin'],
  'Platform initiatives this half': ['card', 'badge'],
  'Every badge': ['badge'],
  'Q3 at a glance': ['statDelta', 'ruleSide'],
  'Platform reliability': ['statDelta', 'ruleSide'],
  'Two numbers for the board': ['statDelta'],
  'Where the delta goes': ['statDelta'],
  'Build or buy': ['card', 'badge'],
  'Checkout, before and after': ['statDelta'],
  'Business or Enterprise': ['card'],
  'Q3 against Q4': ['table'],
  'Northwind cut checkout time by 40%': ['statDelta'],
  'Three bets for next year': ['card'],
  'What a kicker brings': ['badge'],
  'Corners inside corners': ['card'],
  'Cards inside panels': ['card'],
  'Every rule side': ['card'],
}

// ---- lab slides
const sides = ['top', 'right', 'bottom', 'left']
const deltaPlacements = [
  { cls: '', code: 'StatCard (below)' },
  { cls: 'delta-inline', code: 'StatCard.delta-inline' },
  { cls: 'delta-sup', code: 'StatCard.delta-sup' },
  { cls: 'delta-pill', code: 'StatCard.delta-pill' },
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
  { code: 'p.kicker: span.badge', kickerBadge: true },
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
  { name: 'Business', tag: 'Growing teams', price: '$24', per: 'Per user, per month', recommended: true, features: ['Unlimited projects', 'Single sign-on', 'Daily backups'] },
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
const cardOrNot = [
  { code: 'StatCard, delta', card: true, delta: true },
  { code: 'StatCard, none', card: true },
  { code: 'Stat, delta', delta: true },
  { code: 'Stat, none' },
]
const belowDeltas = [
  { value: '€4.2M', label: 'Revenue', delta: '+18%', caption: 'year on year' },
  { value: '72', unit: 'ms', label: 'p95 latency', delta: '−40%', good: 'down', caption: 'vs Q2' },
  { value: '2.1', unit: '%', label: 'Monthly churn', delta: '+1.2 pt', good: 'down', caption: 'vs Q2' },
  { value: '48', label: 'Deploys a day', caption: 'last 30 days' },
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
/* lab classes (A/B for the owner, not the library's): on a Stat or a StatCard.
   delta-corner: the delta in the top-right corner, in a slot of its own above the figure (the
   Stat's first row; the figure, the label and the caption a row down), so it is at the same point
   in every card whatever the figure's size, and the figure never runs under it; Stats side by
   side share that row as the others (Stat.vue), so one without a delta keeps it, empty. Drawn as
   delta-pill's pill (Stat.vue), its line trimmed to its capitals; at the foot of that row (a
   card's top padding is in the row too, for a plain Stat beside it), on one line with the others */
.ar-slide :is(.ar-stat.delta-corner, .delta-corner > .ar-stat) > .ar-stat-figure > .ar-stat-delta {
  grid-row: 1; justify-self: end; align-self: end;
  margin: 0 0 .5em;
  padding: .4em .46em;
  border-radius: var(--ar-radius-pill);
  background: color-mix(in srgb, currentColor 14%, transparent);
  font-size: .6em; line-height: 1; text-box: trim-both cap alphabetic;
  white-space: nowrap;
}
.ar-slide :is(.ar-stat.delta-corner, .delta-corner > .ar-stat) > .ar-stat-figure > .ar-stat-delta > .ar-stat-mark { margin-right: .18em; }
.ar-slide :is(.ar-stat.delta-corner, .delta-corner > .ar-stat) > .ar-stat-figure > .ar-stat-value { grid-row: 2; }
.ar-slide :is(.ar-stat.delta-corner, .delta-corner > .ar-stat) > .ar-stat-label { grid-row: 3; }
.ar-slide :is(.ar-stat.delta-corner, .delta-corner > .ar-stat) > .ar-stat-caption { grid-row: 4; }
/* end: figure, label, delta and caption flush right */
.ar-slide :is(.ar-stat.end, .end > .ar-stat) { justify-items: end; text-align: end; }
/* a Callout's icon, decided: centred beside its text */
.ar-slide { --ar-callout-icon-align: center; }
</style>
