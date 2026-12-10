<!-- A boxed note that stands out from the body: a tip, a warning, the one thing to remember. One
     block, in any slide: after a list in the body, as a side of split or a block of grid, in
     columns (.cols, .cols-2…), alone in a centred slide; revealed with v-step like any element.
       Callout Every service logs to stdout.
       Callout(type="warning" title="Watch the quota") The free tier stops at 10k requests a day.
       Callout.filled(type="key" title="Decision") We move to Postgres in Q3.
       Callout(type="tip" icon="lucide:rocket") …
     Its content is the default slot: a sentence, a list, paragraphs, a Snippet. Its props:
       type    note (the default), tip, key, warning or danger: its colour (a token each,
               --ar-callout-<type>), its icon and the word a screen reader says first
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
       ar-callout, ar-callout-<type>   the box (its type: ar-callout-note, -tip, -key, -warning,
                                       -danger), its look a class on it
       ar-callout-kind                 the type's word, visually hidden
       ar-callout-inner                its icon beside its content
       ar-callout-icon                 the icon, in its colour
       ar-callout-content              its title (ar-callout-title) and the default slot
     Its look is a class on it: none a faint tint of its colour; filled a stronger tint; outlined a
     border, no tint; ring a tint and a hairline ring in its colour, its title in the text colour.
     With any of them, the shared modifiers (utilities.css): elevated, on a sheet with a shadow;
     rule-left (or another side), a bar in its colour, inside its rounded corners. Its icon sits on
     its first line, or in the middle of its height (--ar-callout-icon-align). In development it
     warns about a type it does not know (and draws a note), once per page. -->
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
  // note (the default), tip, key, warning or danger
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
  key: 'calloutKey',
  warning: 'calloutWarning',
  danger: 'calloutDanger',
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
/* Its look, in any slide: a box in its type's colour, its icon beside its content, its title over
   it. Every size is in em, of its text (the block's it is in), so it is one piece: a text-* class
   on it makes all of it larger or smaller, and Slide.fit and the scales shrink it with the rest of
   what they are on (its icon is 1.1em wide and a line tall, no px). Tokens (tokens.css), each
   with its default (a theme sets them, the project's :root, a slide or one Callout in its style):
     --ar-callout-note          a note's colour (--ar-muted)
     --ar-callout-tip           a tip's (--ar-success)
     --ar-callout-key           a key's (--ar-accent mixed with the text colour)
     --ar-callout-warning       a warning's (--ar-warning)
     --ar-callout-danger        a danger's (--ar-danger)
     --ar-callout-pad           its padding, a length: top and bottom; the sides .25em more (.55em)
     --ar-callout-radius        its corners (the middle step, --ar-radius-md; inside a card, the
                                corners left inside it where those are smaller)
     --ar-callout-tint          how much of its colour fills it (7%)
     --ar-callout-fill          … in Callout.filled (12%)
     --ar-callout-border-width  Callout.outlined's border, Callout.ring's ring (.05em)
     --ar-callout-icon-align    its icon on its first line (start) or in its middle (center)
   A type's colour is its rule or border, its icon, its title, and its tint (that colour over
   transparent, so it reads on any background); its text keeps the text colour around it. The
   colours that are other tokens are read through a private --_ar-callout-… (tokens.css), and the
   type's own through --_ar-callout, set on the box. A colour mixed with currentColor is worked out
   where it is drawn: dark on a light slide, light on a dark one. On a section, whose background
   is the accent, the section sets every type's colour to its text colour, and its tint and fill
   to none: any tint of that colour over the accent would bring its text closer to its background
   (layouts/section.css). Its rule or its border still draws the box (a filled one has neither:
   its icon and its text), and its icon and its type's word still say which it is.
   (0,2,0) under .ar-slide: a theme's or a deck's rule as specific, loaded after this file, wins,
   but not over its surface (padding, border, corners, fill), which is the look and !important: a
   theme or a deck changes that through the tokens (or with an !important rule of its own). So
   it wins over a layout's rule for its own blocks (a Callout that is a block of grid, a side of
   split: their padding, their cards, split's divider). Its margin is the opposite, in a :where
   (no specificity): any rule wins, a layout's or a utility class's (split sets it on a right-hand
   side: layouts/split.css). Its arrangement is on ar-callout-inner, which no layout styles,
   so the box may be laid out as a layout lays out its blocks (a flex column) and still look the
   same; and its display is not !important, so v-step.collapse still hides it. */
