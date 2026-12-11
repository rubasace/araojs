<template lang="pug">
Deck
  Slide
    h2 From idea to launch
    .stack.gap-lg
      Timeline(direction="horizontal" current="2")
        TimelineItem(label="Q1") Twelve customer interviews
        TimelineItem(label="Q2") A private beta
        TimelineItem(label="Q3") The public beta
        TimelineItem(label="Q4") General availability
      Process(v-step="2" current="2")
        ProcessStep #[strong Discover] Who needs it
        ProcessStep #[strong Define] One problem worth solving
        ProcessStep #[strong Build] The smallest fix
        ProcessStep #[strong Measure] Then decide
</template>
