<!-- The components showcase (/components): a short talk that presents Arao's visual components,
     family by family, each in a business or engineering slide. Playground only.
     Every showcase slide is written twice, with the same content: A, the way a deck is written
     with what Arao had before them (layouts, lists, a bare table, text), and B, with the
     components. The variant board (../board/VariantPanel.vue, beside the deck) switches A and B
     on the spot (one flag: each pair is `Slide(v-if="plain")` and `Slide(v-else)`, so the slide
     keeps its place) and picks each open choice; the choices are classes and attributes bound
     below (tableClass, statCardClass, deltaClass, pinClass). What is decided is written as it is
     (cardClass, calloutClass; the Callout's centred icon). The lab classes (the delta's places
     and looks, .end) are in the <style> at the end. The lab slides (every badge, the deltas, what a kicker brings, corners inside
     corners) are the same in A and B. The choices are kept in this browser
     (../board/variants.js). -->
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
            span.badge.accent(v-if="i === 0") Our pick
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
        span.badge.accent(v-if="p.recommended" :class="pinClass") Recommended
        span.badge(v-if="!p.recommended || pinned") {{ p.tag }}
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
          span.badge(:class="[i.tone, 'dot']") {{ i.status }}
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
    p.muted.text-sm Tone: what it means. Style: how loud it is. Flat; .dot marks a status.
    Notes
      p Lab slide, the same in A and B: every tone (neutral, accent, success, warning, danger) in every style (soft, solid, outlined), flat (the default: no depth), each with .dot.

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
    h2 Deltas, good and bad
    .cols-4.text-sm
      StatCard(v-for="k in belowDeltas" :key="k.label" :class="statCardClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    p.muted.text-sm(style="margin-top: 1.2em"): code {{ deltaCode }}
    Notes
      p Lab slide, the same in A and B, at the board's Delta placement and Delta look: a rise for the better (green, up), a fall for the better (good="down": green, down), a rise for the worse (good="down": red, up), and no delta, whose slot stays empty so the others stay level. The colours are --ar-stat-good and --ar-stat-bad (--ar-success, --ar-danger by default), a theme's to retune.

  Slide.middle.fit
    h2 Delta placements
    .cols-3.text-sm
      div(v-for="p in deltaPlaces" :key="p")
        p.muted(style="font-size: .75em; margin-bottom: .4em"): code .delta-at-{{ p }}
        StatCard(:class="[cardClass, ruleOn('left'), 'delta-at-' + p, 'delta-look-' + v.deltaLook]" value="2.5" unit="s" label="Checkout time, p50" delta="−40%" good="down") vs March
    Notes
      p Lab slide (A/B for the owner), the same in A and B: one StatCard in every place its delta can go, in the board's Delta look; lab classes of this deck (its style block), not the library's. Each place is a fixed slot, the same point in every card whatever the figure's width: a row of its own above the figure (top-left, top-right), below the label (below, the library's default) or under the caption (bottom-left, bottom-right); the end of the label's line or of the caption's (label-right, caption-right), which take no row; or the figure's line (beside, figure-right), which holds only in a Stat at least 15em wide and otherwise goes under the figure, a line of its own, for the whole row at once.

  Slide.middle
    h2 Right-aligned figures
    .cols-4.text-sm
      StatCard.end(v-for="k in belowDeltas" :key="k.label" :class="statCardClass" :value="k.value" :unit="k.unit" :label="k.label" :delta="k.delta" :good="k.good") {{ k.caption }}
    Notes
      p Lab slide (A/B for the owner), the same in A and B: the same four StatCards with .end, a lab class of this deck: figure, label and caption flush right, the delta at the board's placement and look. The rule stays on the left, the decided side, so only the alignment changes.

  Slide
    h2 With a card and without
    p.muted.text-sm: code {{ deltaCode }}
    .cols-4.text-sm
      template(v-for="c in cardOrNot" :key="'board' + c.code")
        StatCard(v-if="c.card" :class="statCardClass" value="72" unit="ms" :label="c.code" :delta="c.delta ? '−40%' : undefined" good="down") vs Q2
        Stat(v-else :class="deltaClass" value="72" unit="ms" :label="c.code" :delta="c.delta ? '−40%' : undefined" good="down") vs Q2
    p.muted.text-sm(style="margin-top: 1.2em"): code .end{{ deltaCode }}
    .cols-4.text-sm
      template(v-for="c in cardOrNot" :key="'end' + c.code")
        StatCard.end(v-if="c.card" :class="statCardClass" value="72" unit="ms" :label="c.code" :delta="c.delta ? '−40%' : undefined" good="down") vs Q2
        Stat.end(v-else :class="deltaClass" value="72" unit="ms" :label="c.code" :delta="c.delta ? '−40%' : undefined" good="down") vs Q2
    Notes
      p Lab slide (A/B for the owner), the same in A and B: one Stat, on a card (StatCard) and plain, each with its delta and without, its delta at the board's placement and look; then the same right-aligned (.end, a lab class of this deck).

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
    h2 Delta looks
    .cols-4
      StatCard(v-for="look in deltaLooks" :key="look" :class="[cardClass, ruleOn('left'), 'delta-at-' + v.deltaAt, 'delta-look-' + look]" value="2.5" unit="s" label="Checkout time, p50" delta="−40%" good="down") June
    .cols-4(style="margin-top: .8em")
      p.muted.text-sm(v-for="look in deltaLooks" :key="look"): code .delta-look-{{ look }}
    p.muted.text-sm(style="margin-top: 1.2em") The same Stat in each look, at the board's placement (.delta-at-{{ v.deltaAt }}). The board's look and placement are on every other Stat.
    Notes
      p Lab slide, the same in A and B: the looks a Stat's delta can take, a lab class on the Stat or the StatCard: text (coloured text after its mark, the library's), pill (a tinted pill), outline (a hairline pill, no fill), disc (text, its mark in a tinted disc).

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
      span.badge.accent Recommended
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
      span.badge.accent(v-if="p.recommended") Recommended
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
    .cols-2.gap-lg
      div(v-for="h in heads" :key="h.code")
        .stack.gap-sm
          p.kicker.line(v-if="h.kicker") Case study
          h3 A faster checkout
        p.muted.text-sm(style="margin-top: .6em")
          code {{ h.code }}
    Notes
      p Lab slide, the same in A and B. A kicker, written right before a slide's title, joins the header: it stays out of the slide's name (the jump menu, the presenter view, the notes pages), the title still names the slide. Its look, decided: a short line before its words (p.kicker.line), against a heading without one.

  //- ---------------------------------------------------------------- corners
  Slide.middle
    h2 Corners inside corners
    .cols-3
      .card(:class="cardClass")
        span.badge.accent Q3
        h3 Margin
        StatCard(value="64" unit="%" label="Gross margin" delta="+3 pt" :class="statCardClass")
      Callout(type="key" title="Takeaway" :class="calloutClass")
        span.badge.accent New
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
        span.badge Monolith
        p One release train for every team
    div
      h3 Next year
      .card.accent(:class="cardClass")
        span.badge.accent Services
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
  { key: 'deltaAt', title: 'Delta placement', hint: 'a fixed slot of the Stat, the same in every card; beside and figure-right go under the figure in a Stat narrower than 15em, the whole row at once', recommended: 'below', options: ['below', 'beside', 'figure-right', 'top-left', 'top-right', 'label-right', 'caption-right', 'bottom-left', 'bottom-right'] },
  {
    key: 'deltaSize', title: 'Delta size', explore: true, root: true, default: 'current',
    hint: 'the delta’s words, of the Stat’s text: current (text .72em, a pill 5/6 of it), as the label (.8em), larger (.86em), largest (1em); a pill’s as large as text’s. --ar-stat-delta-size',
    options: [{ value: 'current', label: 'current' }, { value: 'label', label: '= label' }, { value: 'larger', label: 'larger' }, { value: 'largest', label: 'largest' }],
    css: (s) => ({ current: '', label: '--ar-stat-delta-size: .8em', larger: '--ar-stat-delta-size: .86em', largest: '--ar-stat-delta-size: 1em' })[s.deltaSize],
  },
  { key: 'deltaLook', title: 'Delta look', hint: 'text: coloured, after its mark; pill: tinted; outline: a hairline pill; disc: its mark in a tinted disc', recommended: 'text', options: ['text', 'pill', 'outline', 'disc'] },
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
  { key: 'ruleSide', title: 'Rule side', explore: true, hint: 'the side of the StatCards’ .rule-*: as decided (left), or another', default: 'decided', options: [{ value: 'decided', label: 'as decided' }, 'top', 'right', 'bottom', 'left'] },
]
const board = useVariants('arao-board:components', decisions)
const v = board.state
const plain = computed(() => v.ab === 'a')

