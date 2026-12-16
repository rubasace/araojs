<!-- The Quote A/B board (ns5/quote-ab): a plain page. Five open decisions (decisions.ts), each a
     question and its options; every option a Card with real slides drawn small (Scene.vue around a
     Sample.vue), the same slides in every option of a decision, so that only the option changes.
     One option per decision is recommended: a badge pinned to its card's top edge, Recommended in
     the accent, Decided in success once the owner picks (the boards' convention). The theme bar
     redraws every slide in the theme picked; under D1, a matrix draws every look in every theme
     at once. The page itself wears no theme (the engine's defaults): a theme on it would be
     inherited by every slide, so a slide in another theme would take the page's value for each
     token its own theme leaves alone (base, which sets four, would come out in the page's). The
     page is a .ar-slide only so that Arao's components (Card, Badge) draw on it: its layout is
     the page's (below).
     ?theme=<name> picks the theme, ?size=large one slide a row. -->
<template lang="pug">
.qab.ar-slide
  header.qab-bar
    .qab-bar-in
      .qab-title
        h1 Quote · styles A/B
        p.qab-sub Every slide is a real 1920×1080 slide, drawn small. Pick a theme: every slide is drawn again in it.
      .qab-controls
        fieldset.qab-seg
          legend Theme
          label(v-for="t in THEMES" :key="t")
            input(type="radio" name="qab-theme" :value="t" v-model="theme")
            span {{ t }}
        fieldset.qab-seg
          legend Slides
          label
            input(type="radio" name="qab-size" value="three" v-model="size")
            span small
          label
            input(type="radio" name="qab-size" value="large" v-model="size")
            span large

  main.qab-main
    section.qab-summary(aria-labelledby="qab-summary-h")
      h2#qab-summary-h The decisions, and what is recommended
      p.qab-intro
        | Five open choices about how #[code Quote] looks. Nothing here is merged: pick one option per decision
        | (“D1 A, D2 B…”) and the pick goes into #[code Quote] as its default, its values as #[code --ar-quote-*] tokens.
        | Every option is drawn with the theme’s tokens and Quote’s own parts only (#[code playground/src/quote-ab/looks.css]);
        | the author template takes the #[code Avatar] of PR #145 as it is.
      ol.qab-toc
        li(v-for="d in DECISIONS" :key="d.id")
          a(:href="`#${d.id}`") {{ d.title }}
          template(v-for="o in d.options" :key="o.id")
            span.qab-toc-pick(v-if="o.decided || o.recommended")
              | {{ o.decided ? 'Decided' : 'Recommended' }}: #[a(:href="`#${o.id}`") {{ o.letter }} · {{ o.name }}]

    section.qab-decision(v-for="d in DECISIONS" :key="d.id" :id="d.id" :aria-labelledby="`${d.id}-h`")
      h2.qab-decision-h(:id="`${d.id}-h`") {{ d.title }}
      p.qab-question {{ d.question }}
      p.qab-note(v-if="d.note") {{ d.note }}

      article.qab-option(v-for="o in d.options" :key="o.id" :id="o.id" :aria-labelledby="`${o.id}-h`")
        Card.qab-card(:tone="o.decided ? 'success' : o.recommended ? 'accent' : undefined" look="outlined")
          Badge(v-if="o.decided || o.recommended" :tone="o.decided ? 'success' : 'accent'" pin="top-end") {{ o.decided ? 'Decided' : 'Recommended' }}
          .qab-option-head
            span.qab-letter(aria-hidden="true") {{ o.letter }}
            h3.qab-option-name(:id="`${o.id}-h`") {{ o.letter === '0' ? '' : `${o.letter} · ` }}{{ o.name }}
          .qab-scenes(v-if="(o.scenes ?? d.scenes).length" :class="{ 'qab-scenes-large': size === 'large' }")
            Scene(v-for="k in (o.scenes ?? d.scenes)" :key="k" :theme="theme" :label="`${o.name}, ${theme}: ${LABELS[k]}`")
              Sample(:kind="k" :cls="o.cls" :variant="o.variant")
          dl.qab-why
            dt Why
            dd {{ o.why }}
            template(v-if="o.watch")
              dt Watch out
              dd {{ o.watch }}
            template(v-if="o.seen")
              dt Seen in
              dd {{ o.seen }}
          pre.qab-code(v-if="o.code") #[code {{ o.code }}]

      //- D1 in every theme at once: a row a look, a column a theme; a slide opens its look large
      section.qab-matrix-wrap(v-if="d.id === 'd1'" aria-labelledby="qab-matrix-h")
        h3#qab-matrix-h Every look in every theme
        p.qab-note The quote with an Avatar and an emphasised phrase, in the six built-in themes and the playground’s dark. A slide opens its look in that theme, above.
        .qab-matrix(role="table" aria-label="D1 looks by theme")
          .qab-matrix-row(role="row")
            span.qab-matrix-corner(role="columnheader") Look
            span.qab-matrix-th(v-for="t in THEMES" :key="t" role="columnheader") {{ t }}#[small(v-if="!BUILT_IN.includes(t)")  (playground)]
          .qab-matrix-row(v-for="o in d.options" :key="o.id" role="row")
            span.qab-matrix-rh(role="rowheader") #[b {{ o.letter }}] {{ o.name }}
            a.qab-matrix-cell(v-for="t in THEMES" :key="t" role="cell" :href="`#${o.id}`" :aria-label="`${o.letter} ${o.name} in ${t}: show it large`" @click="theme = t")
              Scene(:theme="t" :label="`${o.name}, ${t}`")
                Sample(kind="avatar" :cls="o.cls")

    section.qab-sources(aria-labelledby="qab-sources-h")
      h2#qab-sources-h Sources
      p.qab-note The looks are drawn with Arao’s own tokens; no design was copied. What the rationales lean on:
      ul
        li #[a(href="https://ux.redhat.com/elements/blockquote/guidelines/") Red Hat Design System, Blockquote guidelines]: left-aligned by default, “don’t center-align long quote text”; a quote icon and an attribution in every blockquote; keep the text short.
        li #[a(href="https://practicaltypography.com/centered-text.html") Butterick, Practical Typography, “Centered text”]: “Whole text blocks should not be centered”: both edges are uneven.
        li #[a(href="https://html.spec.whatwg.org/multipage/grouping-content.html#the-blockquote-element") WHATWG HTML, the blockquote element]: the attribution goes outside the blockquote, as a figure’s figcaption (what Quote already does).
        li #[a(href="https://developer.mozilla.org/en-US/docs/Web/CSS/hanging-punctuation") MDN, hanging-punctuation]: limited availability, so look A positions its mark instead.
        li #[a(href="https://github.com/sindresorhus/github-markdown-css") GitHub’s Markdown CSS]: a blockquote is a .25em bar at the start and muted text (look D).
        li #[a(href="https://design-system.service.gov.uk/components/inset-text/") GOV.UK Design System, Inset text]: quotes among its uses, set apart by an inset bar (look D).
      p.qab-foot
        | Quotes: Edsger W. Dijkstra, EWD498 (1975); Donald E. Knuth, “Structured Programming with go to Statements”, Computing Surveys 6:4 (1974), emphasis ours;
        | Grace Hopper, in “The Wit and Wisdom of Grace Hopper”, OCLC Newsletter 167 (1987), emphasis ours. Portrait: Grace M. Hopper, 1984,
        | official US Navy photograph by James S. Davis, public domain. The testimonials are sample text; their people are made up.
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Scene from './Scene.vue'
import Sample from './Sample.vue'
import { BUILT_IN, DECISIONS, THEMES, type SceneKind } from './decisions'
import './looks.css'

const LABELS: Record<SceneKind, string> = {
  short: 'a one-line quote',
  long: 'a long quote with a phrase emphasised',
  avatar: 'a quote whose author is an Avatar with a picture, a name and a role',
  plain: 'the same quote, its author a name only',
  wall: 'three testimonials in a row, each on a card',
  'wall-bare': 'the same row without the size token',
}

const query = new URLSearchParams(location.search)
const asked = query.get('theme')
const theme = ref<string>(asked && (THEMES as readonly string[]).includes(asked) ? asked : 'meridian')
const size = ref<string>(query.get('size') === 'large' ? 'large' : 'three')

// the choice in the address, so that a link or a reload keeps it
watch([theme, size], () => {
  const q = new URLSearchParams(location.search)
  q.set('theme', theme.value)
  if (size.value === 'large') q.set('size', 'large')
  else q.delete('size')
  history.replaceState(history.state, '', `${location.pathname}?${q}${location.hash}`)
})
</script>

<style>
html, body { margin: 0; }
html { scroll-padding-top: 96px; }
/* the page: a .ar-slide for Arao's components, laid out as a page (one class more than .ar-slide's
   own rules); the theme's colours and text font, at a page's size */
.qab.ar-slide {
  position: static; inset: auto; display: block; isolation: auto;
  min-height: 100vh; padding: 0 0 48px;
  background: var(--ar-bg-color); color: var(--ar-fg-color);
  font-family: var(--ar-font-sans); font-size: 16px; line-height: 1.45;
}
.qab.ar-slide :is(h1, h2, h3) { margin: 0; color: inherit; line-height: 1.2; }
.qab.ar-slide p { margin: 0; }
.qab.ar-slide a { color: var(--ar-accent-color); }
.qab code { font-family: var(--ar-font-mono); font-size: .9em; }

/* the bar: the title and the switches, kept at the top */
.qab-bar {
  position: sticky; top: 0; z-index: 30;
  background: var(--ar-bg-color);
  border-bottom: 1px solid color-mix(in srgb, currentColor 18%, transparent);
}
.qab-bar-in {
  max-width: 1560px; margin: 0 auto; padding: 12px 24px;
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 32px;
}
.qab.ar-slide .qab-title h1 { font-size: 22px; font-family: var(--ar-font-heading, inherit); }
.qab-sub { color: var(--ar-muted-color); font-size: 14px; }
.qab-controls { display: flex; flex-wrap: wrap; gap: 12px 24px; }

/* a segmented switch: native radios (arrow keys move between them), each a pill; the one checked
   in the accent, its words in the accent's foreground; the focus ring on the pill */
.qab-seg { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 0; padding: 0; border: 0; min-width: 0; }
.qab-seg legend {
  float: left; margin-inline-end: 8px;
  font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em;
  color: var(--ar-muted-color);
}
.qab-seg label { position: relative; cursor: pointer; }
.qab-seg input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
.qab-seg span {
  display: block; padding: 5px 12px; border-radius: 999px;
  font-size: 14px; font-weight: 600;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
}
.qab-seg input:checked + span { background: var(--ar-accent-color); color: var(--ar-accent-foreground); border-color: var(--ar-accent-color); }
.qab-seg input:focus-visible + span { outline: 3px solid var(--ar-accent-color); outline-offset: 2px; }

.qab-main { max-width: 1560px; margin: 0 auto; padding: 20px 24px 0; }
.qab-intro { max-width: 72em; color: var(--ar-muted-color); font-size: 15px; margin: 8px 0 12px !important; }
.qab.ar-slide .qab-summary h2 { font-size: 20px; font-family: var(--ar-font-heading, inherit); }
.qab-toc { margin: 0 0 32px; padding-inline-start: 1.4em; font-size: 15px; }
.qab-toc li { margin: 4px 0; }
.qab-toc-pick { margin-inline-start: .6em; color: var(--ar-muted-color); }

/* a decision: its title, its question, its options */
.qab-decision { margin: 0 0 48px; padding-top: 8px; border-top: 1px solid color-mix(in srgb, currentColor 18%, transparent); }
.qab.ar-slide .qab-decision-h { font-size: 24px; margin-top: 16px; font-family: var(--ar-font-heading, inherit); }
.qab-question { max-width: 72em; margin: 6px 0 4px !important; font-size: 16px; }
.qab-note { max-width: 72em; margin: 0 0 8px !important; font-size: 15px; color: var(--ar-muted-color); }
.qab-decision > .qab-question + .qab-option, .qab-decision > .qab-note + .qab-option { margin-top: 24px; }

/* an option: a Card (its pinned badge on its top edge), its name, its slides, why and what to
   watch out for */
.qab-option { margin-bottom: 16px; padding-top: 14px; }
.qab.ar-slide .qab-card { font-size: 16px; }
.qab-option-head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.qab-letter {
  display: grid; place-items: center; flex: none;
  width: 34px; height: 34px; border-radius: var(--_ar-radius-md);
  background: color-mix(in srgb, currentColor 10%, transparent);
  font-family: var(--ar-font-heading, inherit); font-weight: 700; font-size: 18px;
}
.qab.ar-slide .qab-option-name { font-size: 19px; font-family: var(--ar-font-heading, inherit); }
.qab-scenes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.qab-scenes-large { grid-template-columns: minmax(0, 1fr); }
@media (max-width: 900px) { .qab-scenes { grid-template-columns: minmax(0, 1fr); } }
.qab.ar-slide .qab-scene { margin: 0; }
.qab-scene-box {
  position: relative; aspect-ratio: 16 / 9; overflow: hidden;
  border-radius: 6px;
  box-shadow: 0 0 0 1px color-mix(in srgb, currentColor 22%, transparent);
}
.qab-why { display: grid; grid-template-columns: max-content minmax(0, 72em); gap: 4px 14px; margin: 14px 0 0; font-size: 15px; }
.qab-why dt { font-weight: 700; color: var(--ar-muted-color); font-size: 13px; text-transform: uppercase; letter-spacing: .06em; padding-top: .15em; }
.qab-why dd { margin: 0; }
.qab.ar-slide .qab-code {
  margin: 12px 0 0; padding: 10px 14px; max-width: 72em; overflow-x: auto;
  border-radius: var(--_ar-radius-md);
  background: color-mix(in srgb, currentColor 7%, transparent);
  font-size: 14px; line-height: 1.5; white-space: pre;
}

/* the matrix: a row a look, a column a theme (fixed, whatever the bar says) */
.qab-matrix-wrap { margin-top: 8px; }
.qab.ar-slide .qab-matrix-wrap h3 { font-size: 19px; font-family: var(--ar-font-heading, inherit); margin-bottom: 4px; }
.qab-matrix { overflow-x: auto; }
.qab-matrix-row { display: grid; grid-template-columns: 9em repeat(7, minmax(150px, 1fr)); gap: 8px; align-items: center; margin-bottom: 8px; }
.qab-matrix-th, .qab-matrix-corner { font-size: 13px; font-weight: 700; color: var(--ar-muted-color); text-transform: uppercase; letter-spacing: .06em; }
.qab-matrix-rh { font-size: 14px; }
.qab-matrix-cell { display: block; border-radius: 6px; }
.qab-matrix-cell:focus-visible { outline: 3px solid var(--ar-accent-color); outline-offset: 2px; }
.qab-matrix-cell:hover .qab-scene-box { box-shadow: 0 0 0 2px var(--ar-accent-color); }

.qab-sources { border-top: 1px solid color-mix(in srgb, currentColor 18%, transparent); padding-top: 16px; }
.qab.ar-slide .qab-sources h2 { font-size: 20px; font-family: var(--ar-font-heading, inherit); margin-bottom: 6px; }
.qab-sources ul { margin: 0 0 12px; padding-inline-start: 1.2em; font-size: 15px; max-width: 80em; }
.qab-sources li { margin: 4px 0; }
.qab-foot { font-size: 13px; color: var(--ar-muted-color); max-width: 80em; }
</style>
