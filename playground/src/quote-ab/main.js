// The Quote showcase (ns5/quote-ab): a plain page, not a deck. The engine is installed in an app
// shell of its own (createApp(…).use(Arao)), and each scene is a real slide drawn small: a deck of
// its own in the thumbnail view (Scene.vue). Avatar comes with the engine (PR #145, feat/avatar,
// which this branch is built on). Served at /quote-ab/ by the playground's dev server.
import { createApp } from 'vue'
import Arao from 'araojs'
import QuoteShow from './QuoteShow.vue'

createApp(QuoteShow).use(Arao).mount('#app')
