<!-- The QR board's scan fixture (#142, a prototype): every option of the board, one slide each,
     drawn large with a short address and a long one, with no logo and with one (the plate's
     options: with each test logo); then each shape alone (an eye's outer part, its inner part, a
     module shape), over the default look. Each option's tokens are set on its codes (their
     style), as a deck would set them on every code; a modifier class (.elevated) on the code, and
     a Card round it, as the option says. scripts/qr-scan.mjs opens it in each theme, takes a
     picture of each code and decodes it. Nothing else reads it. -->
<template lang="pug">
Deck(:themes="THEMES")
  Slide.qs-slide(v-for="v in [...ALL, ...SHAPES]" :key="v.key" :footer="false" :class="{ 'qs-logos': v.logos }")
    h2 {{ v.letter }} · {{ v.name }}
    .qs-row.qs-variant(:data-variant="v.key")
      template(v-for="code in codesOf(v)" :key="code.key")
        component(:is="v.card ? Card : 'div'" :class="v.card ? 'qs-card' : 'qs-plain'")
          Qr(:class="v.cls" :style="styleOf(v)" :value="code.value" :logo="code.logo" :data-variant="v.key" :data-logo="code.name")
</template>

<script setup>
import { Card } from 'araojs'
import { ALL, LOGOS, LONG, SHAPES, SHORT, THEMES, styleOf } from './qr-board/variants'

// a short and a long address, each with no logo and with the mark; an option of the plate: each
// with every test logo
const codesOf = (v) => [SHORT, LONG].flatMap((value) => (v.logos
  ? LOGOS.map((l) => ({ key: `${value}-${l.key}`, value, logo: l.file, name: l.key }))
  : [{ key: `${value}-off`, value, logo: undefined, name: 'off' }, { key: `${value}-on`, value, logo: 'qr/arao.svg', name: 'on' }]))
</script>

<style>
.qs-slide { --ar-qr-size: 400px; padding: 60px 40px; }
.qs-slide.qs-logos { --ar-qr-size: 300px; padding: 30px 40px; }
.qs-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 40px; }
.qs-logos .qs-row { gap: 24px 60px; }
.qs-plain { display: contents; }
.qs-card .ar-qr { --ar-qr-size: 340px; }
</style>
