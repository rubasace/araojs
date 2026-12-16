<!-- The board's theme switcher (the pattern of the Frame and Person boards): the deck's themes as
     buttons, docked at the top right of the window, over the slide's corner, in two groups, the
     candidates first, then the existing themes to compare them with (the built-in ones, and the
     playground's own dark). A click wears that theme
     (useDeck().setTheme: written in the URL, ?theme=, and followed by the deck's other windows);
     Arao's own key, t, cycles them. The A/B button (or b) swaps the candidate worn for its closest
     built-in theme and back, on the same slide. Only in the audience window: not in the
     presenter view, the export or a thumbnail. -->
<template>
  <Teleport v-if="deck.role === 'audience'" to="body">
    <div class="tb-bar">
      <div class="tb-group" role="radiogroup" aria-label="Candidate theme">
        <span class="tb-label" aria-hidden="true">Candidates</span>
        <button
          v-for="t in candidates"
          :key="t"
          type="button"
          role="radio"
          :aria-checked="t === deck.theme.value"
          @click="wear(t, $event)"
        >{{ t }}</button>
      </div>
      <div class="tb-group" role="radiogroup" aria-label="Existing theme">
        <span class="tb-label" aria-hidden="true">Existing</span>
        <button
          v-for="t in builtins"
          :key="t"
          type="button"
          role="radio"
          :aria-checked="t === deck.theme.value"
          @click="wear(t, $event)"
        >{{ t }}</button>
      </div>
      <button
        v-if="swap"
        class="tb-ab"
        type="button"
        :aria-label="`Swap to ${swap.to}, ${swap.why} (key b)`"
        @click="toggle($event)"
      >A/B <span aria-hidden="true">{{ swap.from }} ⇄ {{ swap.to }}</span> <kbd>b</kbd></button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useDeck } from 'araojs'

const props = defineProps<{ candidates: string[], closest: Record<string, string> }>()
const deck = useDeck()
const builtins = computed(() => deck.themes.value.filter((t) => !props.candidates.includes(t)))

// the last candidate worn: the A side of the swap while its closest built-in theme is worn
const last = ref(props.candidates.includes(deck.theme.value) ? deck.theme.value : props.candidates[0])
watch(() => deck.theme.value, (t) => { if (props.candidates.includes(t)) last.value = t })
const swap = computed(() => {
  const worn = deck.theme.value
  if (props.candidates.includes(worn)) return { from: worn, to: props.closest[worn], why: `the closest built-in theme to ${worn}` }
  if (props.closest[last.value] === worn) return { from: worn, to: last.value, why: 'the candidate' }
  return { from: worn, to: last.value, why: 'the last candidate worn' }
})

// worn, and the focus given back to the page, so that the arrows move the slides again
function wear(name: string, e?: MouseEvent) {
  deck.setTheme(name)
  ;(e?.currentTarget as HTMLElement | undefined)?.blur()
}
function toggle(e?: MouseEvent) {
  if (swap.value) wear(swap.value.to, e)
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'b' || e.metaKey || e.ctrlKey || e.altKey) return
  const el = e.target as HTMLElement | null
  if (el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName))) return
  toggle()
}
onMounted(() => { if (deck.role === 'audience') window.addEventListener('keydown', onKey) })
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style>
.tb-bar {
  position: fixed; top: 10px; right: 10px; z-index: 50;
  display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 4px 10px;
  max-width: calc(100vw - 20px);
  padding: 4px; border-radius: 22px;
  background: rgb(20 24 31 / .86); color: #f1f3f6;
  font: 500 13px/1 system-ui, sans-serif;
  box-shadow: 0 2px 10px rgb(0 0 0 / .25);
}
.tb-group { display: flex; align-items: center; gap: 2px; }
.tb-group + .tb-group { padding-inline-start: 10px; border-inline-start: 1px solid rgb(255 255 255 / .25); }
.tb-label { margin-inline: 8px 4px; opacity: .75; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; }
.tb-bar kbd { font: inherit; padding: 1px 5px; border: 1px solid rgb(255 255 255 / .45); border-radius: 4px; }
.tb-bar button {
  font: inherit; color: inherit; cursor: pointer;
  padding: 6px 10px; border: 0; border-radius: 999px; background: transparent;
}
.tb-bar button:hover { background: rgb(255 255 255 / .14); }
.tb-bar button:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }
.tb-bar button[aria-checked="true"] { background: #f1f3f6; color: #14181f; font-weight: 700; }
.tb-bar .tb-ab { background: #ffd23f; color: #14181f; font-weight: 700; }
.tb-bar .tb-ab:hover { background: #ffe07a; }
.tb-bar .tb-ab kbd { border-color: rgb(20 24 31 / .5); }
</style>
