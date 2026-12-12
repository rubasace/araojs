<!-- A boxed note that stands out from the body: a tip, a warning, the one thing to remember. One
     block, in any slide: after a list in the body, as a side of split or a block of grid, in
     columns (.cols, .cols-2…), in a card, alone in a centred slide; revealed with v-step like any
     element.
       Callout Every service logs to stdout.
       Callout(type="warning" title="Watch the quota") The free tier stops at 10k requests a day.
       Callout(type="important" title="Decision") We move to Postgres in Q3.
       Callout(type="tip" icon="lucide:rocket") …
     Its content is the default slot: a sentence, a list, paragraphs, a Snippet. Its props:
       type    note (the default), tip, important, warning or caution (GitHub's alerts): its
               tone (info, success, accent, warning, danger: its colour, a token each,
               --ar-callout-<type>-color, and its tint), its icon and the word a screen reader
               says first
       title   a line over its content, bold, in its colour (none by default: a deck says it in
               its own words and language)
       icon    an Icon's name ("lucide:rocket") instead of its type's, or none for no icon
     Its type's word ("Warning:") is the first thing in it, visually hidden (ar-callout-kind, the
     lang of its language): what its colour and its icon show, said to a screen reader and kept in
     the PDF's text; its icon is decorative (aria-hidden). The word is the engine's own, in the
     interface language (i18n/: the language of the browser that shows the deck, or exports it),
     not the deck's. A title that already starts with that word ("Warning", "warning: the quota")
     says it: the hidden word is left out, so it is not read twice. Its title is a div, never a
     heading: a Callout never names its slide (its first heading does), and a layout's rule for
     the headings of its blocks does not reach it.
     Each type's icon is written out in vite/callout-types.js, which the Vite plugin builds in
     whatever the project's source says. Its parts, each a class of its own (hooks for a theme's
     or a deck's CSS):
       ar-callout, ar-callout-<type>   the box (its type: ar-callout-note, -tip, -important,
                                       -warning, -caution)
       ar-callout-kind                 the type's word, visually hidden
       ar-callout-inner                its icon beside its content
       ar-callout-icon                 the icon, in its colour
       ar-callout-content              its title (ar-callout-title) and the default slot
     It has one look: its tone's tint, the same on any slide (a section's, or over a Background:
     its tint is translucent, over what is under it). It is a surface: raised above the slide as a
     card is (a shadow, --ar-callout-elevation, else --ar-elevation; none on it or around it lays it flat:
     styles/modifiers/elevation.css), and it takes a rule, opt-in (styles/modifiers/rule.css):
     rule-start (or rule, or another side), a bar in its colour (--ar-callout-rule-color, else
     --ar-rule-color, where set), inside its rounded corners; a Badge with pin in it sits on its
     edge (Badge.vue). Its icon is centred beside its
     content, or on its first line (--ar-callout-icon-align: start). In development it warns about
     a type it does not know (and draws a note), once per page. -->
<template>
  <div :class="['ar-callout', `ar-callout-${kind}`]">
    <span class="ar-callout-kind" :lang="lang" v-if="!titleSaysIt">{{ word }}</span>
    <div class="ar-callout-inner">
      <Icon v-if="iconName" class="ar-callout-icon" :name="iconName" />
      <div class="ar-callout-content">
        <div class="ar-callout-title" v-if="title">{{ title }}</div>
        <slot />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// said once per page in development, whichever Callout says it: the presenter view and the export
// draw each slide again (one Callout each), and each would say it again
const said = new Set<string>()
const warn = (message: string) => {
  if (said.has(message)) return
  said.add(message)
  console.warn(`[arao] ${message}`)
}
</script>

<script setup lang="ts">
import { computed, watchEffect, type PropType } from 'vue'
import { CALLOUT_ICONS, CALLOUT_TYPES, type CalloutType } from '../../vite/callout-types.js'
import { lang, t, type MessageKey } from '../i18n/i18n'
import Icon from './Icon.vue'

defineOptions({ name: 'Callout' })

