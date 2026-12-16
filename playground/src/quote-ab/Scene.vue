<!-- One card of the board: a real slide drawn small, as the list of decks draws a cover (a deck
     of its own under provideThumbnail: internal/Thumbnail.vue), the whole 1920x1080 canvas scaled
     into a 16:9 box, still and inert. It wears the theme it is given, and is drawn again when that
     changes. Its label is what a screen reader reads instead (the slide itself is aria-hidden). -->
<template>
  <figure class="qab-scene" :aria-label="label">
    <div class="qab-scene-box">
      <Deck :key="theme" :themes="[theme]"><slot /></Deck>
    </div>
  </figure>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { provideThumbnail } from '../../../src/state/deck'

defineProps({
  theme: { type: String, required: true },
  label: { type: String, required: true },
})
provideThumbnail({ title: ref('') })
</script>
