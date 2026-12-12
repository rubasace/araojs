<!-- One statement, huge: a figure ("90 %") or a phrase to remember, and what it means under it,
     small and muted. A block, in any layout; a statement that is the slide is a centred slide with
     a Statement in it:
       Slide(align="center")
         Statement(value="90 %") of our releases ship on a Friday
     Its props and slot:
       value     the figure or the phrase, huge, in the accent (--ar-statement-value-color)
       default   what explains it, under it (a few words, a p or two; none: the value alone)
     Its parts are divs, never a heading (as a Stat's): a Statement never names its slide (its
     first heading does: an h2 over it, or a visually hidden one, names it in the jump menu), and a
     layout's rule for the headings of its blocks does not reach it. Its design is its own: always
     centred inside its box, what explains it centred under the value. The block or the slide it
     is in only places that box, as wide as its content: at the start of a slide aligned at the
     start, in the middle of a centred one, at the end (the text alignment around it). No align
     prop. Sizes from the title's token: Slide(fit) and the scales shrink it as they shrink the
     title. The same on any slide. -->
<template>
  <div class="ar-statement">
    <div class="ar-statement-place">
      <div class="ar-statement-box">
        <div class="ar-statement-value">{{ value }}</div>
        <div class="ar-statement-text" v-if="$slots.default"><slot /></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'

defineOptions({ name: 'Statement' })

defineProps({
  // the figure or the phrase, as written ("90 %", "Nothing ships without a test."; :value="n")
  value: { type: [String, Number] as PropType<string | number>, required: true as const },
})
</script>

<style>
/* Its look, in any slide. Its tokens (tokens.css), each with its default, set by a theme, the
   project's :root, a slide or the Statement in its style:
     --ar-statement-size         its value's size (1.5x --ar-title)
     --ar-statement-value-color  its colour (--ar-accent-color)
     --ar-statement-text-color   what explains it (--ar-muted-color), at the text's size
   (0,2,0) under .ar-slide: a theme's or a deck's rule as specific, loaded after this file, wins.
   Its box (ar-statement-box) is a line's inline-block, as wide as its content (never wider than
   the block), so the text alignment around it places it (start, center, end), and everything in
   it is centred. The box sits on a line of its own (ar-statement-place, a block as wide as the
   root, from its top: vertical-align: top, no room under it), so that a root a layout lays out as
   a flex column (a side of split) still places it by the text alignment, never stretched across */
.ar-slide .ar-statement-place { display: block; min-width: 0; }
.ar-slide .ar-statement-box {
  display: inline-block; vertical-align: top;
  max-width: 100%; box-sizing: border-box;
  text-align: center;
}
.ar-slide .ar-statement-value {
  font-family: var(--ar-font-heading, inherit);
  font-size: var(--_ar-statement-size);
  font-weight: 700;
  line-height: 1.05;
  color: var(--_ar-statement-value-color);
}
.ar-slide .ar-statement-value:not(:last-child) { margin-bottom: .2em; }
.ar-slide .ar-statement-text { color: var(--_ar-statement-text-color); }
.ar-slide .ar-statement-text > :last-child { margin-bottom: 0; }
</style>
