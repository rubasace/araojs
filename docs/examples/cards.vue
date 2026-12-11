<template lang="pug">
Deck
  Slide
    h2 Plans #[span.badge Billed yearly]
    .cols-3
      .card(v-for="(p, i) in plans" :key="p.name" :class="p.look" v-step="i + 1")
        span.badge.accent.solid.pin(v-if="p.look === 'accent'") Recommended
        h3 {{ p.name }}
        p #[span.text-xl {{ p.price }}] #[br] #[span.text-sm.muted {{ p.per }}]
        ul.text-sm
          li(v-for="f in p.features" :key="f") {{ f }}
</template>

<script setup>
const plans = [
  { name: 'Starter', look: '', price: '$0', per: 'forever', features: ['One deck', 'PDF export'] },
  { name: 'Team', look: 'accent', price: '$12', per: 'a seat, a month', features: ['Every deck', 'A theme of your own'] },
  { name: 'Enterprise', look: 'outlined', price: 'Custom', per: 'a yearly contract', features: ['Single sign-on', 'Support'] },
]
</script>
