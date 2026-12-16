<!-- What the decoders read of one option of the QR board (scan.json, written by
     scripts/qr-scan.mjs --summary): in every theme, jsQR's and paulmillr's reads; in the theme
     worn, the lowest contrast on the tile. -->
<template>
  <div class="qb-reads">
    <span :class="tone">{{ reads }}</span>
    <span class="muted">{{ here }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDeck } from 'araojs'
import scan from './scan.json'

const props = defineProps<{ of: string }>()
const deck = useDeck()
type Summary = { jsqr: { reads: number; of: number }; paulmillr: { reads: number; of: number }; themes: Record<string, { contrast: number; inverted: boolean }> }
const s = computed(() => (scan as { summary?: Record<string, Summary> }).summary?.[props.of])
const reads = computed(() => (s.value ? `jsQR ${s.value.jsqr.reads}/${s.value.jsqr.of} · qr ${s.value.paulmillr.reads}/${s.value.paulmillr.of}` : 'not read yet'))
const tone = computed(() => {
  const r = s.value
  if (!r) return 'muted'
  if (r.jsqr.reads === r.jsqr.of && r.paulmillr.reads === r.paulmillr.of) return 'qb-ok'
  return r.jsqr.reads / r.jsqr.of > 0.6 ? 'qb-some' : 'qb-bad'
})
const here = computed(() => {
  const t = s.value?.themes?.[deck.theme.value]
  return t ? `${t.contrast.toFixed(1)}:1 in ${deck.theme.value}${t.inverted ? ', inverted' : ''}` : ''
})
</script>
