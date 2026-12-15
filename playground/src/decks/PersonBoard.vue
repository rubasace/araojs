<!-- The A/B board of issue #131, a Person component (src/components/Person.vue, a prototype):
     one slide per open decision, its options side by side, each labelled A, B or C and drawn in a
     real slide (person-board/Scene.vue: a speaker slide, a team in the grid layout, a quote, a
     closing contact slide), with the pick and why under them; then the picks together, at full
     size. The theme: the bar at the top right, or t; every option is drawn again in it.
     The options are switched by what the board writes: Person's board-only props (fallback,
     company) and classes (.inline, .picture-only), and two stand-ins below for APIs that
     draw the same as another option (Avatar, 3C; QuoteC, 5C). Nothing here is merged. -->
<template lang="pug">
Deck
  ProgressBar
  SlideNumber
  ThemeBar
  template(#footer)
    span Person · issue #131 · A/B board

  //- ---------------------------------------------------------------- cover and summary
  Slide(kind="cover")
    .bar
    h1 Person: six decisions
    p.muted Issue #131 · each option drawn in a real slide, with the pick and why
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
          td #[Badge(tone="accent" look="solid") {{ d.pick }}] {{ d.short }}

  //- ---------------------------------------------------------------- 1 · the name
  Slide.pb-board(:footer="false")
    h2 1 · Its name
    h3 Person, Avatar or Profile: the same slides, written with each. They draw the same.
    .pb-options(style="--pb-rows: 2")
      .pb-option.pb-picked
        .pb-head
          span.pb-letter A
          b Person
          Badge(tone="accent") Recommended
        pre.pb-code {{ nameCode('Person') }}
      .pb-option
        .pb-head
          span.pb-letter B
          b Avatar
        pre.pb-code {{ nameCode('Avatar') }}
      .pb-option
        .pb-head
          span.pb-letter C
          b Profile
        pre.pb-code {{ nameCode('Profile') }}
    p.pb-rec
      Badge(tone="accent" look="solid") Pick A
      span Person, because in MUI, Chakra, Radix and shadcn/ui an Avatar is the round picture alone, and a Profile reads as a page, not a name with a face.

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

  //- ---------------------------------------------------------------- 3 · the picture alone
  Slide.pb-board(:footer="false")
    h2 3 · The picture alone
    h3 A closing slide with a row of faces. Luis and Marta have no picture.
    .pb-options(style="--pb-rows: 3")
      .pb-option
        .pb-head
          span.pb-letter A
          b Img, rounded
          span.pb-sub as today
        Scene
          Slide(align="center")
            h2 Thank you
            p.muted Built by the platform team
            .row.pb-mid
              Img.pb-face(v-for="p in team6" :key="p.name" :file="pictureOf(p)" rounded="full" fit="cover" :alt="p.name")
        pre.pb-code {{ aloneCode.a }}
      .pb-option.pb-picked
        .pb-head
          span.pb-letter B
          b Person.picture-only
          Badge(tone="accent") Recommended
        Scene
          Slide(align="center")
            h2 Thank you
            p.muted Built by the platform team
            .row.pb-mid
              Person.picture-only(v-for="p in team6" :key="p.name" v-bind="card(p)")
        pre.pb-code {{ aloneCode.b }}
      .pb-option
        .pb-head
          span.pb-letter C
          b Avatar
          span.pb-sub a component of its own
        Scene
          Slide(align="center")
            h2 Thank you
            p.muted Built by the platform team
            .row.pb-mid
              Avatar(v-for="p in team6" :key="p.name" :file="p.file" :name="p.name")
        pre.pb-code {{ aloneCode.c }}
    p.pb-rec
      Badge(tone="accent" look="solid") Pick B
      span A face alone is still a person (initials where the photo is missing, the name read aloud), and a modifier class gives it without a second component that would half repeat the first.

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
        Person.inline(v-bind="card(luis)" :fallback="f")
        Person.inline(v-bind="card(marta)" :fallback="f" :tone="f === 'tone' ? 'info' : 'neutral'")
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
                Person.inline(v-bind="card(ana)")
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
    h3 What a slide gets with no class written. The other is a modifier class.
    .pb-matrix
      span
      .pb-col Team, grid layout
      .pb-col Closing contact slide
      .pb-head.pb-row.pb-picked-row
        span.pb-letter A
        .pb-row-text
          b Stacked
          .pb-sub .inline to opt in
          Badge(tone="accent") Recommended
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
          .pb-sub .stacked to opt in
      Scene
        Slide(layout="grid")
          h2 The platform team
          Person.inline(v-for="p in team4" :key="p.name" v-bind="card(p)")
      Scene
        Slide(align="center")
          h2 Questions? Talk to us
          .row.pb-mid.pb-gap
            Person.inline(v-for="p in contacts" :key="p.name" v-bind="card(p)") {{ p.email }}
    p.pb-rec
      Badge(tone="accent" look="solid") Pick A
      span Stacked by default, as the grid's blocks already are, and .inline where a person sits beside text: a speaker, a contact, a quote's author.

  //- ---------------------------------------------------------------- the picks, at full size
  Slide(kind="section")
    p.kicker The picks together
    h1 At full size
    p Person · stacked by default, .inline, .picture-only · name + role + slot · initials in a tone · Quote's author template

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

  Slide(align="center")
    Quote
      | {{ said }}
      template(#author)
        Person.inline(v-bind="card(ana)")

  Slide(align="center")
    h2 Questions? Talk to us
    .row.pb-mid.pb-gap
      Person.inline(v-for="p in contacts" :key="p.name" v-bind="card(p)") {{ p.email }}

  Slide(align="center")
    h2 Thank you
    p.muted Built by the platform team
    .row.pb-mid
      Person.picture-only(v-for="p in team6" :key="p.name" v-bind="card(p)")
</template>

<script setup>
import { h } from 'vue'
import { ProgressBar, Quote, SlideNumber } from 'araojs'
import Person from '../../../src/components/Person.vue'
import Scene from './person-board/Scene.vue'
import ThemeBar from './person-board/ThemeBar.vue'
import { ana, card, contacts, luis, marta, team4, team6 } from './person-board/people'

// 3A: the file an Img is given for someone with no picture yet (not in the folder: Img draws its
// missing box)
const pictureOf = (p) => p.file ?? `people/${p.name.split(' ')[0].toLowerCase()}.jpg`

const said = 'We stopped arguing about who broke the deploy, and started asking how fast we noticed.'

// stand-ins for two options whose API differs and whose drawing does not: 3C, an Avatar of its
// own (drawn as Person.picture-only), and 5C, Quote's own author props (drawn as 5B)
const Avatar = (props) => h(Person, { ...props, class: 'picture-only' })
Avatar.props = ['file', 'src', 'name']
const QuoteC = (props, { slots }) => h(Quote, null, {
  default: () => slots.default?.(),
  author: () => h(Person, { class: 'inline', file: props.authorFile, name: props.author, role: props.authorRole }),
})
QuoteC.props = ['author', 'authorRole', 'authorFile']

const summary = [
  { n: 1, what: 'Its name', options: 'A Person · B Avatar · C Profile', pick: 'A', short: 'Person: an avatar is the picture alone' },
  { n: 2, what: 'Its lines', options: 'A name + role · B + company · C + slot', pick: 'C', short: 'two props, more in the slot' },
  { n: 3, what: 'The picture alone', options: 'A Img rounded · B .picture-only · C Avatar', pick: 'B', short: 'a modifier, with the fallback' },
  { n: 4, what: 'No picture', options: 'A silhouette · B initials, accent · C initials, a tone', pick: 'C', short: 'neutral by default, tone="…"' },
  { n: 5, what: "A quote's author", options: 'A text · B template(#author) · C Quote props', pick: 'B', short: 'a template, as Img\'s caption' },
  { n: 6, what: 'The default arrangement', options: 'A stacked · B inline', pick: 'A', short: 'stacked; .inline beside text' },
]

const nameCode = (tag) => `Slide(layout="split")
  h2 Scaling the edge
  p How we moved risk checks to the edge.
  ${tag}(file="people/ana.svg"
    name="Ana García" role="Staff engineer")

Slide(layout="grid")
  h2 The platform team
  ${tag}(file="people/ben.svg"
    name="Ben Okafor" role="Product designer")
  ${tag}(name="Luis Pardo" role="SRE")

Quote Ship small, ship often.
  template(#author)
    ${tag}.inline(file="people/ana.svg"
      name="Ana García")`

const fieldsCode = {
  a: `Person(… role="Staff engineer · Acme")`,
  b: `Person(… role="Staff engineer" company="Acme")`,
  c: `Person(… role="Staff engineer · Acme")
  | @anagarcia · ana.dev`,
}

const aloneCode = {
  a: `Img.face(file="people/ana.svg" rounded="full"
  fit="cover" alt="Ana García")
//- and in the deck's CSS: .face { flex: none;
//-   width: 3.5em; height: 3.5em }`,
  b: `Person.picture-only(file="people/ana.svg"
  name="Ana García")`,
  c: `Avatar(file="people/ana.svg" name="Ana García")`,
}

const quoteCode = {
  a: `Quote(author="Ana García, Staff engineer…")
  | We stopped arguing about…`,
  b: `Quote We stopped arguing about…
  template(#author)
    Person.inline(file="people/ana.svg"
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
.pb-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 36px; row-gap: 12px; align-items: start; }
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

/* inside the options' slides, what a deck would write itself: 3A's faces, a wider row */
.pb-face { flex: none; width: 3.5em; height: 3.5em; }
.pb-gap { gap: 2.5em; }
.pb-mid { justify-content: center; }
</style>
