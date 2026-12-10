<template lang="pug">
Deck
  Slide(layout="compare" marker="'vs'")
    h2 Build or buy
    div
      h3 Build
      p.muted In-house, on our own stack
      ul.pros(aria-label="Pros")
        li Fits our process exactly
      ul.cons(aria-label="Cons")
        li Six months to a first release
        li A team to keep it running
    div.recommended(v-step="2")
      small Recommended
      h3 Buy
      p.muted A product, configured for us
      ul.pros(aria-label="Pros")
        li Live next quarter
        li Upgrades are the vendor's
      ul.cons(aria-label="Cons")
        li A licence per seat
</template>
