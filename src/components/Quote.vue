<!-- A quotation, big, opened by a large decorative mark, its author under it, small and muted. A
     block, in any layout; a quote that is the slide is a centred slide with a Quote in it:
       Slide(align="center")
         Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.
     Its content is the default slot: the quote's words (a sentence, or paragraphs). Its props:
       author   who said it, under the quote, after a dash (none by default)
       mark     the decorative mark over its first line ("“" by default: mark="«" another; none
                for none)
     A figure: the quote a blockquote, its author the figure's figcaption, so a screen reader reads
     the quote and then who said it. The mark is drawn (aria-hidden: a screen reader reads the words
     alone). Its design is its own: always centred inside its box, the quote at most 24em of its
     own text wide and in the middle of it, its mark and its author centred over and under it. The
     block or the slide it is in only places that box, as wide as its content: at the start of a
     slide aligned at the start, in the middle of a centred one, at the end (the text alignment
     around it). No align prop. Sizes from the title's token: Slide(fit) and the scales shrink it
     as they shrink the title. The same on any slide.
     PROTOTYPE for issue #131 (design board, option 5B, not merged): the author template, when it
     writes something, is the author instead of the prop (as an Img's caption template): a Person
     there is the author with its picture, without the dash.
       Quote Simplicity is prerequisite for reliability.
         template(#author)
           Person(inline file="people/ana.svg" name="Ana García" role="Staff engineer · Acme") -->
<template>
  <div class="ar-quote">
    <div class="ar-quote-place">
      <figure class="ar-quote-box">
        <blockquote class="ar-quote-text"><span class="ar-quote-mark" aria-hidden="true" v-if="sign">{{ sign }}</span><slot /></blockquote>
        <figcaption class="ar-quote-author" v-if="written() || author"><slot v-if="written()" name="author" /><template v-else>{{ author }}</template></figcaption>
      </figure>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Comment, Fragment, Text, computed, useSlots, type VNode } from 'vue'

defineOptions({ name: 'Quote' })

const props = defineProps({
  // who said it, under the quote
  author: String,
  // the decorative mark over its first line; none for none
  mark: { type: String, default: '“' },
})

// the author template, when it writes something (Img.vue's caption template, the same rule)
const slots = useSlots()
const blank = (nodes: VNode[]): boolean => nodes.every((n) =>
  n.type === Comment || (n.type === Text && !String(n.children ?? '').trim())
  || (n.type === Fragment && Array.isArray(n.children) && blank(n.children as VNode[])))
const written = () => {
  const nodes = slots.author?.() as VNode[] | undefined
  return !!nodes && !blank(nodes)
}

const sign = computed(() => {
  const mark = props.mark.trim()
  return mark && mark !== 'none' ? mark : null
})
</script>

<style>
/* Its look, in any slide. Its tokens (tokens.css), each with its default, set by a theme, the
   project's :root, a slide or the Quote in its style:
     --ar-quote-size          the quote's size (0.8x --ar-title)
     --ar-quote-mark-color    its mark (--ar-accent-color)
     --ar-quote-author-color  its author (--ar-muted-color)
   Its author is small (--ar-text-small) and upright, after a dash. (0,2,0) under .ar-slide: a
   theme's or a deck's rule as specific, loaded after this file, wins.
   Its box (ar-quote-box) is a line's inline-block, as wide as its content (never wider than the
   block), so the text alignment around it places it (start, center, end: a slide's align, a
   .center block, a card's), and everything in it is centred: its quote, at most 24em, in the
   middle of the box (auto margins), whatever its length. The box sits on a line of its own
   (ar-quote-place, a block as wide as the root, from its top: vertical-align: top, no room under
   it), so that a root a layout lays out as a flex column (a side of split) still places it by the
   text alignment, never stretched across */
.ar-slide .ar-quote { margin: 0; }
.ar-slide .ar-quote-place { display: block; min-width: 0; }
.ar-slide .ar-quote-box {
  display: inline-block; vertical-align: top;
  max-width: 100%; box-sizing: border-box;
  margin: 0;
  text-align: center;
}
.ar-slide .ar-quote-text {
  max-width: 24em;
  margin: 0 auto .6em;
  font-family: var(--ar-font-heading, inherit);
  font-size: var(--_ar-quote-size);
  line-height: 1.2;
}
.ar-slide .ar-quote-text:last-child { margin-bottom: 0; }
.ar-slide .ar-quote-text > :last-child { margin-bottom: 0; }
/* its mark: large, in its colour, above the quote's first line. Its box is trimmed (text-box) to
   the font's cap height on top and its text edge below (the bottom of descenders, not the
   baseline), so a mark that sits high (“), one on the x-height («, ») and one under the baseline
   („) all end above the quote; a browser without text-box gives it its whole line, a little
   further from the quote, never over it */
.ar-slide .ar-quote-mark {
  display: block;
  font-size: 3em;
  line-height: 1;
  text-box: trim-both cap text;
  color: var(--_ar-quote-mark-color);
}
.ar-slide .ar-quote-author {
  margin: 0;
  font-size: var(--ar-text-small);
  font-style: normal;
  color: var(--_ar-quote-author-color);
}
.ar-slide .ar-quote-author::before { content: "\2014\00A0"; }
/* prototype (#131, 5B): a Person as its author, without the dash, a little further from the quote */
.ar-slide .ar-quote-author:has(> .ar-person)::before { content: none; }
.ar-slide .ar-quote-author:has(> .ar-person) { margin-top: .9em; }
</style>
