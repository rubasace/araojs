<!-- the same in Pug, checked through @vue/language-plugin-pug (vueCompilerOptions.plugins): a
     slide's props, its kind, a layout's parameters and its zones, and no other layout's. @vue-expect-error is a literal HTML
     comment line: Pug's own comments (// …) do not reach the check -->
<template lang="pug">
Deck
  Slide(kind="cover" layout-bar-color="gold" role="region" aria-label="The opening")
    .bar
    h1 A talk
  Slide(layout="image-right" layout-columns="3fr 2fr")
    template(#image="{ step }") {{ step.toFixed(0) }}
    h2 One picture
  Slide(layout="split" layout-gap="96px" layout-divider="2px solid red" align="top-start")
    template(#title)
      h2 Split
    div left
    div right
  Slide(layout="grid" layout-columns="4" layout-icon-size="64px" fit)
    h2 Grid
    div
      Icon(name="lucide:rocket")
      h3 One
  Slide(style="--ar-agenda-current-weight: 400")
    h2 Agenda
    Agenda
    Agenda(current="2")
    Agenda(:current="2" :highlight="false")
  Slide(scale="80" :footer="false")
    h2 Key figures
    .cols-3
      Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down") vs Q2
      StatCard(:value="98.6" unit="%" delta="0.0 pt" trend="flat")
  Slide
    h2 Callouts
    Callout(type="tip" title="Tip") Run it with java Hello.java.
    Callout.rule(type="important" icon="lucide:flag" v-step="2")
      ul
        li One starter
  <!-- @vue-expect-error type is note, tip, important, warning or caution -->
  Callout(type="info")
  Callout(type="tip" tone="important" title="Its colour by name")
  <!-- @vue-expect-error tone is neutral, accent, info, success, warning, danger or important -->
  Callout(tone="violet")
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
    Process(advance)
      ProcessStep(title="Build") The smallest fix
    Timeline(advance v-step-from="2")
      TimelineItem(label="Q1") Discovery
  <!-- @vue-expect-error direction is vertical or horizontal -->
  Timeline(direction="across")
  Slide
    h2 Options
    Compare(marker="→" divider)
      CompareOption: StatCard(value="1")
      CompareOption(v-step="2") After
  Slide(align="center")
    Quote(author="Grace Hopper" mark="none") A ship in port is safe.
  Slide(align="center")
    Statement(value="90 %") of our releases ship on a Friday
  Slide
    Img(file="city.jpg" alt="The city" caption="At night")
    Img(file="city.jpg" alt="The city")
      template(#caption) At #[strong night]
  Slide(layout="split")
    Frame(kind="phone" caption="The app")
      Img(file="app.png" alt="The app" position="center 40%")
    Frame(kind="browser" url="https://example.com")
      template(#url) #[strong example.com]/docs
  <!-- @vue-expect-error value is required -->
  Statement
  <!-- @vue-expect-error kind is one of the eight kinds -->
  Frame(kind="tv")
  Frame
    <!-- @vue-expect-error a Frame's templates are url and caption: address is none -->
    template(#address) example.com
  Frame(kind="window")
    <!-- @vue-expect-error a Frame's templates are url and caption: title is none (a window's title is name) -->
    template(#title) A title
  Slide(layout="grid")
    h2 The team
    Avatar(file="city.jpg" name="Ana García" role="Staff engineer") @anagarcia
    Avatar(inline logo name="Acme Inc." initials="A" tone="info")
    Avatar(file="city.jpg" alt="Ana García")
  Slide(align="center")
    Quote A ship in port is safe.
      template(#author)
        Avatar(inline name="Grace Hopper")
  <!-- @vue-expect-error tone is one of the palette's six -->
  Avatar(tone="violet")
  Slide(layout="callout" layout-size="80px")
    blockquote Make it work.
    template(#author) Kent Beck
  Slide(kind="section" layout="callout" layout-mark="none")
    h2 A part
    template(#author) Kent Beck
  Slide(layout="callout" layout-mark="'«'" layout-weight="none")
  Slide(kind="section" layout-tone="navy")
    h1 Part two
  Slide(kind="end" layout="full")
    h2 Thanks
  Slide(layout="full" align="bottom-start")
    Background(src="city.jpg" :opacity="0.3")
    h2 Over a picture
  <!-- @vue-expect-error the callout's mark is a CSS string, its quotes written ('«'), or none -->
  Slide(layout="callout" layout-mark="«")
  <!-- @vue-expect-error kind is cover, section or end -->
  Slide(kind="divider")
  <!-- @vue-expect-error align is one of nine points: left is none -->
  Slide(align="left")
  <!-- @vue-expect-error a parameter is written with its prefix: columns alone is no attribute -->
  Slide(layout="image-right" columns="2fr 1fr")
  <!-- @vue-expect-error layout is a layout's name, the library's or the project's -->
  Slide(layout="nope")
  <!-- @vue-expect-error columns is image-right's parameter, not cover's -->
  Slide(kind="cover" layout-columns="2fr 1fr")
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
