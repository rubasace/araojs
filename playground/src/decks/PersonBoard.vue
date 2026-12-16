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
     name is the picture alone, named for a screen reader by alt: decision 3), inline and logo are
     props, stacked is the default; a dark logo on a dark theme is the author's to avoid. The rule: a closed option of one component is a prop; a class only for a modifier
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
    .cols-4.pb-summary
      Card(v-for="d in summary" :key="d.n" :class="d.decided ? 'pb-decided' : 'pb-picked'")
        Badge(:tone="d.decided ? 'success' : 'accent'" pin="top-end") {{ d.decided ? 'Decided' : 'Recommended' }}
        h3 {{ d.n }} · {{ d.what }}
        p.pb-sum-pick #[b {{ d.pick }}]: {{ d.short }}
        p.pb-sum-options {{ d.options }}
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
      .pb-name-row(v-for="(c, i) in names" :key="c.name" :class="{ 'pb-picked-row': c.pick, elevated: c.pick }")
        .pb-name
          span.pb-letter {{ 'ABCDEF'[i] }}
          b {{ c.name }}
          Badge(v-if="c.pick" tone="accent" pin="top-end") Recommended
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
      Badge(tone="accent" look="solid") A
      span Avatar: the word one looks for, and a company has one. A picture alone is an Avatar as anywhere else; a name and a line add to it. Runner-up: Profile.

  //- ---------------------------------------------------------------- 1b · a company
  Slide.pb-board(:footer="false")
    h2 1b · A company
    h3 A logo for its picture; Northwind Traders has none.
    .pb-options(style="--pb-rows: 4; --pb-cols: 2; --pb-col-max: 620px")
      .pb-option.elevated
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
      .pb-option.pb-picked.elevated
        .pb-head
          span.pb-letter B
          b logo
          span.pb-sub a prop
          Badge(tone="accent" pin="top-end") Recommended
        Scene
          Slide(layout="grid" layout-columns="5")
            h2 Thanks to our partners
            Person(v-for="p in partners" :key="p.name" v-bind="card(p)" :logo="p.logo")
        .pb-closeup
          Person(logo v-for="p in companies" :key="p.name" v-bind="card(p)")
        pre.pb-code {{ companyCode.b }}
    p.pb-note The tile is 3:2: a wordmark in a square is small print. initials="…" where first + last word mislead (Acme Inc.).
    p.pb-note A dark logo on a dark theme: the author picks a theme or a logo that reads on it; nothing is added for it.
    p.pb-rec
      Badge(tone="accent" look="solid") B
      span A prop, as inline: the logo whole, and its initials, in a tile.

  //- ---------------------------------------------------------------- 2 · the fields
  Slide.pb-board(:footer="false")
    h2 2 · Its lines
    h3 Name and role, a third prop of its own, or anything more in its slot. A speaker slide.
    .pb-options(style="--pb-rows: 4")
      .pb-option.elevated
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
      .pb-option.elevated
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
      .pb-option.pb-picked.elevated
        .pb-head
          span.pb-letter C
          b + its slot
          span.pb-sub anything more, a line of its own
          Badge(tone="accent" pin="top-end") Recommended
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
      Badge(tone="accent" look="solid") C
      span Two props keep every team slide at two lines, and the slot takes a handle or a link on the slide that needs one, with no third prop to learn.

  //- ---------------------------------------------------------------- 3 · the picture alone, named
  Slide.pb-board(:footer="false")
    h2 3 · The picture alone: who it is
    h3 No name: alt says who it is. Neither: decoration, and the lint asks.
    .pb-options(style="--pb-rows: 4; --pb-cols: 2; --pb-col-max: 640px")
      .pb-option.pb-decided.elevated
        .pb-head
          span.pb-letter A
          b With alt
          span.pb-sub each face read as its name
          Badge(tone="success" pin="top-end") Decided
        Scene
          Slide(align="center")
            h2 Thank you
            p.muted Built by the platform team
            .row.pb-mid
              Person(v-for="p in team6" :key="p.name" :file="p.file" :alt="p.name")
        pre.pb-code {{ namedCode.a }}
        p.pb-said A screen reader: "Ana García, image", "Ben Okafor, image"… Luis and Marta, with no photo, keep their names.
      .pb-option.elevated
        .pb-head
          span.pb-letter B
          b Without
          span.pb-sub decoration, and the dev lint says so
        Scene
          Slide(align="center")
            h2 Thank you
            p.muted Built by the platform team
            .row.pb-mid
              Person(v-for="p in team6" :key="p.name" :file="p.file")
        pre.pb-code {{ namedCode.b }}
        pre.pb-code.pb-warn {{ namedWarning }}
    p.pb-note With a name, the name is the picture's alt. alt="" says a picture is decoration: read past, and no warning.
    p.pb-rec
      Badge(tone="success" look="solid") A
      span alt names a picture alone; with nothing said, it is decoration, and the lint asks in development.

  //- ---------------------------------------------------------------- 4 · the fallback
  Slide.pb-board(:footer="false")
    h2 4 · No picture: what stands in its place
    h3 A team of six in the grid layout. Luis and Marta have no picture.
    .pb-options(style="--pb-rows: 2")
      .pb-option.elevated
        .pb-head
          span.pb-letter A
          b No initials
          span.pb-sub a neutral silhouette
        Scene
          Slide(layout="grid")
            h2 The platform team
            Person(v-for="p in team6" :key="p.name" v-bind="card(p)" fallback="none")
      .pb-option.elevated
        .pb-head
          span.pb-letter B
          b Initials, accent
          span.pb-sub on the accent colour
        Scene
          Slide(layout="grid")
            h2 The platform team
            Person(v-for="p in team6" :key="p.name" v-bind="card(p)" fallback="accent")
      .pb-option.pb-decided.elevated
        .pb-head
          span.pb-letter C
          b Initials, a tone
          Badge(tone="success" pin="top-end") Decided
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
      Badge(tone="success" look="solid") C
      span Initials in the neutral tone (tone="…" for another) keep a missing photo as quiet as a photo, where on the accent the two people without one become the loudest thing on the slide.

  //- ---------------------------------------------------------------- 5 · the quote's author
  Slide.pb-board(:footer="false")
    h2 5 · A quote's author
    h3 Text as today, a Person in an author template, or Quote's own props. B and C draw the same.
    .pb-options(style="--pb-rows: 3")
      .pb-option.elevated
        .pb-head
          span.pb-letter A
          b Text
          span.pb-sub out of scope
        Scene
          Slide(align="center")
            Quote(author="Ana García, Staff engineer at Acme") {{ said }}
        pre.pb-code {{ quoteCode.a }}
      .pb-option.pb-picked.elevated
        .pb-head
          span.pb-letter B
          b template(#author)
          Badge(tone="accent" pin="top-end") Recommended
        Scene
          Slide(align="center")
            Quote
              | {{ said }}
              template(#author)
                Person(inline v-bind="card(ana)")
        pre.pb-code {{ quoteCode.b }}
      .pb-option.elevated
        .pb-head
          span.pb-letter C
          b Quote's props
          span.pb-sub author-file, author-role
        Scene
          Slide(align="center")
            QuoteC(:author="ana.name" :author-role="ana.role" :author-file="ana.file") {{ said }}
        pre.pb-code {{ quoteCode.c }}
    p.pb-rec
      Badge(tone="accent" look="solid") B
      span An author template, as Img has for its caption, lets any Person stand there without Quote copying its props, and the plain author stays as it is.

  //- ---------------------------------------------------------------- 6 · the arrangement
  Slide.pb-board(:footer="false")
    h2 6 · Stacked or inline: which one is the default
    h3 What a slide gets with nothing written. The other is a prop.
    .pb-matrix
      span
      .pb-col Team, grid layout
      .pb-col Closing contact slide
      .pb-mrow.pb-decided.elevated
        .pb-head.pb-row
          span.pb-letter A
          .pb-row-text
            b Stacked
            .pb-sub inline, a prop, to opt in
          Badge(tone="success" pin="top-end") Decided
        Scene
          Slide(layout="grid")
            h2 The platform team
            Person(v-for="p in team4" :key="p.name" v-bind="card(p)")
        Scene
          Slide(align="center")
            h2 Questions? Talk to us
            .row.pb-mid.pb-gap
              Person(v-for="p in contacts" :key="p.name" v-bind="card(p)") {{ p.email }}
      .pb-mrow.elevated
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
      Badge(tone="success" look="solid") A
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
      Person(v-for="p in team6" :key="p.name" :file="p.file" :alt="p.name")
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
  { n: 1, what: 'Its name', pick: 'A Avatar', short: 'what one looks for; a company has one too', options: 'Also: Profile · Identity · Entity · Byline · Who' },
  { n: '1b', what: 'A company', pick: 'B logo', short: 'a prop: the logo whole, its initials, in a 3:2 tile; a dark logo on a dark theme is the author\'s', options: 'Also: A round, as a person' },
  { n: 2, what: 'Its lines', pick: 'C + slot', short: 'name and role, more in the slot', options: 'Also: A name + role · B + company' },
  { n: 3, what: 'The picture alone', decided: true, pick: 'No variant', short: 'alt says who it is, else the name; neither: decoration, and the lint asks', options: 'Not: Img rounded · .picture-only · its own component' },
  { n: 4, what: 'No picture', decided: true, pick: 'C initials, a tone', short: 'neutral by default, tone="…" for another', options: 'Not: A silhouette · B initials, accent' },
  { n: 5, what: "A quote's author", pick: 'B template(#author)', short: "as Img's caption", options: 'Also: A text · C Quote props' },
  { n: 6, what: 'The default arrangement', decided: true, pick: 'A stacked', short: 'inline, a prop, where it sits beside text', options: 'Not: B inline by default' },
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

// 3
const namedCode = {
  a: `Person(file="people/ana.svg" alt="Ana García")`,
  b: `Person(file="people/ana.svg")`,
}
// what the console says for B (the board's own slide 6 says it, live, in development)
const namedWarning = `[arao] picture: deck "PersonBoard", slide 6 "3 · The picture alone: who it is": 6 pictures in the body (div.ar-person) have no name and no alt: a screen reader passes them by, as decoration (give each alt="…", who it is, or alt="" where it is decoration).`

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
/* an option's card: a surface (.elevated in the markup: its shadow, and the box its pinned badge
   sits on), its edge an outline; recommended in the accent, decided in the success tone */
.pb-option {
  display: grid; grid-row: span var(--pb-rows, 2); grid-template-rows: subgrid; align-content: start; min-width: 0;
  padding: 14px; border-radius: 16px;
  background: color-mix(in srgb, var(--ar-fg-color) 3%, var(--ar-bg-color));
  outline: 2px solid color-mix(in srgb, var(--ar-fg-color) 14%, transparent); outline-offset: -2px;
}
:is(.pb-option, .pb-mrow).pb-picked, .pb-name-row.pb-picked-row {
  outline: 4px solid var(--ar-accent-color); outline-offset: -4px;
  background: color-mix(in srgb, var(--ar-accent-color) 7%, var(--ar-bg-color));
}
:is(.pb-option, .pb-mrow).pb-decided {
  outline: 4px solid var(--ar-success-color); outline-offset: -4px;
  background: color-mix(in srgb, var(--ar-success-color) 7%, var(--ar-bg-color));
}
.pb-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; font-size: 26px; line-height: 1.2; }
.pb-letter {
  flex: none; display: grid; place-items: center; width: 1.7em; height: 1.7em;
  border-radius: 10px; font-weight: 800;
  background: var(--ar-fg-color); color: var(--ar-bg-color);
}
.pb-picked .pb-letter, .pb-picked-row .pb-letter { background: var(--ar-accent-color); color: var(--ar-accent-foreground); }
.pb-decided .pb-letter { background: var(--ar-success-color); color: var(--ar-bg-color); }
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
/* the picked row: its badge at the verdict's end, at the size of the row's small print, room above
   and under it, so that it sits on the edge and over none of the words around it */
.pb-name-row.pb-picked-row { --ar-badge-size: 18px; padding-block: 18px 8px; margin-block-start: 12px; }
.pb-name { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px; padding-inline-start: 8px; font-size: 26px; line-height: 1.2; }
.pb-names .pb-code { font-size: 15px; padding: 8px 12px; }
.pb-tag { color: var(--ar-accent-color); font-weight: 700; }
.pb-verdict { padding-inline-end: 10px; font-size: 18px; line-height: 1.3; }
.pb-verdict :is(ul, li) { margin: 0; }

/* 3: what a screen reader says, and the console's warning */
.pb-said { margin: 0; font-size: 20px; line-height: 1.35; color: var(--ar-muted-color); }
.pb-code.pb-warn { white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ar-warning-color); background: color-mix(in srgb, var(--ar-warning-color) 10%, transparent); }

