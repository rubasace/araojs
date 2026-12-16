<template lang="pug">
Deck
  Slide
    h2 The islands, on every screen
    .cols.grow(style="--ar-cols: 3fr 1fr")
      Frame(url="https://example.com/islands/")
        Img(file="cies.svg" alt="The Cíes islands at dusk, on the site's home page")
      Frame(kind="phone")
        Img(file="cies.svg" alt="The Cíes islands at dusk, in the app" position="30% top")
</template>
