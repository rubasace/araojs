<!-- The QR's scan fixture (#142): what the QR board shows, one slide each, drawn large with a
     short address and a long one: the default look and the presets, each with no logo and with
     the mark; the white tile (Qr.elevated); each kind of logo on the plate it wants, with its own
     logo (the dark one in a box that wears the dark theme); then each shape alone (an eye's outer
     part, its inner part, a module shape), over the default look. Each option's tokens are set on
     its codes (their style), as a deck would set them on every code, and its modifier class on
     the code. scripts/qr-scan.mjs opens it in each theme, takes a picture of each code and decodes
     it. Nothing else reads it. -->
<template lang="pug">
Deck(:themes="THEMES")
  Slide.qs-slide(v-for="v in [...ALL, ...SHAPES]" :key="v.key" :footer="false")
    h2 {{ v.name }}
    .qs-row.qs-variant(:data-variant="v.key")
      .qs-box(v-for="code in codesOf(v)" :key="code.key" :data-theme="v.theme" :class="{ 'qs-themed': v.theme }")
        Qr(:class="v.cls" :style="styleOf(v)" :value="code.value" :logo="code.logo" :data-variant="v.key" :data-logo="code.name")
</template>

<script setup>
import { ALL, SHAPES, SHORT, LONG, THEMES, styleOf } from './qr-board/variants'

// a short and a long address: a kind of logo with its own; any other with no logo and with the mark
const codesOf = (v) => [SHORT, LONG].flatMap((value) => (v.logo
  ? [{ key: `${value}-logo`, value, logo: v.logo, name: v.key.replace(/^kind-/, '') }]
  : [{ key: `${value}-off`, value, logo: undefined, name: 'off' }, { key: `${value}-on`, value, logo: 'qr/arao.svg', name: 'on' }]))
</script>

<style>
.qs-slide { --ar-qr-size: 400px; padding: 60px 40px; }
.qs-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 40px; }
.qs-box { display: grid; place-items: center; }
.qs-themed { padding: 24px; border-radius: 16px; background: var(--ar-bg-color); }
</style>