const props = defineProps({
  // note (the default), tip, important, warning or caution
  type: { type: String as PropType<CalloutType>, default: 'note' },
  // a line over its content, bold, in its colour
  title: String,
  // an Icon's name instead of its type's ("lucide:rocket"), or none for no icon
  icon: String,
})

// the word a screen reader says first, per type (each catalogue has them: i18n/)
const WORDS: Record<CalloutType, MessageKey> = {
  note: 'calloutNote',
  tip: 'calloutTip',
  important: 'calloutImportant',
  warning: 'calloutWarning',
  caution: 'calloutCaution',
}

// a type it does not know is drawn as a note (and warns, below)
const kind = computed<CalloutType>(() => (CALLOUT_TYPES.includes(props.type) ? props.type : 'note'))
const word = computed(() => t(WORDS[kind.value]))
// the title starts with that word, in any case ("Warning", "warning: the quota", not "Warnings"):
// it says it already. The word without its colon ("Warning:", "Remarque :", "警告："); compared in
// the interface language, which is the word's (a title in the deck's language, if another, is
// not recognised: "Advertencia" in an English browser)
const titleSaysIt = computed(() => {
  const fold = (s: string) => s.normalize('NFC').toLocaleLowerCase(lang)
  const said = fold(word.value.replace(/[\s:：]+$/u, ''))
  const title = fold((props.title ?? '').trim())
  return said !== '' && title.startsWith(said) && !/^[\p{L}\p{N}]/u.test(title.slice(said.length))
})
// its icon: the one given, none for none, else its type's
const iconName = computed(() => {
  const given = (props.icon ?? '').trim()
  if (given === 'none') return null
  return given || CALLOUT_ICONS[kind.value]
})

if (import.meta.env.DEV) watchEffect(() => {
  if (!CALLOUT_TYPES.includes(props.type))
    warn(`Callout type="${props.type}" is none of ${CALLOUT_TYPES.join(', ')}: it is drawn as a note`)
})
</script>

<style>
/* Its look, in any slide: a box in its type's tone, its icon beside its content, its title over
   it. Every size is in em, of its text (the block's it is in), so it is one piece: a text-* class
   on it makes all of it larger or smaller, and Slide(fit) and the scales shrink it with the rest of
   what they are on (its icon is 1.1em wide and a line tall, no px). Its type is a tone of the
   theme's palette (tokens.css): note info, tip success, important the accent, warning warning,
   caution danger. Tokens (tokens.css), each with its default (a theme sets them, the project's
   :root, a slide or one Callout in its style):
     --ar-callout-note-color       a note's colour (--ar-info-color)
     --ar-callout-tip-color        a tip's (--ar-success-color)
     --ar-callout-important-color  an important one's (--ar-accent-color)
     --ar-callout-warning-color    a warning's (--ar-warning-color)
     --ar-callout-caution-color    a caution's (--ar-danger-color)
     --ar-callout-tint             its fill, a colour (its tone's tint: --ar-info-tint for a note,
                                   --ar-success-tint for a tip…; its own colour at 12 % where
                                   that is set; transparent for none)
     --ar-callout-pad-y            its padding at its top and bottom (.55em)
     --ar-callout-pad-x            its padding at its sides (.8em)
     --ar-callout-radius           its corners (the middle step, --ar-radius-md; inside a card,
                                   the corners left inside it where those are smaller)
     --ar-callout-icon-align       its icon in the middle of its content (center, the default) or
                                   on its first line (start)
     --ar-callout-elevation        its shadow (--ar-elevation; none: flat)
     --ar-callout-rule-color       a rule's colour on it (--ar-rule-color, else its type's colour)
   A type's colour is its icon, its title and a rule on it (--ar-callout-rule-color or
   --ar-rule-color, where set, win there); its fill is its tone's tint (its own colour's, where that is set), translucent, so it
   reads on any background; its text
   keeps the text colour around it. The colours that are other tokens are read through a private
   --_ar-callout-… (tokens.css), and the type's own through --_ar-callout (its colour) and
   --_ar-callout-fill (its tint), set on the box. A colour mixed with currentColor (the palette's
   status defaults) is worked out where it is drawn: dark on a light slide, light on a dark one.
   It is drawn the same on any slide: a section sets none of its tokens.
   (0,2,0) under .ar-slide: a theme's or a deck's rule as specific, loaded after this file, wins,
   but not over its surface (padding, border, corners, fill, shadow), which is the look and
   !important: a theme or a deck changes that through the tokens (or with an !important rule of
   its own). So it wins over a layout's rule for its own blocks (a Callout that is a block of
   grid, a side of split: their padding, their cards, split's divider). Its margin is the
   opposite, in a :where (no specificity): any rule wins, a layout's or a utility class's (split
   sets it on a right-hand side: layouts/split.css). Its arrangement is on ar-callout-inner, which
   no layout styles, so the box may be laid out as a layout lays out its blocks (a flex column)
   and still look the same; and its display is not !important, so v-step.collapse still hides it. */
