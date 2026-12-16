<!-- A slide drawn inside a Frame on the board: a Deck of its own, which the Frame draws as a
     picture of its first slide (Frame provides the thumbnail context). It wears the theme the
     board wears, and is drawn again when that changes (a Deck in a Frame, written by an author,
     wears its own first theme: following the deck around it is engine work, not in the prototype). -->
<template>
  <Deck :key="theme" :themes="[theme]"><slot /></Deck>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDeck } from 'araojs'

const deck = useDeck()
const theme = computed(() => deck.theme.value)
</script>
