<!-- A key figure on a card: a .card with a Stat in it, in one tag. It takes a Stat's props (value,
     unit, label, delta, trend, good, place) and its default slot (the caption), and passes them to
     the Stat; its classes and its style are the card's (the root is the .card), so every look and
     modifier of a card is written on it as on any card: outlined, accent, rule, rule-top (or
     another side: styles/modifiers/rule.css); it is a surface, raised as every card is
     (--ar-card-elevation: styles/modifiers/elevation.css), and a token in its style reaches the
     Stat (style="--ar-stat-delta-place: top-end", as place="top-end"). A Stat takes no rule: a
     rule on a key figure is its StatCard's.
       StatCard(value="€1.2M" label="Saved this year" delta="+18%") Finance, Q3 report
       StatCard.rule-start(value="64" unit="%" label="Gross margin" place="top-end")
     It is the same as writing the two (.card: Stat(…)): its look is the card's alone (utilities.css,
     Cards), its padding --ar-stat-card-pad (.75em: a figure in a third of the row fits; a card's,
     --ar-card-pad, is wider). Side by side, in columns, its Stat shares its rows with its
     neighbours (Stat.vue) -->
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
/* straight in the body of a slide aligned across (Slide(align="center"), align="end": Slide.vue's
   data-ar-align-x), as wide as its content, in the middle or at the end */
.ar-slide[data-ar-align-x="center"] > .ar-body > .ar-stat-card { align-self: center; }
.ar-slide[data-ar-align-x="end"] > .ar-body > .ar-stat-card { align-self: end; }
</style>
