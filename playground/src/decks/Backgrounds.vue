<!-- For developing the library (npm run dev): Background's tint, and the deck's own Background, a
     deck of its own (the deck's Background is drawn on every slide that has none: in the main
     playground it would be on all of them). -->
<template lang="pug">
Deck
  SlideNumber
  //- the deck's background: written in the Deck, outside every slide, it is drawn on every slide
  //- that has no Background of its own (the theme's slide background, faded towards the end)
  Background(src="cies.svg" tint="bg" tint-opacity=".9" tint-from="start" tint-reach="100")

  Slide(kind="cover" align="start")
    h1 Backgrounds
    p.muted The deck's own, and a tint over a picture

  Slide
    h2 The deck's background
    p Written in the Deck, outside every slide.
    p Drawn on every slide with no Background of its own.
    p.muted The cover, this slide and the last but one show it.

  //- tint="bg": the theme's slide background over the picture, so the text keeps its colours
  Slide
    Background(src="cies.svg" tint="bg" tint-opacity=".75")
    h2 A flat tint
    p #[code tint="bg" tint-opacity=".75"]: the slide's background over the picture.

  Slide
    Background(src="cies.svg" tint="bg" tint-opacity=".9" tint-from="top" tint-reach="60")
    h2 From the top
    p #[code tint-from="top" tint-reach="60"]: strongest under the title.

  //- tint alone: the theme's tint colour (--ar-background-tint-color, the slide background unless
  //- the theme says otherwise)
  Slide
    Background(src="cies.svg" tint tint-opacity=".9" tint-from="top-start" tint-soft=".3")
    h2 From a corner
    p #[code tint tint-from="top-start" tint-soft=".3"]: held longer, then a short fade.

  //- a colour of the deck's: the text is never recoloured, so the slide says its own colours
  Slide.on-dark
    Background(src="cies.svg" tint="#0b1622" tint-opacity=".7" blur="3")
    h2 A colour, over a blurred picture
    p #[code tint="#0b1622" blur="3"]: the picture is blurred, the tint is not. The text's colours are the slide's.

  //- no picture: the tint alone, over the slide's colour
  Slide
    Background(tint="var(--ar-accent-color)" tint-opacity=".3" tint-from="top-end" tint-reach="60")
    h2 A tint alone
    p A glow from a corner, over the slide's colour:
    p #[code tint="var(--ar-accent-color)" tint-from="top-end"]

  Slide
    h2 Back to the deck's
    p No Background here: the deck's again.

  //- a Background of its own: the deck's is not drawn; an empty one draws nothing
  Slide
    Background(src="shapes.svg" opacity="0.15")
    h2 A Background of its own
    p It replaces the deck's. An empty #[code Background] leaves a slide with none at all.
</template>

<script setup>
import { SlideNumber } from 'araojs'
</script>

<style scoped>
.on-dark { color: #f4f6f8; --ar-title-color: #fff; }
</style>
