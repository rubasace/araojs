<!-- The QR board's theme switcher (a copy of the Person board's, ns4): the deck's themes as a row of buttons, docked at the top right
     of the window, over the slide's corner (the board's slides leave it empty). A click wears
     that theme (useDeck().setTheme: written in the URL, ?theme=, and followed by the deck's other
     windows); Arao's own key, t, cycles them. Only in the audience window: not in the presenter
     view, the export or a thumbnail. -->
<template>
  <Teleport v-if="deck.role === 'audience'" to="body">
    <div class="qb-themes" role="radiogroup" aria-label="Theme">
      <span class="qb-themes-label" aria-hidden="true">Theme <kbd>t</kbd></span>
      <button
        v-for="t in deck.themes.value"
        :key="t"
        type="button"
        role="radio"
        :aria-checked="t === deck.theme.value"
        @click="wear(t, $event)"
      >{{ t }}</button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useDeck } from 'araojs'

const deck = useDeck()
// worn, and the focus given back to the page, so that the arrows move the slides again
function wear(name: string, e: MouseEvent) {
  deck.setTheme(name)
  ;(e.currentTarget as HTMLElement).blur()
}
</script>

<style>
.qb-themes {
  position: fixed; top: 10px; right: 10px; z-index: 50;
  display: flex; align-items: center; gap: 4px;
  padding: 4px 4px 4px 10px; border-radius: 999px;
  background: rgb(20 24 31 / .82); color: #f1f3f6;
  font: 500 13px/1 system-ui, sans-serif;
  box-shadow: 0 2px 10px rgb(0 0 0 / .25);
}
.qb-themes-label { margin-inline-end: 4px; opacity: .8; }
.qb-themes kbd { font: inherit; padding: 1px 5px; border: 1px solid rgb(255 255 255 / .4); border-radius: 4px; }
.qb-themes button {
  font: inherit; color: inherit; cursor: pointer;
  padding: 6px 10px; border: 0; border-radius: 999px; background: transparent;
}
.qb-themes button:hover { background: rgb(255 255 255 / .14); }
.qb-themes button:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }
.qb-themes button[aria-checked="true"] { background: #f1f3f6; color: #14181f; font-weight: 700; }
</style>