// the classes the choices make. Decided: elevated cards, tables and Callouts (never a Stat:
// it has no box), striped tables, compare in columns, the kicker's line
const tableClass = computed(() => ['striped', 'elevated', { compact: v.compact }])
const cardClass = computed(() => ['flat', 'elevated'])
// where a Stat's delta goes and how it looks: two lab classes on every Stat (the <style> below);
// below and text are the library's own (no class needed), written all the same
const deltaClass = computed(() => [`delta-at-${v.deltaAt}`, `delta-look-${v.deltaLook}`])
const deltaCode = computed(() => deltaClass.value.map((c) => `.${c}`).join(''))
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
  'Which vendor fits': ['table'],
  'Choose a plan': ['pin'],
  'Q3 at a glance': ['deltaAt', 'deltaLook', 'deltaSize', 'ruleSide'],
  'Platform reliability': ['deltaAt', 'deltaLook', 'deltaSize', 'ruleSide'],
  'Deltas, good and bad': ['deltaAt', 'deltaLook', 'deltaSize'],
  'Delta placements': ['deltaAt', 'deltaLook', 'deltaSize'],
  'Right-aligned figures': ['deltaAt', 'deltaLook', 'deltaSize'],
  'With a card and without': ['deltaAt', 'deltaLook', 'deltaSize'],
  'Two numbers for the board': ['deltaAt', 'deltaLook', 'deltaSize'],
  'Delta looks': ['deltaAt', 'deltaLook', 'deltaSize'],
  'Checkout, before and after': ['deltaAt', 'deltaLook', 'deltaSize'],
  'Q3 against Q4': ['table'],
  'Northwind cut checkout time by 40%': ['deltaAt', 'deltaLook', 'deltaSize'],
  'Corners inside corners': ['deltaAt', 'deltaLook', 'deltaSize'],
  'Every rule side': ['deltaAt', 'deltaLook', 'deltaSize'],
}

