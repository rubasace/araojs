<!-- A small label on a pill: a word or two (New, Beta, Recommended, a status), inline in a
     heading, in text, in a table's cell, or straight in a card above its heading.
       h2 Release notes #[Badge(tone="accent" look="solid") New]
       td: Badge(tone="success" dot) Shipped
       Card(tone="accent")
         Badge(tone="accent" look="solid" pin) Most popular
         h3 Team
     Its words are the default slot. Smaller than the text around it, of a heading's size in a
     heading, and bold (a label's size and weight: --ar-badge-size and -weight, which default to
     --ar-label-*), its words as written (--ar-badge-case: none; .upper on it for capitals), a
     little spaced out (--ar-badge-tracking). Its props:
       tone   what it means, one of the palette's six: neutral (the default, named, so that a deck
              can ask for it whatever the default becomes), accent, info, success, warning,
              danger (their colours --ar-<tone>-color, the accent's --ar-accent)
       look   how loud it is: soft (the default, named: its words in its tone on the tone's tint,
              --ar-<tone>-tint, --ar-badge-tint for every tone), solid (on its tone as on the page,
              its words in the tone's on-colour, --ar-<tone>-on-color, the accent's
              --ar-accent-fg: the same on a section as on any slide) or
              outlined (an edge in its tone, no fill)
       dot    a status dot in its tone before its words
       pin    on the edge of its surface, the classic "Most popular" tab: where the theme says
              (pin alone: --ar-badge-pin-x and -y, the middle of the top edge by default), or one
              of top-start, top, top-end, bottom-start, bottom, bottom-end (the 9-point
              vocabulary's six on an edge)
     It is text: read as written, in the PDF's text too, and part of the heading it is in (so of
     the slide's name, in the jump menu); its tone and its dot are colour, so its words say what it
     is. It is meant for one line: where one wraps (too long for its cell or its card) the layout
     lint says so (it joins NOWRAP, core/lint.ts), unless data-ar-lines on it allows more lines
     (Badge(data-ar-lines="2")).
     Pinned, it sits on the edge of its nearest surface (a Card, a StatCard, a Callout, a table, a
     block .elevated makes one), wherever it is written in it: straight in a card, in a heading,
     in a StatCard's caption (its default slot), in a Callout's text, in a table's header cell.
     Each surface is positioned (it is the box a rule is drawn in, too), so it is the pinned
     badge's containing block: the badge is placed against it (absolute), out of the flow, taking
     no room (what is in the surface stays where it is without it); one line, as wide as its words,
     never wrapping; raised a little (--ar-badge-pin-shadow); opaque (its tint over the slide's
     background); at the size it has straight in the surface, wherever it is written (a pinned
     badge in a heading or in a small caption is no larger nor smaller). Fine-tuned by tokens, on
     it, on its surface or around it: --ar-badge-pin-x (0 the surface's content start, 1 its end)
     and -y (0 its top edge, 1 its bottom one) place a bare pin, --ar-badge-pin-dx and -dy nudge
     any (em of the badge); a place given (pin="top-end") is where it is, whatever -x and -y say.
     A box that is positioned itself between the badge and its surface (a ruled table's rows,
     which draw its rule; a list of pros' items; the deck's own position: relative) is its
     containing block instead: it pins to that box, and the layout lint says so. A table's box
     holds its caption: a pin on the edge on its caption's side (the bottom one, for a caption
     under it) sits on the caption, not on the rows, and the lint says so. Outside any surface it
     is not pinned (drawn where it is written), and the lint says that too.
     It is no surface: a rule on it draws nothing (the lint says so: styles/modifiers/rule.css);
     .elevated gives it a shadow and no more. Its parts, hooks for a theme's or a deck's CSS:
       ar-badge                       the pill
       ar-badge-<tone>, ar-badge-<look>   ar-badge-success, ar-badge-solid…
       ar-badge-dot, ar-badge-pin, ar-badge-pin-<place>
     In development it warns about a tone, a look or a pin it does not know (and draws neutral,
     soft, the theme's pin), once per page. -->
<template>
  <span :class="['ar-badge', `ar-badge-${hue}`, `ar-badge-${shape}`, dot && 'ar-badge-dot', pinned && 'ar-badge-pin', place && `ar-badge-pin-${place}`]"><slot /></span>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import type { Tone } from './tone'

export type BadgeLook = 'soft' | 'solid' | 'outlined'
export type BadgePin = 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end'

const LOOKS: readonly string[] = ['soft', 'solid', 'outlined']
const PINS: readonly string[] = ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end']

export const badgeProps = {
  // neutral (the default), accent, info, success, warning or danger
  tone: { type: String as PropType<Tone>, default: 'neutral' },
  // soft (the default), solid or outlined
  look: { type: String as PropType<BadgeLook>, default: 'soft' },
  // a status dot before its words
  dot: Boolean,
  // on its surface's edge: pin alone where the theme says, or a place
  pin: { type: [Boolean, String] as PropType<boolean | BadgePin>, default: false },
}
</script>

<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { TONES } from './tone'
import { warnOnce as warn } from './warn-once'

defineOptions({ name: 'Badge' })

const props = defineProps(badgeProps)

// what it does not know is the default (and warns, below): neutral, soft, the theme's pin
const hue = computed(() => (TONES.includes(props.tone) ? props.tone : 'neutral'))
const shape = computed(() => (LOOKS.includes(props.look) ? props.look : 'soft'))
const pinned = computed(() => props.pin !== false && props.pin != null)
const place = computed(() => (typeof props.pin === 'string' && PINS.includes(props.pin) ? props.pin : null))

if (import.meta.env.DEV) watchEffect(() => {
  if (!TONES.includes(props.tone)) warn(`Badge tone="${props.tone}" is none of ${TONES.join(', ')}: it is drawn neutral`)
  if (!LOOKS.includes(props.look)) warn(`Badge look="${props.look}" is none of ${LOOKS.join(', ')}: it is drawn soft`)
  if (typeof props.pin === 'string' && !PINS.includes(props.pin))
    warn(`Badge pin="${props.pin}" is none of ${PINS.join(', ')}: it is pinned where the theme says (--ar-badge-pin-x, -y)`)
})
</script>

<style>
/* A pill: its size, its fill and its colour are the look (!important, as the utility classes'
   sizes and colours: utilities.css). Its tone (a class: below) sets three private tokens on it,
   from the palette (tokens.css): --_ar-badge-tone its colour, --_ar-badge-tone-tint its soft
   fill, --_ar-badge-tone-on its words on a solid one; neutral's unless it says. Its colour is
   its tone's, worked out against the text around it (a tone mixed with currentColor, the status
   defaults: dark on a light slide, light on a dark one), so its edge and its dot are currentColor.
   A solid one is its tone as on the page, whatever is around it: its colour the page's text
   (--_ar-page-fg: tokens.css), so that its fill, its tone, is worked out against that, and its
   words in its tone's on-colour (-webkit-text-fill-color, every browser has it), which defaults
   to the page's background (--_ar-page-bg), never the --ar-bg or the colour where it is drawn:
   on a section, whose text is light, a status tone worked out there would be light too, and the
   page's background on it would not read. An edge of one width on every badge, so that all are
   of one size: a filled one's transparent, an outlined one's its tone; as wide as its words, also
   where a column would stretch it (a card, a side of split); its corners round, the pill step
   (--ar-badge-radius), inside a surface too (a capsule stays one). Flat: one fill, no image over
   it, no shadow (but pinned, below). Its text the label's size and weight (--ar-badge-size,
   -weight), its words as written (--ar-badge-case, none; .upper on it sets them in capitals:
   utilities.css comes after it) and a little spaced (--ar-badge-tracking).
   Its words in the middle whatever the font: its line trimmed (text-box) to its capitals' height,
   from their top to the baseline, so the padding, the same above and below (--ar-badge-pad), is
   all there is around them; the font's own room above its capitals and under its baseline, which
   differs from font to font, and its line height's, are gone. Measured on the pixels, the gap
   over the capitals and the one under the baseline are within 1px of each other in every
   built-in theme at 1920 wide (Chromium; scripts/smoke.mjs checks it): what is left is the
   rounding of its edges and of the baseline to whole pixels. Capitals, figures and a word with
   a capital or a tall letter are in the middle; a word of short letters alone (new, sale) sits
   on the baseline with the room of the capitals over it, so it looks low by half the difference
   between the capitals' height and the short letters'. A browser without text-box gets a line as
   tall as its capitals (the cap unit, its own rule: below): the pill of the same size, its words
   where the font's own room puts them in that line, which is not quite the middle. A descender
   (p, g, y) hangs into the padding below, as on a printed label */
.ar-slide .ar-badge {
  --_ar-badge-tone: var(--_ar-neutral-color);
  --_ar-badge-tone-tint: var(--_ar-neutral-tint);
  --_ar-badge-tone-on: var(--_ar-neutral-on-color);
  --_ar-badge-fill: var(--ar-badge-tint, var(--_ar-badge-tone-tint));
  display: inline-block; width: fit-content; box-sizing: border-box;
  padding: var(--ar-badge-pad);
  border: .08em solid transparent; border-radius: var(--_ar-badge-radius);
  background: var(--_ar-badge-fill) !important;
  color: var(--_ar-badge-tone) !important;
  font-family: var(--ar-font-sans); font-size: var(--_ar-badge-size) !important;
  font-weight: var(--_ar-badge-weight) !important; text-transform: var(--ar-badge-case) !important;
  letter-spacing: var(--ar-badge-tracking) !important;
  font-style: normal; line-height: 1; text-box: trim-both cap alphabetic;
  text-indent: 0; vertical-align: .12em;
}
@supports not (text-box: trim-both cap alphabetic) {
  .ar-slide .ar-badge { line-height: 1cap; }
}
/* the tones, from the palette (tokens.css). A badge in a kicker, a heading or a .muted line keeps
   its tone: its colour is its own */
.ar-slide .ar-badge-neutral {
  --_ar-badge-tone: var(--_ar-neutral-color); --_ar-badge-tone-tint: var(--_ar-neutral-tint); --_ar-badge-tone-on: var(--_ar-neutral-on-color);
}
.ar-slide .ar-badge-accent {
  --_ar-badge-tone: var(--ar-accent); --_ar-badge-tone-tint: var(--_ar-accent-tint); --_ar-badge-tone-on: var(--ar-accent-fg);
}
.ar-slide .ar-badge-info {
  --_ar-badge-tone: var(--ar-info-color); --_ar-badge-tone-tint: var(--_ar-info-tint); --_ar-badge-tone-on: var(--_ar-info-on-color);
}
.ar-slide .ar-badge-success {
  --_ar-badge-tone: var(--ar-success-color); --_ar-badge-tone-tint: var(--_ar-success-tint); --_ar-badge-tone-on: var(--_ar-success-on-color);
}
.ar-slide .ar-badge-warning {
  --_ar-badge-tone: var(--ar-warning-color); --_ar-badge-tone-tint: var(--_ar-warning-tint); --_ar-badge-tone-on: var(--_ar-warning-on-color);
}
.ar-slide .ar-badge-danger {
  --_ar-badge-tone: var(--ar-danger-color); --_ar-badge-tone-tint: var(--_ar-danger-tint); --_ar-badge-tone-on: var(--_ar-danger-on-color);
}
/* the looks */
.ar-slide .ar-badge-soft { --_ar-badge-fill: var(--ar-badge-tint, var(--_ar-badge-tone-tint)); }
.ar-slide .ar-badge-solid {
  --_ar-badge-fill: var(--_ar-badge-tone);
  color: var(--_ar-page-fg) !important; -webkit-text-fill-color: var(--_ar-badge-tone-on);
}
/* .muted on a solid one (its colour --ar-muted: utilities.css, after it): a pill of that colour */
.ar-slide .ar-badge-solid.muted { --_ar-badge-fill: currentColor; }
.ar-slide .ar-badge-outlined { --_ar-badge-fill: transparent; border-color: currentColor; }
/* the dot: a disc in its tone (the badge's corners, the pill step), in the middle of the pill (its
   middle half its capitals' height over the baseline, as the pill's: above), before its words (on
   a solid one, in its words' colour). Drawn, it says nothing: the words say the status */
.ar-slide .ar-badge-dot::before {
  content: "";
  display: inline-block; width: .5em; height: .5em; margin-inline-end: .4em;
  border-radius: var(--_ar-badge-radius); vertical-align: calc(.5cap - .25em);
  background: currentColor;
}
.ar-slide .ar-badge-solid.ar-badge-dot::before { background: var(--_ar-badge-tone-on); }

/* Pinned: on the edge of its nearest surface, out of its flow, and nothing else: the surface is
   laid out as without it (no room kept: what is in it stays where it is, wherever the badge is
   pinned). Each surface is positioned, the box it is placed against (its containing block),
   and sets on itself what the badge reads of it (registered: lengths, worked out there and
   inherited as such):
     --_ar-pin-inset  its content's start and end across, its padding at its sides (a Card's and
                      a Callout's: their own files; a table's its corners; an .elevated block's
                      none: styles/modifiers/elevation.css)
     --_ar-pin-size   a badge's size straight in it, set below: a pinned badge has it wherever it
                      is written (in a heading, in a StatCard's small caption)
   The surfaces are those of styles/modifiers/rule.css (a Card, a StatCard: it is a Card; a
   Callout; a table; a block .elevated makes one, not a list item, a cell, a Stat, a Snippet, a
   kicker or a badge); outside them a pin is drawn where it is written, unpinned. Across, from the
   surface's content start to its content end, at the pin's x of the way, the badge's own box
   moved back by as much of its width (0: its start at the content's start; 1: its end at the
   content's end); down, its middle at the pin's y of the surface's height (0: on the top edge; 1:
   on the bottom one), then nudged by --ar-badge-pin-dx and -dy. Its x and y: a place's (a class,
   below), or --ar-badge-pin-x and -y, read on the badge, so that one set on it, its surface or
   around them counts. No style query: CSS maths, fractions. Its fill over the slide's background,
   so the edge does not show through a tint; under it its lift, --ar-badge-pin-shadow, drawn by a
   box of its size behind it (::after, so that the badge's own box keeps no shadow and its ::before
   stays the dot's). The surface does not clip: half of the badge lies outside it, and a track's
   child (a column of cols, a side of split) clips across only (overflow-x: clip, the y axis
   visible), which WebKit (Safari) turns into a clip on both axes on a box with rounded corners, a
   card's: the badge cut by its edge. One line, always, as wide as its words (max-content, nowrap):
   a positioned box sized to fit takes only the room between where it is placed and the surface's
   edge, which at the end or in the middle is a fraction of it, and would wrap its words there */
@property --_ar-pin-inset { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_ar-pin-size { syntax: '<length>'; inherits: true; initial-value: 0px; }
:where(.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge))) {
  --_ar-pin-size: var(--_ar-badge-size);
}
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)):has(.ar-badge-pin) { overflow: visible; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin {
  --_ar-pin-x: var(--ar-badge-pin-x); --_ar-pin-y: var(--ar-badge-pin-y);
  position: absolute; z-index: 2;
  left: calc(var(--_ar-pin-inset) + (100% - 2 * var(--_ar-pin-inset)) * var(--_ar-pin-x));
  top: calc(100% * var(--_ar-pin-y));
  translate: calc(-100% * var(--_ar-pin-x) + var(--ar-badge-pin-dx)) calc(-50% + var(--ar-badge-pin-dy));
  width: max-content; white-space: nowrap;
  margin: 0;
  font-size: var(--_ar-pin-size) !important;
  background: linear-gradient(var(--_ar-badge-fill), var(--_ar-badge-fill)), var(--ar-bg) !important;
}
/* the places: x 0 (start), .5 (the middle), 1 (end); y 0 (top), 1 (bottom) */
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-top-start { --_ar-pin-x: 0; --_ar-pin-y: 0; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-top { --_ar-pin-x: .5; --_ar-pin-y: 0; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-top-end { --_ar-pin-x: 1; --_ar-pin-y: 0; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-bottom-start { --_ar-pin-x: 0; --_ar-pin-y: 1; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-bottom { --_ar-pin-x: .5; --_ar-pin-y: 1; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-bottom-end { --_ar-pin-x: 1; --_ar-pin-y: 1; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin::after {
  content: "";
  position: absolute; inset: -.08em; z-index: -1;
  border-radius: inherit;
  box-shadow: var(--ar-badge-pin-shadow);
  pointer-events: none;
}
</style>
