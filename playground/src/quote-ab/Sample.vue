<!-- One slide of the board, by kind: the same quotes in every option, so that only the option
     changes. cls is the class on its Quotes (looks.css); variant, for the testimonial row, who
     draws the card (card: a Card around each Quote; own: the Quote's own, qs-card).
       short      a one-line quote, author prop
       long       three lines, a phrase emphasised (a strong), author prop
       avatar     a quote whose author is an Avatar with a picture, a name and a role
       plain      the same quote, author prop only
       wall       three testimonials in a grid, each on a card, the quotes sized by the token
       wall-bare  the same, without the token: the title's size
     The testimonials are sample text, their people made up (initials, no pictures). -->
<template>
  <Slide v-if="kind === 'short'" align="center" fit>
    <Quote :class="cls" author="Edsger W. Dijkstra">Simplicity is prerequisite for reliability.</Quote>
  </Slide>
  <Slide v-else-if="kind === 'long'" align="center" fit>
    <Quote :class="cls" author="Donald E. Knuth">We should forget about small efficiencies, say about 97% of the time: <strong>premature optimization is the root of all evil</strong>. Yet we should not pass up our opportunities in that critical 3%.</Quote>
  </Slide>
  <Slide v-else-if="kind === 'avatar'" align="center" fit>
    <Quote :class="cls">Humans are <strong>allergic to change</strong>. They love to say, “We’ve always done it this way.” I try to fight that.<template #author><Avatar inline file="people/hopper.svg" name="Grace Hopper" role="Computer scientist · US Navy" /></template></Quote>
  </Slide>
  <Slide v-else-if="kind === 'plain'" align="center" fit>
    <Quote :class="cls" author="Grace Hopper">Humans are <strong>allergic to change</strong>. They love to say, “We’ve always done it this way.” I try to fight that.</Quote>
  </Slide>
  <Slide v-else-if="kind === 'wall' || kind === 'wall-bare'" layout="grid" fit :style="kind === 'wall' && variant === 'card' ? '--ar-quote-size: var(--ar-text-large)' : undefined">
    <h2>What teams say</h2>
    <template v-if="variant === 'own'">
      <Quote v-for="t in WALL" :key="t.name" :class="cls">{{ t.words }}<template #author><Avatar inline :name="t.name" :role="t.role" :tone="t.tone" /></template></Quote>
    </template>
    <template v-else>
      <Card v-for="t in WALL" :key="t.name">
        <Quote :class="cls">{{ t.words }}<template #author><Avatar inline :name="t.name" :role="t.role" :tone="t.tone" /></template></Quote>
      </Card>
    </template>
  </Slide>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import type { SceneKind } from './decisions'

defineProps({
  kind: { type: String as PropType<SceneKind>, required: true },
  cls: String,
  variant: String,
})

const WALL = [
  { words: 'We rebuilt the all-hands deck in an afternoon, and it finally looked like us.', name: 'Ana García', role: 'Staff engineer · Acme', tone: 'accent' },
  { words: 'Our talks stopped fighting the template.', name: 'Luis Pardo', role: 'Developer advocate · Northwind', tone: 'info' },
  { words: 'Every slide passes the contrast check before we go on stage.', name: 'Mei Chen', role: 'Design lead · Globex', tone: 'success' },
]
</script>