// ---- lab slides
const sides = ['top', 'right', 'bottom', 'left']
// the delta lab's places, in the order of the slide's grid (by rows: above the figure, on its
// line and the label's, under them), and its looks
const deltaPlaces = ['top-left', 'top-right', 'beside', 'figure-right', 'label-right', 'below', 'caption-right', 'bottom-left', 'bottom-right']
const deltaLooks = ['text', 'pill', 'outline', 'disc']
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
  { code: 'p.kicker.line', kicker: true },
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
/* Lab classes (A/B for the owner, not the library's), on a Stat or a StatCard.

   The delta lab: where a Stat's delta goes and how it looks, two axes, a class each, any pair:
     delta-at-<place>   below (the library's default), beside, figure-right, top-left,
                        top-right, label-right, caption-right, bottom-left, bottom-right
     delta-look-<look>  text (the library's), pill, outline, disc
   Every place is a fixed slot of the Stat's grid: its four rows (Stat.vue) and a second column
   at the end, as wide as what it holds (nothing, unless a place puts the delta there). So Stats
   side by side, which share their rows, keep their parts level whatever their figures' widths,
   and one without a delta keeps its slot, empty. beside and figure-right put the delta on the
   figure's line: they hold where the Stat is at least 15em wide (of its text: a figure of six
   characters and a delta of eight); narrower, the delta goes under the figure. The switch is
   the Stat's width, not what it holds, and the Stats of one row are all as wide, so a row is
   beside, or under, all of it at once: never one beside and its neighbour under. */

/* the grid: the second column; every part across both, the delta at the start (or where the
   text is aligned: .end, compare's centre) unless its place says otherwise. Its size: the
   library's --ar-stat-delta-size (.72em of the Stat's text), read at the Stat whatever is around
   the delta (--_lab-delta: the figure's line below is in the figure's size); in a pill 5/6 of it,
   as the library's delta-pill (--_lab-ratio; the board's Delta size makes it 1). The Stat's em,
   its figure's size and its capitals, read there too (--_lab-em, --_lab-fig, --_lab-cap). At the
   top of its row, never stretched to it: a plain Stat beside cards has their padding in its
   first and last rows */
