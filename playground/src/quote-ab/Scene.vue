<!-- One slide of the showcase: a real slide drawn small, as the list of decks draws a cover (a deck
     of its own under provideThumbnail: internal/Thumbnail.vue), the whole 1920x1080 canvas scaled
     into a 16:9 box, still and inert. It wears the theme it is given, and is drawn again when that
     changes; the look's tokens (on :root, QuoteShow.vue) reach it live, as any CSS would. Its
     caption says what it shows (the slide itself is aria-hidden). -->
<template>
  <figure class="qsh-scene">
    <div class="qsh-scene-box">
      <Deck :key="theme" :themes="[theme]"><slot /></Deck>
    </div>
    <figcaption class="qsh-scene-cap">{{ label }}</figcaption>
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