/* each type: its colour, and its fill. The fill is its tone's tint (--ar-<tone>-tint), unless its
   colour is set (--ar-callout-<type>-color: a theme's, a slide's, one Callout's), and then that
   colour at 12 %, so that the fill follows the colour it is given (a purple tip on a purple tint,
   not on the success tone's green). --_ar-callout-own-fill is that tint, which exists only where
   the colour is set: its var() has no fallback, so where the colour is unset it is invalid, and
   the fill falls back to the tone's. --ar-callout-tint, set, is every type's fill */
.ar-slide .ar-callout-note {
  --_ar-callout: var(--_ar-callout-note-color);
  --_ar-callout-own-fill: color-mix(in srgb, var(--ar-callout-note-color) 12%, transparent);
  --_ar-callout-fill: var(--ar-callout-tint, var(--_ar-callout-own-fill, var(--_ar-info-tint)));
}
.ar-slide .ar-callout-tip {
  --_ar-callout: var(--_ar-callout-tip-color);
  --_ar-callout-own-fill: color-mix(in srgb, var(--ar-callout-tip-color) 12%, transparent);
  --_ar-callout-fill: var(--ar-callout-tint, var(--_ar-callout-own-fill, var(--_ar-success-tint)));
}
.ar-slide .ar-callout-important {
  --_ar-callout: var(--_ar-callout-important-color);
  --_ar-callout-own-fill: color-mix(in srgb, var(--ar-callout-important-color) 12%, transparent);
  --_ar-callout-fill: var(--ar-callout-tint, var(--_ar-callout-own-fill, var(--_ar-accent-tint)));
}
.ar-slide .ar-callout-warning {
  --_ar-callout: var(--_ar-callout-warning-color);
  --_ar-callout-own-fill: color-mix(in srgb, var(--ar-callout-warning-color) 12%, transparent);
  --_ar-callout-fill: var(--ar-callout-tint, var(--_ar-callout-own-fill, var(--_ar-warning-tint)));
}
.ar-slide .ar-callout-caution {
  --_ar-callout: var(--_ar-callout-caution-color);
  --_ar-callout-own-fill: color-mix(in srgb, var(--ar-callout-caution-color) 12%, transparent);
  --_ar-callout-fill: var(--ar-callout-tint, var(--_ar-callout-own-fill, var(--_ar-danger-tint)));
}

/* its box: its tint (--_ar-callout-fill), and its shadow, its elevation (--ar-callout-elevation,
   else the system's --ar-elevation; none: flat), read on it, so that one set in its style or
   around it counts (styles/modifiers/elevation.css: .elevated over it). Its corners
   (--_ar-callout-corner): its own (the middle step), or the corners left inside the surface it is
   in (a card: --_ar-radius-in, Card.vue) where those are smaller. No border: what a rule on it
   reads (styles/modifiers/rule.css) is its colour (--ar-callout-rule-color, else --ar-rule-color,
   else its type's), its corners, its padding (at its top and bottom, --ar-callout-pad-y; at its
   sides, --ar-callout-pad-x), the rule drawn from its outer edge. Positioned: a surface, the box a rule is drawn in
   and a pinned Badge is placed in (Badge.vue: --_ar-pin-inset, its padding at its sides);
   --_ar-surface names it one (the layout lint reads it: core/lint.ts) */
