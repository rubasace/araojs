<!-- One option of the QR board in a real closing slide, drawn small (Scene.vue): "Thank you",
     "Scan for the slides" and the address, and the code, placed one of three ways:
       split   the words on the left, the code on the right, large (the board's default)
       centre  the code in the middle, the words under it
       corner  the words are the slide, the code small in its bottom corner
     The code takes the option's tokens (qrStyle), a modifier class (cls: elevated), its logo, and,
     with card, a Card round it with "Scan for the slides" under it; the #logo template, when
     given, is its logo (Qr's own #logo). -->
<template>
  <Scene>
    <Slide v-if="place === 'centre'" align="center" class="qb-closing qb-closing-centre">
      <h2>Thank you</h2>
      <component :is="card ? Card : 'div'" :class="card ? 'qb-qr-card' : 'qb-qr-plain'">
        <Qr :class="cls" :style="qrStyle" :value="value" :logo="logo">
          <template v-if="$slots.logo" #logo><slot name="logo" /></template>
        </Qr>
        <p v-if="card" class="muted text-sm">Scan for the slides</p>
      </component>
      <p class="muted">Scan for the slides · {{ shown }}</p>
    </Slide>
    <Slide v-else-if="place === 'corner'" class="qb-closing qb-closing-corner">
      <div class="qb-closing-words">
        <h1>Thank you</h1>
        <p class="kicker">Questions?</p>
        <p class="text-lg">Ana García · @anagarcia</p>
      </div>
      <div class="qb-corner">
        <p class="muted text-sm">The slides<br />{{ shown }}</p>
        <Qr :class="cls" :style="qrStyle" :value="value" :logo="logo">
          <template v-if="$slots.logo" #logo><slot name="logo" /></template>
        </Qr>
      </div>
    </Slide>
    <Slide v-else layout="split" layout-columns="1fr auto" class="qb-closing qb-closing-split">
      <div class="middle qb-closing-words">
        <h1>Thank you</h1>
        <p class="kicker">Scan for the slides</p>
        <p class="text-lg">{{ shown }}</p>
        <p class="muted">Ana García · @anagarcia</p>
      </div>
      <div class="middle">
        <component :is="card ? Card : 'div'" :class="card ? 'qb-qr-card' : 'qb-qr-plain'">
          <Qr :class="cls" :style="qrStyle" :value="value" :logo="logo">
            <template v-if="$slots.logo" #logo><slot name="logo" /></template>
          </Qr>
          <p v-if="card" class="muted text-sm">Scan for the slides</p>
        </component>
      </div>
    </Slide>
  </Scene>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Card } from 'araojs'
import Scene from './Scene.vue'
import { SHORT } from './variants'

const props = withDefaults(defineProps<{ cls?: string; qrStyle?: string; logo?: string; value?: string; place?: 'split' | 'centre' | 'corner'; card?: boolean }>(), {
  cls: undefined, qrStyle: '', logo: undefined, value: SHORT, place: 'split', card: false,
})
const shown = computed(() => props.value.replace(/^https?:\/\//, '').replace(/\/$/, ''))
</script>

<style>
/* what a deck would write in its own closing slide: the code's size (a token), the words' room */
.qb-closing-split .ar-qr { --ar-qr-size: 15em; }
.qb-closing-split .qb-qr-card .ar-qr { --ar-qr-size: 13em; }
.qb-closing-centre .ar-qr { --ar-qr-size: 12em; margin: .3em 0; }
.qb-closing-corner .ar-qr { --ar-qr-size: 6em; }
.qb-closing-words h1 { margin: 0 0 .3em; }
.qb-closing-words p { margin: .15em 0; }
.qb-qr-plain { display: contents; }
.qb-qr-card { display: grid; justify-items: center; gap: .4em; }
.qb-qr-card p { margin: 0; }
.qb-corner { position: absolute; right: var(--ar-pad-x); bottom: calc(var(--ar-pad-y) * .7); display: flex; align-items: end; gap: .6em; text-align: end; }
.qb-corner p { margin: 0; }
</style>
