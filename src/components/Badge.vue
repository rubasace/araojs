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
              danger (their colours --ar-<tone>-color, the accent's --ar-accent-color)
       look   how loud it is: soft (the default, named: its words in its tone on the tone's tint,
              --ar-<tone>-tint, --ar-badge-tint for every tone), solid (on its tone,
              its words black or white, whichever reads better on it: the tone's foreground,
              --ar-<tone>-foreground) or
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
     in a StatCard's caption (its default slot), in a Callout's text, in a table's header cell, in
     a list's item, in a Timeline's or a Process's step: the surface is the box it is placed
     against (its containing block), whatever is positioned between them (a ruled table's rows, a
     pro's item, a step). Out of the flow, taking no room (what is in the surface stays where it is
     without it); one line, as wide as its words, never wrapping; raised a little
     (--ar-badge-pin-shadow); opaque (its tint over the slide's background); at the size it has
     straight in the surface, wherever it is written (a pinned badge in a heading or in a small
     caption is no larger nor smaller). Fine-tuned by tokens, on it, on its surface or around it:
     --ar-badge-pin-x (0 the surface's content start, 1 its end) and -y (0 its top edge, 1 its
     bottom one) place a bare pin, --ar-badge-pin-dx and -dy nudge any (em of the badge); a place
     given (pin="top-end") is where it is, whatever -x and -y say.
     A box between the badge and its surface that is transformed, filtered or contained (a
     Snippet is: a size container) is the box it is placed against instead: it pins to that box,
     and the layout lint says so. The surface does not clip it: a pin makes its overflow visible
     (the half of the badge outside it shows, and whatever else spills out of it), over the clip a
     column of cols or a side of split has; an overflow of the deck's own on the surface (a class of
     its own that clips or scrolls) wins, and cuts the badge, and the lint says so. A table's box
     holds its caption: a pin on the edge on its caption's side (the bottom one, for a caption
     under it) sits on the caption, not on the rows, and the lint says so. Outside any surface it
     is not pinned (drawn where it is written), and the lint says that too.
     It is no surface: a rule on it draws nothing (the lint says so: styles/modifiers/rule.css);
     .elevated gives it a shadow and no more. It exists as the component: its classes (ar-badge,
     ar-badge-<tone>, -<look>, -dot, -pin, -pin-<place>) are its own rendering, not written by
     hand, and not documented; a theme or a deck changes its look through its tokens.
     In development it warns about a tone, a look or a pin it does not know (and draws neutral,
     soft, the theme's pin), and about a solid one whose tone's colour is translucent (its words
     are picked from that colour alone, not from what shows through it), once per page. -->
<template>
  <span ref="root" :class="['ar-badge', `ar-badge-${hue}`, `ar-badge-${shape}`, dot && 'ar-badge-dot', pinned && 'ar-badge-pin', place && `ar-badge-pin-${place}`]" :data-ar-case="said"><slot /></span>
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
import { Comment, Static, Text, computed, onBeforeUnmount, onMounted, ref, useSlots, watch, watchEffect, type VNode } from 'vue'
import { useSlideActive } from '../state/slide'
import { TONES } from './tone'
import { warnOnce as warn } from './warn-once'

defineOptions({ name: 'Badge' })

const props = defineProps(badgeProps)

// what it does not know is the default (and warns, below): neutral, soft, the theme's pin
const hue = computed(() => (TONES.includes(props.tone) ? props.tone : 'neutral'))
const shape = computed(() => (LOOKS.includes(props.look) ? props.look : 'soft'))
const pinned = computed(() => props.pin !== false && props.pin != null)
const place = computed(() => (typeof props.pin === 'string' && PINS.includes(props.pin) ? props.pin : null))

// In capitals: its words as drawn have no small letter (typed in capitals, figures alone, or
// set in capitals by a text-transform), and it says so on itself (data-ar-case="upper"; in short
// letters, "lower"), so that its words are centred on their capitals' height, not on the short
// letters' (the CSS: below). Read on the page once it is there: its text nodes, each in its own
// element's text-transform (computed: whatever sets it, --ar-badge-case on it or around it, the
// theme's, .upper, a rule of the deck's), and read again when its text, a class or a style
// inside it changes (a MutationObserver: what a component in its slot changes on its own too),
// when its own text-transform changes, whatever changes it (a --ar-badge-case set or unset
// around it, a class on a block, another theme: the CSS gives that a transition of 1ms, whose
// end is the signal, below), when the deck wears another theme (data-theme, on the element
// that wears it) and when its slide is entered. Without that transition (transition: none on
// it, a browser that cannot transition a discrete property), a case changed around it is read
// on the next of those, not at once. Before that (its first render, a render on a server), its slot's text as
// written, and "upper" alone said: the CSS reads the case .upper and --ar-badge-case around it
// give on a badge that says neither (below)
const slots = useSlots()
const root = ref<HTMLElement | null>(null)
const drawn = ref<string | null>(null)
const written = (nodes: VNode[]): string => nodes.map((n) => (n.type === Comment || n.type === Static ? ''
  : n.type === Text || typeof n.children === 'string' ? String(n.children ?? '')
    : Array.isArray(n.children) ? written(n.children as VNode[]) : '')).join('')
const CASES: Record<string, (s: string) => string> = {
  uppercase: (s) => s.toUpperCase(),
  lowercase: (s) => s.toLowerCase(),
  capitalize: (s) => s.replace(/(^|\s)(\p{L})/gu, (_, before: string, first: string) => before + first.toUpperCase()),
}
const read = () => {
  const el = root.value
  if (!el) return
  let words = ''
  const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let t = texts.nextNode(); t; t = texts.nextNode()) {
    const cased = CASES[getComputedStyle(t.parentElement ?? el).textTransform]
    words += cased ? cased(t.nodeValue ?? '') : (t.nodeValue ?? '')
  }
  drawn.value = words
}
// (a computed: its words read again on the page change nothing drawn unless the case changes)
const upper = computed(() => {
  const words = drawn.value ?? written(slots.default?.() ?? [])
  return words.trim() !== '' && !/\p{Ll}/u.test(words)
})
// what it says: once read on the page, upper or lower; before, upper alone
const said = computed(() => (upper.value ? 'upper' : drawn.value === null ? undefined : 'lower'))
// its own text-transform changed (its transition ended): its words read again
const recased = (e: TransitionEvent) => { if (e.target === root.value && e.propertyName === 'text-transform') read() }
let observers: MutationObserver[] = []
onMounted(() => {
  read()
  const el = root.value
  if (!el) return
  if (import.meta.env.DEV) translucent(el)
  el.addEventListener('transitionend', recased)
  const inside = new MutationObserver(read)
  inside.observe(el, { subtree: true, childList: true, characterData: true, attributeFilter: ['class', 'style'] })
  observers = [inside]
  const themed = el.closest('[data-theme]')
  if (themed) {
    const theme = new MutationObserver(read)
    theme.observe(themed, { attributeFilter: ['data-theme'] })
    observers.push(theme)
  }
})
// its slide entered: its case read again (after the render that shows it)
const active = useSlideActive()
if (active) watch(active, (on) => { if (on) read() }, { flush: 'post' })
onBeforeUnmount(() => {
  for (const o of observers) o.disconnect()
  root.value?.removeEventListener('transitionend', recased)
})

