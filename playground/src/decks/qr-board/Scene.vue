<!-- One option of the QR board (a copy of the Person board's, ns4), in a real slide drawn small: a deck of its own holding the slide
     written in it, drawn as the list of decks draws a cover (state/deck.ts provideThumbnail,
     internal/Thumbnail.vue): the whole slide, its layout and its theme, scaled to the box, still
     and inert. It wears the theme the board wears, and is drawn again when that changes. -->
<template>
  <div class="qb-scene" data-ar-wrap-ok>
    <Deck :key="theme" :themes="[theme]"><slot /></Deck>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDeck } from 'araojs'
import { provideThumbnail } from '../../../../src/state/deck'

const deck = useDeck()
const theme = computed(() => deck.theme.value)
provideThumbnail({ title: ref('') })
</script>

<style>
.qb-scene { position: relative; width: 100%; aspect-ratio: 16 / 9; }
</style>
