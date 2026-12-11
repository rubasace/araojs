<template lang="pug">
Deck
  Slide
    h2 Build or buy
    Compare(marker="vs")
      CompareOption
        Card
          h3 Build
          p.muted In-house, on our own stack
          ul.pros(aria-label="Pros")
            li Fits our process exactly
          ul.cons(aria-label="Cons")
            li Six months to a first release
            li A team to keep it running
      CompareOption(v-step="2")
        Card(tone="accent")
          Badge(tone="accent" pin) Recommended
          h3 Buy
          p.muted A product, configured for us
          ul.pros(aria-label="Pros")
            li Live next quarter
            li Upgrades are the vendor's
          ul.cons(aria-label="Cons")
            li A licence per seat
</template>
