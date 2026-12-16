<!-- The QR lint's fixture (#142, a prototype): a deck with QR codes a camera reads and QR codes it
     may not, for the skill's check-deck script to find (its QR warnings, from the lint) and decode
     (jsQR). The QR board shows what it says. -->
<template lang="pug">
Deck
  Slide(layout="split" layout-columns="1fr auto")
    .middle
      h1 Thank you
      p.kicker Scan for the slides
      p rubasace.github.io/araojs
    .middle
      Qr(:value="SHORT" logo="qr/arao.svg" style="--ar-qr-size: 15em")
  Slide(layout="split" layout-columns="1fr auto")
    .middle
      h1 A bad QR
      p.muted Grey on white, a logo .42 of its side, a quiet zone of 2
    .middle
      Qr(:value="SHORT" logo="qr/arao.svg" :style="`--ar-qr-size: 15em; ${styleOf(BAD)}`")
  Slide
    h2 Small, in dots
    p.muted A long address in dots, 6em in a corner
    Qr.qb-corner(:value="LONG" style="--ar-qr-size: 6em; --ar-qr-module: dots")
</template>

<script setup>
import { BAD, LONG, SHORT, styleOf } from './qr-board/variants'
</script>

<style>
.qb-corner { position: absolute; right: var(--ar-pad-x); bottom: var(--ar-pad-y); }
</style>
