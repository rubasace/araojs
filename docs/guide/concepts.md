# Concepts

The handful of ideas the rest of the docs builds on.

## A deck is a Vue file

A deck is one file, `src/decks/<Name>.vue`, opened at `/<name>`. Its template holds one `Deck`;
inside it go the slides, in the order they are written, and the addons (`ProgressBar`,
`SlideNumber`), which sit inside `Deck` but outside every slide and draw over all of them.
Slides are components: anything Vue can do, a slide can do, and a component of your own is a
slide piece like any other ([Extending](extending.md)).

```pug
Deck(duration="30m")      //- the deck: canvas, keys, URL, presenter view, export
  ProgressBar             //- an addon, drawn over every slide
  Slide(kind="cover")     //- slide 1, its cover
    h1 My talk
  Slide                   //- slide 2
    h2 One idea
    p Said once.
```

`Deck`, `Slide`, `Background`, `Img`, `Icon`, `Snippet`, `Notes`, `Agenda`, `Card`, `Badge`, `Table`,
`Stat`, `StatCard`, `Callout`, `Process`, `ProcessStep`, `Timeline`, `TimelineItem`, `Compare`,
`CompareOption`, `Quote`, `Statement`, `Avatar`, `Qr`, `v-step` and `v-step-from` are registered globally. Addons and composables are imported from `'araojs'`. A
slide's structure is its layout; inside it, a few [utility classes](composition.md) arrange and
mark things (`.cols`, `.row`, `.accent`).

## One fixed canvas

Every slide is drawn on one canvas of a fixed size, **1920x1080 px** by default
(`Deck(:width="…" :height="…")` sets another), and the whole canvas is scaled to the window with
a CSS transform. Every size written in a slide is canvas px, so your laptop, the projector, the
presenter view and the PDF all show the same slide, with the same line breaks. No `vw`, `vh` or
media queries inside slides: the canvas keeps its size whatever the window, only its scale
changes.

## Three zones

A content slide is a header (the `h1`/`h2` it starts with: its title, which looks the same
whatever the tag, an `h3` right after it, its subtitle, and a `p.kicker` right before it, a short
line above the title), a body (everything else, from the
top, right under the header, on every slide alike) and the deck's footer. Nothing to declare: the
slide finds them ([Zones](slides-and-layouts.md#zones-header-body-footer)). A layout
(`Slide(layout="split")`) is CSS that arranges those same zones another way. A kind
(`Slide(kind="cover")`, `section`, `end`) says what the slide is in the deck, and gives it a
layout when it names none ([The kind of a slide](slides-and-layouts.md#the-kind-of-a-slide)).

## Steps are absolute

`v-step="3"` means "from step 3 of this slide", not "after the previous element". Step 1 is what
shows when the slide arrives, and a slide counts its own steps: the largest one inside it
([Steps](steps.md)).

## Themes are tokens

Slides say *what*, themes say *how it looks*. A theme is a block of `--ar-*` CSS variables over
the defaults, in a file of `src/themes`, found on its own. Same slides, another venue: only the
theme changes, even live while presenting ([Themes](themes.md)). Layouts are props, and their
tokens attributes (`Slide(layout="split" layout-columns="2fr 1fr")`), so a deck needs little or no CSS of
its own.

## Props, classes, tokens

Each way of changing something has its place:

- a **prop** is a component's own choice, written where it is used: what it is and what it shows
  (`Callout(type="tip")`, `Card(tone="success")`, `Timeline(direction="horizontal")`,
  `Slide(align="center")`);
- a **class** styles HTML, or puts a modifier on any element, a component included: `p.muted`,
  `.text-sm`, `p.kicker`, `Card.rule`, `span.highlight`, `Card.elevated`; a modifier's colour is a
  class of its own beside it (`Card.rule.rule-success`, `span.highlight.highlight-danger`);
- a **token** is a theme's: how everything looks (`--ar-accent-color`, `--ar-card-pad-x`), set in a
  theme, at the project's root, on one slide or on one element's `style`
  ([Theme tokens](../reference/theme-tokens.md)).

Every default has a name: what a component, a class or a token does when nothing is said can be
written too (`Card(look="soft")`, `Badge(tone="neutral")`, `Callout(type="note")`,
`Timeline(direction="vertical")`, `p.kicker.kicker-line`, `--ar-rule-look: band`), so a deck asks
for it by name whatever its theme sets. The classes of a component's parts (`ar-card`,
`ar-quote-box`…) are its own: CSS (a theme's, a layout's) may hook on them, a deck's markup never
writes them.

A word means the same everywhere, in its context: `accent` is the accent colour, as a class on text
(`span.accent`) and as a tone (`Card(tone="accent")`, `Badge(tone="accent")`, `rule-accent`,
`highlight-accent`). `.highlight` marks what to look at: behind inline text, a marker (the
highlight colour at 25 %); on a table's row, cell or column header, a tint of it (13 %), lighter,
as it covers a whole row or column.

## Pug or HTML

A deck's template is a plain Vue template, in either syntax; each file picks its own. Pug
(`<template lang="pug">`) is the recommended one, for brevity, and the plugin brings it along.
HTML (`<template>`) is Vue's own and needs nothing. Components, props, slots, directives and the
attribute rules below are the same in both: `Slide(layout="split")` is `<Slide layout="split">`,
`p.muted Text` is `<p class="muted">Text</p>`, `template(#image)` is `<template #image>`, and a
component with no content may close itself. A split slide, in HTML:

```vue
<template>
  <Deck :themes="['base']">
    <Slide layout="split">
      <h2>Before and after</h2>
      <div>
        <h3>Before</h3>
        <p class="muted">Every team rolled its own.</p>
      </div>
      <div v-step="2">
        <h3>After</h3>
        <Snippet file="Starter.java" :highlights='{ "2-3": 2 }' :line-numbers="false" />
      </div>
    </Slide>
  </Deck>
</template>
```

A plain attribute is a string (`gap="sm"`); a `:`-bound one is a JavaScript expression
(`:themes="['base']"`, `:size="36"`, `:line-numbers="false"`). Object props are written as
JSON in single quotes: `:highlights='{ "2-3": 2 }'`. The same rule holds in Pug and in HTML.
