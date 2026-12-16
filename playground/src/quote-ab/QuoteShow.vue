<!-- The Quote showcase (ns5/quote-ab): one page, the sample quotes every look is judged on (short,
     two paragraphs, medium, long; with and without an Avatar; in content; in a row of cards), each a
     real slide drawn small in the theme picked, and the control panel docked on the right
     (QuotePanel.vue). The panel's state is Quote's look as tokens: this page writes them, as the
     CSS a deck would paste, on :root (a style element of its own), so every slide follows at once,
     as a deck would (Quote reads them by style queries). The page itself wears no theme (the
     engine's defaults): a theme on it would be inherited by every slide, and a slide in another
     theme would take the page's value for each token its own theme leaves alone. It is a .ar-slide
     only so that Arao's components (Badge, in the panel) draw on it. -->
<template lang="pug">
.qsh.ar-slide(:class="{ 'qsh-docked': state.panel }")
  main.qsh-main
    header.qsh-head
      h1 Quote · its look
      p.qsh-sub
        | Six slides, the same in every look. Pick a preset or move one axis at a time in the panel; each axis is one
        | #[code --ar-quote-*] token. The link keeps what you set.
    .qsh-grid(:class="{ 'qsh-grid-1': state.cols === 1 }")
      Scene(v-for="s in SAMPLES" :key="s.kind" :theme="state.theme" :label="s.label")
        Sample(:kind="s.kind")
    footer.qsh-foot
      p
        | Quotes: Edsger W. Dijkstra, EWD498, “How do we tell truths that might hurt?” (1975); Donald E. Knuth, “Structured
        | Programming with go to Statements”, Computing Surveys 6:4 (1974); Grace Hopper, in “The Wit and Wisdom of Grace Hopper”,
        | OCLC Newsletter 167 (1987). Portrait: Grace M. Hopper, 1984, official US Navy photograph by James S. Davis, public domain.
        | The testimonials and their people are made up.
  QuotePanel
</template>

<script setup lang="ts">
import { onBeforeUnmount, watchEffect } from 'vue'
import Scene from './Scene.vue'
import Sample from './Sample.vue'
import QuotePanel from './QuotePanel.vue'
import { declarations, state, type SampleKind } from './state'

const SAMPLES: { kind: SampleKind; label: string }[] = [
  { kind: 'short', label: 'Short: one line, its author a name' },
  { kind: 'two', label: 'Two paragraphs, its author an Avatar (initials)' },
  { kind: 'medium', label: 'Medium: three lines, its author an Avatar with a picture' },
  { kind: 'long', label: 'Long: six lines, its author a name' },
  { kind: 'content', label: 'In content: under a title, on a slide aligned at the top start' },
  { kind: 'wall', label: 'Testimonials: three in a row, each on a Card (--ar-quote-size: var(--ar-text-large))' },
]

// the look on :root, as a deck's CSS would set it: every slide follows
const sheet = document.createElement('style')
sheet.id = 'qsh-look'
document.head.append(sheet)
watchEffect(() => {
  const lines = declarations(state.values)
  sheet.textContent = lines.length ? `:root {\n${lines.map((l) => `  ${l}`).join('\n')}\n}` : ''
})
onBeforeUnmount(() => sheet.remove())
</script>

<style>
html, body { margin: 0; }
:root { --qsp-w: 340px; }
/* the page: a .ar-slide for Arao's components, laid out as a page; the engine's colours and text
   font, at a page's size */
.qsh.ar-slide {
  position: static; inset: auto; display: block; isolation: auto;
  min-height: 100vh; padding: 0;
  background: var(--ar-bg-color); color: var(--ar-fg-color);
  font-family: var(--ar-font-sans); font-size: 16px; line-height: 1.45;
}
.qsh.ar-slide :is(h1, h2) { margin: 0; color: inherit; line-height: 1.2; }
.qsh.ar-slide p { margin: 0; }
.qsh code { font-family: var(--ar-font-mono); font-size: .9em; }
.qsh-main { box-sizing: border-box; padding: 20px 24px 32px; }
.qsh-docked .qsh-main { margin-right: var(--qsp-w); }
.qsh.ar-slide .qsh-head h1 { font-size: 24px; font-family: var(--ar-font-heading, inherit); }
.qsh-sub { color: var(--ar-muted-color); font-size: 15px; margin: 4px 0 18px !important; max-width: 60em; }
.qsh-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 18px; }
.qsh-grid-1 { grid-template-columns: minmax(0, 1fr); max-width: 1400px; }
@media (max-width: 1100px) { .qsh-grid { grid-template-columns: minmax(0, 1fr); } }
.qsh.ar-slide .qsh-scene { margin: 0; }
.qsh-scene-box {
  position: relative; aspect-ratio: 16 / 9; overflow: hidden;
  border-radius: 6px;
  box-shadow: 0 0 0 1px color-mix(in srgb, currentColor 22%, transparent);
}
.qsh-scene-cap { margin-top: 6px; font-size: 13px; color: var(--ar-muted-color); }
.qsh-foot { margin-top: 28px; font-size: 12px; color: var(--ar-muted-color); max-width: 70em; }
</style>
