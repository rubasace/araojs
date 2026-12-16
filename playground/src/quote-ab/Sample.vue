<!-- One slide of the showcase, by kind: the quotes every look is judged on.
       short       one line, its author a name (the author prop)
       two         two paragraphs, its author an Avatar (initials: a made-up person)
       medium      three lines, its author an Avatar with a picture, a name and a role
       long        five lines, its author a name
       content     a quote in content: under a title, on a slide aligned at the top start
       wall        three testimonials in a row, each on a Card, the quotes sized by the token
     The testimonials are sample text, their people made up (initials, no pictures). -->
<template>
  <Slide v-if="kind === 'short'" align="center" fit>
    <Quote author="Edsger W. Dijkstra">Simplicity is prerequisite for reliability.</Quote>
  </Slide>
  <Slide v-else-if="kind === 'two'" align="center" fit>
    <Quote><p>We rebuilt the all-hands deck in an afternoon.</p><p>It finally looked like us.</p><template #author><Avatar inline name="Ana García" role="Staff engineer · Acme" tone="accent" /></template></Quote>
  </Slide>
  <Slide v-else-if="kind === 'medium'" align="center" fit>
    <Quote>Humans are allergic to change. They love to say, “We’ve always done it this way.” I try to fight that.<template #author><Avatar inline file="people/hopper.svg" name="Grace Hopper" role="Computer scientist · US Navy" /></template></Quote>
  </Slide>
  <Slide v-else-if="kind === 'long'" align="center" fit>
    <Quote author="Donald E. Knuth">Programmers waste enormous amounts of time thinking about, or worrying about, the speed of noncritical parts of their programs, and these attempts at efficiency actually have a strong negative impact when debugging and maintenance are considered. We should forget about small efficiencies, say about 97% of the time: premature optimization is the root of all evil.</Quote>
  </Slide>
  <Slide v-else-if="kind === 'content'" align="top-start" fit>
    <h2>What makes a programmer</h2>
    <Quote author="Edsger W. Dijkstra">Besides a mathematical inclination, an exceptionally good mastery of one’s native tongue is the most vital asset of a competent programmer.</Quote>
  </Slide>
  <Slide v-else-if="kind === 'wall'" layout="grid" fit style="--ar-quote-size: var(--ar-text-large)">
    <h2>What teams say</h2>
    <Card v-for="t in WALL" :key="t.name">
      <Quote>{{ t.words }}<template #author><Avatar inline :name="t.name" :role="t.role" :tone="t.tone" /></template></Quote>
    </Card>
  </Slide>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import type { SampleKind } from './state'

defineProps({
  kind: { type: String as PropType<SampleKind>, required: true },
})

const WALL = [
  { words: 'Our talks stopped fighting the template.', name: 'Luis Pardo', role: 'Developer advocate · Northwind', tone: 'info' },
  { words: 'Every slide passes the contrast check before we go on stage.', name: 'Mei Chen', role: 'Design lead · Globex', tone: 'success' },
  { words: 'We moved forty decks in a week.', name: 'Sam Okafor', role: 'Platform lead · Initech', tone: 'warning' },
]
</script>
