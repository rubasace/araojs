<!-- A key figure on a card: a .card with a Stat in it, in one tag. It takes a Stat's props (value,
     unit, label, delta, trend, good) and its default slot (the caption), and passes them to the
     Stat; its classes are the card's (the root is the .card), so every look and modifier of a
     card is written on it as on any card: outlined, accent, elevated, rule-top (or another side),
     and a delta placement (delta-inline, delta-sup, delta-pill: Stat.vue) for the Stat in it.
       StatCard(value="€1.2M" label="Saved this year" delta="+18%") Finance, Q3 report
       StatCard.elevated.rule-left(value="64" unit="%" label="Gross margin")
     It is the same as writing the two (.card: Stat(…)): its look is the card's alone (utilities.css,
     Cards), its padding --ar-stat-card-pad (.75em: a figure in a third of the row fits; a card's,
     --ar-card-pad, is wider). Side by side, in columns or in compare, its Stat shares its rows
     with its neighbours (Stat.vue) -->
<template>
  <div class="card ar-stat-card">
    <Stat v-bind="props"><template v-if="$slots.default" #default><slot /></template></Stat>
  </div>
</template>

<script setup lang="ts">
import Stat from './Stat.vue'
import { statProps } from './stat-props'

defineOptions({ name: 'StatCard' })

const props = defineProps(statProps)
</script>

<style>
/* its padding, the card's (--ar-card-pad, which it reads) set to a Stat's: a style on it still
   sets its own (style="--ar-card-pad: 1em") */
.ar-slide .card.ar-stat-card { --ar-card-pad: var(--ar-stat-card-pad); }
/* straight in a centred slide's body (Slide.center), as wide as its content, in the middle */
.ar-slide.center > .ar-body > .ar-stat-card { align-self: center; }
</style>
