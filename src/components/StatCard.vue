<!-- A key figure on a card: a Card with a Stat in it, in one tag. It takes a Stat's props (value,
     unit, label, delta, trend, good) and its default slot (the caption), which it passes to
     the Stat, and a Card's (tone, look), which it passes to the Card; its classes and its style
     are the card's (its root is the Card), so every modifier of a card is written on it as on any
     card: rule, rule-top (or another side: styles/modifiers/rule.css), elevated; it is a surface,
     raised as every card is (--ar-card-elevation: styles/modifiers/elevation.css), and a token in
     its style reaches the Stat (style="--ar-stat-delta-place: top-end"). A
     Stat takes no rule: a rule on a key figure is its StatCard's.
       StatCard(value="€1.2M" label="Saved this year" delta="+18%") Finance, Q3 report
       StatCard.rule-start(value="64" unit="%" label="Gross margin" tone="accent" style="--ar-stat-delta-place: top-end")
       StatCard(value="98.6%" label="Uptime")
         Badge(tone="success" pin) Live
     It has no slot of its own for anything else: a pinned Badge written in its default slot (the
     Stat's caption) pins to its card, the nearest surface (Badge.vue), whether the caption has
     words or not (a caption of pinned badges alone is no caption: Stat.vue).
     It is the same as writing the two (Card: Stat(…)): its look is the card's alone (Card.vue), its
     padding --ar-stat-card-pad-y and -x (.75em and .85em: a figure in a third of the
     row fits; a card's, --ar-card-pad-y and -x, is wider). Side by side, in columns, its Stat shares its rows with its
     neighbours (Stat.vue) -->
<template>
  <Card class="ar-stat-card" :tone="tone" :look="look">
    <Stat v-bind="stat"><template v-if="$slots.default" #default><slot /></template></Stat>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Card from './Card.vue'
import Stat from './Stat.vue'
import { cardProps } from './card-props'
import { statProps } from './stat-props'

defineOptions({ name: 'StatCard' })

const props = defineProps({ ...statProps, ...cardProps })
// the Stat's own, without the Card's
const stat = computed(() => {
  const { tone: _tone, look: _look, ...own } = props
  return own
})
</script>

<style>
/* its padding, the card's (--ar-card-pad-y and -x, which it reads) set to a Stat's: a style on
   it still sets its own (style="--ar-card-pad-y: 1em") */
.ar-slide .ar-card.ar-stat-card {
  --ar-card-pad-y: var(--ar-stat-card-pad-y); --ar-card-pad-x: var(--ar-stat-card-pad-x);
}
/* straight in the body of a slide aligned across (Slide(align="center"), align="end": Slide.vue's
   data-ar-align-x), as wide as its content, in the middle or at the end */
.ar-slide[data-ar-align-x="center"] > .ar-body > .ar-stat-card { align-self: center; }
.ar-slide[data-ar-align-x="end"] > .ar-body > .ar-stat-card { align-self: end; }
</style>
