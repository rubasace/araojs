<template lang="pug">
Deck
  Slide(layout="split" layout-columns="1fr auto")
    .middle
      h1 Thank you
      p Scan for the slides, the code and the links
      p.muted rubasace.github.io/araojs
    .middle
      Qr(value="https://rubasace.github.io/araojs/" style="--ar-qr-size: 15em")
</template>
