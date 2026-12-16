# Slides and layouts

A slide is a `Slide` inside the `Deck`. Its `layout` prop names a layout: CSS that places the
slide's parts (the header, the body, the zones of its named templates, the footer). Every slide
finds those parts the same way, whatever its layout. Its `kind` says what it is in the deck, which
no layout says: its cover, the start of a section, its end ([The kind of a slide](#the-kind-of-a-slide)).
Its other props are every slide's, whatever its layout: `align` places its content
([Placing the content](#placing-the-content)), `footer`
shows or hides the deck's footer on it ([The footer on one slide](#the-footer-on-one-slide)),
`fit` and `scale` size its body ([When it does not fit](composition.md#when-it-does-not-fit)).
The layout's tokens are the slide's attributes too, prefixed `layout-`
([Layout parameters](#layout-parameters)). Every prop and slot:
[Slide](../reference/components.md#slide).

## Layouts

`default` (a content slide), `cover`, `section`, `split` (two sides under the title), `grid`
(blocks in balanced rows: features, pillars, logos), `image-left` / `image-right` (a full-height,
edge-to-edge picture beside the text) and `full` (the body on the whole canvas: a picture, a
video, a chart). A layout only places things: what is drawn is the components' and the theme's.
Options side by side, a quote, a statement and a picture with its caption are components, in any
layout: [`Compare`](composition.md#options-side-by-side), and [`Quote`, `Statement` and an `Img`
with its `caption`](composition.md#a-quote-a-statement-a-picture); a person or a company with
its picture is an [`Avatar`](composition.md#people-and-companies). Text over a picture is any
layout with a `Background` under it ([Text over a picture](#text-over-a-picture)). Each layout is
one CSS file of the library; the full table, and the tokens each one reads:
[Layouts](../reference/components.md#layouts). A name with no CSS behind it is the `default`
layout, its slides carrying the class `layout-<name>` for a theme or a deck to style. In a
TypeScript project the editor completes the names there are, each layout's parameters and zones,
shows each one's doc on hover, and `vue-tsc` turns down any other
([Layouts in the editor](#layouts-in-the-editor)).

Every layout documents itself, the library's and the project's alike: what it is for, an example,
its zones and its parameters. `npx arao layouts` prints them all, for the layouts the project has
(`--json` for a program: [CLI](../reference/cli.md#arao-layouts)). A layout reads plain HTML, and
its doc block says which (`split`'s two sides, `grid`'s blocks: the body's children), so that
writing simply never breaks it. No layout needs a named template but `image-*`.

### The kind of a slide

A layout says how a slide looks; its `kind` says what it is in the deck: `cover`, its cover (the
slide the [list of decks](project.md#the-list-of-decks) draws for it: its first of kind `cover`,
else its first slide);
`section`, the start of a part of the talk, which an [Agenda](#the-agenda) lists; `end`, its last
slide (the thanks, the questions, where to find the talk). A slide with no kind is a slide.

- A kind gives the slide its layout when it names none: `cover` and `end` the `cover` layout,
  `section` the `section` layout. `Slide(kind="section")` is a section that looks like one.
- A `layout` changes only how it looks: `Slide(kind="section" layout="full")` starts a section
  all the same, over a picture on the whole canvas. And `Slide(layout="section")`, with no kind,
  is a slide that looks like a section and is none: no Agenda lists it (the skill's `check-deck`
  script says so, and suggests `kind="section"`).
- The layout's parameters are those of the layout it is drawn with, its own or its kind's:
  `Slide(kind="cover" layout-bar-color="gold")` sets the cover's bar.
- The slide's section carries it as `data-ar-kind`, for a theme or the deck's CSS
  (`[data-ar-kind="end"] h2`), and `useDeck().slides` gives each slide's `kind`, `null` for none
  ([Composables](../reference/composables.md#usedeck)). A kind it does not take warns in
  development, once, and the slide has none.
- The kinds are how the deck is navigated. A section is a slide of kind `section` and the slides
  after it, up to the next slide with a kind: the next section starts another one, and a cover or
  an end closes it (a deck's end is no part of its last section). The slides before the first
  section, a cover, an end and the slides after an end (backup slides) belong to none. The
  [jump menu](presenting.md#controls) lists the deck so, each section's slides nested under it and
  the others at the top, and so do the bookmarks of the PDF that
  [`arao export`](export.md#bookmarks) writes:

```pug
Slide(kind="cover")     //- at the top
Slide                   //- at the top: before the first section
Slide(kind="section")   //- a section…
Slide                   //- …and its slides
Slide
Slide(kind="section")   //- the next one
Slide
Slide(kind="end")       //- at the top: an end closes the section
Slide                   //- at the top: after the end
```

A cover:

<!-- example:cover -->

```vue
<template lang="pug">
Deck
  Slide(kind="cover")
    .bar
    h1 Building a framework
    p.muted Jane Doe · DevConf 2026
</template>
```

<!-- /example -->

![The cover example, drawn](../assets/shots/cover.png)

A split slide: the body's two children are its two sides, each with its own `h3`; the right side
revealed at step 2 (`layout-columns`, `layout-gap` and `layout-divider`, a border between them,
tune it):

<!-- example:split -->

```vue
<template lang="pug">
Deck
  Slide(layout="split")
    h2 Before and after
    div
      h3 #[Icon(name="lucide:git-fork")] Before
      ul
        li Every team rolled its own
        li Twelve ways to log
    div(v-step="2")
      h3 #[Icon(name="lucide:package-check")] After
      ul
        li One starter for all
        li One version to bump
</template>
```

<!-- /example -->

![The split example, at its last step](../assets/shots/split.png)

A picture beside the text, and the start of a section (its kind gives it the `section` layout):

```pug
Slide(layout="image-right")
  template(#image)
    Img(file="demo/landscape.svg" alt="A landscape")
  h2 One picture, one idea
  p The picture fills its side, top to bottom, edge to edge.

Slide(kind="section")
  h1 Why a framework?
```

A grid of blocks: each child of the body is a block (a picture or an `Icon` first, drawn at one
size, then its `h3` and a `p`), in rows balanced by how many there are (4 as 2 + 2, 5 as 3 + 2,
7 as 4 + 3, 9 as 3 + 3 + 3…), the last one centred; `layout-columns="4"` fixes the count,
`layout-rows="2"` the rows, `layout-align="start"` lines their content up on the left. The rows
sit in the middle of the space under the title; the slide's `align` moves them
(`align="top"` right under the title, `top-start` there and at the start). The grid places and
sizes its blocks and draws nothing: their colours are the text's, as anywhere (`Icon.accent`,
`p.muted` where you want them), and a box around each is a `Card` written as the block
([Cards and badges](composition.md#cards-and-badges)). A block's parts are found at any depth in it
(a link around them, a component of your own), its picture when it comes first. Past eight
blocks, keep each short (an icon, a title and a one-line description): the blocks get smaller as
they grow in number (the pictures from nine on; the padding, the gap and the text too from 11, 12
and 16), so that up to 20 fit, in four rows of five. A grid that still does not fit is said in
development and in the export ([When it does not fit](composition.md#when-it-does-not-fit)).

<!-- example:features -->

```vue
<template lang="pug">
Deck
  Slide(layout="grid")
    h2 Ship a talk
    div
      Icon(name="lucide:file-code")
      h3 One Vue file
      p Slides as components
    div
      Icon(name="lucide:monitor")
      h3 Any screen
      p One canvas, scaled
    div
      Icon(name="lucide:printer")
      h3 And a PDF
      p Every step a page
</template>
```

<!-- /example -->

![The grid example](../assets/shots/features.png)

Options to choose between, side by side, are a [`Compare`](composition.md#options-side-by-side);
a quote, a statement (a phrase or a figure that is the slide) and a picture with its caption are
a [`Quote`, a `Statement` and an `Img` with its `caption`](composition.md#a-quote-a-statement-a-picture):
components, placed by the slide like any block.

The whole canvas for one thing (a picture, a video, a chart): `full`. Its body takes the slide
edge to edge, with no padding, no header and no footer. A picture (`Img`, `img`) or a video in it
covers the canvas (`Img(fit="contain")` keeps a picture whole); a `Snippet` or an element with
`.grow` fills it; a [`Frame`](../reference/components.md#frame) is an object on the slide, not a
picture of it: it keeps the slide's padding (the footer's band and the slide number stay clear),
centred, as large as fits; anything else sits at its top start, where the slide's `align` moves it. A
heading it starts with is still its title, for the jump menu, the presenter view and a screen
reader, but is not drawn: a title the slide shows is part of the content. `Slide(layout="full"
footer)` shows the deck's footer, over the content.

```pug
Slide(layout="full")
  h2 The city at night
  Img(file="demo/city.svg" alt="The city at night, from the hill")
```

### Text over a picture

Text over a picture is any layout with a [`Background`](images-and-backgrounds.md#backgrounds)
under it. Nothing recolours the text: the picture's `opacity` (it fades towards the slide's
background colour), its `blur` and a [tint](images-and-backgrounds.md#a-tint-over-the-picture)
over it (`tint="bg"`: the slide's background colour, flat or fading from one side, as strong as
you pick) help it stand out, and the slide's `align` puts the text where the picture leaves room.

<!-- example:background -->

```vue
<template lang="pug">
Deck
  Slide(align="bottom-start")
    Background(src="cies.svg" opacity="0.35" blur="2")
    h2 The Cíes islands
    p Where the talk was written, one summer.
</template>
```

<!-- /example -->

![The background example](../assets/shots/background.png)

### Layout parameters

A layout's tokens tune it ([Layout tokens](../reference/theme-tokens.md#layouts)): in a theme, for
every slide of that layout, or on one slide, where each token of its layout is an attribute of
`Slide` too, prefixed `layout-`: `--ar-layout-<layout>-<thing>` is `layout-<thing>`.

```pug
Slide(layout="image-right" layout-columns="3fr 2fr")   //- text 3/5, picture 2/5
  …
Slide(layout="split" layout-columns="2fr 1fr" layout-gap="96px")
  …
Slide(kind="cover" layout-bar-color="gold" layout-title-size="160px")
  …
```

- The value is set as that token on the slide, as written: any value the token takes
  (`layout-columns="3fr 2fr"` is `--ar-layout-image-right-columns: 3fr 2fr`). It is not an
  attribute of the slide's element. An empty one sets nothing: the layout's default stays. A
  parameter that takes only some values says which in its doc block, is typed as them, and warns
  in development about another ([Its doc block](#its-doc-block)).
- The prefix keeps a layout's attributes apart from the slide's own props (`layout`, `align`,
  `footer`, `fit`, `scale`) and from HTML's and Vue's attributes: a layout may name a token
  anything (`align` on a grid is `layout-align`).
- The attributes are those of the layout the slide is drawn with, its own or its kind's
  (`Slide(kind="section" layout-bg-color="#0b3d2e")`): `layout-columns` on a `cover` is no parameter of it,
  and goes on the slide's element as a plain HTML attribute, doing nothing; so does a parameter
  written without its prefix (`columns="2fr 1fr"`). In a type-checked template both are errors
  ([Layouts in the editor](#layouts-in-the-editor)).
- Written in kebab-case or in camelCase (`layout-footer-bg`, `layoutFooterBg`), and bound like
  any attribute: `:layout-bar-color="accent"` follows `accent`. In every view of the deck: the
  audience's, the presenter's, the list of decks' covers, the export.
- The token in `style` works too (`style="--ar-layout-image-right-columns: 3fr 2fr"`); given both
  ways, the attribute wins.
- A layout's parameters are the tokens its CSS file reads, nothing more to declare: the library's
  ([Layout tokens](../reference/theme-tokens.md#layouts)), and a project layout's
  ([A layout of your own](#a-layout-of-your-own)). A token whose last part is not in lower-case
  kebab-case is no attribute: set it in `style`.

## Zones: header, body, footer

Every slide is laid out from the same parts; the `default` layout stacks them in a column inside
the slide's padding (`--ar-pad-y`, `--ar-pad-x`). Nothing to declare: the slide finds them.

```pug
Slide
  h2 Three pillars        //- header: the heading the slide starts with
  ul                      //- body: everything else
    li …
```

- **Header**: when the default slot starts with an `h1` or `h2`, that heading is the slide's title
  and goes into the header; headings right after it go there too: one of the same tag is a title
  too (one title per step: `h2(v-step.only.collapse="1") …`, `h2(v-step.only.collapse="2") …`),
  any other is its subtitle. Comments, `v-if`s that render nothing, `Notes` and `Background`
  before it do not count. A **kicker** right before it goes into the header too, above the
  title: one element with the class `kicker` that is no heading (`p.kicker Part 2`:
  [Kicker](#kicker)). A `#title` slot, when given, is the header instead, for headers with more
  than that (a logo beside the title); its first `h1`/`h2` is the title. A slide that starts
  with anything else (a plain `p`, two kickers) has no header: the body takes the slide. The
  title carries the class `ar-title`, a subtitle `ar-subtitle` ([Titles](#titles)); with
  `--ar-header-height` the header is a band of that height with the title centred in it
  ([Theme tokens](../reference/theme-tokens.md#slide-zones-and-content)). The slide's first
  heading is also its name in the jump menu, the presenter view and the notes pages; a slide that
  shows no title (a `Statement`, a `Quote` alone) is named by an `h2.visually-hidden`, and a
  header whose headings are all visually hidden takes no room: no gap under it, no band, so the
  body is placed as on a slide with no title at all. A slide
  written in a component of the project's (a `MySlide.vue` that renders a `Slide` and passes its
  slot on) is found the same way: its place, its title, its steps and its pages are a slide's.
- **Body**: everything else, in a column that fills the space under the header. It starts at the
  top, right under the header, so content begins at the same height on every slide. What does not
  fit overflows at the bottom, never at the top. What fills the body fills it, wherever the body
  sits: `Img`, `Frame`, `Snippet`, an element with `flex: 1` or the class `.grow`; the rest is as
  tall as its content (the [utility classes](composition.md#inside-a-block-utility-classes) too) and moves
  with the body.
- **Zones**: each named template (`template(#image)`…) is a zone of its own, a column with the
  class `ar-zone-<name>` (`#title` is the header's). The layout's CSS places it: `#image` beside
  the text in `image-*` (the other library layouts read the body's own children instead: `split`'s
  two sides, `grid`'s blocks); a layout's zones are the ones it says it places
  (`npx arao layouts`), and in a type-checked
  template a slide takes its layout's only ([Layouts in the editor](#layouts-in-the-editor)). In
  the page the zones always come after the header and the body, in the order written, whatever
  side the layout draws them on: in `image-left` a screen reader, the tab order and a copied text
  read the text first, then the picture.
- **Footer**: the `Deck`'s `#footer` slot, in a band `--ar-footer-height` tall (88 px) over the
  bottom of the slide, with the slide's side padding and its text in `--ar-footer-size` and
  `--ar-footer-color`. Its children sit in a row, spread by `--ar-footer-align` (`space-between`:
  one at the start, two at both ends). It sits in the slide's bottom padding, above the content;
  that padding is always at least as tall as the band (the larger of `--ar-pad-y` and
  `--ar-footer-height`), footer or not, so the content never sits under it and every slide's body
  ends at the same place (`full`, which has no padding, aside). Shown on every layout but
  `cover`, `section` and `full` (over the picture on `image-*`), hidden on those three; the
  slide's `footer` prop decides for one slide ([The footer on one
  slide](#the-footer-on-one-slide)). On a section it takes the section's text colour.
- `SlideNumber` keeps its corner (bottom right, on the footer band's line with the default
  height), outside the footer's content box. To have the number inside the footer, use the slot
  props (`{{ number }} / {{ total }}`) instead of `SlideNumber`.

### Titles

The title looks the same whatever its tag: an `h2` title and an `h1` title on a content slide are
alike. Its size, colour and the space under it come from the `--ar-title-*` tokens, which a theme
sets, and from the layout (a cover's and a section's title is larger: their `title-size`), never
from the tag. A subtitle, a heading right after the title, has its own look (`--ar-subtitle-size`,
`--ar-subtitle-color`, `--ar-subtitle-gap`: [Theme
tokens](../reference/theme-tokens.md#slide-zones-and-content)). Headings further down, in the body,
keep the plain heading styles. The convention, which the examples and the layouts' docs follow:

| Heading | Where |
|---|---|
| `h1` | the title of a `cover` or a `section` |
| `h2` | a slide's title (on a content slide, `split`, `grid`, `image-*`…; an `h2.visually-hidden` names a slide that shows no title) |
| `h3` | a subtitle (right after the title), or a heading inside: a side of `split`, a block of `grid` |

```pug
Slide
  h2 Three pillars          //- the title
  h3 And why they matter    //- its subtitle
  p …
  h3 Pillar one             //- a heading of the body
```

Only a heading *right after* the title is its subtitle: an `h3` there is drawn under the title,
muted and smaller, even when the slide's later `h3` are headings of the body. A slide that opens
its body with a heading (`h2 Pillars`, then `h3 Logging`, `p …`, `h3 Metrics`) needs something
before that first `h3` (a `p`) or its header in `template(#title)`, else "Logging" is the
subtitle. The skill's `check-deck` script warns about such a slide.

### Kicker

A kicker is a short line above the title that says where the talk is: a part, a category, a step
("Part 2 · Architecture", "Case study", "Q3 results"). Write it as a `p.kicker` right before
the title: it is part of the header, above the title, on any layout (a cover, a section, `split`,
`grid`, a header band, `Slide(align="center")`, `Slide(fit)`, whose body shrinks and leaves the
header whole).

```pug
Slide
  p.kicker Part 2 · Architecture        //- the kicker: in the header, above the title
  h2 Three pillars                       //- the title: it names the slide
  ul …
```

- The title still names the slide (the jump menu, the presenter view, the notes pages, an
  `Agenda`'s sections), never the kicker: it is a `p`, not a heading. Any element with the class
  works but a heading (a `div.kicker` around an icon and a word too): an `h3.kicker` before the
  title is a heading of the body.
- Only that one element, the first thing the slide shows (`Notes`, `Background` and a `v-if`
  that renders nothing aside), goes into the header. Anything else before the title makes
  the whole slot the body: a plain `p`, a cover's `.bar` (`.bar`, then a kicker,
  then the `h1`: the cover styles its title in the body, the kicker with it), two kickers. More
  than a kicker and a heading is a `#title` slot.
- It counts in the header's height: the title is that much lower, and the body that much shorter,
  on a slide with one; a header band (`--ar-header-height`) centres the kicker and the title in
  it together. Its words are aligned as the title's: where the slide's `align` puts them across,
  else where a theme's `--ar-title-align` puts the titles, else as the slide's text.
- Its look: a short rule before words that are a label (small, bold, spaced out, in
  capitals: [Labels](../reference/theme-tokens.md#labels)), in the accent (on a `section`, its
  second one, which stands out on its background:
  [The second accent](../reference/theme-tokens.md#the-second-accent)).
  `.kicker-plain` leaves its words alone; a theme picks the look of every kicker that names
  none (`--ar-kicker-look: line | plain`). A pill above a title is a `Badge` in a plain kicker
  (`p.kicker.kicker-plain: Badge(tone="accent") Part 2`). Its tokens
  (`--ar-kicker-*`: [Theme tokens](../reference/theme-tokens.md#kicker)) make it muted or keep its
  case, and a mark on it wins (`p.kicker.muted`). The class and its looks:
  [Composition](composition.md#a-kicker-above-the-title).
- It is one line: one that wraps gets a layout warning
  ([When it fits, but wraps or misaligns](composition.md#when-it-fits-but-wraps-or-misaligns)).
- Write its words in their normal case (`Part 2`, not `PART 2`): the capitals are its style's, and
  a screen reader reads the words. The line is drawn and says nothing; a badge's words are text.

### Placing the content

Where the body sits top to bottom is the token `--ar-body-align` (`start`, the default; `center`;
`end`): a theme can change it for the whole deck, a layout for its slides (`cover`, `section`
and `grid` place theirs in the middle). On one slide, its `align` prop places its content,
whatever the theme and the layout say, at one of nine points, the same words as a badge's `pin`:

| `align` | Top to bottom | Across |
|---|---|---|
| `top-start` | at the top | at the start |
| `top` | at the top | centred |
| `top-end` | at the top | at the end |
| `start` | in the middle | at the start |
| `center` | in the middle | centred |
| `end` | in the middle | at the end |
| `bottom-start` | at the bottom | at the start |
| `bottom` | at the bottom | centred |
| `bottom-end` | at the bottom | at the end |

- Top to bottom, the body moves in the space under the header (the header stays at the top);
  on a `cover` and a `section`, which place their header and body as one group, the group moves;
  in `split`, each side's content; in `grid`, its rows.
- Across, the slide's text is aligned, its title's too (over a theme's `--ar-title-align`,
  which aligns the titles of the slides that give no `align`), and so is a kicker. A block keeps its width, its text aligned; a `Stat`, a
  `StatCard`, a `Callout` and a vertical `Timeline` straight in the body sit in the middle (or at
  the end), as wide as their content. A `cover` or a `section` moves its group, a `grid` its
  rows.
- Without `align`, the layout's and the theme's own placement: the body from the top, the text at
  its start, on a content slide.

On a block inside a slide (a side of `split`, a column of `.cols`, a block with a height), the
classes `.top`, `.middle`, `.center` and `.bottom` place its content within it, when the block is
taller than its content; `.center` centres its text too
([utility classes](../reference/components.md#utility-classes)).

```pug
Slide(align="center")         //- one statement, in the middle
  h2 One thing to remember
  p Nothing ships without a test.

Slide(align="bottom-start")
  h2 Fine print
  p.text-sm.muted At the bottom of the slide.
```

In HTML, the same props: `<Slide align="center">`.

### The footer on one slide

The slide's `footer` prop shows the deck's footer on it (`footer`, `:footer="true"`) or hides it
(`:footer="false"`), whatever the layout says; without it, the layout decides:

```pug
Deck
  template(#footer="{ number, total }")
    span ACME · DevConf 2026
    span {{ number }} / {{ total }}

  Slide(kind="cover" footer)
    h1 Shown on this cover too
  Slide(:footer="false")
    h2 Not on this one
```

In HTML: `<Slide kind="cover" footer>`, `<Slide :footer="false">`.

## A layout of your own

A layout is one CSS file in the project's `src/layouts` folder, named as the layout:
`src/layouts/epigraph.css` styles every `Slide(layout="epigraph")`. The Vite plugin loads every file of
the folder, after the library's layouts and before the themes, with nothing to import
([Vite plugin](../reference/vite-plugin.md)). A file named like a library layout
(`src/layouts/cover.css`) replaces it: the library's is not loaded.

The slide is already in its parts (`.ar-header`, `.ar-body`, an `.ar-zone-<name>` per named
template, `.ar-footer`); the layout's CSS arranges them, under `.layout-<name>`. Its tokens follow
the library's convention, `--ar-layout-<name>-<thing>`, each with its default, so that a theme
can change them; its colours and sizes are the theme's tokens, never literals
([Its values](#its-values)). A default that is another token (`--ar-accent-color`, `--ar-title`) must be resolved on
the slide, not at `:root` (`var()` is resolved where it is declared: a theme's `--ar-accent-color` would
never reach it), so the file resolves each public token into a private one in a
`:where(.layout-<name>)` block, and its rules read the private ones. A layout that moves the
slide's padding onto its zones (as `image-*` do) keeps them clear of the footer the same way:
`padding-bottom: max(var(--ar-pad-y), var(--ar-footer-height))`.

The file starts with its doc block, which says what the layout is for and how to use it
([Its doc block](#its-doc-block)):

```css
/**
 * A slide that opens on an epigraph: a short quotation set apart, its source under it.
 * The epigraph is a `blockquote`, on the right, in italics, a rule in the accent beside it; a `p`
 * right after it is its source. The rest is the slide's content. The deck's footer is hidden
 * (`Slide(footer)` shows it).
 * @example
 * Slide(layout="epigraph" layout-size="48px")
 *   h2 Why we test
 *   blockquote Testing shows the presence of bugs, never their absence.
 *   p Edsger W. Dijkstra
 * @param size        the epigraph's size (default .45 x `--ar-title`)
 * @param mark-color  the rule's colour (default `--ar-accent-color`)
 */
:where(.layout-epigraph) {
  --_ar-layout-epigraph-size: var(--ar-layout-epigraph-size, calc(var(--ar-title) * .45));
  --_ar-layout-epigraph-mark-color: var(--ar-layout-epigraph-mark-color, var(--ar-accent-color));
}
.layout-epigraph > .ar-body > blockquote {             /* on the right, a rule beside it */
  align-self: flex-end; max-width: 60%; margin: 0; padding-left: .8em;
  border-left: .14em solid var(--_ar-layout-epigraph-mark-color);
  font-size: var(--_ar-layout-epigraph-size); font-style: italic; line-height: 1.3;
}
.layout-epigraph > .ar-body > blockquote + p {          /* its source, under it */
  align-self: flex-end; max-width: 60%; margin: .4em 0 1.2em;
  font-size: var(--ar-text-small); color: var(--ar-muted-color);
}
.layout-epigraph > .ar-footer { display: none; }      /* the deck's footer hidden */
```

```pug
Slide(layout="epigraph")
  h2 Why we test
  blockquote Testing shows the presence of bugs, never their absence.
  p Edsger W. Dijkstra
  p So we test what matters most first.
```

Its tokens are its slides' attributes ([Layout parameters](#layout-parameters)): the Vite plugin
finds them in the file, every `--ar-layout-epigraph-<thing>` it declares or reads (not in a comment
or a string; the private `--_ar-…` aside), each as an attribute `layout-<thing>`, so `epigraph.css`
gives `Slide(layout="epigraph" layout-size="64px" layout-mark-color="gold")`, typed for the editor
([Layouts in the editor](#layouts-in-the-editor)). Name a token's last part in lower-case
kebab-case (letters, digits and `-`, a letter first): any such name is an attribute, `title` too
(`layout-title`). A name written otherwise
(`--ar-layout-epigraph-titleSize`) is no attribute: the plugin warns, once, naming the file, and the
token works in `style` and in themes only. A file that replaces a library layout replaces its
parameters too: the slide's attributes are the new file's tokens. A token is the layout's by its
name alone: a layout `image` whose file reads `--ar-layout-image-right-columns` gets a parameter
`layout-right-columns`.
Adding, removing or renaming a token while the dev server runs reloads the page.

The library's own files, in the package's `layouts/` folder, are worked examples: `cover.css`
and `section.css` centre their content, `image-right.css` lays the slide out as a grid and places
its zone, `split.css` and `grid.css` lay out the body's own children (`grid.css` counts them in
CSS alone, to balance its rows), and `full.css` gives the whole canvas to a picture.

### Its doc block

A layout says what it is for in a `/** … */` comment its file starts with, each line after a `*`
as in JSDoc. Write one for every layout of the project: it is what `npx arao layouts` prints, what
the editor shows on hover, and what a person or an agent reads to use the layout without opening
its CSS. A file without one is a layout all the same, with nothing said of it. Only white space and
plain `/* … */` comments (a licence header) may come before it.

```css
/**
 * Two pictures, each with its caption.
 * Longer description lines, if it needs them.
 * @example
 * Slide(layout="two-up")
 *   h2 Before and after
 *   template(#first)
 *     Img(file="before.png")
 *   template(#second)
 *     Img(file="after.png")
 * @zone first   the left picture
 * @zone second  the right picture
 * @param gap    the space between them (default `--ar-gap-lg`)
 */
```

- The first line says what the layout is for, in one line; the lines after it, up to the first
  tag, describe it further (as written: their line breaks are kept).
- `@example`: a slide of the layout, in Pug, on the lines after it, indented as you write it.
  Keep it short. Inside it, a line begins a tag only if it is `@example`, `@zone` or `@param`,
  not indented (right after the `* `): any other line, a Pug one starting with `@` too, is the
  example's.
- `@zone <name> <description>`: one per named template the layout places, `template(#<name>)`.
  Its zones are these and any other `.ar-zone-<name>` its CSS styles (undescribed) in a selector
  that names the layout (`.layout-<name>`) or no layout at all: `.layout-split .ar-zone-caption`
  in `cards.css` is no zone of `cards`. `default` and `title` are every slide's, no zone.
- `@param <thing> <description>`: describes the parameter `<thing>`, the token
  `--ar-layout-<name>-<thing>`; say its default. The parameters themselves are the tokens the CSS
  reads, whatever the block says: a `@param` naming no token is a warning.
- `@param <thing> {<a>|<b>|…} <description>`: a parameter that takes only those values, in
  braces right after its name, separated by `|`: words (a keyword, a number: letters, digits,
  `-`, `_`, `.` and `%`), two or more, and ranges of numbers (`0..1`: any number from 0 to 1),
  one alone or with words (`{0..1|none}`). It is typed as them, so the editor completes them and
  `vue-tsc` turns down any other (`layoutPosition?: 'top' | 'center' | 'bottom'`; a range is a number
  written as a string, `` `${number}` ``), what describes it lists them ("one of `top`,
  `center`, `bottom`: …", "a number from `0` to `1`, or `none`: …", on hover and in
  `npx arao layouts`, whose JSON has them as the parameter's `values`), and in development a
  slide that gives it another value warns in the console, once. Braces holding anything else
  (one word alone, a word twice, a JSDoc type such as `{string}`: a parameter takes any value
  without braces) are a warning. Two such, for an `epigraph` that could sit on either side and
  dim the rest: `@param side {left|right} the side the epigraph sits on…`,
  `@param dim {0..1|none} how far the rest fades…`. CSS cannot branch on a keyword by itself: the
  layout reads it with a container style query
  (`@container style(--ar-layout-<name>-<thing>: <a>) { .layout-<name> > * { … } }`, which
  styles the slide's children: an element queries its parent, not itself). Style queries need
  Chrome 111, Safari 18 or Firefox 151: an older browser matches none, and draws what the layout
  writes outside them, so write the default there (the epigraph on the right).
- A description goes on to the next tag. Backticks mark code: the editor shows the block as
  Markdown.
- What a block gets wrong (a `@param` naming no token, an unknown tag, a zone named twice, no
  first line, another `/**` comment in the file, which is not read) the Vite plugin warns about,
  once, naming the file, and `npx arao layouts` lists it with the layout. The library's own layouts are all documented this way.

### Its values

A layout's colours and sizes come from the design system, the theme's tokens
([Theme tokens](../reference/theme-tokens.md)), so that a theme that changes its tokens changes
the layout with them, and a layout written under one theme suits them all. That goes for every
value its file writes: a parameter's default, a private `--_ar-…` it resolves, and any property
of any rule.

- A colour is a token, `var(--ar-…)` (or one of the project's own, which its theme declares), or
  `currentColor`, `transparent`, `inherit`, and `color-mix()` over them
  (`color-mix(in srgb, var(--ar-fg-color) 15%, transparent)`), or a colour function of tokens' channels
  (`rgb(var(--brand-rgb) / .5)`, `hsl(var(--hue) 50% 50%)`). Never `#fff`, `rgb(0 0 0)`, `hsl()` of
  numbers or a named colour (`white`): not inside a gradient, not as a `var()`'s fallback. A colour
  the theme has no token for is a new theme token, not a literal. A mask counts too, though it
  reads only alpha:
  `mask: linear-gradient(black, transparent)` is a literal, `linear-gradient(currentColor,
  transparent)` does the same.
- A length is a token, or relative to one or to the box: `var(--ar-gap-md)`,
  `calc(var(--ar-title) * .45)`, `em`, `%`, `fr`. No `px`, `pt` or other absolute unit, but for
  `0`; a 1px hairline is no exception (`.05em`, or a parameter whose default is a token). No `rem`
  either (the page's root font, which no token sets), nor `vw` or `vh` (the window, not the
  canvas).
- Anything else is written as it is: keywords (`none`, `center`, `auto`), numbers without a unit
  (an opacity, a strength, a weight, a line height, a count), `fr` track lists, strings (a
  `content`), durations and angles.

```css
.layout-epigraph > .ar-body > blockquote {
  border-left: 6px solid #2a7de1;                                /* two literals: warned */
  border-left: .14em solid var(--_ar-layout-epigraph-mark-color);             /* a length in em, a token */
}
```

The Vite plugin warns about each declaration that writes a literal, once for its colours and once
for its lengths, naming the file, its line and the values; the first line above gives two:

```text
[arao] src/layouts/epigraph.css: line 33, border-left: #2a7de1 is a literal colour; …
[arao] src/layouts/epigraph.css: line 33, border-left: 6px is a fixed length; …
```

`npx arao layouts` lists them with the layout's problems. The library's own
layouts are held to the same rule: their build stops on one.

### Layouts in the editor

`Slide` is typed with the layouts there are, their parameters and their zones: in a TypeScript
project the editor (Volar) completes the names in `layout`, and, once one is given, that layout's
parameters among the slide's attributes (`layout-columns` on `layout="image-right"`, not on
`layout="cover"`) and its zones among its named templates; with a `kind` and no `layout`, its
kind's layout's (`Slide(kind="section")` takes `layout-bg-color`). Hovering shows each one's doc block:

| Hover on | Shows |
|---|---|
| `layout` (the attribute's name) | the layout's doc: what it is for, its description, its zones and parameters, its example |
| a parameter (`layout-columns`) | its `@param` description, and the token it sets |
| a zone (`#image`) | its `@zone` description |
| the layout's name (`"image-right"`, the value) | nothing: the editor has no doc for a string |

`vue-tsc` turns down a name that is none, a parameter of another layout, a value that is not a
string or not one of the words a parameter takes, and a named template that is not one of the
layout's zones:

```
Slide(layout="covr")                           error TS2820: Type '"covr"' is not assignable to type
                                               'keyof LibraryLayouts | undefined'. Did you mean '"cover"'?
Slide(layout="cover" layout-columns="2fr 1fr") error TS2353: Object literal may only specify known
                                               properties, and 'layoutColumns' does not exist in type
                                               '{ layout?: "cover" | undefined; layoutBarColor?: string | undefined; … }'
Slide(layout="cover" :layout-bar-color="1")          error TS2322: Type 'number' is not assignable to type 'string'.
Slide(layout="split")                          error TS2339: Property 'image' does not exist on type
  template(#image) …                           '{ default?: SlideSlot | undefined; title?: … } & {}'
```

(Once the project has layouts of its own, the first one reads `'keyof LibraryLayouts | keyof
ProjectLayouts | undefined'`.) The library's come with the package; the project's are added by the Vite plugin, which writes them
into `src/arao-layouts.d.ts`, where the `tsconfig` of a Vite project already looks (`src/**`),
each with what its doc block says (shortened here):

```ts
// src/arao-layouts.d.ts: Generated by araojs/vite … Do not edit …
export {}
declare module 'araojs' {
  interface ProjectLayouts {
    /** A slide that opens on an epigraph: a short quotation set apart, its source under it. … @example … */
    'epigraph': {
      /** A slide that opens on an epigraph: a short quotation set apart, its source under it. … @example … */
      layout?: 'epigraph'
      /** … `--ar-layout-epigraph-mark-color` */
      layoutMarkColor?: string
      /** … `--ar-layout-epigraph-size` */
      layoutSize?: string
    }
  }
  interface ProjectLayoutZones {
    'epigraph': {}
  }
}
```

- A parameter of another layout is an error only where unknown attributes are: with
  `"vueCompilerOptions": { "strictTemplates": true }` (or `"checkUnknownProps": true`) in the
  `tsconfig`. Without it Vue's type check lets any attribute through, on `Slide` as on any
  component; the editor still completes only the layout's own.
- A named template that is not a zone of the slide's layout is an error in any type-checked
  template, with `strictTemplates` or without: Volar checks a component's slots whenever they are
  typed. Any named template still renders (a layout that does not place it leaves it where the
  grid or the column puts it, below the body on `default`); for the type check to take one, the
  layout says it places it (`@zone`, or a rule for its `.ar-zone-<name>`). A zone that a theme
  or the deck's own CSS places on a library layout (`template(#caption)` on `image-right`, with a
  rule for `.layout-image-right > .ar-zone-caption` in the theme) is declared the same way as a
  layout with no file of its own (below), the layout's own zones restated, since the declaration
  replaces them: `interface ProjectLayoutZones { 'image-right': { image: true; caption: true } }`.
- Parameters are typed in camelCase (`layoutFooterBg`): Volar checks an attribute written
  `layout-footer-bg` as `layoutFooterBg`, as it does any prop, and completes it in the case your editor's settings say
  (kebab-case in templates, by default).
- `SlideLayouts`, exported by `araojs`, is every layout (its keys, `keyof SlideLayouts`) with the
  attributes a slide of it takes (`SlideLayouts['cover']`: its parameters, and `layout`, which
  carries the layout's doc): the library's, with the project's over them. `ProjectLayouts`, also
  exported, is the project's, which the file adds to; a project layout named like a library one
  replaces it there, its parameters with it. `SlideLayoutZones` and `ProjectLayoutZones` are the
  same for the zones (`SlideLayoutZones['image-right']`: `image`).
- It is written when Vite starts (`npm run dev`, `npm run build`) and again when a layout file
  changes during development, only if its text changes, once the project has a layout of its own.
  Commit it, so that a type check (`vue-tsc --noEmit`, in CI) knows the project's layouts without
  running Vite first.
- A `tsconfig` that does not include `src/**` needs the file in its `include`, or the file moved
  where it looks: `arao({ dts: 'types/arao-layouts.d.ts' })`. `arao({ dts: false })` writes none
  ([Vite plugin](../reference/vite-plugin.md)).
- A layout chosen from data (`:layout="s.layout"`, with `s.layout` a `string`) fails the type check:
  type the data with the names, `keyof SlideLayouts` (`import type { SlideLayouts } from 'araojs'`), or
  cast it: `:layout="s.layout as keyof SlideLayouts"`. A slide whose layout may be any of
  several takes the parameters of any of them, and the zones of any of them (`#image` and a
  project layout's `#author` where it is `'image-right' | 'callout'`).
- Turning `dts` off or moving it leaves the old file behind, still accepting its names: delete it.
- A name with no file of its own (a class a theme styles, `layout="wide"`) still works at
  runtime; for the type check to take it, declare it the same way in a `.d.ts` of the project,
  with no parameters: `declare module 'araojs' { interface ProjectLayouts { wide: {} } }`. It has
  no zones; to give it some, declare them too:
  `interface ProjectLayoutZones { wide: { aside: true } }` (a member per zone; its doc is the
  zone's hover).
- The same declaration gives a library layout a zone its CSS does not place, one a theme or the
  deck's CSS does: in a `.d.ts` of the project (`src/arao-zones.d.ts`, not the generated file),
  restating the layout's own zones, which an entry there replaces:

  ```ts
  // src/arao-zones.d.ts: template(#caption) on image-right, placed by the theme's .layout-image-right > .ar-zone-caption
  export {}
  declare module 'araojs' {
    interface ProjectLayoutZones {
      'image-right': {
        image: true
        /** the caption under the picture (the theme places it) */
        caption: true
      }
    }
  }
  ```

  For a layout of the project's own, say it in its doc block instead (`@zone caption …`): the
  generated file declares its zones, and a second declaration of the same layout conflicts with
  it.
- Pug templates are type-checked only with Volar's Pug plugin
  ([Components](../reference/components.md), "In TypeScript").

## Lists and tables

- Lists: `--ar-list-gap` is the space between items (default `0`).
- Pros and cons: `ul.pros` puts a check before each item, `ul.cons` a cross, in the status green
  and red (`--ar-pros-color`, `--ar-cons-color`, by default `--ar-success-color` and
  `--ar-danger-color`, the same on any slide). The mark is drawn, the words carry the meaning: put
  a heading before the list that says what it is ("Pros", "Cons"), or an `aria-label` on it
  (`ul.pros(aria-label="Pros")`) where nothing on the slide says it
  ([Utility classes](../reference/components.md#utility-classes)).

### Tables

A table is plain HTML: `table`, its header row in `thead`, its rows in `tbody`, a total in
`tfoot`, its source in a `caption`. The theme sets it, its columns of figures right-aligned on
their own; a few classes vary it and mark its rows, columns and cells. No component, no CSS.

<!-- example:table -->

```vue
<template lang="pug">
Deck
  Slide
    h2 Revenue by region
    table
      caption Source: finance close, unaudited. € millions.
      thead
        tr
          th Region
          th Q1
          th Q2
          th Q3
          th.highlight Q4
      tbody
        tr
          th EMEA
          td 4.2
          td 4.6
          td 5.1
          td 5.8
        tr.highlight
          th Americas
          td 6.1
          td 6.4
          td 6.9
          td 7.7
        tr
          th APAC
          td 1.8
          td 2.0
          td 2.3
          td 2.9
      tfoot
        tr
          th Total
          td 12.1
          td 13.0
          td 14.3
          td 16.4
</template>
```

<!-- /example -->

![The table example: figures right-aligned, the fourth quarter and the Americas highlighted, a total row](../assets/shots/table.png)

A table with no class:

- is as wide as its block, every other body row on a band (`--ar-table-stripe-tint`: the text colour
  at 5 %), its cells padded `--ar-table-pad-y` and `-x` and centred top to bottom (the token set on a row or a
  cell pads that one);
- has its corners rounded (`--ar-table-radius`: the large [radius step](themes.md#corners), never
  more than a line of its text), so that its header's background and its bands keep to them;
- is a surface, raised above the slide: a shadow under it (`--ar-table-elevation`, else
  `--ar-elevation`; `none` on it or around it lays it flat), its caption out of it. Inside another
  surface (a card, a `Callout`, an `.elevated` block, another table) it lies flat;
- its header, each `th` of its `thead`, is a label: small (`--ar-table-head-size`), in capitals
  (`--ar-table-head-case`), spaced (`--ar-table-head-tracking`), bold (`--ar-table-head-weight`),
  in the accent (`--ar-table-head-color`; on a section, its second one), each but its colour by default a [label token](../reference/theme-tokens.md#labels),
  on `--ar-table-head-bg-color`, over a strong rule (`--ar-table-head-rule`: 2px of the header's colour);
- a `th` in a body row is that row's header: in the text colour, bold, as written;
- a `tfoot` (a total, a summary) is bold, under the same strong rule;
- a `caption` is a line under it, small and muted: its source, a footnote. It is plain text, off
  the table's rounded surface;
- a column of figures (amounts, counts, percentages) is right-aligned, at the end of its cells
  (`end`: the left in a right-to-left page), its digits of one width (`tabular-nums`) so that
  they line up, its header and its total too: [Figures](#figures), below.

Two classes on the `table`, alone or together:

| Class | Look |
|---|---|
| `compact` | tighter cells (`--ar-table-compact-pad-y`, `-x`), for more rows on a slide |
| `elevated` | raised with `--ar-elevation`, inside another surface too: a shadow under it, its bands and its corners as they are ([Utility classes](../reference/components.md#utility-classes), Elevation) |

A line between body rows is a token, `--ar-table-border` (none by default): set it, and
`--ar-table-stripe-tint: none` to drop the bands, for a ruled table instead. A rule (`rule-start`,
`rule-top`…: [Utility classes](../reference/components.md#utility-classes), Rules) draws a bar
along a side of it, along its rows, its caption outside it.

The marks, on a row, a cell, or the table:

| Class | On | Effect |
|---|---|---|
| `num` | a cell (`td`, `th`) | a figure: right-aligned, its digits of one width, so that a column of them lines up |
| `num` | a column's header cell (`th` in the `thead`), its `col` | the whole column a column of figures, whatever its cells say (`120 ms`, `Custom`) |
| `num` | the table | every column but the first (its labels) a column of figures, the header included |
| `text` | a cell | text, at the start, in a column of figures too; it is no figure when its column is looked at |
| `text` | a column's header cell, its `col` | the column text, though its cells look like figures (ports, codes, years as labels) |
| `text` | the table | no column of figures is looked for (`num` on a column still makes one) |
| `highlight` | a row, a cell | a tint behind it (`--ar-highlight-color`, the accent, at 13 %; `highlight-success`… with it, that tone) |
| `highlight` | a header cell of the `thead` (`thead th.highlight`) | its whole column highlighted, its header (in the highlight's colour) and its total included, in its tone (`th.highlight.highlight-warning`); over several columns (`colspan`), every column under it |
| `yes`, `no`, `partial` | a cell | a check mark (`--ar-table-yes-color`, the success tone), a cross (`--ar-table-no-color`, the danger tone), a half-filled circle (`--ar-table-partial-color`, the warning tone), before the cell's words (`td.yes Yes`, `td.partial 30 days`) |
| `accent`, `muted` | a row, a cell | its text in the accent, muted ([Utility classes](../reference/components.md#utility-classes)) |

<!-- example:matrix -->

```vue
<template lang="pug">
Deck
  Slide
    h2 Plans compared
    table
      thead
        tr
          th Feature
          th Starter
          th.highlight Team
          th Enterprise
      tbody
        tr
          th Price per seat
          td $0
          td $12
          td Custom
        tr
          th Single sign-on
          td.no No
          td.yes Yes
          td.yes Yes
        tr
          th Audit log
          td.no No
          td.partial 30 days
          td.yes Yes
        tr
          th EU data residency
          td.no No
          td.no No
          td.yes Yes
</template>
```

<!-- /example -->

![The matrix example: a raised feature matrix, its marks, the Team column highlighted](../assets/shots/matrix.png)

- A highlighted column and a column of figures are found as the table lays its cells out,
  `colspan` and `rowspan` included: a cell over several columns is in no column of figures, and
  is highlighted when every column it spans is (a label across the total row is not). The corner
  cells that carry the rounded corners are found by counting the cells of each row (a `rowspan`
  down to the last row leaves its corner square).
- The bands count the rows of each `tbody`: write one `tbody` for one run of bands.
- A mark is drawn, not written: a screen reader reads the cell's words, and the PDF's text (what
  is searched and copied) has only them. So write the words after the mark, as above. For the
  mark alone, put them in a `span.visually-hidden` (a [utility class](../reference/components.md#utility-classes)):
  a screen reader still reads them, but they are not drawn, so the PDF's text does not have them.

  ```pug
  td.yes: span.visually-hidden Yes
  ```
- Every cell is aligned as its column: a mark or a word at the start, a figure at the end in a
  column of figures, unless `.center` (a utility class) centres it.
- A theme restyles all of it through the `--ar-table-*` tokens ([Theme tokens](../reference/theme-tokens.md#slide-zones-and-content));
  the classes are listed by `npx arao layouts` (groups Tables and Highlight). The plain look, `compact` and
  its shadow have zero specificity: any rule of the deck (`.my-table td { … }`) wins.
  The highlight is the look of its row, cell or column, `!important`, as the utility classes' look is.
- On a slide with `fit` or a `.scale-*`, a table shrinks with the text: its padding and its
  header's size are in `em`.

#### Figures

A column whose body cells are all figures is a column of figures: right-aligned, its digits of one
width, its header (the `thead`'s cell over it) and its total (the `tfoot`'s) too. Its body
cells are its `tbody`'s (and rows written straight in the `table`); a blank one, `-` or `—`,
says nothing either way, and at least one must be a figure. `Slide` looks at every table's
columns when the slide is drawn and again after each of its renders, before the browser paints:
nothing moves on screen, and the slide is measured with them aligned.

A figure is a number, written as figures are:

- digits, grouped by threes with one separator, the same throughout (`1,299`, `1.299`,
  `1 299`, `1'299`), and decimals after `.` or `,` (`12.5`, `12,5`);
- a sign before it (`+`, `-`, `−`, `±`), or an approximation (`~`, `≈`, `<`, `>`);
- a currency before or after it: any currency symbol (Unicode's `\p{Sc}`: `€`, `$`, `£`,
  `¥`, `₹`, `₿`…, and `US$`, `R$`), or an ISO 4217 code a space away (`EUR 40`, `40 USD`):
  any code the browser knows as a currency (`Intl.supportedValuesOf('currency')`, so there is no
  list to keep up to date; where a browser cannot say, a code counts as a unit, below). Currencies
  may differ from cell to cell;
- another code of two to five capitals, a space away (`0.5 BTC`, `ETH 2`, `3.2 GB`): a unit,
  which counts only when every figure of the column is in it, so that `AB 12` and `CD 34`, names
  rather than amounts, leave their column as text;
- a magnitude right after it (`k`, `K`, `M`, `B`, `bn`: `1.2M`, `450 k€`, `$3bn`), on four
  digits at most; or a percentage (`12.5%`, `40 %`);
- then, if any, a period (`€29/mo`, `29 €/año`), a footnote's mark (`€29*`), and parentheses
  around all of it (an accounting negative: `(1,200)`).

What mixes letters and digits is no figure: `12345678Z`, `AB-123`, `v1.2`, `Q2`; nor is a date
(`2024-05-01`, `05/01/2024`), a time, or a number with a word (`120 ms`, `3 items`). A column
that holds such a cell is text: `th.num` over it, or its `col.num`, makes it a column of figures
all the same.

What the deck says wins, the closest to the cell first: a cell's `text` keeps it at the start
(and, as no figure, makes its column text, unless the column says otherwise), a cell's `num`
counts as a figure; then the column's header cell, `th.num` or `th.text`; then its `col`
(`colgroup: col: col.num`); then the table, `table.num` (every column but the first) or
`table.text` (none looked for). A column of numbers that are names (ports, codes, years as
labels) takes `th.text`.

The mark is `data-ar-num` on each cell of the column, at zero specificity: a rule of the deck's
(`.my-table td { text-align: center }`) wins, as over the rest of a table's look. A table drawn by
a component of the slide, and changed by that component without the slide drawing again, keeps the
alignment of the slide's last drawing; `num` and `text` on its cells still apply.

### The agenda

`Agenda`, inside a slide, is an ordered list of the titles of the deck's section slides, those of
`kind="section"` ([The kind of a slide](#the-kind-of-a-slide)), whatever their layout, kept up to date by
the deck, in big rows numbered in the accent. A slide that only looks like a section
(`Slide(layout="section")`, no kind) is not in it. It needs no layout: its look is its
own, on a slide of the default layout as on any other. Each row shows where the talk stands from
that slide: the part the talk is in, in the accent, bold (`current`), the ones before it dimmed
(`done`), the ones after it as they are (`upcoming`). The part the talk is in is the last section
slide at or before the agenda's slide:

| Where the `Agenda` is | Current | Done | Upcoming |
|---|---|---|---|
| before the first section (the opening slides) | none | none | all of them |
| on a section slide, or on a slide after it (section N) | N | those before N | those after N |

So an agenda on the opening slides lists the talk with no part marked, and the same `Agenda`
written again after each section slide (or on every section slide) shows the talk's progress
there; in the presenter view and the export too. It is drawn the same on a section slide, its
numbers and its current part in the section's second accent
([The second accent](../reference/theme-tokens.md#the-second-accent)); where its parts already
given, in the muted colour, do not read there, set its colours for `.layout-section` in the theme
([Agenda tokens](../reference/theme-tokens.md#agenda)), or give the section a `layout-bg-color` of its
own.

<!-- example:agenda -->

```vue
<template lang="pug">
Deck
  Slide
    h2 Agenda
    Agenda
  Slide(kind="section")
    h1 Why a framework
  Slide(kind="section")
    h1 How it works
  Slide(kind="section")
    h1 What comes next
</template>
```

<!-- /example -->

![The agenda example](../assets/shots/agenda.png)

On the opening slide, as here, no part is marked yet. Written again after the second section
slide, the same `Agenda` marks the first part done, the second current and the third upcoming:

```pug
Slide(kind="section")
  h1 How it works
Slide
  h2 Where we are
  Agenda                       //- done, current, upcoming
```

Two props change that:

- `current` forces the part shown as current, whatever the slide: its place among the sections,
  1-based (`:current="2"`, or `current="2"` as Pug and HTML write it), or its title
  (`current="How it works"`). The ones before it are done, the ones after it upcoming. An agenda
  that announces the next part, on a slide before its section slide, is `Agenda(:current="2")`.
  One that names no section warns in development, and the slide's own rule applies.
- `:highlight="false"` draws the plain list: no part marked, no state class, no `aria-current`.
  Write it bound, in Pug too (`Agenda(:highlight="false")`): Pug drops a bare `highlight=false`,
  and `highlight="false"` is a string.

```pug
Slide
  h2 Coming up
  Agenda(current="How it works")
Slide
  h2 The talk
  Agenda(:highlight="false")
```

Each item carries `ar-agenda-item` and one of `ar-agenda-done`, `ar-agenda-current` (with
`aria-current="step"`) and `ar-agenda-upcoming` (none of them with `:highlight="false"`). The
look is tokens: the rows' size and gap, the numbers' colour, and a colour, a number colour, an
opacity and a weight per state (`--ar-agenda-size`, `--ar-agenda-done-color`,
`--ar-agenda-current-weight`… [Agenda tokens](../reference/theme-tokens.md#agenda)), which a
theme sets for every agenda, or one slide in its `style`. A done part is dimmed by its colour, the
muted one made lighter, number and all, which keeps it legible (at least 3:1 on every built-in
theme). One agenda with no state is `:highlight="false"`; give the three states the same values
and the effect is gone from every agenda the tokens reach:

```pug
Slide(style="--ar-agenda-done-color: currentColor; --ar-agenda-done-number-color: var(--ar-accent-color); --ar-agenda-current-color: currentColor; --ar-agenda-current-weight: 400")
  h2 Agenda
  Agenda
```

A theme does the same for every slide: the same four tokens in its `[data-theme="…"]` block
([Agenda tokens](../reference/theme-tokens.md#agenda)).

Its size is `--ar-agenda-size`, a part of `--ar-title`, and `Slide(fit)` shrinks it with the rest
of the body: an agenda of many sections fits on a `Slide(fit)`, down to 60% of its size (past
that, a smaller size, or fewer sections). The scales shrink it too, on the slide (`scale="80"`)
or on a block
around it. A size you give it (px, `em`: the slide's text, or from the title's tokens) shrinks
alike; it is read from the slide, so set it in a theme, at `:root` or on the `Slide`, not on the
`Agenda` itself.

```pug
Slide(fit)
  h2 Agenda
  Agenda
```

An agenda written by hand, an `ol` with the class `agenda`, gets the same rows and numbers, with
no state:

```pug
Slide
  h2 Today
  ol.agenda
    li Why a framework
    li How it works
    li What comes next
```
