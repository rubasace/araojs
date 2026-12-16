<!-- The board of issue #131, closed: Avatar (src/components/Avatar.vue), a picture, a name and a
     line, as decided, in real slides: a speaker, a team in the grid layout, a row of partners
     (people and companies, logos and initials), a quote's author, a contact slide, initials in a
     tone, faces alone (no name drawn: named by alt); and one slide of its props, its slot and its
     tokens. Every option that lost is gone, and the switches that drew them with it. The theme: the
     bar at the top right, or t; every slide is drawn again in it.
     The file keeps its name so that the board keeps its address (/personboard). -->
<template lang="pug">
Deck
  ProgressBar
  SlideNumber
  ThemeBar
  template(#footer)
    span Issue #131 · Avatar

  Slide(kind="cover")
    .bar
    h1 Avatar: a picture, a name, a line
    p.muted For a person, a company or an organisation · issue #131, decided
    p.muted.text-sm The theme: the bar at the top right, or t. Every slide is drawn again in it.

  //- a speaker: larger, its handle in the slot
  Slide(layout="split" layout-columns="3fr 2fr")
    h2 Scaling the edge without a rewrite
    div
      p.kicker Keynote · 10:30 · Room 2
      p How we moved the risk checks of every payment to the edge in six months, and kept the monolith.
      p.muted 40 minutes · with time for questions
    .center
      Avatar(v-bind="card(ana)" style="--ar-avatar-size: 6em") {{ ana.handle }} · ana.dev

  //- a team: the grid layout places them; Luis and Marta have no picture, their initials neutral
  Slide(layout="grid")
    h2 The platform team
    Avatar(v-for="p in team" :key="p.name" v-bind="card(p)")

  //- people and companies in one row: a logo whole in its tile, Northwind's initials in one
  Slide(layout="grid" layout-columns="5")
    h2 Thanks to our partners
    Avatar(v-for="p in partners" :key="p.name" v-bind="card(p)")

  //- a quote's author: Quote's author template, an Avatar in it
  Slide(align="center")
    Quote
      | {{ said }}
      template(#author)
        Avatar(inline v-bind="card(ana)")

  //- a contact slide: inline, the email in the slot
  Slide(align="center")
    h2 Questions? Talk to us
    .row.gap-lg.pb-middle
      Avatar(inline v-for="p in contacts" :key="p.name" v-bind="card(p)") {{ p.email }}

  //- initials in a tone: no pictures, the area's colour, its name in the role
  Slide(layout="grid" layout-columns="4")
    h2 Who to ask
    Avatar(v-for="p in askers" :key="p.name" :name="p.name" :role="p.role" :tone="p.tone")

  //- faces alone: no name drawn, so each picture is named by its alt (a screen reader reads six
  //- names, one per face); everywhere else the name is drawn and the picture is decoration. With
  //- no name, no initials either: Luis and Marta, who have no picture, are a silhouette
  Slide(align="center")
    h2 Thank you
    p.muted Built by the platform team
    .row.pb-middle
      Avatar(v-for="p in team" :key="p.name" :file="p.file" :alt="p.name")

  //- its API
  Slide(layout="split" layout-columns="3fr 2fr")
    h2 Avatar: its props, slot and tokens
    .pb-api
      Table(compact text)
        thead
          tr
            th Prop
            th What it does
        tbody
          tr(v-for="p in api" :key="p.prop")
            td #[code {{ p.prop }}]
            td {{ p.does }}
    .stack.pb-api
      div
        h3 Its slot
        p Anything more under the role: a handle, a link, an email, a bio. In a Quote, an Avatar is its author in #[code template(#author)].
        pre.pb-code {{ slotCode }}
      div
        h3 Its tokens
        Table(compact text)
          thead
            tr
              th Token
              th Default
          tbody
            tr(v-for="t in tokens" :key="t.token")
              td #[code {{ t.token }}]
              td {{ t.default }}
</template>

<script setup>
import { ProgressBar, SlideNumber } from 'araojs'
import Avatar from '../../../src/components/Avatar.vue'
import ThemeBar from './person-board/ThemeBar.vue'
import { ana, askers, card, contacts, partners, team } from './person-board/people'

const said = 'We stopped arguing about who broke the deploy, and started asking how fast we noticed.'

const api = [
  { prop: 'file · src', does: 'The picture: a file of the images folder, or a URL. None: its initials.' },
  { prop: 'name', does: 'Who it is: the first line and the initials. Read once, as text: the picture beside it is decoration.' },
  { prop: 'role', does: 'What they do, under the name, small and muted.' },
  { prop: 'alt', does: 'A picture alone, with no name: who it is. alt="": decoration. Neither: decoration, and a warning in development.' },
  { prop: 'inline', does: 'The text beside the picture. Stacked by default.' },
  { prop: 'logo', does: 'A company: its logo whole, its initials, in a 3:2 tile.' },
  { prop: 'tone', does: 'The initials\' colour, one of the six. Neutral by default.' },
  { prop: 'initials', does: 'The letters, where the name\'s do not give them.' },
]

const slotCode = `Avatar(inline name="Luis Pardo")
  | luis@acme.dev`

const tokens = [
  { token: '--ar-avatar-size', default: '3.5em' },
  { token: '--ar-avatar-radius', default: '--ar-radius-pill' },
  { token: '--ar-avatar-gap', default: '--ar-gap-sm' },
  { token: '--ar-avatar-name-size', default: '1em' },
  { token: '--ar-avatar-name-weight', default: '700' },
  { token: '--ar-avatar-role-size', default: '--ar-text-small' },
  { token: '--ar-avatar-role-color', default: '--ar-muted-color' },
]
</script>

<style>
/* a row of avatars in the middle of a centred slide */
.ar-slide .row.pb-middle { justify-content: center; }
/* the API slide: its two columns at the size of a table */
.ar-slide .pb-api { font-size: 26px; }
.ar-slide .pb-api h3 { margin: 0 0 8px; }
.ar-slide .pb-api p { margin: 0 0 12px; }
.ar-slide .pb-api td:first-child { white-space: nowrap; }
.pb-code {
  margin: 0; padding: 12px 16px; border-radius: 10px;
  font: 22px/1.45 var(--ar-font-mono); white-space: pre;
  background: color-mix(in srgb, var(--ar-fg-color) 7%, transparent);
}
</style>
