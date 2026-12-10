<!-- the same in Pug, checked through @vue/language-plugin-pug (vueCompilerOptions.plugins): a
     layout's parameters and its zones, and no other layout's. @vue-expect-error is a literal HTML
     comment line: Pug's own comments (// …) do not reach the check -->
<template lang="pug">
Deck
  Slide(layout="image-right" columns="3fr 2fr")
    template(#image="{ step }") {{ step.toFixed(0) }}
    h2 One picture
  Slide(layout="split" gap="96px" divider="2px solid red")
    template(#title)
      h2 Split
    div left
    div right
  Slide(layout="grid" columns="4" icon-size="64px")
    h2 Grid
    div
      Icon(name="lucide:rocket")
      h3 One
  Slide(style="--ar-agenda-current-weight: 400")
    h2 Agenda
    Agenda
    Agenda(current="2")
    Agenda(:current="2" :highlight="false")
  Slide
    h2 Key figures
    .cols-3
      Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down") vs Q2
      StatCard.elevated(:value="98.6" unit="%" delta="0.0 pt" trend="flat")
  Slide
    h2 Callouts
    Callout(type="tip" title="Tip") Run it with java Hello.java.
    Callout.filled(type="key" icon="lucide:flag" v-step="2")
      ul
        li One starter
  <!-- @vue-expect-error type is note, tip, key, warning or danger -->
  Callout(type="info")
  Slide(layout="callout" size="80px")
    blockquote Make it work.
    template(#author) Kent Beck
  Slide(layout="overlay" position="bottom-right" scrim="0")
    h2 Overlay
  Slide(layout="compare" look="columns" marker="'→'" backdrop="transparent")
    h2 Compare
    div
      small Today
      h3 Before
    div.recommended(v-step="2")
      h3 After
  <!-- @vue-expect-error compare's look is panels or columns -->
  Slide(layout="compare" look="cards")
  <!-- @vue-expect-error position is one of nine places -->
  Slide(layout="overlay" position="start end")
  <!-- @vue-expect-error columns is image-right's parameter, not cover's -->
  Slide(layout="cover" columns="2fr 1fr")
  Slide(layout="split")
    <!-- @vue-expect-error image is image-right's zone, not split's -->
    template(#image) picture
  Slide(layout="split")
    <!-- @vue-expect-error split has no zone: its sides are its body's children -->
    template(#left) left
  Slide
    <!-- @vue-expect-error the default layout has no zone -->
    template(#left) left
</template>