.ar-slide .ar-callout-note { --_ar-callout: var(--_ar-callout-note); }
.ar-slide .ar-callout-tip { --_ar-callout: var(--_ar-callout-tip); }
.ar-slide .ar-callout-key { --_ar-callout: var(--_ar-callout-key); }
.ar-slide .ar-callout-warning { --_ar-callout: var(--_ar-callout-warning); }
.ar-slide .ar-callout-danger { --_ar-callout: var(--_ar-callout-danger); }

/* its box: its tint (--_ar-callout-tinted) over the sheet .elevated gives it, its ring (Callout.ring)
   and the shadow .elevated gives it (--_ar-sheet, --_ar-lift: utilities.css, Elevation). Its
   corners (--_ar-callout-corner): its own (the middle step), or the corners left inside the
   surface it is in (a card: --_ar-radius-in, utilities.css, Cards) where those are smaller. What
   a rule on it reads (utilities.css, Rules): its colour, its edge, its corners, its padding (one
   length, at its top and bottom; .25em more at its sides) */
:where(.ar-slide .ar-callout) { margin: 0 0 .6em; }
/* in columns or a row it is a cell: the gap spaces it, and a margin would leave it shorter than
   the cells beside it (cols stretch every cell to its row) */
:where(.ar-slide :is(.cols, .cols-2, .cols-3, .cols-4, .rows, .row) > .ar-callout) { margin: 0; }
.ar-slide .ar-callout {
  --_ar-callout-corner: min(var(--_ar-callout-radius), var(--_ar-radius-in, var(--_ar-callout-radius)));
  --_ar-callout-tinted: color-mix(in srgb, var(--_ar-callout) var(--ar-callout-tint), transparent);
  --_ar-rule: var(--_ar-callout);
  --_ar-rule-edge: var(--ar-callout-border-width);
  --_ar-rule-radius: var(--_ar-callout-corner);
  --_ar-rule-from: var(--ar-callout-pad); --_ar-rule-start: calc(var(--ar-callout-pad) + .25em);
  position: relative;
  box-sizing: border-box; min-width: 0;
  line-height: 1.35;
  padding: var(--ar-callout-pad) calc(var(--ar-callout-pad) + .25em) !important;
  border: var(--ar-callout-border-width) solid transparent !important;
  border-radius: var(--_ar-callout-corner) !important;
  background: linear-gradient(var(--_ar-callout-tinted), var(--_ar-callout-tinted)) var(--_ar-sheet, transparent) !important;
  box-shadow: var(--_ar-callout-ring, 0 0 #0000), var(--_ar-lift, 0 0 #0000) !important;
}
/* the looks: filled, a stronger tint; outlined, a border and no tint; ring, the tint and a
   hairline ring of its colour, its title in the text colour */
.ar-slide .ar-callout.filled { --_ar-callout-tinted: color-mix(in srgb, var(--_ar-callout) var(--ar-callout-fill), transparent); }
.ar-slide .ar-callout.outlined { --_ar-callout-tinted: transparent; border-color: var(--_ar-callout) !important; }
.ar-slide .ar-callout.ring { --_ar-callout-ring: inset 0 0 0 var(--ar-callout-border-width) color-mix(in srgb, var(--_ar-callout) 35%, transparent); }
.ar-slide .ar-callout.ring .ar-callout-title { color: inherit; }

/* corners inside its corners: what is rounded inside it (a card, a StatCard, a table)
   takes the corners left inside it, its corners less its padding (never less than half its
   corners: tokens.css), worked out on it, in its em
   (registered: a length), and set on its children as --_ar-radius-in, which their content
   inherits (utilities.css, Cards). Its child is ar-callout-inner, never another Callout, so
   nothing loops */
@property --_ar-callout-inner { syntax: '<length>'; inherits: true; initial-value: 0px; }
.ar-slide .ar-callout {
  --_ar-callout-inner: max(var(--_ar-callout-corner) - var(--ar-callout-pad), var(--_ar-callout-corner) * .5);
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
/* the icon, in its colour, as tall as a line: centred on the first one (the title's, or the
   text's), or on the middle of the content */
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
.ar-slide .ar-callout-content > :last-child { margin-bottom: 0; }

/* straight in a centred slide's body (Slide.center), as wide as its content, in the middle: its
   box is its text's, not the slide's width. Not one with a Snippet in it: a Snippet measures no
   width of its own (container-type: inline-size, Snippet.vue), so the code would be as narrow as
   the title; that one takes the body's width, the window centred in it (up to --ar-code-width) */
.ar-slide.center > .ar-body > .ar-callout:not(:has(.ar-snippet)) { align-self: center; }
</style>