// a solid one on a translucent tone: its words, black or white, are picked from the tone's
// colour alone (tokens.css, --_ar-foreground-auto), not from what shows through it, so they may not read
// (a computed colour's alpha: rgba()'s fourth, or what follows a slash)
function translucent(el: HTMLElement) {
  if (shape.value !== 'solid') return
  const color = getComputedStyle(el).color
  const a = /\/\s*([\d.]+)(%?)\s*\)$/.exec(color) ?? /^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)()\)$/.exec(color)
  const alpha = a ? parseFloat(a[1]) / (a[2] ? 100 : 1) : 1
  if (alpha < 1) warn(`Badge tone="${hue.value}" look="solid": its tone's colour is translucent (${color}), and its words, black or white, are picked from that colour alone, not from what shows through it: give the tone an opaque colour`)
}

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
   fill, --_ar-badge-tone-foreground its words on a solid one; neutral's unless it says. Its colour is
   its tone's, worked out against the text around it (a tone mixed with currentColor, the status
   defaults: dark on a light slide, light on a dark one), so its edge and its dot are currentColor.
   A solid one keeps that colour, its fill, and paints its words in its tone's foreground
   (-webkit-text-fill-color, every browser has it): black or white, whichever has the higher
   contrast with its fill (--_ar-foreground-auto: tokens.css), worked out from the fill itself, never the
   background around it, so that its words read on any fill (at 4.5:1 at least: no colour has
   less with both), a section's tone or a theme's own included; --ar-<tone>-foreground sets one.
   An edge of one width on every badge, so that all are
   of one size: a filled one's transparent, an outlined one's its tone; as wide as its words, also
   where a column would stretch it (a card, a side of split); its corners round, the pill step
   (--ar-badge-radius), inside a surface too (a capsule stays one). Flat: one fill, no image over
   it, no shadow (but pinned, below). Its text the label's size and weight (--ar-badge-size,
   -weight), its words as written (--ar-badge-case, none; .upper on it sets them in capitals:
   utilities.css comes after it) and a little spaced (--ar-badge-tracking).
   Its words in the middle whatever the font: its line trimmed (text-box) to the height of its
   short letters (the x-height: a, e, n, s), from their top to the baseline, so the padding, the
   same above and below (--ar-badge-pad-y), is all there is around them; the font's own room above
   them and under its baseline, which differs from font to font, and its line height's, are gone.
   A word of short letters (new, success) is in the middle; a tall letter or a capital (Beta,
   Shipped) rises into the padding above, a descender (p, g, y) hangs into the one below, as on a
   printed label. In capitals (its words as drawn have no small letter: NEW, 42, or .upper, or
   --ar-badge-case: uppercase), its line is trimmed to its capitals' height instead, so they are
   in the middle: the component says so (data-ar-case="upper", on it: above). Before its script
   has run (a render on a server), .upper on it and --ar-badge-case read on its parent (a style
   query: a theme's, the project's :root, a slide's, a block's around it) are read here as well.
   The edge, ex or cap, and its height, 1ex or 1cap, are two private tokens (--_ar-badge-edge,
   --_ar-badge-band), which the dot reads too (below). Measured on the pixels, the gap over the
   short letters (over the capitals, in capitals) and the one under the baseline are within 1px
   of each other on average in most badges in every built-in theme at 1920 wide, 1.12px at most
   in capitals, 2px in short letters (Chromium; scripts/smoke.mjs checks it; laid out, they are
   equal): what is left is the rounding of its edges and of the baseline to whole pixels, and a
   font's letters against its own metrics (a serif's short letters, their serifs and arches,
   are drawn a little above its x-height: folio's).
   One height for every badge, in capitals or not, so that a row of them lines up: its content
   box at least the capitals' height (min-height: 1cap, the box sizing the content's, the padding
   around it), its line in the middle of it (align-content). In capitals the line is that tall;
   in short letters it is the x-height, with half the difference above it and half below, so the
   gaps over the short letters and under the baseline stay equal. Its baseline is then lower in
   the pill by that half than in a badge in capitals: raised by as much (vertical-align, over the
   .12em every badge is raised), its top and bottom edges are a capitals badge's, on the same
   line. Measured: within 0.5px of each other in height, and in top and bottom on one line, in
   every built-in theme (scripts/smoke.mjs). A browser without text-box gets a line as tall as
   the band (the ex or the cap unit, its own rule: below): the pill of the same size, its words
   where the font's own room puts them in that line, which is not quite the middle */
