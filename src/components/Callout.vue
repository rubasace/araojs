<!-- A boxed note that stands out from the body: a tip, a warning, the one thing to remember. One
     block, in any slide: after a list in the body, as a side of split or a block of grid, in
     columns (.cols, .cols-2…), in a card, alone in a centred slide; revealed with v-step like any
     element.
       Callout Every service logs to stdout.
       Callout(type="warning" title="Watch the quota") The free tier stops at 10k requests a day.
       Callout(type="important" title="Decision") We move to Postgres in Q3.
       Callout(type="tip" icon="lucide:rocket") …
       Callout(tone="success" icon="lucide:party-popper" title="Shipped") …
       Callout.brand(title="Ours") …    (.brand { --ar-callout-color: #0b7285 } in the deck's CSS)
     Its content is the default slot: a sentence, a list, paragraphs, a Snippet. Its props:
       type    note (the default), tip, important, warning or caution (GitHub's alerts): its
               icon, the word a screen reader says first, and its colour (a tone of the
               palette: note neutral, tip info, important important, warning warning, caution
               danger)
       tone    a name of the palette instead of its type's colour: neutral, accent, info,
               success, warning, danger or important (its icon and its word stay its type's)
       title   a line over its content, bold, in its colour (none by default: a deck says it in
               its own words and language)
       icon    an Icon's name ("lucide:rocket") instead of its type's, or none for no icon
     A colour of the deck's own is no prop: a class on it setting --ar-callout-color, in the deck's
     CSS (its fill, its title and its icon follow it).
     Its type's word ("Warning:") is the first thing in it, visually hidden (the lang of its
     language): what its colour and its icon show, said to a screen reader and kept in the PDF's
     text; its icon is decorative (aria-hidden). The word is the engine's own, in the interface
     language (i18n/: the language of the browser that shows the deck, or exports it), not the
     deck's. A title that already starts with that word ("Warning", "warning: the quota") says it:
     the hidden word is left out, so it is not read twice. Its title is a div, never a heading: a
     Callout never names its slide (its first heading does), and a layout's rule for the headings
     of its blocks does not reach it.
     Each type's icon is written out in vite/callout-types.js, which the Vite plugin builds in
     whatever the project's source says.
     It has one look: a strong fill, opaque, its colour mixed into the theme's background, the same
     on any slide (a section's, or over a Background); its title and its icon in its colour, its
     text in the theme's text colour; no edge. It is a surface: raised above the slide as a card is
     (a shadow, --ar-callout-elevation, else --ar-elevation; none on it or around it lays it flat:
     styles/modifiers/elevation.css), and it takes a rule, opt-in (styles/modifiers/rule.css):
     rule-start (or rule, or another side), a bar in its colour (a tone class, rule-info…, or
     --ar-rule-color, where set, win), inside its rounded corners; a Badge with pin in it sits on its
     edge (Badge.vue). Its icon is on its first line, centred on its capitals
     (--ar-callout-icon-align: center puts it in the middle of its content).
     It exists as the component: its classes (ar-callout and those of its parts) are its own
     rendering, not written by hand, and not documented; a theme or a deck changes its look through
     its tokens. In development it warns about a type or a tone it does not know (and draws a note,
     or its type's colour), once per page. -->
<template>
  <div :class="['ar-callout', `ar-callout-${kind}`, `ar-callout-tone-${hue}`]">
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

<script setup lang="ts">
import { computed, watchEffect, type PropType } from 'vue'
import { CALLOUT_ICONS, CALLOUT_TYPES, type CalloutType } from '../../vite/callout-types.js'
import { lang, t, type MessageKey } from '../i18n/i18n'
import Icon from './Icon.vue'
import { CALLOUT_TONES, type CalloutTone } from './tone'
import { warnOnce as warn } from './warn-once'

defineOptions({ name: 'Callout' })

const props = defineProps({
  // note (the default), tip, important, warning or caution
  type: { type: String as PropType<CalloutType>, default: 'note' },
  // a name of the palette instead of its type's colour: neutral, accent, info, success, warning,
  // danger or important
  tone: String as PropType<CalloutTone>,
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
// each type's colour, a name of the palette (styles/tokens.css)
const TYPE_TONES: Record<CalloutType, CalloutTone> = {
  note: 'neutral',
  tip: 'info',
  important: 'important',
  warning: 'warning',
  caution: 'danger',
}

// a type it does not know is drawn as a note; a tone it does not know, as no tone (its type's
// colour); each warns, below
const kind = computed<CalloutType>(() => (CALLOUT_TYPES.includes(props.type) ? props.type : 'note'))
const hue = computed<CalloutTone>(() => (props.tone && CALLOUT_TONES.includes(props.tone) ? props.tone : TYPE_TONES[kind.value]))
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
  if (props.tone != null && !CALLOUT_TONES.includes(props.tone))
    warn(`Callout tone="${props.tone}" is none of ${CALLOUT_TONES.join(', ')}: it is drawn in its type's colour`)
})
</script>

<style>
/* Its look, in any slide: a box filled with its colour, its icon beside its content, its title
   over it. Every size is in em, of its text (the block's it is in), so it is one piece: a text-*
   class on it makes all of it larger or smaller, and Slide(fit) and the scales shrink it with the
   rest of what they are on (its icon is 1.1em square, no px). Tokens (tokens.css), each with its
   default (a theme sets them, the project's :root, a slide or one Callout in its style or a class
   of the deck's):
     --ar-callout-color       its colour: its fill's, its title's, its icon's and a rule's on it
                              (its tone's: its tone prop's, else its type's, below)
     --ar-callout-pad-y       its padding at its top and bottom (.55em)
     --ar-callout-pad-x       its padding at its sides (.8em)
     --ar-callout-radius      its corners (the middle step, --ar-radius-md; inside a card, the
                              corners left inside it where those are smaller)
     --ar-callout-icon-align  its icon on its first line, centred on its capitals (first
                              baseline, the default), or in the middle of its content (center)
     --ar-callout-elevation   its shadow (--ar-elevation; none: flat)
   Its colour is a name of the palette (tokens.css), its type's (note neutral, tip info, important
   important, warning warning, caution danger) or its tone prop's: --_ar-callout-tone, set on it
   by its internal ar-callout-tone-<name> class. --ar-callout-color, set on it (a class of the
   deck's, its style) or around it (a slide, a theme), wins over it; worked out on the box as
   --_ar-callout-color, which its parts and a rule on it read (styles/modifiers/rule.css). Its
   fill is that colour at 18 % in the theme's background (--ar-bg-color), opaque: it reads the same
   on any slide (a section's, a picture under a Background), and so does its text, in the theme's
   text colour (--ar-fg-color), whatever the slide's around it. A tone in the accent follows the
   accent where it is drawn (a section's is its second one: layouts/section.css).
   (0,2,0) under .ar-slide: a theme's or a deck's rule as specific, loaded after this file, wins,
   but not over its surface (padding, border, corners, fill, shadow), which is the look and
   !important: a theme or a deck changes that through the tokens (or with an !important rule of
   its own). So it wins over a layout's rule for its own blocks (a Callout that is a block of
   grid, a side of split: their padding, their cards, split's divider). Its margin is the
   opposite, in a :where (no specificity): any rule wins, a layout's or a utility class's (split
   sets it on a right-hand side: layouts/split.css). Its arrangement is on ar-callout-inner, which
   no layout styles, so the box may be laid out as a layout lays out its blocks (a flex column)
   and still look the same; and its display is not !important, so v-step.collapse still hides it. */
/* its tone: a colour of the palette, by name (no specificity: nothing else sets it) */
:where(.ar-slide .ar-callout-tone-neutral) { --_ar-callout-tone: var(--_ar-neutral-color); }
:where(.ar-slide .ar-callout-tone-accent) { --_ar-callout-tone: var(--ar-accent-color); }
:where(.ar-slide .ar-callout-tone-info) { --_ar-callout-tone: var(--ar-info-color); }
:where(.ar-slide .ar-callout-tone-success) { --_ar-callout-tone: var(--ar-success-color); }
:where(.ar-slide .ar-callout-tone-warning) { --_ar-callout-tone: var(--ar-warning-color); }
:where(.ar-slide .ar-callout-tone-danger) { --_ar-callout-tone: var(--ar-danger-color); }
:where(.ar-slide .ar-callout-tone-important) { --_ar-callout-tone: var(--ar-important-color); }

/* its box: its fill, and its shadow, its elevation (--ar-callout-elevation, else the system's
   --ar-elevation; none: flat), read on it, so that one set in its style or around it counts
   (styles/modifiers/elevation.css: .elevated over it). Its corners (--_ar-callout-corner): its
   own (the middle step), or the corners left inside the surface it is in (a card: --_ar-radius-in,
   Card.vue) where those are smaller. No border. Positioned: a surface, the box a rule is drawn in
   (styles/modifiers/rule.css, which reads its colour, its corners and its padding off it) and a
   pinned Badge is placed in (Badge.vue: --_ar-pin-inset, its padding at its sides);
   --_ar-surface names it one (the layout lint reads it: core/lint.ts) */
:where(.ar-slide .ar-callout) { margin: 0 0 .6em; }
/* in columns or a row it is a cell: the gap spaces it, and a margin would leave it shorter than
   the cells beside it (cols stretch every cell to its row) */
:where(.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4, .rows, .row) > .ar-callout) { margin: 0; }
.ar-slide .ar-callout {
  --_ar-callout-color: var(--ar-callout-color, var(--_ar-callout-tone));
  --_ar-callout-fill: color-mix(in srgb, var(--_ar-callout-color) 18%, var(--ar-bg-color));
  --_ar-callout-corner: min(var(--_ar-callout-radius), var(--_ar-radius-in, var(--_ar-callout-radius)));
  --_ar-pin-inset: var(--ar-callout-pad-x);
  --_ar-surface: callout;
  position: relative;
  box-sizing: border-box; min-width: 0;
  line-height: 1.35;
  color: var(--ar-fg-color);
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

/* its icon beside its content (--ar-callout-icon-align), its text from the start whatever the
   block's alignment (a centred slide, a block of grid) */
.ar-slide .ar-callout-inner {
  display: flex; align-items: var(--ar-callout-icon-align); gap: .5em;
  align-self: stretch;
  text-align: start;
}
/* the icon, in its colour, 1.1em square. On its first line (first baseline, the default): its
   bottom on the first line's baseline (an svg has none: its box's bottom is its baseline), then
   down by half its height less half the capitals' height, so that its middle is the capitals'
   middle. The capitals of the line it sits on: the title's (the heading font, bold), with one;
   its text's (the font around it), with none; cap is the icon's own font's, so it is given that
   one. In the middle of its content (center, or any other value), not moved: read with a style
   query on its parent, which inherits the token (a browser without style queries moves it,
   right for the default). Icon is decorative by default (aria-hidden) */
.ar-slide .ar-callout-icon {
  flex: none;
  position: relative; top: calc(.55em - .5cap);
  width: 1.1em; height: 1.1em;
  color: var(--_ar-callout-color);
}
.ar-slide .ar-callout-inner:has(> .ar-callout-content > .ar-callout-title) > .ar-callout-icon {
  font-family: var(--ar-font-heading, inherit); font-weight: 700;
}
@container not style(--ar-callout-icon-align: first baseline) {
  .ar-slide .ar-callout-icon { top: 0; }
}
.ar-slide .ar-callout-content { flex: 1 1 auto; min-width: 0; }
.ar-slide .ar-callout-title {
  font-family: var(--ar-font-heading, inherit);
  font-weight: 700;
  color: var(--_ar-callout-color);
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
   the title; that one takes the body's width, the window centred in it (up to --ar-frame-width) */
.ar-slide[data-ar-align-x="center"] > .ar-body > .ar-callout:not(:has(.ar-snippet)) { align-self: center; }
.ar-slide[data-ar-align-x="end"] > .ar-body > .ar-callout:not(:has(.ar-snippet)) { align-self: end; }
</style>
