<template lang="pug">
Deck
  Slide(layout="grid" align="start")
    p.kicker.line Part 2 · Architecture
    h2 Say where the talk is
    div
      p.kicker.line Step 1
      h3 Ingest
      p Every event lands in one queue
    div
      p.kicker.line Step 2
      h3 Enrich
      p Each event gets its customer
    div
      p.kicker.line Step 3
      h3 Serve
      p One API answers them all
</template>
