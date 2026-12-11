<!-- The component reference (review branch only, not for main): every visual component on main,
     one section each. A section is a live slide, built from the controls in the panel on the right
     (src/reference/: the same tree draws the slide and writes its Pug), then gallery slides showing
     every option at once. The panel also switches the theme and shows each section's API, parsed
     from the library's sources. Open /reference. -->
<template lang="pug">
Deck(:themes="themes")
  SlideNumber
  RefPanel
  template(#footer)
    span Arao · component reference · main

  Slide(layout="cover")
    h1 Component reference
    p.muted Every visual component on main: its API, every option, live controls, the Pug to write.
    p.text-sm The panel on the right: theme switcher, a jump to each section, the controls of the live slide, its exact Pug (Copy), the layout lint, and the API tables read from the library's sources.

  //- ---- Tables ----
  LiveSlide(id="tables")
  Slide
    h2 Tables · every option
    .cols-2.text-sm
      .stack.gap-sm
        p.muted table (default: striped) + caption
        table
          caption Source: finance
          thead
            tr
              th Region
              th 2025
          tbody
            tr
              td EMEA
              td 5.3
            tr
              td APAC
              td 2.9
      .stack.gap-sm
        p.muted table.compact.elevated
        table.compact.elevated
          thead
            tr
              th Region
              th 2025
          tbody
            tr
              td EMEA
              td 5.3
            tr
              td APAC
              td 2.9
      .stack.gap-sm
        p.muted table.num.highlight-3 · tr.highlight · tfoot
        table.num.highlight-3.compact
          thead
            tr
              th Region
              th 2024
              th 2025
          tbody
            tr
              td EMEA
              td 4.1
              td 5.3
            tr.highlight
              td APAC
              td 1.8
              td 2.9
          tfoot
            tr
              th Total
              td 5.9
              td 8.2
      .stack.gap-sm
        p.muted td.yes · td.no · td.partial
        table.compact
          thead
            tr
              th Feature
              th Free
              th Pro
          tbody
            tr
              th SSO
              td.no No
              td.yes Yes
            tr
              th Audit log
              td.partial 30 days
              td.yes 1 year

  //- ---- Cards ----
  LiveSlide(id="cards")
  Slide
    h2 Cards · every option
    .cols-4.text-sm
      .card
        h3 .card
        p Flat look, raised
      .card.outlined
        h3 .outlined
        p An edge, no fill
      .card.accent
        h3 .accent
        p Edge, fill, heading
      .card.outlined.accent
        h3 .outlined.accent
        p Edge only
      .card.row
        Icon.accent(name="lucide:users" size="64")
        .grow
          h3 .card.row
          p Icon beside
      .card
        Icon(name="lucide:rocket" size="64")
        h3 Icon first
        p In the accent
      .card.rule-top
        h3 .rule-top
        p Shared Rules
      .card
        span.badge.accent.pin Pinned
        h3 badge.pin
        p On the edge

  //- ---- Badges ----
  LiveSlide(id="badges")
  Slide
    h2 Badges · every option
    table.compact
      thead
        tr
          th tone ↓ · style →
          th soft (default)
          th .solid
          th .outlined
          th .dot
      tbody
        tr
          th neutral (default)
          td: span.badge Neutral
          td: span.badge.solid Neutral
          td: span.badge.outlined Neutral
          td: span.badge.dot Neutral
        tr
          th .accent
          td: span.badge.accent Accent
          td: span.badge.accent.solid Accent
          td: span.badge.accent.outlined Accent
          td: span.badge.accent.dot Accent
        tr
          th .success
          td: span.badge.success Shipped
          td: span.badge.success.solid Shipped
          td: span.badge.success.outlined Shipped
          td: span.badge.success.dot Shipped
        tr
          th .warning
          td: span.badge.warning Beta
          td: span.badge.warning.solid Beta
          td: span.badge.warning.outlined Beta
          td: span.badge.warning.dot Beta
        tr
          th .danger
          td: span.badge.danger Blocked
          td: span.badge.danger.solid Blocked
          td: span.badge.danger.outlined Blocked
          td: span.badge.danger.dot Blocked

  //- ---- Pinned badge ----
  LiveSlide(id="pin")
  Slide
    h2 Pinned badge · every option
    .cols-3.text-sm(style="row-gap: 96px")
      .card
        span.badge.accent.solid.pin .pin
        h3 Default
        p Where the theme says
      .card
        span.badge.accent.solid.pin.pin-start .pin-start
        h3 Start
        p Top edge, start
      .card
        span.badge.accent.solid.pin.pin-end .pin-end
        h3 End
        p Top edge, end
      .card
        span.badge.accent.solid.pin.pin-bottom .pin-bottom
        h3 Bottom
        p Bottom edge
      .card
        span.badge.accent.solid.pin.pin-bottom.pin-start .pin-bottom.pin-start
        h3 Bottom start
        p Both classes
      .card(style="--ar-badge-pin-x: .25; --ar-badge-pin-dy: -.2em")
        span.badge.accent.solid.pin tokens
        h3 By token
        p --ar-badge-pin-x: .25

  //- ---- Rules ----
  LiveSlide(id="rules")
  Slide
    h2 Rules · every option
    .cols-4.text-sm
      .card.rule-top
        h3 .rule-top
        p band
      .card.rule-right
        h3 .rule-right
        p band
      .card.rule-bottom
        h3 .rule-bottom
        p band
      .card.rule-left
        h3 .rule-left
        p band
      .card.rule-top(style="--ar-rule-look: capsule")
        h3 .rule-top
        p capsule
      .card.rule-right(style="--ar-rule-look: capsule")
        h3 .rule-right
        p capsule
      .card.rule-bottom(style="--ar-rule-look: capsule")
        h3 .rule-bottom
        p capsule
      .card.rule-left(style="--ar-rule-look: capsule")
        h3 .rule-left
        p capsule
      .card.rule-top(style="--ar-rule-look: short")
        h3 .rule-top
        p short
      .card.rule-right(style="--ar-rule-look: short")
        h3 .rule-right
        p short
      .card.rule-bottom(style="--ar-rule-look: short")
        h3 .rule-bottom
        p short
      .card.rule-left(style="--ar-rule-look: short")
        h3 .rule-left
        p short

  //- ---- Stat / StatCard ----
  LiveSlide(id="stat")
  Slide
    h2 Stat and StatCard · every option
    .stack
      .cols-4
        Stat(value="12" unit="%" label="Growth, good up" delta="+3 pt")
        Stat(value="120" unit="ms" label="Latency, good down" delta="−42 ms" good="down")
        Stat(value="162" unit="ms" label="Latency got worse" delta="+42 ms" good="down")
        Stat(value="4.7" label="Neutral: good none" delta="+0.2" good="none")
      .cols-3
        StatCard(value="98.6" unit="%" label="StatCard" delta="+0.4 pt")
        StatCard.outlined(value="98.6" unit="%" label="StatCard.outlined" delta="+0.4 pt")
        StatCard.accent(value="98.6" unit="%" label="StatCard.accent" delta="+0.4 pt")
  //- one row per place: Stats side by side share their rows (a row of mixed places leaves gaps)
  Slide
    h2 Stat and StatCard · place
    .stack
      .cols-3(style="--ar-stat-delta-place: top-end")
        StatCard(value="98.6" unit="%" label="top-end, by token on the row" delta="+0.4 pt")
        StatCard(value="120" unit="ms" label="top-end" delta="−42 ms" good="down")
        StatCard(value="4.7" label="top-end" delta="±0")
      .cols-3
        StatCard(value="98.6" unit="%" label="bottom-end, by prop" delta="+0.4 pt" place="bottom-end")
        StatCard(value="120" unit="ms" label="bottom-end" delta="−42 ms" good="down" place="bottom-end")
        StatCard(value="4.7" label="bottom-end" delta="±0" place="bottom-end")

  //- ---- Callout ----
  LiveSlide(id="callout")
  Slide
    h2 Callout · every option
    .cols-2.text-sm
      .stack.gap-sm
        Callout(title="note (default)") Every service logs to stdout.
        Callout(type="tip" title="tip") Cache the build between runs.
        Callout(type="key" title="key") We move to Postgres in Q3.
      .stack.gap-sm
        Callout(type="warning" title="warning") The free tier stops at 10k requests a day.
        Callout(type="danger" title="danger") Dropping the table deletes every backup.
        Callout(type="tip" icon="none") No title, icon="none".

  //- ---- Timeline ----
  LiveSlide(id="timeline")
  Slide
    h2 Timeline · every option
    .cols-2
      .stack.gap-sm
        p.muted.text-sm ol.timeline · li.current
        ol.timeline
          li
            strong Q1
            p Interviews
          li.current
            strong Q2
            p A beta
          li
            strong Q3
            p General availability
      .stack
        p.muted.text-sm ol.timeline.horizontal (no state)
        ol.timeline.horizontal
          li #[strong 2019] Founded
          li #[strong 2021] Series A
          li #[strong 2024] Four offices
        p.muted.text-sm li.done · li.upcoming by hand
        ol.timeline.horizontal
          li.done #[strong Q1] Done
          li.done #[strong Q2] Done
          li.upcoming #[strong Q3] Next

  //- ---- Process ----
  LiveSlide(id="process")
  Slide
    h2 Process · every option
    .stack
      p.muted.text-sm ol.process (no state)
      ol.process
        li #[strong Plan] Scope and budget
        li #[strong Build] Two-week sprints
        li #[strong Run] On call, measured
      p.muted.text-sm li.current on step 3 of 5
      ol.process
        li #[strong Discover] Interviews
        li #[strong Define] One problem
        li.current #[strong Design] Sketch, test
        li #[strong Build] Ship small
        li #[strong Measure] Then decide

  //- ---- Compare ----
  LiveSlide(id="compare")
  Slide(layout="compare" marker="'→'")
    h2 Compare · StatCards, arrow marker
    StatCard(value="14" unit=" d" label="Lead time" delta="−9 d" good="down") Before
    StatCard(value="5" unit=" d" label="Lead time" delta="−9 d" good="down") After
    StatCard.accent(value="2" unit=" d" label="Lead time" delta="−3 d" good="down") Next quarter
  Slide(layout="compare" look="panels" align="start")
    h2 Compare · four panels, align start
    div
      h3 Build
      p Our own service
    div
      span.badge.accent Recommended
      h3 Buy
      p A vendor platform
    div
      h3 Partner
      p A shared build
    div
      h3 Wait
      p In a year

  //- ---- Kicker ----
  LiveSlide(id="kicker")
  Slide
    h2 Kicker · every option
    .cols-2
      .card
        p.kicker Case study
        h3 p.kicker
        p No line
      .card
        p.kicker.line Case study
        h3 p.kicker.line
        p The decided look
      .card
        p.kicker: span.badge Case study
        h3 p.kicker: span.badge
        p A pill above a title
      .card
        p.kicker.line: span.badge.accent.solid New
        h3 .line + a solid badge
        p Both

  //- ---- Elevation, Radius, Layout lint (live only) ----
  LiveSlide(id="elevation")
  LiveSlide(id="radius")
  LiveSlide(id="lint")

  //- ---- Themes: everything at once ----
  Slide
    h2 Themes · everything at once
    .cols-3.text-sm
      .stack.gap-sm
        .card.accent
          span.badge.accent.solid.pin Recommended
          h3 Team
          p Every deck, one theme
        p #[span.badge Neutral] #[span.badge.accent.solid Accent] #[span.badge.success.dot Shipped] #[span.badge.warning.outlined Beta]
      .stack.gap-sm
        StatCard.rule-top(value="98.6" unit="%" label="Uptime" delta="+0.4 pt")
        Callout(type="key" title="Decision") Postgres in Q3.
      .stack.gap-sm
        table.compact.num
          thead
            tr
              th Region
              th 2025
          tbody
            tr
              td EMEA
              td 5.3
            tr
              td APAC
              td 2.9
        ul.pros
          li Fits our process
        ul.cons
          li Six months
    ol.process.text-sm(style="margin-top: var(--ar-gap-md)")
      li #[strong Plan] Scope
      li.current #[strong Build] Sprints
      li #[strong Run] On call

  //- ---- Checks: incoherences shown live (ns2-R1/incoherences.md) ----
  Slide(layout="section")
    h1 Check · raised content on a section
    .cols-3.text-sm
      .card
        ol.timeline
          li.done #[strong Q1] Done
          li.current #[strong Q2] Now
          li #[strong Q3] Next
      .card
        Stat(value="120" unit="ms" label="Latency" delta="−42 ms" good="down")
        ul.pros
          li A pro in a card
      .stack.gap-sm
        Callout(type="tip" title="Tip") A Callout on the section.
        p.elevated A p.elevated
  Slide
    h2 Check · rule tokens per element
    .cols-3(style="--ar-rule-color: var(--ar-success)")
      .card.rule-left
        h3 .card.rule-left
        p --ar-rule-color on the row: accent
      Stat.rule-left(value="64" unit="%" label="Stat.rule-left: stat colour")
      Callout.rule-left(type="note" title="Callout.rule-left") Its type's colour
    .cols-3(style="margin-top: var(--ar-gap-md)")
      .card.rule(style="--ar-rule-side: top")
        h3 .card.rule
        p --ar-rule-side: top on it
      Stat.rule(style="--ar-rule-side: top" value="64" unit="%" label="Stat.rule, side top on it")
      Stat.rule(value="64" unit="%" label="Stat.rule, no side: left")
  Slide(layout="grid" columns="3")
    h2 Check · kicker in grid blocks
    div
      p.kicker.line Part 1
      h3 Discover
      p Interviews
    div
      p.kicker.line Part 2
      h3 Define
      p One problem
    div
      h3 No kicker
      p For comparison
  Slide
    h2 Check · lint marks on a badge
    .cols-3
      .card
        p: span.badge.accent(data-ar-lines="2") Recommended for most teams of any size
        p.muted.text-sm data-ar-lines="2" on the badge: still one line allowed
      .card
        span.badge.accent.solid.pin.pin-end Most popular
        h3 .pin-end
        p.muted.text-sm Its words wrap at the card's end
      .card(data-ar-wrap-ok)
        p: span.badge.accent Recommended for most teams of any size
        p.muted.text-sm data-ar-wrap-ok on the card: silent
</template>

<script setup>
import { SlideNumber } from 'araojs'
import RefPanel from '../reference/RefPanel.vue'
import { LiveSlide } from '../reference/store.js'

// the six themes on main, the default first
const themes = ['meridian', 'base', 'carbon', 'aurora', 'folio', 'terminal']
</script>