.ar-slide .ar-badge {
  --_ar-badge-tone: var(--_ar-neutral-color);
  --_ar-badge-tone-tint: var(--_ar-neutral-tint);
  --_ar-badge-tone-foreground: var(--_ar-neutral-foreground);
  --_ar-badge-fill: var(--ar-badge-tint, var(--_ar-badge-tone-tint));
  --_ar-badge-edge: ex; --_ar-badge-band: 1ex;
  display: inline-block; width: fit-content; box-sizing: content-box;
  min-height: 1cap; align-content: center;
  padding: var(--ar-badge-pad-y) var(--ar-badge-pad-x);
  border: .08em solid transparent; border-radius: var(--_ar-badge-radius);
  background: var(--_ar-badge-fill) !important;
  color: var(--_ar-badge-tone) !important;
  font-family: var(--ar-font-sans); font-size: var(--_ar-badge-size) !important;
  font-weight: var(--_ar-badge-weight) !important; text-transform: var(--ar-badge-case) !important;
  letter-spacing: var(--ar-badge-tracking) !important;
  font-style: normal; line-height: 1; text-box: trim-both var(--_ar-badge-edge) alphabetic;
  text-indent: 0; vertical-align: calc(.12em + (1cap - var(--_ar-badge-band)) / 2);
  /* its text-transform changed, whatever changed it: a transition of 1ms (discrete: it flips
     half way), whose end tells the component to read its case again (above). A browser that
     cannot transition a discrete property drops it, and reads it on the changes it observes */
  transition: text-transform 1ms allow-discrete;
}
/* in capitals: as the component says, or by .upper on it; before it has read its words (it says
   neither), a --ar-badge-case: uppercase around it counts too. Once read, its own case wins,
   whatever is around it (a --ar-badge-case: none on it, inside a block in capitals) */
