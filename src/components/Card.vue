<!-- A surface for one block: a feature, a plan, a person, a figure. It goes where a block goes:
     straight in columns (.cols, .cols-3: as tall as its row), in a .stack or a .row, as a side of
     split, as a block of grid, in a zone.
       Card
         Icon(name="lucide:rocket" size="64")
         h3 Starter
         p One deck, a PDF
       Card(tone="accent")
         Badge(tone="accent" look="solid" pin) Recommended
         h3 Team
       Card.row(look="outlined")
         Icon(name="lucide:users" size="96")
         .grow
           h3 Ana Ruiz
     Its content is the default slot, laid out as a column (grow on a child fills the rest; middle,
     bottom, center on the card place it; row on it, an icon beside the text). Its first heading
     straight in it (after a Badge or an Icon), whatever its tag, is the card's: bold, a size up
     from its text, in its text colour (in a row, the first in the text beside the icon); an Icon
     first in it is in its accent (give it a size). Its props:
       tone   one of the palette's six (neutral, accent, info, success, warning, danger): what it
              means, the one that stands out (the recommended plan) in the accent. Its edge and its
              heading in the tone's colour, its Icon and its rule too, and, soft, a fill of its
              tint; its text keeps its colour. None: a card of no tone, a faint fill of its text
              colour, its Icon and its rule in its accent (--ar-card-accent, the theme's accent)
       look   soft (the default, named: a fill, no edge unless it has a tone) or outlined (an
              edge, no fill)
     It is a surface: raised above the slide by default, a shadow under it (--ar-card-elevation,
     else --ar-elevation; none on it or around it lays it flat: styles/modifiers/elevation.css),
     and it takes the modifiers as classes on it: a rule (Card.rule-start, rule-top…:
     styles/modifiers/rule.css), elevated. A Badge with pin anywhere in it, its nearest surface,
     sits on its edge (Badge.vue). Its classes and its style are its root's (a div), so a placement
     class on it (row, stack, center, grow) and a token in its style (style="--ar-card-pad: .6em")
     are the card's. Its parts, hooks for a theme's or a deck's CSS:
       ar-card                  the box
       ar-card-<look>           ar-card-soft, ar-card-outlined
       ar-card-<tone>           ar-card-accent, ar-card-success…, when it has one
     In development it warns about a tone or a look it does not know (and draws none, soft). -->
<template>
  <div :class="['ar-card', `ar-card-${shape}`, hue && ['ar-card-toned', `ar-card-${hue}`]]"><slot /></div>
</template>

<script lang="ts">
// said once per page in development, whichever Card says it: the presenter view and the export
// draw each slide again (one Card each), and each would say it again
const said = new Set<string>()
const warn = (message: string) => {
  if (said.has(message)) return
  said.add(message)
  console.warn(`[arao] ${message}`)
}
</script>

<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { CARD_LOOKS, cardProps } from './card-props'
import { TONES } from './tone'

defineOptions({ name: 'Card' })

const props = defineProps(cardProps)

// a tone it does not know is none; a look it does not know is soft (and each warns, below)
const hue = computed(() => (props.tone && TONES.includes(props.tone) ? props.tone : null))
const shape = computed(() => (CARD_LOOKS.includes(props.look) ? props.look : 'soft'))

if (import.meta.env.DEV) watchEffect(() => {
  if (props.tone != null && !TONES.includes(props.tone))
    warn(`Card tone="${props.tone}" is none of ${TONES.join(', ')}: it is drawn with no tone`)
  if (!CARD_LOOKS.includes(props.look))
    warn(`Card look="${props.look}" is none of ${CARD_LOOKS.join(', ')}: it is drawn soft`)
})
</script>

<style>
/* Its look, in any slide. Every look is a token (tokens.css), each with its default (a theme sets
   them, the project's :root, a slide or one Card in its style):
     --ar-card-pad          its padding, a length: top and bottom; the sides .1em more (.9em)
     --ar-card-bg           a soft card's fill, with no tone (its text colour at 6 %)
     --ar-card-border       an outlined card's edge, with no tone, a CSS border
     --ar-card-radius       its corners (the large step, --ar-radius-lg)
     --ar-card-accent       the accent of a card with no tone: its Icon, its rule (--ar-accent)
     --ar-card-tint         a toned soft card's fill (its tone's tint, --ar-<tone>-tint)
     --ar-card-tone-border  a toned card's edge, a CSS border (2px of its tone's colour)
     --ar-card-elevation    its shadow (--ar-elevation; none: flat)
     --ar-card-rule-color   a rule's colour on it (--ar-rule-color, else its accent or its tone)
   Its padding is in em, so Slide.fit and the scales shrink it with the text (its edge, corners
   and shadow stay as the theme sets them). It is drawn the same on any slide (a section's too):
   its fills are translucent, a tint of what is under them, and its tones the theme's palette.
   Its box is the look (so !important: over a layout's rules for its own blocks, grid's padding,
   split's divider and the room that takes on a right-hand side, so no side margin either), from
   what its look and its tone put in --_ar-card-fill and -edge; its shadow its elevation,
   --ar-card-elevation, else the system's --ar-elevation (none: flat), read on the card, so that
   one set in its style or around it counts (styles/modifiers/elevation.css: .elevated over it).
   Every card has an edge (the outlined one's, or its tone's), unseen on a soft one with no tone:
   its room kept, so that the content of every card sits alike, side by side. Its colour,
   --_ar-card-tone: its tone's, or with none its accent (--ar-card-accent), which its Icon and a
   rule on it read. Positioned: a surface, the box a rule is drawn in (styles/modifiers/rule.css,
   which reads what it sets here: the rule's colour, its edge, its corners, its padding) and a
   pinned Badge is placed in (Badge.vue: --_ar-pin-inset, its content's start and end, its padding
   across); --_ar-surface names it one (the layout lint reads it: core/lint.ts). Its padding is one
   length, at its top and bottom, .1em more at its sides. Its corners (--_ar-card-corner) are its
   own (--_ar-card-radius, the large step), or the corners left inside the surface it is in where
   those are smaller (--_ar-radius-in: Corners inside corners, below) */
.ar-slide .ar-card {
  --_ar-card-corner: min(var(--_ar-card-radius), var(--_ar-radius-in, var(--_ar-card-radius)));
  --_ar-card-fill: var(--ar-card-bg);
  --_ar-card-edge: var(--ar-card-border);
  --_ar-card-tone: var(--_ar-card-accent);
  --_ar-rule-color: var(--ar-card-rule-color, var(--ar-rule-color, var(--_ar-card-tone)));
  --_ar-rule-radius: var(--_ar-card-corner);
  --_ar-rule-edge: 2px;
  --_ar-rule-from: var(--ar-card-pad); --_ar-rule-start: calc(var(--ar-card-pad) + .1em);
  --_ar-pin-inset: calc(var(--ar-card-pad) + .1em);
  --_ar-surface: card;
  position: relative;
  box-sizing: border-box; min-width: 0;
  margin-inline: 0 !important;
  padding: var(--ar-card-pad) calc(var(--ar-card-pad) + .1em) !important;
  border: var(--_ar-card-edge) !important;
  border-radius: var(--_ar-card-corner) !important;
  background: var(--_ar-card-fill) !important;
  box-shadow: var(--_ar-card-elevation) !important;
}
/* Corners inside corners: a card gives what is inside it the corners left inside it, its corners
   less its padding (never less than half its corners, a step down, however wide its padding:
   tokens.css), worked out on it, in its em (registered: a length, inherited as one), and set on
   its children as --_ar-radius-in, which their content inherits: a card, a Callout or a table
   inside takes the smaller of its own corners and those (what is round, a badge, stays round).
   Its corners as they are, so a third level follows the second (a card in a card in a card). A
   card straight in a card would read its own (its children's --_ar-radius-in is its own
   --_ar-card-inner, which it declares too) and loop: it takes the one around it from
   --_ar-card-inner-up, which it inherits instead of declaring */
@property --_ar-card-inner { syntax: '<length>'; inherits: true; initial-value: 0px; }
.ar-slide .ar-card {
  --_ar-card-inner: max(var(--_ar-card-corner) - var(--ar-card-pad), var(--_ar-card-corner) * .5);
  --_ar-card-inner-up: var(--_ar-card-inner);
}
.ar-slide .ar-card > * { --_ar-radius-in: var(--_ar-card-inner); }
.ar-slide .ar-card > .ar-card { --_ar-card-inner-up: inherit; --_ar-radius-in: var(--_ar-card-inner-up); }
/* the looks and the tones. Soft with no tone: the faint fill, its edge unseen. Outlined: no fill,
   the edge (--ar-card-border, or its tone's). A tone: its colour and its tint (the palette's,
   tokens.css), its edge in its colour (--ar-card-tone-border), and, soft, its tint for a fill
   (--ar-card-tint); its text keeps its colour (its heading takes the tone: below) */
.ar-slide .ar-card-soft:not(.ar-card-toned) { border-color: transparent !important; }
.ar-slide .ar-card-outlined { --_ar-card-fill: transparent; }
.ar-slide .ar-card-neutral { --_ar-card-tone: var(--_ar-neutral-color); --_ar-card-tone-tint: var(--_ar-neutral-tint); }
.ar-slide .ar-card-accent { --_ar-card-tone: var(--ar-accent); --_ar-card-tone-tint: var(--_ar-accent-tint); }
.ar-slide .ar-card-info { --_ar-card-tone: var(--ar-info-color); --_ar-card-tone-tint: var(--_ar-info-tint); }
.ar-slide .ar-card-success { --_ar-card-tone: var(--ar-success-color); --_ar-card-tone-tint: var(--_ar-success-tint); }
.ar-slide .ar-card-warning { --_ar-card-tone: var(--ar-warning-color); --_ar-card-tone-tint: var(--_ar-warning-tint); }
.ar-slide .ar-card-danger { --_ar-card-tone: var(--ar-danger-color); --_ar-card-tone-tint: var(--_ar-danger-tint); }
.ar-slide .ar-card-toned { --_ar-card-edge: var(--ar-card-tone-border, 2px solid var(--_ar-card-tone)); }
.ar-slide .ar-card-soft.ar-card-toned { --_ar-card-fill: var(--ar-card-tint, var(--_ar-card-tone-tint)); }
/* its content: a column, as a side of split or a zone is; zero specificity, so a placement class
   on it (.row, .cols-2, .stack) or a layout's rule for its blocks says otherwise */
:where(.ar-slide .ar-card) { display: flex; flex-direction: column; }
/* its padding is the room around its content: the first and last children's own margins go */
.ar-slide .ar-card > :first-child { margin-top: 0; }
.ar-slide .ar-card > :last-child { margin-bottom: 0; }
/* a pinned Badge first in it is out of its flow (Badge.vue): what follows it is first */
.ar-slide .ar-card > .ar-badge-pin:first-child + * { margin-top: 0; }
/* its heading: the first heading straight in it (after a Badge or an Icon), whatever its tag, or,
   where its content is a row (an icon beside the text: the card itself, or the first .row in it),
   the first heading in the row's text; never one further in (a column's in it, a card's in it).
   As specific as grid's rule for a block's h3 (what finds the row adds nothing), which comes later
   and wins there (a card in grid has grid's heading, which steps down as blocks grow in number),
   and less than split's for a side's heading (a card that is a side has the side's). Its margin
   no more specific than a heading's own (.ar-slide h2), so that a stack or a row drops it. A
   toned card's in its tone (later, more specific: it wins) */
.ar-slide .ar-card > :nth-child(1 of h1, h2, h3, h4, h5, h6),
.ar-slide .ar-card:where(.row) > * > :nth-child(1 of h1, h2, h3, h4, h5, h6),
.ar-slide .ar-card > :where(:nth-child(1 of .row)) > * > :nth-child(1 of h1, h2, h3, h4, h5, h6) {
  font-size: 1.15em; line-height: 1.2; color: inherit;
}
:where(.ar-slide .ar-card > *, .ar-slide .ar-card.row > * > *, .ar-slide .ar-card > :nth-child(1 of .row) > * > *):nth-child(1 of h1, h2, h3, h4, h5, h6) {
  margin: 0 0 .35em;
}
.ar-slide .ar-card-toned > :nth-child(1 of h1, h2, h3, h4, h5, h6),
.ar-slide .ar-card-toned:where(.row) > * > :nth-child(1 of h1, h2, h3, h4, h5, h6),
.ar-slide .ar-card-toned > :where(:nth-child(1 of .row)) > * > :nth-child(1 of h1, h2, h3, h4, h5, h6) {
  color: var(--_ar-card-tone);
}
/* an Icon first in it: in its colour (its tone's, else its accent; its size its own), a little
   apart from what follows: its margin of zero specificity, so that in a card that is a row
   (beside the text) or a stack, their rule for their children drops it */
.ar-slide .ar-card > .ar-icon:first-child { color: var(--_ar-card-tone); }
:where(.ar-slide .ar-card > .ar-icon:first-child) { margin-bottom: .4em; }
/* a Badge straight in it (not pinned), a little apart from what follows it: of zero specificity,
   as an Icon's, so that in a card that is a row or a stack their rule for their children drops
   it */
:where(.ar-slide .ar-card > .ar-badge:not(:last-child, .ar-badge-pin)) { margin-bottom: .7em; }
</style>
