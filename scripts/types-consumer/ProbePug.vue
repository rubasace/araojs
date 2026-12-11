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
      StatCard(:value="98.6" unit="%" delta="0.0 pt" trend="flat" place="top-end")
  Slide
    h2 Callouts
    Callout(type="tip" title="Tip") Run it with java Hello.java.
    Callout.rule(type="important" icon="lucide:flag" v-step="2")
      ul
        li One starter
  <!-- @vue-expect-error type is note, tip, important, warning or caution -->
  Callout(type="info")
  Slide
    h2 Cards
    .cols-3
      Card(tone="accent")
        Badge(tone="accent" look="solid" pin) Recommended
        h3 Team
      Card.rule-start(look="outlined") Plain
      Table(compact)
        tr
          td EMEA
  <!-- @vue-expect-error a card's look is soft or outlined -->
  Card(look="solid")
  <!-- @vue-expect-error pin is a boolean or one of six places -->
  Badge(pin="middle")
  Slide(v-slot="{ step }")
    h2 Sequences
    Timeline(direction="horizontal")
      TimelineItem(label="Q1") Discovery
      TimelineItem(label="Q2" v-step="2" state="current") A private beta
    Process(:current="step + 1")
      ProcessStep(title="Build") The smallest fix
  <!-- @vue-expect-error direction is vertical or horizontal -->
  Timeline(direction="across")
  Slide
    h2 Options
    Compare(marker="→" divider)
      CompareOption: StatCard(value="1")
      CompareOption(v-step="2") After
  Slide.center
    Quote(author="Grace Hopper" mark="none") A ship in port is safe.
  Slide.center
    Statement(value="90 %") of our releases ship on a Friday
  Slide
    Caption(file="city.jpg" alt="The city") At night
  <!-- @vue-expect-error value is required -->
  Statement
  Slide(layout="callout" size="80px")
    blockquote Make it work.
    template(#author) Kent Beck
  Slide(layout="overlay" position="bottom-right" scrim="0")
    h2 Overlay
  Slide(layout="compare" align="start" marker="'→'" backdrop="transparent")
    h2 Compare
    div
      Badge(tone="neutral") Today
      h3 Before
    div(v-step="2")
      h3 After
  <!-- @vue-expect-error compare's look is columns or panels -->
  Slide(layout="compare" look="cards")
  Slide(layout="compare" marker="none")
  Slide(layout="quote" mark='"«"')
  <!-- @vue-expect-error compare's marker is a CSS string, its quotes written ('vs'), or none -->
  Slide(layout="compare" marker="vs")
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