/* 4: close-ups of the two without a picture, under each option */
.pb-closeups { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 36px; margin-top: 18px; }
.pb-closeup { display: flex; justify-content: space-around; gap: 16px; font-size: 24px; }
.pb-option > .pb-closeup .ar-person { --ar-person-size: 3em; }
.pb-note { margin: 10px 0 0; font-size: 22px; color: var(--ar-muted-color); }

/* 6: a matrix, the options as rows, the contexts as columns */
.pb-matrix { display: grid; grid-template-columns: 300px minmax(0, 530px) minmax(0, 530px); gap: 22px 32px; align-items: center; justify-content: start; }
.pb-col { font-size: 24px; color: var(--ar-muted-color); text-align: center; }
.pb-row { align-self: center; align-items: flex-start; }
.pb-mrow {
  grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; align-items: center;
  padding: 14px; border-radius: 16px;
  background: color-mix(in srgb, var(--ar-fg-color) 3%, var(--ar-bg-color));
  outline: 2px solid color-mix(in srgb, var(--ar-fg-color) 14%, transparent); outline-offset: -2px;
}
.pb-row-text { display: flex; flex-direction: column; align-items: start; gap: 6px; }

/* the summary: a card per decision, its status pinned on its corner, its edge in the status's tone */
.pb-summary { font-size: 24px; line-height: 1.3; }
.ar-slide .pb-summary.cols-4 { gap: 40px 28px; }
.pb-summary .ar-card.pb-picked { --ar-card-border: 3px solid var(--ar-accent-color); }
.pb-summary .ar-card.pb-decided { --ar-card-border: 3px solid var(--ar-success-color); }
.pb-summary h3 { margin: 0 0 .4em; font-size: 28px; }
.pb-summary p { margin: 0 0 .4em; }
.pb-sum-options { color: var(--ar-muted-color); font-size: 20px; }
.pb-note.pb-rule { margin-top: 28px; font-size: 26px; line-height: 1.35; }

/* inside the options' slides, what a deck would write itself: a wider row */
.pb-gap { gap: 2.5em; }
.pb-mid { justify-content: center; }
</style>