@property --_lab-em { syntax: '<length>'; inherits: true; initial-value: 16px; }
@property --_lab-fig { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_lab-delta { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_lab-cap { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_lab-figcap { syntax: '<length>'; inherits: true; initial-value: 0px; }
.ar-slide :is(.ar-stat[class*="delta-at-"], [class*="delta-at-"] > .ar-stat) {
  grid-template-columns: minmax(0, 1fr) auto;
  --_lab-em: 1em; --_lab-fig: var(--ar-stat-size); --_lab-delta: var(--ar-stat-delta-size); --_lab-cap: 1cap;
}
.ar-slide :is(.ar-stat[class*="delta-at-"], [class*="delta-at-"] > .ar-stat) > :is(.ar-stat-label, .ar-stat-caption, .ar-stat-figure),
.ar-slide :is(.ar-stat[class*="delta-at-"], [class*="delta-at-"] > .ar-stat) > .ar-stat-figure > * { grid-column: 1 / -1; }
.ar-slide :is(.ar-stat[class*="delta-at-"], [class*="delta-at-"] > .ar-stat) > .ar-stat-figure > .ar-stat-delta {
  justify-self: var(--_lab-justify, start);
  align-self: start;
  font-size: calc(var(--_lab-delta) * var(--_lab-ratio, 1));
}
.layout-compare > .ar-body > * { --_lab-justify: var(--_ar-compare-align, center); }
.ar-slide .center { --_lab-justify: center; }

/* top-left, top-right: a slot of its own above the figure (the first row; the figure, the label
   a row down), at its foot */
.ar-slide :is(.ar-stat:is(.delta-at-top-left, .delta-at-top-right), :is(.delta-at-top-left, .delta-at-top-right) > .ar-stat) > .ar-stat-figure > .ar-stat-value { grid-row: 2; }
.ar-slide :is(.ar-stat:is(.delta-at-top-left, .delta-at-top-right), :is(.delta-at-top-left, .delta-at-top-right) > .ar-stat) > .ar-stat-label { grid-row: 3; }
.ar-slide :is(.ar-stat:is(.delta-at-top-left, .delta-at-top-right), :is(.delta-at-top-left, .delta-at-top-right) > .ar-stat) > .ar-stat-figure > .ar-stat-delta { grid-row: 1; align-self: end; margin: 0 0 .5em; }
.ar-slide :is(.ar-stat.delta-at-top-left, .delta-at-top-left > .ar-stat) > .ar-stat-figure > .ar-stat-delta { justify-self: start; }
.ar-slide :is(.ar-stat.delta-at-top-right, .delta-at-top-right > .ar-stat) > .ar-stat-figure > .ar-stat-delta { justify-self: end; }

/* bottom-left, bottom-right: a slot of its own at the foot, under the caption (the last row;
   the caption a row up) */
.ar-slide :is(.ar-stat:is(.delta-at-bottom-left, .delta-at-bottom-right), :is(.delta-at-bottom-left, .delta-at-bottom-right) > .ar-stat) > .ar-stat-caption { grid-row: 3; }
.ar-slide :is(.ar-stat:is(.delta-at-bottom-left, .delta-at-bottom-right), :is(.delta-at-bottom-left, .delta-at-bottom-right) > .ar-stat) > .ar-stat-figure > .ar-stat-delta { grid-row: 4; margin: .6em 0 0; }
.ar-slide :is(.ar-stat.delta-at-bottom-left, .delta-at-bottom-left > .ar-stat) > .ar-stat-figure > .ar-stat-delta { justify-self: start; }
.ar-slide :is(.ar-stat.delta-at-bottom-right, .delta-at-bottom-right > .ar-stat) > .ar-stat-figure > .ar-stat-delta { justify-self: end; }

/* label-right, caption-right: at the end of the label's line, or of the caption's (the second
   column), on its baseline; the label or the caption wraps in the room left. A boxed look
   (pill, outline: --_lab-boxed) is moved from that baseline to the middle of the label's
   capitals (the label .8 of the Stat's text, the caption .62, in the delta's font: half the
   difference of their capitals; up when the delta is the smaller). caption-right without a
   caption: alone at the foot, as far under the label as a caption would be */
.ar-slide :is(.ar-stat.delta-at-label-right, .delta-at-label-right > .ar-stat) > .ar-stat-label,
.ar-slide :is(.ar-stat.delta-at-caption-right, .delta-at-caption-right > .ar-stat) > .ar-stat-caption { grid-column: 1; align-self: baseline; }
.ar-slide :is(.ar-stat:is(.delta-at-label-right, .delta-at-caption-right), :is(.delta-at-label-right, .delta-at-caption-right) > .ar-stat) > .ar-stat-figure > .ar-stat-delta { grid-column: 2; align-self: baseline; margin: 0 0 0 .6em; }
.ar-slide :is(.ar-stat.delta-at-label-right, .delta-at-label-right > .ar-stat) > .ar-stat-figure > .ar-stat-delta { grid-row: 2; translate: 0 calc((.8 * var(--_lab-cap) - 1cap) * -.5 * var(--_lab-boxed, 0)); }
.ar-slide :is(.ar-stat.delta-at-caption-right, .delta-at-caption-right > .ar-stat) > .ar-stat-figure > .ar-stat-delta { grid-row: 4; translate: 0 calc((.62 * var(--_lab-cap) - 1cap) * -.5 * var(--_lab-boxed, 0)); }
.ar-slide :is(.ar-stat.delta-at-caption-right, .delta-at-caption-right > .ar-stat):not(:has(> .ar-stat-caption)) > .ar-stat-figure > .ar-stat-delta { margin-top: .6em; }

/* beside, figure-right: on the figure's line (the first row): right after the figure, or at the
   end of the line; a text delta on the figure's baseline, a boxed one (pill, outline) lifted to
   the middle of its capitals, whatever the font: the line is in the figure's font and size, so
   1cap there is the figure's capitals (--_lab-figcap), and the delta is lifted by half the
   difference of its capitals and the figure's (--_lab-lift).
   The line holds both only in a Stat wide enough for a figure of six characters and a delta of
   eight, in every theme: 3.95 times the figure's size, 6.1 times the delta's, and the room
   between them (15em of the Stat's text at the default sizes, as text; less in a pill, more for
   a larger delta); narrower, the figure takes the whole line and the delta goes under it, a line
   of its own in the same row (at the end of it for figure-right). The switch is the Stat's width
   alone, not what it holds (the figure's basis: that width less the line's, times a lot: nothing
   when the line is wider, the whole line when narrower), so Stats side by side, as wide as each
   other, are all beside or all under: never
   one beside and its neighbour under. No container query: a container is a formatting context of
   its own, which takes a Stat (or its card) out of the rows it shares with its neighbours.
   A Stat as wide as its content (alone in a centred slide) is never narrower than what it holds:
   no switch */
.ar-slide :is(.ar-stat:is(.delta-at-beside, .delta-at-figure-right), :is(.delta-at-beside, .delta-at-figure-right) > .ar-stat) > .ar-stat-figure {
  --_lab-figcap: 1cap;
  display: flex; flex-wrap: wrap; align-items: baseline; justify-content: var(--_lab-justify, start);
  column-gap: calc(var(--_lab-em) * .3);
  row-gap: calc(var(--_lab-em) * .36);
  grid-row: 1; min-width: 0;
  font-family: var(--ar-font-heading, inherit); font-size: var(--ar-stat-size); font-weight: 700;
}
.ar-slide :is(.ar-stat:is(.delta-at-beside, .delta-at-figure-right), :is(.delta-at-beside, .delta-at-figure-right) > .ar-stat) > .ar-stat-figure > .ar-stat-value {
  font-size: 1em;
  flex: 0 1 calc((3.95 * var(--_lab-fig) + 6.1 * var(--_lab-delta) * var(--_lab-ratio, 1) + .3 * var(--_lab-em) - 100%) * 999);
}
.ar-slide.center > .ar-body > .ar-stat > .ar-stat-figure > .ar-stat-value,
.ar-slide.center > .ar-body > .ar-stat-card > .ar-stat > .ar-stat-figure > .ar-stat-value { flex-basis: auto; }
/* the lift moves the drawing only, and as much room above it, and less under it: under the
   figure, it is as far under it as the row's gap (beside it, on the baseline, the margins move
   nothing) */
.ar-slide :is(.ar-stat:is(.delta-at-beside, .delta-at-figure-right), :is(.delta-at-beside, .delta-at-figure-right) > .ar-stat) > .ar-stat-figure > .ar-stat-delta {
  --_lab-lift: calc((var(--_lab-figcap) - 1cap) * .5 * var(--_lab-boxed, 0));
  flex: none; align-self: baseline; margin: var(--_lab-lift) 0 calc(-1 * var(--_lab-lift)); white-space: nowrap;
  font-family: var(--ar-font-sans); font-weight: 600;
  translate: 0 calc(-1 * var(--_lab-lift));
}
.ar-slide :is(.ar-stat.delta-at-figure-right, .delta-at-figure-right > .ar-stat) > .ar-stat-figure > .ar-stat-delta { margin-left: auto; }

/* the looks. text: the library's (coloured text after its mark). pill: in a pill of its colour,
   tinted; outline: in a pill drawn by a hairline of its colour, no fill; both with their line
   trimmed to their capitals (text-box, as a badge's), so the words and the mark sit in the
   middle, the same padding above and below (--_lab-boxed: what a place lifts to a middle).
   disc: text, its mark in a tinted disc in the middle of its capitals */
.ar-slide :is(.ar-stat:is(.delta-look-pill, .delta-look-outline), :is(.delta-look-pill, .delta-look-outline) > .ar-stat) {
  --_lab-ratio: var(--_lab-boxed-ratio, calc(5 / 6));
  --_lab-boxed: 1;
}
.ar-slide :is(.ar-stat:is(.delta-look-pill, .delta-look-outline), :is(.delta-look-pill, .delta-look-outline) > .ar-stat) > .ar-stat-figure > .ar-stat-delta {
  padding: .4em .46em;
  border-radius: var(--ar-radius-pill);
  line-height: .7; line-height: 1cap;
  white-space: nowrap;
}
@supports (text-box: trim-both cap alphabetic) {
  .ar-slide :is(.ar-stat:is(.delta-look-pill, .delta-look-outline), :is(.delta-look-pill, .delta-look-outline) > .ar-stat) > .ar-stat-figure > .ar-stat-delta { line-height: 1; text-box: trim-both cap alphabetic; }
}
.ar-slide :is(.ar-stat.delta-look-pill, .delta-look-pill > .ar-stat) > .ar-stat-figure > .ar-stat-delta { background: color-mix(in srgb, currentColor 14%, transparent); }
.ar-slide :is(.ar-stat.delta-look-outline, .delta-look-outline > .ar-stat) > .ar-stat-figure > .ar-stat-delta { box-shadow: inset 0 0 0 max(1px, .08em) color-mix(in srgb, currentColor 70%, transparent); }
.ar-slide :is(.ar-stat:is(.delta-look-pill, .delta-look-outline), :is(.delta-look-pill, .delta-look-outline) > .ar-stat) .ar-stat-delta > .ar-stat-mark { margin-right: .18em; }
.ar-slide :is(.ar-stat.delta-look-disc, .delta-look-disc > .ar-stat) .ar-stat-delta > .ar-stat-mark {
  position: relative;
  width: 1.9cap; height: 1.9cap;
  margin-right: .3em;
  vertical-align: -.45cap;
  border-radius: 50%;
  background: color-mix(in srgb, currentColor 16%, transparent);
  clip-path: none;
}
.ar-slide :is(.ar-stat.delta-look-disc, .delta-look-disc > .ar-stat) .ar-stat-delta > .ar-stat-mark::before {
  content: '';
  position: absolute; left: 50%; top: 50%;
  width: .92cap; height: .86cap;
  translate: -50% -50%;
  background: currentColor;
}
.ar-slide :is(.ar-stat.delta-look-disc, .delta-look-disc > .ar-stat) .ar-stat-up > .ar-stat-mark::before { clip-path: polygon(50% 0, 100% 100%, 0 100%); translate: -50% -58%; }
.ar-slide :is(.ar-stat.delta-look-disc, .delta-look-disc > .ar-stat) .ar-stat-down > .ar-stat-mark::before { clip-path: polygon(0 0, 100% 0, 50% 100%); translate: -50% -42%; }
.ar-slide :is(.ar-stat.delta-look-disc, .delta-look-disc > .ar-stat) .ar-stat-flat > .ar-stat-mark::before { clip-path: polygon(0 36%, 100% 36%, 100% 64%, 0 64%); }

/* the board's Delta size (Explore; root: data-vb-deltasize on <html>): the library's token for
   every slide, and a boxed delta's words as large as a text one's (current: 5/6 of them) */
:root[data-vb-deltasize="label"] { --ar-stat-delta-size: .8em; --_lab-boxed-ratio: 1; }
:root[data-vb-deltasize="larger"] { --ar-stat-delta-size: .86em; --_lab-boxed-ratio: 1; }
:root[data-vb-deltasize="largest"] { --ar-stat-delta-size: 1em; --_lab-boxed-ratio: 1; }

/* end: figure, label, delta and caption flush right */
.ar-slide :is(.ar-stat.end, .end > .ar-stat) { justify-items: end; text-align: end; --_lab-justify: end; }
</style>
