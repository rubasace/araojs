<!-- The A/B board of issue #131, a component for a picture, a name and a line (src/components/
     Person.vue, a prototype; Person is the board's working name, decision 1 renames it): one
     slide per open decision, its options side by side, each labelled A, B or C and drawn in a
     real slide (person-board/Scene.vue: a speaker slide, a team in the grid layout, a row of
     partners, people and companies, a quote, a closing contact slide), with the pick and why under
     them; then the picks together, at full size. Decision 1 is a matrix instead: the names as
     rows, each written in the three places a deck uses it (drawn once above them, since a name
     draws nothing different), with what speaks for and against each. The theme: the bar at the
     top right, or t; every option is drawn again in it.
     Decided by the owner, and written so everywhere: every part is optional (a picture with no
     name is the picture alone: decision 3 has no slide), inline and logo are props, stacked is the
     default. The rule: a closed option of one component is a prop; a class only for a modifier
     that works on any element; values are tokens.
     The options are switched by what the board writes: Person's props, its board-only ones
     (fallback, company) too, and a stand-in below for an API that draws the same as another option
     (QuoteC, 5C). Nothing here is merged. -->
<template lang="pug">
Deck
  ProgressBar
  SlideNumber
  ThemeBar
  template(#footer)
    span Issue #131 · A/B board

  //- ---------------------------------------------------------------- cover and summary
  Slide(kind="cover")
    .bar
    h1 A picture, a name, a line: its decisions
    p.muted Issue #131 · each open option drawn in a real slide, with the pick and why · Person is the board's working name
    p.muted.text-sm The theme: the bar at the top right, or t. Every option is drawn again in it.

  Slide.pb-board(:footer="false")
    h2 The picks, at a glance
    table.compact.pb-summary
      thead
        tr
          th #
          th Decision
          th Options
          th Pick
      tbody
        tr(v-for="d in summary" :key="d.n")
          td {{ d.n }}
          td {{ d.what }}
          td.muted {{ d.options }}
          td
            Badge(v-if="d.decided" tone="success" look="solid") Decided
            Badge(v-else tone="accent" look="solid") {{ d.pick }}
            |  {{ d.short }}
    p.pb-note.pb-rule The rule, decided: a closed option of one component is a prop (inline, logo); a class only for a modifier that works on any element (.muted, .accent); values are tokens (--ar-person-size).

  //- ---------------------------------------------------------------- 1 · the name
  Slide.pb-board(:footer="false")
    h2 1 · Its name
    h3 Six names, each where a deck writes it. They all draw the same.
    .pb-names
      span
      .pb-ctx(v-for="(where, i) in places" :key="where")
        span.pb-ctx-label {{ where }}
        Scene(v-if="i === 0")
          Slide(layout="split" layout-columns="3fr 2fr")
            h2 Scaling the edge without a rewrite
            div
              p.kicker Keynote · 10:30 · Room 2
              p How we moved the risk checks of every payment to the edge in six months, and kept the monolith.
            .center
              Person(v-bind="card(ana)" style="--ar-person-size: 6em")
        Scene(v-else-if="i === 1")
          Slide(layout="grid" layout-columns="5")
            h2 Thanks to our partners
            Person(v-for="p in partners" :key="p.name" v-bind="card(p)" :logo="p.logo")
        Scene(v-else)
          Slide(align="center")
            Quote
              | {{ said }}
              template(#author)
                Person(inline v-bind="card(ana)")
      .pb-aside
        p Elsewhere: Persona (Fluent UI), User (HeroUI), AvatarItem (Atlassian), Card.Meta (Ant Design). An Avatar is the picture alone in MUI, Chakra, Radix, shadcn/ui.
        p No Arao or HTML tag taken; Img.avatar is an example class in Arao's docs.
        p Also weighed: Contact (an email), Persona (a person), User (no users in a deck).
      .pb-name-row(v-for="(c, i) in names" :key="c.name" :class="{ 'pb-picked-row': c.pick }")
        .pb-name
          span.pb-letter {{ 'ABCDEF'[i] }}
          b {{ c.name }}
          Badge(v-if="c.pick" tone="accent") Recommended
        pre.pb-code(v-for="(use, j) in uses" :key="j")
          template(v-for="(part, k) in use" :key="k")
            b.pb-tag(v-if="part === null") {{ c.name }}
            template(v-else) {{ part }}
        .pb-verdict
          ul.pros(aria-label="For")
            li {{ c.pro }}
          ul.cons(aria-label="Against")
            li {{ c.con }}
    p.pb-rec
      Badge(tone="accent" look="solid") Pick A
      span Avatar: the word one looks for, and a company has one. A picture alone is an Avatar as anywhere else; a name and a line add to it. Runner-up: Profile.

  //- ---------------------------------------------------------------- 1b · a company
  Slide.pb-board(:footer="false")
    h2 1b · A company
    h3 A logo for its picture; Northwind Traders has none.
    .pb-options(style="--pb-rows: 4; --pb-cols: 2; --pb-col-max: 640px")
      .pb-option
        .pb-head
          span.pb-letter A
          b As a person
          span.pb-sub round, the logo cropped
        Scene
          Slide(layout="grid" layout-columns="5")
            h2 Thanks to our partners
            Person(v-for="p in partners" :key="p.name" v-bind="card(p)")
        .pb-closeup
          Person(v-for="p in companies" :key="p.name" v-bind="card(p)")
        pre.pb-code {{ companyCode.a }}
      .pb-option.pb-picked
        .pb-head
          span.pb-letter B
          b logo
          span.pb-sub a prop
          Badge(tone="accent") Recommended
        Scene
          Slide(layout="grid" layout-columns="5")
            h2 Thanks to our partners
            Person(v-for="p in partners" :key="p.name" v-bind="card(p)" :logo="p.logo")
        .pb-closeup
          Person(logo v-for="p in companies" :key="p.name" v-bind="card(p)")
        pre.pb-code {{ companyCode.b }}
    p.pb-note The tile is 3:2: a wordmark in a square is small print. initials="…" where first + last word mislead (Acme Inc.).
    p.pb-rec
      Badge(tone="accent" look="solid") Pick B
      span A prop, as inline: the logo whole, and its initials, in a tile.

  //- ---------------------------------------------------------------- 2 · the fields
  Slide.pb-board(:footer="false")
    h2 2 · Its lines
    h3 Name and role, a third prop of its own, or anything more in its slot. A speaker slide.
    .pb-options(style="--pb-rows: 4")
      .pb-option
        .pb-head
          span.pb-letter A
          b name + role
          span.pb-sub the company inside the role
        Scene
          Slide(layout="split" layout-columns="3fr 2fr")
            h2 Scaling the edge without a rewrite
            div
              p.kicker Keynote · 10:30 · Room 2
              p How we moved the risk checks of every payment to the edge in six months, and kept the monolith.
            .center
              Person(v-bind="card(ana)" style="--ar-person-size: 6em")
        .pb-closeup
          Person(v-bind="card(ana)")
        pre.pb-code {{ fieldsCode.a }}
      .pb-option
        .pb-head
          span.pb-letter B
          b + company
          span.pb-sub a third prop, its own line
        Scene
          Slide(layout="split" layout-columns="3fr 2fr")
            h2 Scaling the edge without a rewrite
            div
              p.kicker Keynote · 10:30 · Room 2
              p How we moved the risk checks of every payment to the edge in six months, and kept the monolith.
            .center
              Person(:file="ana.file" :name="ana.name" role="Staff engineer" :company="ana.company" style="--ar-person-size: 6em")
        .pb-closeup
          Person(:file="ana.file" :name="ana.name" role="Staff engineer" :company="ana.company")
        pre.pb-code {{ fieldsCode.b }}
      .pb-option.pb-picked
        .pb-head
          span.pb-letter C
          b + its slot
          Badge(tone="accent") Recommended
        Scene
          Slide(layout="split" layout-columns="3fr 2fr")
            h2 Scaling the edge without a rewrite
            div
              p.kicker Keynote · 10:30 · Room 2
              p How we moved the risk checks of every payment to the edge in six months, and kept the monolith.
            .center
              Person(v-bind="card(ana)" style="--ar-person-size: 6em") {{ ana.handle }} · ana.dev
        .pb-closeup
          Person(v-bind="card(ana)") {{ ana.handle }} · ana.dev
        pre.pb-code {{ fieldsCode.c }}
    p.pb-rec
      Badge(tone="accent" look="solid") Pick C
      span Two props keep every team slide at two lines, and the slot takes a handle or a link on the slide that needs one, with no third prop to learn.

  //- ---------------------------------------------------------------- 4 · the fallback
  Slide.pb-board(:footer="false")
    h2 4 · No picture: what stands in its place
    h3 A team of six in the grid layout. Luis and Marta have no picture.
    .pb-options(style="--pb-rows: 2")
      .pb-option
        .pb-head
          span.pb-letter A
          b No initials
          span.pb-sub a neutral silhouette
        Scene
          Slide(layout="grid")
            h2 The platform team
            Person(v-for="p in team6" :key="p.name" v-bind="card(p)" fallback="none")
      .pb-option
        .pb-head
          span.pb-letter B
          b Initials, accent
          span.pb-sub on the accent colour
        Scene
          Slide(layout="grid")
            h2 The platform team
            Person(v-for="p in team6" :key="p.name" v-bind="card(p)" fallback="accent")
      .pb-option.pb-picked
        .pb-head
          span.pb-letter C
          b Initials, a tone
          Badge(tone="accent") Recommended
        Scene
          Slide(layout="grid")
            h2 The platform team
            Person(v-for="p in team6" :key="p.name" v-bind="card(p)" fallback="tone")
    .pb-closeups
      .pb-closeup(v-for="f in ['none', 'accent', 'tone']" :key="f")
        Person(inline v-bind="card(luis)" :fallback="f")
        Person(inline v-bind="card(marta)" :fallback="f" :tone="f === 'tone' ? 'info' : 'neutral'")
    p.pb-note Close-ups of Luis and Marta, who have no picture. In C, Marta wears tone="info": any of the palette's six.
    p.pb-rec
      Badge(tone="accent" look="solid") Pick C
      span Initials in the neutral tone (tone="…" for another) keep a missing photo as quiet as a photo, where on the accent the two people without one become the loudest thing on the slide.

  //- ---------------------------------------------------------------- 5 · the quote's author
  Slide.pb-board(:footer="false")
    h2 5 · A quote's author
    h3 Text as today, a Person in an author template, or Quote's own props. B and C draw the same.
    .pb-options(style="--pb-rows: 3")
      .pb-option
        .pb-head
          span.pb-letter A
          b Text
          span.pb-sub out of scope
        Scene
          Slide(align="center")
            Quote(author="Ana García, Staff engineer at Acme") {{ said }}
        pre.pb-code {{ quoteCode.a }}
      .pb-option.pb-picked
        .pb-head
          span.pb-letter B
          b template(#author)
          Badge(tone="accent") Recommended
        Scene
          Slide(align="center")
            Quote
              | {{ said }}
              template(#author)
                Person(inline v-bind="card(ana)")
        pre.pb-code {{ quoteCode.b }}
      .pb-option
        .pb-head
          span.pb-letter C
          b Quote's props
          span.pb-sub author-file, author-role
        Scene
          Slide(align="center")
            QuoteC(:author="ana.name" :author-role="ana.role" :author-file="ana.file") {{ said }}
        pre.pb-code {{ quoteCode.c }}
    p.pb-rec
      Badge(tone="accent" look="solid") Pick B
      span An author template, as Img has for its caption, lets any Person stand there without Quote copying its props, and the plain author stays as it is.

  //- ---------------------------------------------------------------- 6 · the arrangement
  Slide.pb-board(:footer="false")
    h2 6 · Stacked or inline: which one is the default
    h3 What a slide gets with nothing written. The other is a prop.
    .pb-matrix
      span
      .pb-col Team, grid layout
      .pb-col Closing contact slide
      .pb-head.pb-row.pb-picked-row
        span.pb-letter A
        .pb-row-text
          b Stacked
          .pb-sub inline, a prop, to opt in
          Badge(tone="success") Decided
      Scene
        Slide(layout="grid")
          h2 The platform team
          Person(v-for="p in team4" :key="p.name" v-bind="card(p)")
      Scene
        Slide(align="center")
          h2 Questions? Talk to us
          .row.pb-mid.pb-gap
            Person(v-for="p in contacts" :key="p.name" v-bind="card(p)") {{ p.email }}
      .pb-head.pb-row
        span.pb-letter B
        .pb-row-text
          b Inline
          .pb-sub stacked, a prop, to opt in
      Scene
        Slide(layout="grid")
          h2 The platform team
          Person(inline v-for="p in team4" :key="p.name" v-bind="card(p)")
      Scene
        Slide(align="center")
          h2 Questions? Talk to us
          .row.pb-mid.pb-gap
            Person(inline v-for="p in contacts" :key="p.name" v-bind="card(p)") {{ p.email }}
    p.pb-rec
      Badge(tone="success" look="solid") Decided · A
      span Stacked by default, as the grid's blocks already are, and inline where a person sits beside text: a speaker, a contact, a quote's author.

  //- ---------------------------------------------------------------- the picks, at full size
  Slide(kind="section")
    p.kicker The picks together
    h1 At full size
    p Avatar · every part optional · stacked; inline and logo, props · name + role + slot · initials in a tone · Quote's author template

  Slide(layout="split" layout-columns="3fr 2fr")
    h2 Scaling the edge without a rewrite
    div
      p.kicker Keynote · 10:30 · Room 2
      p How we moved the risk checks of every payment to the edge in six months, and kept the monolith.
      p.muted 40 minutes · with time for questions
    .center
      Person(v-bind="card(ana)" style="--ar-person-size: 6em") {{ ana.handle }} · ana.dev

  Slide(layout="grid")
    h2 The platform team
    Person(v-for="p in team6" :key="p.name" v-bind="card(p)")

  Slide(layout="grid" layout-columns="5")
    h2 Thanks to our partners
    Person(v-for="p in partners" :key="p.name" v-bind="card(p)" :logo="p.logo")

  Slide(align="center")
    Quote
      | {{ said }}
      template(#author)
        Person(inline v-bind="card(ana)")

  Slide(align="center")
    h2 Questions? Talk to us
    .row.pb-mid.pb-gap
      Person(inline v-for="p in contacts" :key="p.name" v-bind="card(p)") {{ p.email }}

  Slide(align="center")
    h2 Thank you
    p.muted Built by the platform team
    .row.pb-mid
      Person(v-for="p in team6" :key="p.name" :file="p.file")
</template>

<script setup>
import { h } from 'vue'
import { ProgressBar, Quote, SlideNumber } from 'araojs'
import Person from '../../../src/components/Person.vue'
import Scene from './person-board/Scene.vue'
import ThemeBar from './person-board/ThemeBar.vue'
import { ana, card, companies, contacts, luis, marta, partners, team4, team6 } from './person-board/people'

const said = 'We stopped arguing about who broke the deploy, and started asking how fast we noticed.'

// a stand-in for an option whose API differs and whose drawing does not: 5C, Quote's own author
// props (drawn as 5B)
const QuoteC = (props, { slots }) => h(Quote, null, {
  default: () => slots.default?.(),
  author: () => h(Person, { inline: true, file: props.authorFile, name: props.author, role: props.authorRole }),
})
QuoteC.props = ['author', 'authorRole', 'authorFile']

const summary = [
  { n: 1, what: 'Its name', options: 'A\u00a0Avatar · B\u00a0Profile · C\u00a0Identity · D\u00a0Entity · E\u00a0Byline · F\u00a0Who', pick: 'A', short: 'Avatar: what one looks for, a company too' },
  { n: '1b', what: 'A company', options: 'A as a person · B logo', pick: 'B', short: 'logo, a prop: the logo whole, in a tile' },
  { n: 2, what: 'Its lines', options: 'A name + role · B + company · C + slot', pick: 'C', short: 'two props, more in the slot' },
  { n: 3, what: 'The picture alone', options: 'Img rounded · .picture-only · its own component', decided: true, short: 'no variant: a picture with no name' },
  { n: 4, what: 'No picture', options: 'A silhouette · B initials, accent · C initials, a tone', pick: 'C', short: 'neutral by default, tone="…"' },
  { n: 5, what: "A quote's author", options: 'A text · B template(#author) · C Quote props', pick: 'B', short: 'a template, as Img\'s caption' },
  { n: 6, what: 'The default arrangement', options: 'A stacked · B inline', decided: true, short: 'stacked; inline, a prop' },
]

// 1: the three places a name is written (each drawn once: a name draws nothing different), and
// each place as a deck writes it, null where the name goes
const places = ['A speaker', 'People and companies', "A quote's author"]
const uses = [
  ['h2 Scaling the edge\n', null, '(name="Ana García" …)'],
  [null, '(name="Ana García" …)\n', null, '(logo name="Acme" …)'],
  ['template(#author)\n  ', null, '(inline name="Ana García")'],
]
const names = [
  { name: 'Avatar', pick: true, pro: 'Familiar; a company has one too', con: 'Elsewhere a name is only initials' },
  { name: 'Profile', pro: 'Fits a person and a company', con: 'Promises a page, a bio' },
  { name: 'Identity', pro: 'Fits a person and a brand', con: 'Abstract; reads as login' },
  { name: 'Entity', pro: 'Fits anything at all', con: 'Jargon; HTML has &amp; entities' },
  { name: 'Byline', pro: "A speaker's or a quote's credit", con: 'A sponsor has no byline' },
  { name: 'Who', pro: 'Short; fits anyone', con: 'A pronoun: hard to search' },
]

// 1b
const companyCode = {
  a: `Person(file="logos/acme.svg"
  name="Acme" role="Venue partner")`,
  b: `Person(logo file="logos/acme.svg"
  name="Acme" role="Venue partner")`,
}

const fieldsCode = {
  a: `Person(… role="Staff engineer · Acme")`,
  b: `Person(… role="Staff engineer" company="Acme")`,
  c: `Person(… role="Staff engineer · Acme")
  | @anagarcia · ana.dev`,
}

const quoteCode = {
  a: `Quote(author="Ana García, Staff engineer…")
  | We stopped arguing about…`,
  b: `Quote We stopped arguing about…
  template(#author)
    Person(inline file="people/ana.svg"
      name="Ana García"
      role="Staff engineer · Acme")`,
  c: `Quote(author="Ana García"
  author-role="Staff engineer · Acme"
  author-file="people/ana.svg")
  | We stopped arguing about…`,
}
</script>

<style>
/* The board's own look, around the options (never inside a Scene: what is set here on an element
   that holds one would reach its slide, so the options' boxes set nothing that is inherited) */
.ar-slide.pb-board { padding: 48px 72px 56px; }
.ar-slide.pb-board > .ar-header { margin-bottom: 24px; }
.ar-slide.pb-board .ar-subtitle { font-size: 32px; }
/* the options side by side, their parts in rows shared across them (subgrid: a head that wraps in
   one moves the scene of every one), --pb-rows of them */
.pb-options { display: grid; grid-template-columns: repeat(var(--pb-cols, 3), minmax(0, var(--pb-col-max, 1fr))); justify-content: center; column-gap: 36px; row-gap: 12px; align-items: start; }
.pb-option {
  display: grid; grid-row: span var(--pb-rows, 2); grid-template-rows: subgrid; align-content: start; min-width: 0;
  padding: 14px; border-radius: 16px;
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ar-fg-color) 14%, transparent);
}
.pb-option.pb-picked {
  box-shadow: inset 0 0 0 4px var(--ar-accent-color);
  background: color-mix(in srgb, var(--ar-accent-color) 7%, transparent);
}
.pb-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; font-size: 26px; line-height: 1.2; }
.pb-letter {
  flex: none; display: grid; place-items: center; width: 1.7em; height: 1.7em;
  border-radius: 10px; font-weight: 800;
  background: var(--ar-fg-color); color: var(--ar-bg-color);
}
.pb-picked .pb-letter, .pb-picked-row .pb-letter { background: var(--ar-accent-color); color: var(--ar-accent-foreground); }
.pb-sub { color: var(--ar-muted-color); font-size: .85em; }
.pb-scene { border-radius: 8px; overflow: hidden; box-shadow: 0 0 0 1px color-mix(in srgb, var(--ar-fg-color) 22%, transparent), 0 6px 18px rgb(0 0 0 / .12); }
.pb-code {
  margin: 0; padding: 10px 14px; border-radius: 10px; overflow: hidden;
  font: 16px/1.45 var(--ar-font-mono); white-space: pre;
  background: color-mix(in srgb, var(--ar-fg-color) 7%, transparent);
}
.pb-option > .pb-closeup { justify-content: center; padding: 6px 0; }
.pb-rec { display: flex; align-items: baseline; gap: 18px; margin: auto 0 0; padding-top: 18px; font-size: 27px; line-height: 1.3; }
.pb-rec .ar-badge { flex: none; }

/* 1: the names as rows, the three places as columns (each drawn once, at the top), then for and
   against; a row is a subgrid of the columns, so that the picked one has a box */
.pb-names { display: grid; grid-template-columns: 200px repeat(3, minmax(0, 1fr)) 440px; column-gap: 18px; row-gap: 6px; align-items: center; }
.pb-ctx { display: flex; flex-direction: column; align-items: center; gap: 6px; align-self: end; margin-bottom: 6px; }
.pb-ctx > .pb-scene { width: 300px; }
.pb-ctx-label { font-size: 22px; line-height: 1.2; color: var(--ar-muted-color); text-align: center; }
.pb-aside { align-self: end; margin-bottom: 6px; font-size: 17px; line-height: 1.3; color: var(--ar-muted-color); }
.pb-aside p { margin: 0 0 6px; }
.pb-aside p:last-child { margin: 0; }
.pb-name-row {
  grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; align-items: center;
  padding: 6px 0; border-radius: 12px;
}
.pb-name-row.pb-picked-row { box-shadow: inset 0 0 0 3px var(--ar-accent-color); background: color-mix(in srgb, var(--ar-accent-color) 7%, transparent); }
.pb-name { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px; padding-inline-start: 8px; font-size: 26px; line-height: 1.2; }
.pb-names .pb-code { font-size: 15px; padding: 8px 12px; }
.pb-tag { color: var(--ar-accent-color); font-weight: 700; }
.pb-verdict { padding-inline-end: 10px; font-size: 18px; line-height: 1.3; }
.pb-verdict :is(ul, li) { margin: 0; }

/* 4: close-ups of the two without a picture, under each option */
.pb-closeups { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 36px; margin-top: 18px; }
.pb-closeup { display: flex; justify-content: space-around; gap: 16px; font-size: 24px; }
.pb-option > .pb-closeup .ar-person { --ar-person-size: 3em; }
.pb-note { margin: 10px 0 0; font-size: 22px; color: var(--ar-muted-color); }

/* 6: a matrix, the options as rows, the contexts as columns */
.pb-matrix { display: grid; grid-template-columns: 300px minmax(0, 560px) minmax(0, 560px); gap: 22px 32px; align-items: center; justify-content: start; }
.pb-col { font-size: 24px; color: var(--ar-muted-color); text-align: center; }
.pb-row { align-self: center; align-items: flex-start; }
.pb-row-text { display: flex; flex-direction: column; align-items: start; gap: 6px; }

/* the summary */
.pb-summary { font-size: 30px; }
.pb-summary td:first-child { font-weight: 700; }
.pb-note.pb-rule { margin-top: 28px; font-size: 26px; line-height: 1.35; }

/* inside the options' slides, what a deck would write itself: a wider row */
.pb-gap { gap: 2.5em; }
.pb-mid { justify-content: center; }
</style>