.ar-slide .ar-badge:is([data-ar-case="upper"], .upper) { --_ar-badge-edge: cap; --_ar-badge-band: 1cap; }
@container style(--ar-badge-case: uppercase) {
  .ar-slide .ar-badge:not([data-ar-case]) { --_ar-badge-edge: cap; --_ar-badge-band: 1cap; }
}
@supports not (text-box: trim-both ex alphabetic) {
  .ar-slide .ar-badge { line-height: var(--_ar-badge-band); }
}
/* the tones, from the palette (tokens.css). A badge in a kicker, a heading or a .muted line keeps
   its tone: its colour is its own */
.ar-slide .ar-badge-neutral {
  --_ar-badge-tone: var(--_ar-neutral-color); --_ar-badge-tone-tint: var(--_ar-neutral-tint); --_ar-badge-tone-foreground: var(--_ar-neutral-foreground);
}
.ar-slide .ar-badge-accent {
  --_ar-badge-tone: var(--ar-accent-color); --_ar-badge-tone-tint: var(--_ar-accent-tint); --_ar-badge-tone-foreground: var(--_ar-foreground-auto);
}
/* a browser that cannot work out black or white (relative colour syntax, from currentColor:
   tokens.css, --_ar-foreground-auto): the accent's words in the text the theme sets on its accent (the
   other tones', the theme's background: tokens.css) */
@supports not (color: color(from currentColor srgb-linear r g b / 1)) {
  .ar-slide .ar-badge-accent { --_ar-badge-tone-foreground: var(--ar-accent-foreground); }
}
.ar-slide .ar-badge-info {
  --_ar-badge-tone: var(--ar-info-color); --_ar-badge-tone-tint: var(--_ar-info-tint); --_ar-badge-tone-foreground: var(--_ar-info-foreground);
}
.ar-slide .ar-badge-success {
  --_ar-badge-tone: var(--ar-success-color); --_ar-badge-tone-tint: var(--_ar-success-tint); --_ar-badge-tone-foreground: var(--_ar-success-foreground);
}
.ar-slide .ar-badge-warning {
  --_ar-badge-tone: var(--ar-warning-color); --_ar-badge-tone-tint: var(--_ar-warning-tint); --_ar-badge-tone-foreground: var(--_ar-warning-foreground);
}
.ar-slide .ar-badge-danger {
  --_ar-badge-tone: var(--ar-danger-color); --_ar-badge-tone-tint: var(--_ar-danger-tint); --_ar-badge-tone-foreground: var(--_ar-danger-foreground);
}
/* the looks */
.ar-slide .ar-badge-soft { --_ar-badge-fill: var(--ar-badge-tint, var(--_ar-badge-tone-tint)); }
.ar-slide .ar-badge-solid { --_ar-badge-fill: currentColor; -webkit-text-fill-color: var(--_ar-badge-tone-foreground); }
.ar-slide .ar-badge-outlined { --_ar-badge-fill: transparent; border-color: currentColor; }
/* the dot: a disc in its tone (the badge's corners, the pill step), in the middle of the pill (its
   middle half the band over the baseline, the short letters' height or, in capitals, theirs, as
   the pill's: above), before its words (on a solid one, in its words' colour). Drawn, it says
   nothing: the words say the status */
.ar-slide .ar-badge-dot::before {
  content: "";
  display: inline-block; width: .5em; height: .5em; margin-inline-end: .4em;
  border-radius: var(--_ar-badge-radius); vertical-align: calc(var(--_ar-badge-band) / 2 - .25em);
  background: currentColor;
}
.ar-slide .ar-badge-solid.ar-badge-dot::before { background: var(--_ar-badge-tone-foreground); }

