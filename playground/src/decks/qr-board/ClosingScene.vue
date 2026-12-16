<!-- A real closing slide, drawn small (Scene.vue): "Thank you", "Scan for the slides", the address,
     and the code beside them, large. The code takes the tokens given (qrStyle) and its logo; a
     code drawn bad on purpose (the lint's fixture) says so (unreadable: data-qb-expect, which the
     board's check, scripts/qr-board-check.mjs, expects not to read). -->
<template>
  <Scene>
    <Slide layout="split" layout-columns="1fr auto" class="qb-closing">
      <div class="middle qb-closing-words">
        <h1>Thank you</h1>
        <p class="kicker">Scan for the slides</p>
        <p class="text-lg">{{ shown }}</p>
        <p class="muted">Ana García · @anagarcia</p>
      </div>
      <div class="middle">
        <Qr :style="qrStyle" :value="value" :logo="logo" :data-qb-expect="unreadable ? 'unreadable' : undefined" />
      </div>
    </Slide>
  </Scene>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Scene from './Scene.vue'
import { SHORT } from './variants'

const props = withDefaults(defineProps<{ qrStyle?: string; logo?: string; value?: string; unreadable?: boolean }>(), {
  qrStyle: '', logo: undefined, value: SHORT, unreadable: false,
})
const shown = computed(() => props.value.replace(/^https?:\/\//, '').replace(/\/$/, ''))
</script>

<style>
.qb-closing .ar-qr { --ar-qr-size: 15em; }
.qb-closing-words h1 { margin: 0 0 .3em; }
.qb-closing-words p { margin: .15em 0; }
</style>
