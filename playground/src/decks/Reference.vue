<!-- The component reference (review branch only, never for main): every component and every
     modifier of the branch, one section each. A section is a section slide, a live slide built
     from the controls in the panel on the right, a "how to write it" slide (the forms to write, in
     a Snippet, and what each draws), and gallery slides with every option and its edge cases in
     context. Every slide is a tree (src/reference/: the same tree draws the slide and writes its
     Pug, which the panel shows). The panel also switches the theme and lists each section's API,
     parsed from the library's sources. Open /reference. -->
<template lang="pug">
Deck
  SlideNumber
  RefPanel
  template(#footer)
    span Arao · component reference

  Slide(kind="cover")
    .bar
    h1 Component reference
    p.muted Every component and modifier of Arao: what it takes, how to write it, every option and its edge cases, live in every theme.
    p.text-sm The panel on the right: the theme, a jump to each section, the live slide's controls, the exact Pug of the slide on screen, the lints, and the props, classes and tokens read from the library's sources.

  Slide
    h2 Sections
    Agenda.text-sm(:highlight="false" style="display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(8, auto); grid-auto-flow: column; column-gap: 64px")

  PlanSlide(v-for="p in slides" :key="p.key" :entry="p")

  Slide(kind="end")
    h1 That is all of it
    p.muted Every component and modifier, in every theme: the panel switches them.
</template>

<script setup>
import { SlideNumber } from 'araojs'
import RefPanel from '../reference/RefPanel.vue'
import { PlanSlide, plan } from '../reference/store.js'

const slides = plan.filter((p) => p.section)
</script>

<style>
/* a gallery example's caption: what it shows, in the words of its Pug */
.ar-slide .ref-cap { margin: 0; font-family: var(--ar-font-mono); font-size: 22px; line-height: 1.3; letter-spacing: 0; color: var(--ar-muted-color); }
/* a tone's colour or tint, as a square (Tones) */
.ar-slide .ref-swatch { display: inline-block; width: 1.2em; height: 1.2em; border-radius: var(--ar-radius-sm); vertical-align: -.2em; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 20%, transparent); }
</style>