:where(.ar-slide .ar-callout) { margin: 0 0 .6em; }
/* in columns or a row it is a cell: the gap spaces it, and a margin would leave it shorter than
   the cells beside it (cols stretch every cell to its row) */
:where(.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4, .rows, .row) > .ar-callout) { margin: 0; }
.ar-slide .ar-callout {
  --_ar-callout-corner: min(var(--_ar-callout-radius), var(--_ar-radius-in, var(--_ar-callout-radius)));
  --_ar-rule-color: var(--ar-callout-rule-color, var(--ar-rule-color, var(--_ar-callout)));
  --_ar-rule-edge: 0px;
  --_ar-rule-radius: var(--_ar-callout-corner);
  --_ar-rule-from: var(--ar-callout-pad-y); --_ar-rule-start: var(--ar-callout-pad-x);
  --_ar-pin-inset: var(--ar-callout-pad-x);
  --_ar-surface: callout;
  position: relative;
  box-sizing: border-box; min-width: 0;
  line-height: 1.35;
  padding: var(--ar-callout-pad-y) var(--ar-callout-pad-x) !important;
  border: none !important;
  border-radius: var(--_ar-callout-corner) !important;
  background: var(--_ar-callout-fill) !important;
  box-shadow: var(--_ar-callout-elevation) !important;
}

/* corners inside its corners: what is rounded inside it (a card, a StatCard, a table)
   takes the corners left inside it, its corners less its padding (never less than half its
   corners: tokens.css), worked out on it, in its em
   (registered: a length), and set on its children as --_ar-radius-in, which their content
   inherits (Card.vue). Its child is ar-callout-inner, never another Callout, so
   nothing loops */
@property --_ar-callout-inner { syntax: '<length>'; inherits: true; initial-value: 0px; }
.ar-slide .ar-callout {
  --_ar-callout-inner: max(var(--_ar-callout-corner) - min(var(--ar-callout-pad-x), var(--ar-callout-pad-y)),
                           var(--_ar-callout-corner) * .5);
}
.ar-slide .ar-callout > * { --_ar-radius-in: var(--_ar-callout-inner); }

/* its type's word: there for a screen reader and the PDF's text, not to see */
.ar-slide .ar-callout-kind {
  position: absolute;
  width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}

/* its icon beside its content, on its first line or in its middle (--ar-callout-icon-align), its
   text from the start whatever the block's alignment (a centred slide, a block of grid) */
.ar-slide .ar-callout-inner {
  display: flex; align-items: var(--ar-callout-icon-align); gap: .5em;
  align-self: stretch;
  text-align: start;
}
/* the icon, in its colour, as tall as a line: in the middle of the content (center, the default),
   or on its first line, the title's or the text's (start). Icon is decorative by default (aria-hidden) */
.ar-slide .ar-callout-icon {
  flex: none;
  width: 1.1em; height: 1lh;
  color: var(--_ar-callout);
}
.ar-slide .ar-callout-content { flex: 1 1 auto; min-width: 0; }
.ar-slide .ar-callout-title {
  font-family: var(--ar-font-heading, inherit);
  font-weight: 700;
  color: var(--_ar-callout);
  margin-bottom: .15em;
}
.ar-slide .ar-callout-content > :first-child { margin-top: 0; }
/* a pinned Badge first in it is out of its flow (Badge.vue): what follows it is first */
.ar-slide .ar-callout-content > .ar-badge-pin:first-child + * { margin-top: 0; }
.ar-slide .ar-callout-content > :last-child { margin-bottom: 0; }

/* straight in the body of a slide aligned across (Slide(align="center"), align="end": Slide.vue's
   data-ar-align-x), as wide as its content, in the middle or at the end: its box is its text's,
   not the slide's width. Not one with a Snippet in it: a Snippet measures no
   width of its own (container-type: inline-size, Snippet.vue), so the code would be as narrow as
   the title; that one takes the body's width, the window centred in it (up to --ar-code-width) */
.ar-slide[data-ar-align-x="center"] > .ar-body > .ar-callout:not(:has(.ar-snippet)) { align-self: center; }
.ar-slide[data-ar-align-x="end"] > .ar-body > .ar-callout:not(:has(.ar-snippet)) { align-self: end; }
</style>
