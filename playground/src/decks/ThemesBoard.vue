<!-- The landing's themes as candidate built-ins (issue #134): an A/B board. Thirteen real slides
     (a short talk: cover, agenda, sections, text, a quote, stats, code, a table, callouts, badges,
     cards, a picture beside text) worn by each candidate and by the existing themes (the bar at the
     top right, or t; b swaps a candidate for its closest built-in theme and back, on the same
     slide), then two slides per candidate: it and its closest built-in theme side by side, both at
     once, and its recommendation (keep, adjust or drop) with its contrast checks; then what is
     left to decide. A prototype for the owner's pick, not for merge. -->
<template lang="pug">
Deck(:themes="themes")
  ProgressBar
  SlideNumber
  ThemeBar(:candidates="CANDIDATES" :closest="CLOSEST")
  template(#footer)
    span Themes board · issue #134

  //- ---------------------------------------------------------------- the board
  Slide(kind="cover")
    .bar
    h1 The landing's themes, as built-ins?
    p Six themes written for the Arao landing, ported as candidate built-in themes, each next to the closest existing one. Recommended: adjust chalk, dusk and paper; drop harbor, night and orchard.
    p.muted.text-sm(data-ar-wrap-ok) Issue #134 · wear a theme with the bar at the top right, or #[kbd t] · #[kbd b] swaps a candidate with its closest built-in, on the same slide · slides 3 to 15: a real talk · 16 to 27: each candidate beside its closest built-in, then its recommendation · 28: what you decide

  Slide.tb-board(:footer="false" fit)
    h2 Six candidates, at a glance
    table.compact.text-sm
      thead
        tr
          th Theme
          th Closest
          th Recommendation
          th.num AA checks
          th.num Lowest
          th Why
      tbody
        tr(v-for="c in candidates" :key="c.name")
          td: b {{ c.name }}
          td {{ c.closest }}
          td: Badge(:tone="PICK_TONE[c.recommended]" look="solid") {{ c.recommended }}
          td.num {{ c.checks.filter((k) => !k.ok).length }} of 6 fail
          td.num {{ lowest(c) }}
          td(data-ar-wrap-ok) {{ c.summary }}
    p.muted.text-xs(data-ar-wrap-ok) Contrast: every text of the talk slides against the pixels behind it, WCAG 2, the lowest of each kind, rounded down (4.5:1 for text, 3:1 for large text: titles, figures, badges, callout titles), and every colour of the code theme. Measured the same way, carbon passes all six checks, meridian and folio all but one badge (a Stat's delta on a card, 2.9:1).

  //- ---------------------------------------------------------------- the talk: thirteen real slides
  Slide(kind="cover")
    .bar
    h1 Onboarding, rebuilt
    p.muted Product team · Q3 review · 12 December 2026

  Slide
    h2 Today
    Agenda

  Slide(kind="section")
    p.kicker Part 1
    h1 Why we changed it

  Slide
    p.kicker What we heard
    h2 Five interviews, one story
    h3 New users stalled before their first project
    ul
      li The wizard asked for twelve fields before anything worked
      li Half of them left at the #[span.highlight invite step]
      li Nobody found the sample project
      li Support answered the same three questions every day
    p.muted.text-sm From 42 sessions in September, recorded with consent.

  Slide(align="center")
    Quote(author="A new user, in her first week") I didn't know where to start, so I didn't start.

  Slide
    h2 Three months later
    .cols-3
      StatCard(value="68%" label="finish onboarding" delta="+21 pt") Week one
      StatCard(value="4 min" label="to a first project" delta="−11 min" good="down") Median
      StatCard(value="312" label="tickets a month" delta="+2%" good="down") Support

  Slide(kind="section")
    p.kicker Part 2
    h1 How it works

  Slide
    h2 One call to start
    Snippet(:code="code" lang="ts" name="start.ts" :highlights='{ "4-7": 2 }')

  Slide
    h2 What each plan gets
    table
      thead
        tr
          th Plan
          th.num Seats
          th Guided tour
          th Sample project
          th Live support
          th.num A month
      tbody
        tr(v-for="p in plans" :key="p.plan" :class="{ highlight: p.plan === 'Team' }")
          td {{ p.plan }}
          td.num {{ p.seats }}
          td(:class="p.guided") {{ p.guided === 'yes' ? 'Included' : '' }}
          td(:class="p.sample") {{ p.sample === 'yes' ? 'Included' : '' }}
          td(:class="p.support") {{ { yes: 'Included', partial: 'Office hours', no: 'None' }[p.support] }}
          td.num {{ p.price }}

  Slide
    h2 Before you ship
    .stack.gap-sm.text-sm
      Callout(type="note" title="Note") The old wizard stays reachable from settings until March.
      Callout(type="tip" title="Tip") Seed the sample project from the template: it takes a minute.
      Callout(type="important" title="Important") One flow for every plan, no exceptions.
      Callout(type="warning" title="Warning") Invites sent before the switch keep the old link.
      Callout(type="caution" title="Caution") Removing the wizard's tables cannot be undone.

  Slide
    h2 Where each step stands #[Badge(tone="accent" look="solid") Q3]
    .tb-badges.text-sm
      Table
        thead
          tr
            th Step
            th Owner
            th Status
        tbody
          tr(v-for="s in steps" :key="s.step")
            td {{ s.step }}
            td {{ s.owner }}
            td: Badge(:tone="s.tone" :look="s.look") {{ s.status }}
      .tb-tones
        div(v-for="t in tones" :key="t")
          Badge(:tone="t") {{ t }}
          Badge(:tone="t" look="solid") {{ t }}
          Badge(:tone="t" look="outlined") {{ t }}
          Badge(:tone="t" dot) {{ t }}

  Slide
    h2 Three plans, one flow
    .cols-3
      Card
        Icon(name="lucide:rocket" size="72")
        h3 Starter
        p.muted Three seats and the guided tour, free.
      Card(tone="accent")
        Badge(tone="accent" look="solid" pin) Most popular
        Icon(name="lucide:users" size="72")
        h3 Team
        p Twenty-five seats, the sample project and office hours.
      Card(look="outlined")
        Icon(name="lucide:building-2" size="72")
        h3 Business
        p.muted Live support, every day of the week.

  Slide(layout="split")
    h2 Where we go next
    div
      p A guided first week, then the product gets out of the way.
      ul
        li Tours per role, not per plan
        li The sample project in every language
        li Support's top three answers, in the product
    Img(file="cies.svg" alt="The Cíes islands at dusk" caption="Off-site, in the spring: the Cíes islands")

  //- ---------------------------------------------------------------- two slides per candidate
  template(v-for="c in candidates" :key="c.name")
    //- side by side: the candidate and its closest built-in, each worn by a miniature of two slides
    Slide.tb-sbs(:footer="false")
      h2.visually-hidden {{ c.name }} beside {{ c.closest }}
      .tb-sbs-cols
        div(v-for="(t, i) in [c.name, c.closest]" :key="t")
          p.tb-sbs-label
            b {{ t }}
            span.muted {{ i === 0 ? ' · candidate' : ' · closest built-in' }}
          ThemePane(:theme="t" :scale="SCALE" kind="cover")
            .bar
            h1 Onboarding, rebuilt
            p.muted Product team · Q3 review · 12 December 2026
          ThemePane(:theme="t" :scale="SCALE")
            template(#title)
              h2.ar-title Three months later
            .tb-mini
              div
                p Half of them left at the #[span.highlight invite step].
                .tb-mini-badges
                  Badge(tone="accent" look="solid") Q3
                  Badge(tone="success") Shipped
                  Badge(tone="warning" look="outlined") At risk
                  Badge(tone="danger" dot) Removed
                StatCard(value="68%" label="finish onboarding" delta="+21 pt") Week one
              Snippet(:code="miniCode" lang="ts" name="start.ts" fit)

    //- the recommendation: keep, adjust or drop, the one recommended pinned (Decided once the owner picks)
    Slide.tb-board.tb-verdict(:footer="false" fit)
      h2 {{ c.name }} #[span.muted.tb-line {{ c.line }}]
      .tb-verdict-body.text-sm
        .stack.gap-sm.text-xs
          Card(v-for="o in PICKS" :key="o" :tone="o === c.recommended ? 'accent' : undefined" :look="o === c.recommended ? 'soft' : 'outlined'")
            Badge(v-if="o === c.recommended" tone="accent" look="solid" pin) Recommended
            Badge(v-if="o === c.decided" tone="success" look="solid" pin="top-end") Decided
            h3 {{ o }}
            p(data-ar-wrap-ok) {{ c.options[o] }}
        div
          ul.tb-why
            li(v-for="w in c.why" :key="w" data-ar-wrap-ok) {{ w }}
          table.compact.tb-checks
            thead
              tr
                th Contrast, WCAG 2
                th.num Lowest
                th AA
            tbody
              tr(v-for="k in c.checks" :key="k.what")
                td(data-ar-wrap-ok) {{ k.what }}
                td.num {{ k.ratio }}
                td(:class="k.ok ? 'yes' : 'no'") {{ k.ok ? 'pass' : 'fail' }}

  Slide.tb-board(:footer="false")
    h2 What you decide
    ul.text-sm
      li(v-for="d in decisions" :key="d" data-ar-wrap-ok) {{ d }}
</template>

<script setup lang="ts">
import { ProgressBar, SlideNumber } from 'araojs'
import ThemeBar from './themes-board/ThemeBar.vue'
import ThemePane from './themes-board/ThemePane.vue'
import { candidates, decisions, PICKS, type Candidate, type Pick } from './themes-board/verdicts'
import { code, miniCode, plans, steps, tones } from './themes-board/talk'

const CANDIDATES = candidates.map((c) => c.name)
// the existing themes: the built-in ones, and the playground's own dark (the engine's former default look)
const EXISTING = ['meridian', 'base', 'aurora', 'carbon', 'folio', 'terminal', 'dark']
const themes = [...CANDIDATES, ...EXISTING]
// each candidate's closest built-in theme: what b swaps it with
const CLOSEST: Record<string, string> = Object.fromEntries(candidates.map((c) => [c.name, c.closest]))
const PICK_TONE: Record<Pick, string> = { keep: 'success', adjust: 'warning', drop: 'neutral' }
// a candidate's lowest contrast, of its six checks (its figure, rounded down)
const lowest = (c: Candidate) => Math.min(...c.checks.map((k) => parseFloat(k.ratio))).toFixed(1)
// the side by side miniatures: two columns of two, in the slide
const SCALE = 0.405
</script>

<style>
.tb-board { --ar-pad-y: 90px; }
.ar-slide kbd { font-family: var(--ar-font-mono); font-size: .85em; padding: 0 .3em; border: 2px solid color-mix(in srgb, currentColor 35%, transparent); border-radius: var(--ar-radius-sm); }
.tb-line { font-size: .5em; font-weight: 400; margin-inline-start: .4em; }
.tb-badges { display: grid; grid-template-columns: 1fr auto; gap: var(--ar-gap-md); align-items: start; }
.tb-tones { display: grid; grid-template-columns: repeat(4, auto); gap: .45em .6em; justify-items: start; }
.tb-tones > div { display: contents; }

/* the recommendation */
.tb-verdict-body { display: grid; grid-template-columns: 4fr 7fr; gap: var(--ar-gap-lg); align-items: start; }
.tb-verdict-body h3 { margin: 0 0 .2em; text-transform: capitalize; }
.tb-verdict-body .ar-card p { margin: 0; }
.tb-why { margin: 0 0 .8em; padding-inline-start: 1.1em; }
.tb-checks td.no { font-weight: 700; color: var(--ar-danger-color); }

/* side by side: the slide's own padding, smaller, so that four miniatures fit (at the top, room
   for the theme bar over the corner) */
.ar-slide.tb-sbs { padding: 58px 56px 26px; }
.tb-sbs-cols { display: grid; grid-template-columns: auto auto; justify-content: space-between; }
.tb-sbs-cols > div { display: flex; flex-direction: column; gap: 14px; }
.tb-sbs-label { margin: 0; font-size: 30px; line-height: 1.1; }
/* paper's and night's tighter headings reach every heading inside them, a miniature's too: put
   back in a miniature of another theme (one class and an attribute over theirs) */
.tb-pane:not([data-theme="paper"], [data-theme="night"]) :is(h1, h2, h3, .ar-title) { letter-spacing: normal; }
.tb-mini { display: grid; grid-template-columns: 1fr 1fr; gap: var(--ar-gap-lg); align-items: start; }
.tb-mini-badges { display: flex; flex-wrap: wrap; gap: .4em; margin: 0 0 1em; }
</style>
