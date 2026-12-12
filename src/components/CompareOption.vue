<!-- An option of a Compare (Compare.vue), written inside it: what it is, its name the h3 it starts
     with (after a Badge or two and a .kicker), then its text, its lists, a Card, a StatCard.
       CompareOption
         h3 Build
         ul.cons(aria-label="Cons")
           li Six months to a first release
     No props: one element, a div, its classes, its style (--ar-compare-align: start for it alone)
     and v-step go on it. It carries its Compare's marker as data-ar-marker (and, an arrow, its
     direction as data-ar-arrow), which its look draws before it when another option is shown
     before it (Compare.vue). Outside a Compare it warns, in
     development, and is a plain block. -->
<template>
  <div class="ar-compare-option" :data-ar-marker="compare?.marker.value ?? undefined" :data-ar-arrow="compare?.arrow.value ?? undefined"><slot /></div>
</template>

<script setup lang="ts">
import { inject } from 'vue'
import { COMPARE } from './compare'
import { warnOnce } from './warn-once'

defineOptions({ name: 'CompareOption' })

const compare = inject(COMPARE, null)
if (!compare) warnOnce('CompareOption outside a Compare: it is one of a Compare\'s options, written inside it')
</script>
