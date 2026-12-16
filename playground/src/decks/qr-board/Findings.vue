<!-- What the QR lint (core/lint.ts, lintQr) says of the codes in the scene it holds: run on that
     scene's slide once its board slide is on screen (laid out) and its codes are drawn, and again
     when the board wears another theme. The
     same findings the slide's own watch prints in development ("[arao] qr: …"), the export lists
     and --strict-layout fails on. -->
<template>
  <div ref="el" class="qb-findings">
    <slot />
    <ul class="qb-findings-list" data-ar-wrap-ok>
      <li v-if="!found" class="muted">Reading…</li>
      <li v-else-if="!found.length" class="qb-ok">Nothing found</li>
      <li v-for="(f, i) in found" :key="i"><b>{{ f.box }}</b> {{ f.text }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useDeck } from 'araojs'
import { lintQr, type Lint } from '../../../../src/core/lint'
import { useSlideActive } from '../../../../src/state/slide'

const el = ref<HTMLElement>()
const found = ref<Lint[] | null>(null)
const deck = useDeck()
async function look() {
  found.value = null
  for (let i = 0; i < 100; i++) {
    await new Promise((r) => setTimeout(r, 100))
    const slide = el.value?.querySelector<HTMLElement>('.qb-scene .ar-slide')
    if (slide?.offsetWidth && slide.querySelector('.ar-qr[data-ar-qr-version]') && !slide.querySelector('[data-ar-busy]')) {
      found.value = lintQr(slide)
      return
    }
  }
  found.value = []
}
const active = useSlideActive()
onMounted(() => { if (active?.value) look() })
watch(() => [deck.theme.value, active?.value], () => { if (active?.value) look() })
</script>