/* Pinned: on the edge of its nearest surface, out of its flow, and nothing else: the surface is
   laid out as without it (no room kept: what is in it stays where it is, wherever the badge is
   pinned). The surface is the box it is placed against, its containing block, whatever is
   positioned between them: the badge is fixed, which a positioned box does not catch, and a
   surface with a pin in it has an identity translate (translate: 0: it moves nothing), which
   makes it the containing block of what is fixed in it. Of no specificity: a translate of the
   deck's wins (any but none keeps it the box). What else a translate does: the surface is a
   stacking context (the badge's z-index counts inside it). A box between them that is a
   containing block of what is fixed (transformed, filtered, contained, a size container: a
   Snippet) catches the badge instead; the layout lint says so (core/lint.ts). A collapse step's
   glide (core/flip.ts) leaves it there: it never glides the badge (fixed: its surface carries
   it), nor a box between them that holds it (a translate would catch it: that box lands in its
   new place at once); the badge's own centring is a transform, which no glide animates.
   The surface sets on itself what the badge reads of it (registered: lengths, worked out there
   and inherited as such):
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
   stays the dot's). The surface does not clip: half of the badge lies outside it. A track's child
   (a column of cols, a side of split: utilities.css, of no specificity) clips across only
   (overflow-x: clip, the y axis visible), which WebKit (Safari) turns into a clip on both axes on
   a box with rounded corners, a card's: the badge cut by its edge. So a surface with a pin has
   its overflow visible, one class's specificity (the :has), so that it wins over that clip and a
   deck's own (a class of its own on the surface, that clips or scrolls) wins over it, and cuts
   the badge: the lint says so. What spills out of a surface with a pin shows. One line, always,
   as wide as its words (max-content, nowrap): a positioned box sized to fit takes only the room
   between where it is placed and the surface's edge, which at the end or in the middle is a
   fraction of it, and would wrap its words there */
@property --_ar-pin-inset { syntax: '<length>'; inherits: true; initial-value: 0px; }
@property --_ar-pin-size { syntax: '<length>'; inherits: true; initial-value: 0px; }
:where(.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge))) {
  --_ar-pin-size: var(--_ar-badge-size);
}
:where(.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)):has(.ar-badge-pin)) { translate: 0; }
:where(.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge))):has(.ar-badge-pin) { overflow: visible; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin {
  --_ar-badge-pin-x: var(--ar-badge-pin-x); --_ar-badge-pin-y: var(--ar-badge-pin-y);
  position: fixed; z-index: 2;
  left: calc(var(--_ar-pin-inset) + (100% - 2 * var(--_ar-pin-inset)) * var(--_ar-badge-pin-x));
  top: calc(100% * var(--_ar-badge-pin-y));
  transform: translate(calc(-100% * var(--_ar-badge-pin-x) + var(--ar-badge-pin-dx)), calc(-50% + var(--ar-badge-pin-dy)));
  width: max-content; white-space: nowrap;
  margin: 0;
  font-size: var(--_ar-pin-size) !important;
  background: linear-gradient(var(--_ar-badge-fill), var(--_ar-badge-fill)), var(--ar-bg-color) !important;
}
/* the places: x 0 (start), .5 (the middle), 1 (end); y 0 (top), 1 (bottom) */
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-top-start { --_ar-badge-pin-x: 0; --_ar-badge-pin-y: 0; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-top { --_ar-badge-pin-x: .5; --_ar-badge-pin-y: 0; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-top-end { --_ar-badge-pin-x: 1; --_ar-badge-pin-y: 0; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-bottom-start { --_ar-badge-pin-x: 0; --_ar-badge-pin-y: 1; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-bottom { --_ar-badge-pin-x: .5; --_ar-badge-pin-y: 1; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin-bottom-end { --_ar-badge-pin-x: 1; --_ar-badge-pin-y: 1; }
.ar-slide :is(.ar-card, .ar-callout, table, .elevated:not(li, td, th, .ar-stat, .ar-snippet, .kicker, .ar-badge)) .ar-badge-pin::after {
  content: "";
  position: absolute; inset: -.08em; z-index: -1;
  border-radius: inherit;
  box-shadow: var(--ar-badge-pin-shadow);
  pointer-events: none;
}
</style>
