<template lang="pug">
Deck
  Slide
    h2 From idea to launch
    .stack.gap-lg
      ol.timeline.horizontal
        li.done #[strong Q1] Twelve customer interviews
        li.current #[strong Q2] A private beta
        li #[strong Q3] The public beta
        li #[strong Q4] General availability
      ol.process.chevrons(v-step="2")
        li #[strong Discover] Who needs it, and why
        li #[strong Define] One problem worth solving
        li #[strong Build] The smallest answer
        li #[strong Measure] Then decide
</template>
