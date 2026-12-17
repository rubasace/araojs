# Components

Every component a deck writes: their props, slots and rules. Sizes are canvas px (the canvas is
1920x1080 unless `Deck` says otherwise). Examples are Pug, the recommended form; the same props,
slots and directives work in an HTML template ([Pug or HTML](../guide/concepts.md#pug-or-html)).

Globally registered: `Deck`, `Slide`, `Background`, `Img`, `Icon`, `Snippet`, `Notes`, `Agenda`,
`Card`, `Badge`, `Table`, `Timeline`, `TimelineItem`, `Process`, `ProcessStep`, `Stat`, `StatCard`,
`Compare`, `CompareOption`, `Callout`, `Quote`, `Statement`, `Avatar`, `Qr`, and the directives `v-step` and `v-step-from` ([Directives](directives.md)). Imported
by hand from `'araojs'`: the [addons](#addons) (`ProgressBar`, `SlideNumber`) and the
[composables](composables.md) (`useDeck`, `useSlide`).

**In TypeScript.** The package's types declare these global components and directives for Vue
(`GlobalComponents`, `GlobalDirectives`), so `vue-tsc` and the editor check their props in any
template of a project that imports `'araojs'`. That declaration claims the names: a project that
also declares a global component of its own under one of them (its own global `Icon`, say) gets
`TS2717: Subsequent property declarations must have the same type`. Give yours another name
(`AppIcon`), or import it where it is used instead of registering it globally. A Pug template
is type-checked only with Volar's Pug plugin: `npm install -D @vue/language-plugin-pug`, and
`"vueCompilerOptions": { "plugins": ["@vue/language-plugin-pug"] }` in the `tsconfig`; without
it, `vue-tsc` and the editor skip Pug templates.

Contents: [Deck](#deck) · [Slide](#slide) · [Background](#background) ·
[Utility classes](#utility-classes) · [Img](#img) · [Icon](../guide/icons.md) · [Snippet](#snippet) ·
[Notes](#notes) · [Agenda](#agenda) · [Card](#card) · [Badge](#badge) · [Table](#table) ·
[Timeline](#timeline) · [Process](#process) · [Stat](#stat) · [StatCard](#statcard) ·
[Compare](#compare) · [Callout](#callout) · [Quote](#quote) · [Statement](#statement) ·
[Avatar](#avatar) · [Qr](#qr) · [Addons](#addons)

## Deck

The root of a deck: the canvas, the slides, the controls, the keyboard, the URL, the presenter
view and export mode. One per deck file (`src/decks/<Name>.vue`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `themes` | Array of strings | every theme there is: `meridian` (so the deck opens in it), then the project's theme sources' themes, source by source, then the other [built-in ones](../guide/built-in-themes.md), alphabetical within each | the themes this deck can wear, in this order; the first is the one it opens in. Each is the name of a theme a theme source gives: `meridian`, `base` (the defaults, as they are) or another [built-in theme](../guide/built-in-themes.md), or a `[data-theme="<name>"]` rule in a CSS file of `src/themes` or of another folder or package in the plugin's `themes` option ([Themes](../guide/themes.md)); any other name warns once (`[arao]`) and is skipped (a list left empty is `['meridian']`). |
| `duration` | String or Number | none | the talk's length, for the presenter's countdown. `90` / `"90"` / `"7.5"` (minutes), `"45m"`, `"45min"`, `"1h30m"`, `"1h 30m"`, `"1h30"`, `"90s"`, `"45:00"` (m:ss), `"1:30:00"` (h:mm:ss). Anything else warns and shows no countdown; a length under 1 minute or over 24 hours warns and still counts. It is the default: the presenter can change it live, without editing the deck, and that change wins until it is reset ([Presenter view](../guide/presenting.md#presenter-view)). |
| `width` | Number | `1920` | canvas width in px |
| `height` | Number | `1080` | canvas height in px |
| `hideCursorAfter` | Number (ms) | `5000` | hide the mouse cursor after this long without movement; `0` never hides it |

Slots:
- default: the slides and the addons, in any order. Slide order is the order in the template
  (document order), even for slides mounted later by `v-if` or moved by a keyed `v-for`. A
  [`Background`](#background) written here, outside every slide, is the deck's: drawn on every
  slide that has none of its own.
- `#footer`: the deck's footer, drawn at the bottom of every slide whose layout shows it (all but
  `cover`, `section` and `full`; a slide's `footer` prop decides on one slide:
  [Zones](../guide/slides-and-layouts.md#zones-header-body-footer)). Slot props: `{ number, total }`, the slide's number
  (1-based) and the number of slides. Real DOM in the theme's fonts, so it prints as text and shows
  in the presenter view; each slide draws its own copy, which fades with it.

```pug
Deck
  template(#footer="{ number, total }")
    span ACME · DevConf 2026
    span {{ number }} / {{ total }}
  Slide
    h2 Hello
```

Behaviour:
- The hash `#/<slide>/<step>` (both 1-based) is kept up to date and read on load and on change.
- `?theme=<name>` picks the theme; `t` or the picker cycles through `themes`. A name that is not
  in `themes` is applied anyway in the normal view (no theme rule matches it: the slides wear the
  defaults) and is an error in export mode.
- All windows of the same deck in the same browser stay in step (position, theme, timer, the
  duration set in the presenter view) through a `BroadcastChannel` keyed by the deck's path and
  the page's query, ignoring `presenter` and `theme`. The deck's path is the one the list links
  to (`/<name>`), even where the deck opens at `/` (a project with one deck); with an app shell
  of your own, the page's path. A new window takes the position and theme of those
  already open, unless its URL names a theme.

```pug
Deck(:themes="['base', 'acme']" duration="45m")
  ProgressBar
  SlideNumber
  Slide
    h1 Hello
```

## Slide

One slide. Its `layout` names how it looks, its `kind` what it is in the deck; the rest is CSS:
its section carries the class `layout-<name>`, and the layout's CSS arranges the slide's parts,
which every slide finds the same way: the header (its title), the body (the rest of the default
slot), a zone per named template and the deck's footer
([Zones](../guide/slides-and-layouts.md#zones-header-body-footer)). The layout's tokens are
attributes of the slide, `layout-<thing>` (below).

| Prop | Type | Default | Accepted values |
|---|---|---|---|
| `kind` | String (typed: `SlideKind`, exported by `araojs`) | none | what the slide is in the deck: `cover`, its cover (the list of decks draws its first one, else its first slide); `section`, the start of a part, which an [`Agenda`](#agenda) lists and under which the jump menu and the PDF's bookmarks nest the slides after it; `end`, its last slide (in no section, as the cover). Without a `layout` it takes its kind's: `cover` and `end` the `cover` layout, `section` the `section` layout; a `layout` given changes only the look (`Slide(kind="section" layout="full")` is a section all the same). The section carries it as `data-ar-kind`; `useDeck().slides` gives it. Any other value warns in development, once, and the slide has no kind ([The kind of a slide](../guide/slides-and-layouts.md#the-kind-of-a-slide)) |
| `layout` | String (typed: `keyof SlideLayouts`) | its kind's, else `default` | a layout's name: the library's (below) or the project's (`src/layouts/<name>.css`: [A layout of your own](../guide/slides-and-layouts.md#a-layout-of-your-own)). Any other name works as `default`, with the class `layout-<name>` for a theme or a deck to style. In a type-checked template only the layouts there are pass: the library's, and the project's, which the Vite plugin declares ([Layouts in the editor](../guide/slides-and-layouts.md#layouts-in-the-editor)) |
| `align` | String (typed: `SlideAlign`, exported by `araojs`) | the layout's | where its content sits, one of nine points: `top-start`, `top`, `top-end`, `start`, `center`, `end`, `bottom-start`, `bottom`, `bottom-end`. Top to bottom it places the body (`--ar-body-align`); across it aligns the slide's text, the title's too. `cover` and `section` move their group, `grid` its rows; a `Stat`, a `StatCard`, a `Callout` and a vertical `Timeline` sit in the middle, or at the end, as the slide says ([Placing the content](../guide/slides-and-layouts.md#placing-the-content)) |
| `footer` | Boolean | the layout's | `footer` shows the deck's footer on it, `:footer="false"` hides it, whatever its layout says ([The footer on one slide](../guide/slides-and-layouts.md#the-footer-on-one-slide)) |
| `fit` | Boolean | `false` | its body shrunk just enough to fit when it overflows, down to 60% of its size: its text and everything inside with it ([When it does not fit](../guide/composition.md#when-it-does-not-fit)) |
| `scale` | Number or String | `100` | its body drawn at this percentage of its size, everything inside with its text: `scale="80"` shrinks it, `scale="120"` enlarges it; any number above 0 (another value warns in development). A scale is no fit: what does not fit at it is still a warning; with `fit` too, the scaled body shrinks further when it must |

The layout's parameters: each token of its own the layout's CSS reads, `--ar-layout-<layout>-<thing>`,
is an attribute `layout-<thing>` of its slides (kebab-case, or camelCase: `layoutThing`), a string
set as that token on the slide, verbatim, instead of an attribute of its section:
`Slide(layout="image-right" layout-columns="3fr 2fr")` is `--ar-layout-image-right-columns: 3fr 2fr`.
They are the parameters of the layout the slide is drawn with, its own or its kind's
(`Slide(kind="section" layout-bg-color="#0b3d2e")`). The library's are in
[Theme tokens](theme-tokens.md#layouts) (`layout-columns`, `layout-gap`, `layout-divider`,
`layout-align`, `layout-title-size`…: `npx arao layouts` lists them by layout); a project layout's
are its own file's. An attribute without the prefix is a plain attribute of the section. In a
type-checked template a slide takes its layout's, no other's
([Layout parameters](../guide/slides-and-layouts.md#layout-parameters)).

Slots, all with `{ step }` (the slide's current step) as slot props:
- default: the header (the `h1`/`h2` it starts with, the title, and the headings right after it:
  its subtitle, or more titles of the same tag, one per step; and a `.kicker` right before the
  title, above it: [Kicker](../guide/slides-and-layouts.md#kicker)) and the body (the rest). The
  title looks the same whatever its tag ([Titles](../guide/slides-and-layouts.md#titles)).
- `#title`: the header instead, for a header with more than a kicker and a heading (a logo beside
  the title); the whole default slot is then the body.
- the layout's zones (`#image` on `image-*`, a project layout's own): each a column with the
  class `ar-zone-<name>`, which the layout's CSS places. Which zones a layout has, it says (its
  `@zone` tags and the `.ar-zone-<name>` its CSS styles: `npx arao layouts`); in a type-checked
  template a slide takes its layout's zones only, an error otherwise, `strictTemplates` or not
  ([Layouts in the editor](../guide/slides-and-layouts.md#layouts-in-the-editor)). At runtime any
  other name renders too, where the layout's CSS leaves it.

The slide's name in the jump menu, the presenter bar and the notes pages is the text of its first
`h1`/`h2`/`h3` (outside its background and the footer). A visually hidden one
(`h2.visually-hidden`) names a slide that shows no title; a header of only hidden headings takes
no room.

A class or a style on a `Slide` goes on its section, so CSS sets anything for one slide: a colour
or a gradient (`style="background: …"`: [Backgrounds](../guide/images-and-backgrounds.md#a-colour-or-a-gradient-css)),
any token (`style="--ar-title-size: 80px"`; a layout's parameter, given as an attribute too,
wins over the same token there). The engine reads no class on a slide: where it sits, its footer,
its fit and its scale are the props above. An HTML attribute goes on its section too: an ARIA
role and its label, `Slide(role="region" aria-label="The plan")` (the type check takes `role`).

What a slide shows is measured: in development, a slide on screen whose content does not fit (cut
off at the bottom, under the footer, wider than its box) gets a console warning, and `arao export`
lists the slides that overflow at the end of its run
([When it does not fit](../guide/composition.md#when-it-does-not-fit)). `fit` and `scale` set
the body's font-size from the slide's: a font-size a layout of your own sets on `.ar-body` gives
way to them (set it on the slide instead).

Attributes the engine reads on any element inside a slide:

| Attribute | Effect |
|---|---|
| `data-ar-bleed` | the element is meant to reach past its box (a picture pulled out to the slide's edge with negative margins): the overflow check skips it and what is inside it |
| `data-ar-busy` | the element is still loading: the export waits for it before taking the page, and the overflow check before measuring ([Late content](../guide/export.md#late-content)) |
| `data-ar-nowrap` | the element must stay on one line: the layout lint warns when it takes more ([When it fits, but wraps or misaligns](../guide/composition.md#when-it-fits-but-wraps-or-misaligns)) |
| `data-ar-lines="N"` | the element may take N lines, no more (on the slide's title: its own limit); the layout lint warns past them |
| `data-ar-title-lines="N"` | the titles inside it (a slide, a wrapper, the deck) may take N lines (default 2) |
| `data-ar-wrap-ok` | what wraps, nearly wraps or misaligns in it is meant: the layout lint says nothing of it, or of what is inside it |

### Layouts

Each is one CSS file of the library (its `layouts/` folder), whose doc block says what it is for,
how to use it, its zones and its parameters (`npx arao layouts` prints it, the editor shows it on
hover); its tokens, with their defaults, are in [Theme tokens](theme-tokens.md#layouts). A project
file of the same name replaces it.

| Layout | What it does | Slots |
|---|---|---|
| `default` | the header, then the body filling the rest, inside the slide's padding; the body from the top (`--ar-body-align`, the slide's `align`); the footer shown | default, `#title` |
| `cover` | the look of the deck's opening and closing slides, which `kind="cover"` and `kind="end"` take: the header and the body as one group, centred vertically, left-aligned (the slide's `align` moves the group); its title (an `h1`) at 1.25x `--ar-title`, in the text colour; a `.bar` element draws a short bar in the accent; no footer (`layout-title-size`, `layout-bar-color`) | default, `#title` |
| `section` | the look of a divider between the parts of a talk, which `kind="section"` takes (a slide that only wears it, `layout="section"` with no kind, is no section: no `Agenda` lists it): everything centred both ways (the slide's `align` moves it), on `--ar-accent-color` in `--ar-accent-foreground` (its own text: the title, its subtitle and the footer too; a `.muted` line straight on it that colour at 85 %); what is on it (a kicker, a card, a badge, an [`Agenda`](#agenda), a table, a `Callout`, a `.muted` line in a card) is drawn as on any slide, in the theme's palette and its muted colour, but the accent there is the theme's second one (`--ar-accent-alt-color`, unset the section's background with its lightness flipped: [The second accent](theme-tokens.md#the-second-accent)), so a kicker, an accent badge or the current item of an `Agenda` stands out on it; its title (an `h1`) at 1.4x `--ar-title`; no footer (`layout-bg-color`, `layout-fg-color`, `layout-title-size`) | default, `#title` |
| `split` | the header across the top, then the body's two children side by side, its two sides, filling the rest; a side may start with an `h3` (after a badge or two, or a `.kicker`), its heading (`layout-columns="2fr 1fr"`, `layout-gap`, `layout-divider="2px solid …"`; default `1fr 1fr`, no divider) | default, `#title` |
| `grid` | each child of the body a block (a leading `Icon`/`Img`/`img`/`svg` at one size, an `h3`, a `p`), in rows balanced by their count (1-3 in a row, 4: 2+2, 5: 3+2, 6: 3+3, 7: 4+3, 8: 4+4, 9: 3+3+3, 10: 5+5, 11: 4+4+3, 12: 4x3, 13 and more at `layout-max-columns`), the last one centred; the rows in the middle of the space under the title (the slide's `align` moves them); the more blocks, the smaller their pictures, padding, gap and text (from 9, 11, 12 and 16 blocks), so that up to 20 fit, each a title and a one-line description; a block's parts found at any depth in it. It places and sizes, and colours nothing: a block's parts are in the text's colours (`Icon.accent`, `p.muted` for others), and a box around one is a `Card` (`layout-columns`, `layout-rows`, `layout-max-columns`, `layout-gap`, `layout-align`, `layout-icon-size`, `layout-text-size`) | default, `#title` |
| `image-left` / `image-right` | `#image` fills its side, full height and edge to edge (no padding); the other side is the text, padded like any slide: the header at the height of every other slide's title, then the body. The footer stays, over the picture. Widths: `layout-columns="3fr 2fr"` (`--ar-layout-image-left-columns` / `--ar-layout-image-right-columns`), left to right (default `1fr 1fr`) | default (the text side), `#title`, `#image` |
| `full` | the whole canvas for one thing: the body edge to edge, no padding; an `Img`, an `img`, a `picture` or a `video` covers it (`fit="contain"` keeps a picture whole), a `Snippet` or a `.grow` element fills it, anything else at its top start (the slide's `align` places it); its title read (the jump menu, the presenter view, a screen reader) but not drawn; no footer (the slide's `footer` shows it, over the content); no parameters | default, `#title` |

A quote, a statement and options side by side are components, in any layout:
[`Quote`](#quote), [`Statement`](#statement), [`Compare`](#compare); a picture with its caption is
an [`Img`](#img) with its `caption`.
Text over a picture is any layout with a [`Background`](#background) under it.

- A zone keeps its width: wider content is clipped at the zone's edge. Heights do not clip.
- In the page, zones come after the header and the body, in the order written, whatever side the
  layout draws them on: in `image-left` the text is read before the picture.
- In `#image`, an `Img` (and an `img` or a `video`) covers the zone (`fit="contain"` still
  wins; an `Img` with its caption, the room the caption leaves under it); any other element fills
  it.
- Content styles from `Slide.vue`'s CSS: the title (`.ar-title`), whatever its tag, is 0.6x
  `--ar-title` in `--ar-accent-color` and its subtitle (`.ar-subtitle`) 0.45x in `--ar-muted-color`, unless
  the `--ar-title-*` / `--ar-subtitle-*` tokens or the layout say otherwise; in the body, `h1` is
  `--ar-title`, `h2` 0.6x `--ar-title` in `--ar-accent-color`; `p` has a bottom margin of 0.6em; lists and tables: [Lists and tables](../guide/slides-and-layouts.md#lists-and-tables).

How the zones, lists and tables of a slide work, and how to write a layout: [Slides and layouts](../guide/slides-and-layouts.md).

## Background

A slide's background: anywhere inside a `Slide`, it draws behind all of the slide's content,
edge to edge, instead of the theme's default background, and never catches the pointer. Its
content, without `src`, is the background instead (a video, an `svg`, a gradient `div`): each
element of it covers the slide, stacked in order. A tint can go over it, to help the text stand out.
Written in the `Deck`, outside every slide, it is the deck's ([below](#the-deck-s-background)).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `src` | String | — | a URL (it starts with a scheme or `/`: `https://…`, `/from-public.jpg`, served under Vite's `base`), else a file of the images folder (`city.jpg`, `team/ana.png`); a missing file shows its name in a dashed box and warns |
| `opacity` | Number or String | `1` | `0`..`1`, of the picture or the content (not the tint), over the slide's colour |
| `blur` | Number or String | `0` | px (`4` or `"4px"`), of the picture or the content (not the tint) |
| `position` | String | `center` | CSS `object-position` of its pictures and videos, e.g. `"center 30%"` |
| `fit` | String | `cover` | `cover` or `contain`, for its pictures and videos |
| `tint` | String or Boolean | none | a colour over the picture: any CSS colour (`"#000"`, `"rgb(0 0 0)"`, `"var(--ar-accent-color)"`), `bg` (the theme's slide background, `--ar-bg-color`), or alone (`Background(tint)`) the theme's tint colour, `--ar-background-tint-color` (the slide background unless a theme sets it). Without it, no tint |
| `tint-opacity` | Number or String | `.5` | `0`..`1`, how strong (`--ar-background-tint-opacity`) |
| `tint-from` | String | `none` | `none`: flat, over the whole slide. Else the side or corner where it is strongest, fading away from it: `top`, `bottom`, `start`, `end`, `top-start`, `top-end`, `bottom-start`, `bottom-end` (`start` and `end` follow the writing direction where it is written: in a `dir="rtl"` element, `start` is the right) |
| `tint-reach` | Number or String | `85%` | how far the gradient goes from its side, a percentage of the slide: `60` or `"60%"` (`--ar-background-tint-reach`) |
| `tint-soft` | Number or String | `.6` | `0`..`1`, how soon the gradient fades: `0` holds the full tint up to its reach, `1` fades from the edge on (`--ar-background-tint-soft`) |

- Slot: default, the background when there is no `src`.
- The tint is drawn above the picture (or the content), never blurred, at its own opacity: the
  Background's `opacity` and `blur` are the picture's alone. The gradient, from its side, holds
  the full tint up to `reach × (1 − soft)`, is at half of it halfway from there to `reach`, and
  is gone at `reach`. Nothing recolours the text: `tint="bg"` is the colour the theme's text is
  made for, and `tint-opacity` decides how much it stands out (check it on the slide); a colour
  of your own may need the slide's text colour set too.
- `v-step` works on it (`Background(v-step="2")`), around it and inside it.
- A class or a style on it goes on what it draws (scoped styles of the deck included). Several stack in the order they are written, followed when a keyed `v-for` moves them.
  Headings in it are not the slide's title. Outside a `Deck` it warns and draws nothing.
- In development, a `tint-from` it does not know warns once (the tint is flat), and so does a
  `tint` that is no colour, a `tint-opacity`, `tint-reach` or `tint-soft` out of range (each
  is the theme's), and a `tint-*` without `tint` (no tint is drawn).

```pug
Slide
  Background(src="city.jpg" opacity="0.25" position="center 30%")
  h2 Built for the city

Slide
  Background(src="city.jpg" tint="bg" tint-opacity=".8" tint-from="start")
  h2 Text on the side the tint covers
```

### The deck's background

A `Background` written in the `Deck`, outside every `Slide`, is drawn on every slide that has
no `Background` of its own, as if it were written in each of them: in the audience and presenter
views, the deck's cover in the list of decks, and the export. A slide with one of its own shows
its own instead, and none of the deck's; an empty `Background` gives a slide no background at all
(neither the deck's nor the theme's). Several stack in the order they are written; `v-step` means
nothing on them (it warns, as anywhere outside a slide).

```pug
Deck
  Background(src="venue.jpg" tint="bg" tint-opacity=".85" tint-from="start")
  Slide
    h1 Every slide shows the venue
  Slide
    Background(src="team.jpg")
    h2 But this one, which has its own
```

How backgrounds work, and a colour or a gradient on one slide: [Images and backgrounds](../guide/images-and-backgrounds.md#backgrounds).

## Utility classes

A small set of classes a deck writes on an element of a slide, every value a theme token, so a
theme restyles them. They arrange and mark what is inside a block (the body, a side of `split`,
a block of `grid`, a zone); a slide's structure is its layout's: when columns or rows are the
whole slide, write `split` or `grid` ([Composition](../guide/composition.md)). `npx arao layouts`
lists them, after the layouts, from their stylesheets' own docs (`src/styles/utilities.css` in the
package), then the modifiers: visual extras written on a surface or on any element, a rule,
elevation, highlight and the kicker (`src/styles/modifiers/`, one file each). A surface is what
content sits on: a [`Card`](#card) (a `StatCard` too), a `Callout`, a table (a [`Table`](#table)
or a plain `table`), or a block `.elevated` makes one.

**Placement**: arrange a block's children. Each is as tall as its content (`grow` fills), its
children `--ar-gap-md` apart.

| Class | Effect |
|---|---|
| `.cols` | columns side by side, one per child, of equal width; set them with `--ar-cols` in its style, as CSS grid columns: `.cols(style="--ar-cols: 2fr 1fr")`, `auto 1fr` (whole `fr`: see below) |
| `.cols-2`, `.cols-3`, `.cols-4` | that many equal columns, filled row by row, every row as tall as the tallest |
| `.rows` | rows one under another, of equal height, sharing its height (give it one: `.grow`, or a zone's); `--ar-rows` sets them (`auto 1fr`) |
| `.stack` | its children one under another, the gap between them instead of their own margins |
| `.row` | its children side by side, as wide as their content, centred on one line, the gap between them: an icon or a picture and its text, with `.grow` on the text |

**Alignment**: where a block's content sits, when the block is taller than its content. In
`.cols`, `.cols-*`, `.rows` and `.row`, each child in its track (columns stretch each child by
default); in a `.stack`, its children.

| Class | Effect |
|---|---|
| `.top` | at the top |
| `.middle` | centred top to bottom, the text as it is |
| `.bottom` | at the bottom |
| `.center` | centred both ways: top to bottom, and across (its text centred) |

**Cards and badges** are components: [`Card`](#card) and [`Badge`](#badge), a pinned badge
the tab on a surface's edge. The modifiers below are classes on them, as on any element
(`Card.rule-start`, `Card.elevated`).

**Elevation**, a modifier: a surface raised above the slide, a shadow under it ([Theme
tokens](theme-tokens.md#elevation-and-rules)). A card is raised without a class (a `StatCard` too: it is a
card), a [`Callout`](#callout) and a table too, each by its own token (`--ar-card-elevation`,
`--ar-callout-elevation`, `--ar-table-elevation`), else `--ar-elevation`; any other block is
raised by `.elevated`:

| Class | Effect |
|---|---|
| `.elevated` | on any block (a `div`, a `p`, a figure, a table inside another surface): a surface, lifted, a shadow under it (`--ar-elevation`), no margin across, as a card has none (not the browser's 40px around a figure), and none against its container's edge: its top margin goes when it is the first child there, its bottom one when it is the last, both as a cell of `.cols`, `.cols-2`…, `.rows` or a `.row`, where the gap spaces it (beside a card it lines up with it); its margin against a block above or below it stays (two `figure.elevated` one under the other keep the space between them), and its padding is its own, a list's indent for its markers too. Nothing else: it keeps the colour it has without it and its corners, and gets no edge. A card, a `Callout` and a table are lifted without it (on them it raises with `--ar-elevation` what their own token lays flat); a table inside another surface (a card, a `Callout`, an `.elevated` block, another table) lies flat unless it has the class. On a `Stat`, which has no box, it raises nothing and warns in development (`StatCard` is the card); a `Snippet`'s window has a shadow of its own (`--ar-code-shadow`). It is the same on any slide, a `section` included. `--ar-elevation: none` (a theme, the project's `:root`, a slide, a block around it, the element itself) lays flat the surfaces there: a card, a `Callout`, a table (a pinned badge and a `Snippet`'s window keep their own shadows, `--ar-badge-pin-shadow` and `--ar-code-shadow`); a surface's own token set to `none` lays that kind flat (`--ar-table-elevation: none`) |

**Rules**, a modifier: a bar along one side of a surface (a card, a `StatCard`, a `Callout`, a
table, a block `.elevated` makes one), inside its box: it takes no room, and its rounded corners
stay round ([Theme tokens](theme-tokens.md#elevation-and-rules)). On a table it runs along its
rows, its caption outside it. On anything that is no surface (a `Stat`, a paragraph, a plain
`div`; a kicker, a list item, a table's cell, a badge, a `Snippet` or a `CompareOption`, which
draw marks of their own, even `.elevated`) it draws nothing, and the lint says so (a modifier
warning): a `Stat`'s rule goes on its `StatCard`. The side it is on has room for 3.2 times its
width, so a thick rule never covers the text: on a card, a `StatCard`, a `Callout` and a table,
its padding there (its own where that is more); on an `.elevated` block, that side's padding is
`--ar-elevated-pad-y` or `-x` (`0px`) and that room, and a plain list's the browser's indent
for its markers too, the bar inside its border: its other sides, its size, its edge, its shadow
and what it clips stay its own. A padding written on an `.elevated` block's ruled side itself
(its `style`), not through its token, is its own: that room is not kept. It is drawn: the words
say what it is.

| Class | Effect |
|---|---|
| `.rule` | a rule on the start, as `.rule-start`; a side class with it wins |
| `.rule-start`, `.rule-end`, `.rule-top`, `.rule-bottom` | a rule along that side (start is the left, end the right; `--ar-rule-width`, `--ar-rule-look`: `band`, the default, `capsule` or `short`), in `--ar-rule-color` (a theme, a slide, a block around it, the element's `style`), else a `Card`'s tone (with none, `--ar-card-accent-color`), a `Callout`'s colour (`--ar-callout-color`) or, on a table or an `.elevated` block, the accent |
| `.rule-accent`, `.rule-neutral`, `.rule-info`, `.rule-success`, `.rule-warning`, `.rule-danger`, `.rule-important` | with `.rule` or a side class: the rule in that colour of the palette (`--ar-<tone>-color`; `important`, `--ar-important-color`, a violet, the important `Callout`'s), over `--ar-rule-color`; on that element alone (a surface inside it keeps its own). Alone, it names a colour and draws nothing (the lint says so) |

**Spacing**, **size** and **colour**:

| Class | Effect |
|---|---|
| `.gap-sm`, `.gap`, `.gap-lg` | the gap between the children of a block that lays them out: `--ar-gap-sm`, `--ar-gap-md` (the placement classes' own), `--ar-gap-lg` |
| `.grow` | fills the space left in its container, which lays out in a column or a row (the body, a side of `split`, a zone, a `.stack`, a `.row`) |
| `.text-sm`, `.text-lg`, `.text-xl` | smaller, larger, much larger text: `--ar-text-small` (`.75em`), `--ar-text-large` (`1.25em`), `--ar-text-xlarge` (`1.6em`) |
| `.scale-90`, `.scale-80`, `.scale-70` | everything in it at 90, 80, 70%: its text of the size it inherits, what is in em with it, and what the theme sizes in px (the headings from `--ar-title`, the gaps, an `Agenda`, a layout's own sizes, an `Icon` given a size): on a block (a side of `split`, a block of `grid`, a card), that block; on a `Slide`, nothing (its body at a percentage is `Slide(scale="80")`). With a `.text-*` on the same element, both: `p.text-sm.scale-80` is 80% of a small text. A size in px written by hand does not follow ([When it does not fit](../guide/composition.md#when-it-does-not-fit)) |
| `.accent`, `.muted` | text (an `Icon` too) in `--ar-accent-color`, in `--ar-muted-color` |
| `.highlight` | a modifier: a marker behind inline text, `--ar-highlight-color` (default the accent) at 25 %; on a table's row, cell or column header, a tint of it at 13 % (below). With a tone class, `.highlight-accent`, `-neutral`, `-info`, `-success`, `-warning`, `-danger`, `-important` (`--ar-important-color`, a violet, the important `Callout`'s), that tone (`span.highlight.highlight-success`); alone, a tone class draws nothing (the lint says so) |
| `.upper` | text in capitals |
| `.visually-hidden` | its text unseen and taking no room, still read by a screen reader: the words of a picture shown alone (a table's mark: `td.yes: span.visually-hidden Yes`, an `Icon`). Not drawn, so not in the PDF's text either |

Timelines and processes are components: [`Timeline`](#timeline) and [`Process`](#process).

**Tables**: a plain `table`, or a [`Table`](#table) (its header row in `thead`, a total in `tfoot`, its source in a
`caption`) is set already: every other body row on a band (`--ar-table-stripe-tint`), its corners
rounded (`--ar-table-radius`, the large radius step, never more than a line of its text), its
caption plain text under it, and a column of figures right-aligned (logical `end`), its digits of
one width (`tabular-nums`), its header and its total too: `Slide` finds one by its body cells,
every one of them that is not blank (`-`, `—`) a figure (`€29`, `29 €`, `$1,299.00`, `EUR 40`,
`12.5%`, `1.2M`, `-3`), and `.num` or `.text` say it instead, below
([Figures](../guide/slides-and-layouts.md#figures): what a figure is). It is a surface, raised
above the slide (Elevation, above), but inside another surface (a card, a `Callout`, an
`.elevated` block, another table), where it lies flat; a rule draws a bar along a side of it (Rules, above). Two
classes on the `table`, alone or together:

| Class | Effect |
|---|---|
| `.compact` | tighter cells (`--ar-table-compact-pad-y`, `-x`) |
| `.elevated` | raised with `--ar-elevation`, inside another surface too (Elevation, above), its bands and its corners as without it |

On its rows, its columns and its cells, and two more on the `table`:

| Class | Effect |
|---|---|
| `.num` | on a cell: a figure, right-aligned, its digits of one width; on a column's header cell (`th.num` in the `thead`) or its `col`: that whole column, whatever its cells say (`120 ms`); on a table: every column but the first, the header too |
| `.text` | on a cell: text, at the start, in a column of figures too (it is no figure when the column is looked at); on a column's header cell or its `col`: that column is text, though its cells look like figures (ports, codes, years as labels); on a table: no column is found to hold figures |
| `.highlight` | on a row (`tr.highlight`) or a cell: a tint behind it, `--ar-highlight-color` (default the accent) at 13 %; on a header cell of the `thead` (`thead th.highlight`): its whole column, its header (in that colour) and its total included; with `colspan`, every column under it. A tone class with it (`tr.highlight.highlight-warning`, `th.highlight.highlight-success`) is that row's, cell's or column's tone: a cell's own (`td.highlight.highlight-info`) wins over its column's and its row's, a column's over a row's |
| `.yes`, `.no`, `.partial` | on a cell: a check mark (`--ar-table-yes-color`), a cross (`--ar-table-no-color`), a half-filled circle (`--ar-table-partial-color`), before its words (`td.yes Yes`); drawn, not text, so the words are what a screen reader and the PDF's text get (in a `.visually-hidden` for the mark alone) |
| `.accent`, `.muted` | on a row or a cell, its text, as anywhere |

**Pros and cons**: on a list (a `ul`, an `ol` too), its browser's bullets replaced by a mark before
each item, an em of its text, beside the item's first line.

| Class | Effect |
|---|---|
| `.pros` | a check before each item, in `--ar-pros-color` (default `--ar-success-color`, the green of a success badge, of a Stat's good delta and of a table's yes) |
| `.cons` | a cross before each item, in `--ar-cons-color` (default `--ar-danger-color`, the red of a danger badge, of a Stat's bad delta and of a table's no) |

- The mark is drawn, not written: a screen reader and the PDF's text have the items' words only,
  so the list says what it is in words, in a heading before it (`h3 Pros`, a side of `split`'s
  heading) or, where nothing on the slide says it, in its `aria-label`
  (`ul.pros(aria-label="Pros")`: a `CompareOption` holding both lists). Each item's words
  carry its meaning.
- Mixed with the text colour, the marks read on a light slide and on a dark one; they are the same
  on a `section` (set the two tokens for `.layout-section` where they should read
  on its background: the two shapes still tell them apart). A theme sets the two tokens
  ([Theme tokens](theme-tokens.md#pros-and-cons)); one set on a list, or on an item, counts there.
- Only the list's own items are marked: a list inside an item keeps its bullets. The mark sits in
  its item's indent, so a list that is itself a side of `split` keeps
  it inside the padding the layout gives it.

```pug
Slide(layout="split")
  h2 Kubernetes, honestly
  div
    h3 Pros
    ul.pros
      li Scales by itself
  div
    h3 Cons
    ul.cons
      li A platform team to run it
```

**Kicker**, a modifier: a short line above a title (a part, a category, a step). Right before the slide's
title, it is part of the header, above the title, and the title still names the slide
([Kicker](../guide/slides-and-layouts.md#kicker)); anywhere else (above a side's or a card's `h3`,
a `CompareOption`'s name) it looks the same. Its look is `!important` and weighs less than
the marks', so `.muted`, `.accent` and `.text-*` on it win (its line follows its text's colour);
its tokens are `--ar-kicker-*` ([Theme tokens](theme-tokens.md#kicker)). In the header its words
are aligned as the title's (`--ar-title-align`): in the middle of a centred header, of
a `Slide(align="center")`'s body or of a `.center` block. It is meant for one line: one that wraps gets a
layout warning, as a badge does.

| Class | Effect |
|---|---|
| `.kicker` | a short line above a title: a label ([Labels](theme-tokens.md#labels)), small (`--ar-kicker-size`, `.72em`), bold, spaced out, in capitals and in the accent (on a `section`, its second one: [The second accent](theme-tokens.md#the-second-accent)). A short rule before its words unless the theme (`--ar-kicker-look: line`, `plain`) or a class says the other look. Any element but a heading: `p.kicker` |
| `.kicker-line` | on a kicker: a short rule before its words, in its text's colour (`--ar-kicker-line-width`, `--ar-kicker-line-color`), whatever `--ar-kicker-look` says |
| `.kicker-plain` | on a kicker: its words alone, no line |

A badge in a kicker is drawn at the kicker's size: `p.kicker.kicker-plain: Badge(tone="success") Shipped`; a pill above a title is a badge in a plain kicker.

A `Slide` itself takes no class: where its content sits, its footer, its fit and its scale are its
props (`align`, `footer`, `fit`, `scale`: [Slide](#slide)).

`.bar` inside a `cover` slide draws the accent bar (the cover's own class).

```pug
Slide(layout="split")
  h2 Before and after
  div.middle
    p Three commands, and the deck is #[span.highlight live].
    p.text-sm.muted It reloads as you type.
  div
    .row
      Icon.accent(name="lucide:rocket" size="96")
      p.grow An icon beside its text
```

- Placement classes go on an element of yours: a layout lays out its own blocks (a `.row` written
  on a side of `split` stays a column), so put it on an element inside. Gaps and the look work on
  a layout's blocks too, and alignment on a side of `split` or a zone; a block of `grid` takes
  `.top`, `.middle` and `.bottom`, but across it follows grid's `align` (`.center` on it centres
  top to bottom only).
- A `Snippet`, or an `Img` that should fill, needs a box with a height: `.grow` on the columns
  around it.
- In columns and rows, a child is never wider than its track: what is wider inside it is clipped
  at the track's edge, never painted over its neighbour; rows grow to fit their content. A child
  collapsed by `v-step.collapse` frees its track.
- `--ar-cols` and `--ar-rows` are CSS grid tracks, taken as written, and apply to the element whose
  style sets them, never inherited (columns inside columns start equal again). Write whole `fr`:
  `fr` that add up to less than 1 fill only that part (`.3fr .2fr` fills half the width).
- Sizes, colours, the marker and `.upper` are `!important`: they win over what a layout or a
  theme sets on the same element (`p.accent` straight on a `section`, whose text is in its own
  colour, is the accent, there its second one) and over an inline `style="color: …"` on it; children get them by inheritance, so a
  child's own colour still shows. So a `.scale-*` sets its element's size from the one it
  inherits, whatever a layout gave that element: put it on the block, not on text a layout sizes
  (a block of `grid`'s `p` is a caption, `.75em`; `.scale-80` on it would be `.8em`). A theme restyles them through their tokens (`--ar-accent-color`,
  `--ar-muted-color`, `--ar-text-small`/`-large`/`-xlarge`, `--ar-highlight-color`). Placement, alignment
  and spacing are not `!important`, so a layout keeps its own blocks and `v-step.collapse` still
  hides.
- The names are short and common, and apply to any element inside a slide: a class of the same
  name from elsewhere (`.row`, `.stack` of Bootstrap or daisyUI, Tailwind's `text-*`, Pygments'
  `.highlight` around code pasted as HTML) gets their style there too. An accepted trade-off;
  outside the slides (the presenter view, the list of decks) they touch nothing. A card and a
  badge are components, `Card` and `Badge`, never a class written by hand.

## Img

A picture from the images folder (`src/images` by default) or any URL.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `file` | String | — | path inside the images folder (`team.jpg`, `team/ana.jpg`); case-sensitive. Wins over `src`. |
| `src` | String | — | any URL; root-relative (`/logo.svg`, from `public/`) is served under Vite's `base` |
| `alt` | String | `''` | describe the picture when it says something; empty = decorative |
| `fit` | String | `contain` (`cover` in the `#image` zone of `image-left` and `image-right`, and in a `Background`) | `contain` or `cover` |
| `position` | String | `center` | CSS `object-position`: what stays in view when cropped |
| `opacity` | Number or String | `1` | `0`..`1` |
| `blur` | Number or String | `0` | px |
| `rounded` | Boolean, String or Number | `false` | `rounded` = the theme's middle radius step (`--ar-radius-md`, its `--ar-radius`); `rounded="full"` = circle; `rounded="24"` = px; or a CSS length |
| `caption` | String | none | plain text under the picture, small and centred; for markup, the `#caption` template |

Slots:
- `#caption`: the caption when it needs markup (bold, a link, an icon); given with the `caption`
  prop, it wins. One that writes nothing (blank text, or only a `v-if` that is off) is none: the
  `caption` prop is the caption then, and without it there is no caption.

How it sizes itself, missing files, picture sizes: [Images and backgrounds](../guide/images-and-backgrounds.md#pictures-img).

### Its caption

A caption under the picture: the `caption` prop for plain text, the `#caption` template when it
needs markup. One picture that is the slide is a slide with a captioned `Img` in it, under its
title.

```pug
Slide
  h2 The islands at dusk
  Img(file="cies.svg" alt="The Cíes islands at dusk" caption="Drawn in flat bands, for the examples")
Slide(layout="split")
  h2 Where it was drawn
  p Every example uses it.
  Img(file="cies.svg" alt="The Cíes islands at dusk")
    template(#caption) Drawn in #[strong flat bands], for the #[a(href="https://example.com") examples]
```

- With a caption, an `Img` is a `figure`: the picture, then the caption as its `figcaption`. Give
  the picture its `alt` as ever: the caption is read after it.
- The figure fills the room its container gives it, as the picture alone would (the body under the
  title, a side of `split`, a column, a zone): the picture takes what the caption leaves,
  `contain` by default (whole, with empty bands if the shapes differ; `fit="cover"` fills it,
  cropped). In a plain block, the picture is as tall as its shape makes it.
- Its classes and its `style` go on the figure: a class's width and height size the figure, the
  picture taking what the caption leaves of it. `rounded`, `opacity` and `blur` are the
  picture's.
- In the layouts: the `#image` zone of `image-left` and `image-right` and the body of `full`
  cover the room the caption leaves; leading a block of `grid`, the picture is drawn at the
  block's picture size, its caption under it.
- Its tokens (the caption's size, colour and alignment): [Img](theme-tokens.md#img).

## Icon

An icon of an [Iconify](https://icon-sets.iconify.design/) set, drawn inline as SVG. Icons are
resolved when the project is built or served: nothing is fetched when presenting, and they are
vectors in the PDF.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | String | — (required) | `prefix:name`: `lucide:rocket`, `simple-icons:vuedotjs` |
| `size` | Number or String | `1em` tall | px, the icon's height: `size="64"` (plain is fine) or `:size="64"`. The width follows the icon's shape (square for Lucide and Simple Icons) |
| `label` | String | — | what the icon says: `role="img"` and `aria-label`; without it the icon is decorative (`aria-hidden`) |

Sets, how icons get into the build, their look, missing icons and licences: [Icons](../guide/icons.md).

## Snippet

A code window: macOS-style title bar, Shiki syntax colours, line numbers, per-step highlights.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `file` | String | — | path inside the snippets folder (`src/snippets` by default) |
| `code` | String | — | inline code, instead of `file` (wins if both are given) |
| `lang` | String | from the extension of `file`; plain text with no `file` (inline `code`) | any Shiki language; unknown → plain text. Mapped extensions: `yml`→yaml, `kt`/`kts`→kotlin, `sh`→bash, `md`→markdown, `py`→python, `rb`→ruby, `rs`→rust, `ts`→typescript, `js`→javascript, `h`→c, `hpp`→cpp, `cs`→csharp, `txt`→text, `factories`→properties |
| `name` | String | the last path segment of `file` (`legacy/App.java` → `App.java`); empty with no `file` | the title bar text |
| `highlights` | Object | `{}` | `{ "<lines>[:<word>+++<word>]": <step> }` ([Highlights](../guide/code.md)) |
| `line-numbers` | Boolean | `true` | `:line-numbers="false"` hides them |
| `fit` | Boolean | `false` | the window hugs the code instead of the standard frame (small inline snippets) |
| `size` | Number | theme's `--ar-code-size` | font size in px (`:size="36"`); still shrinks to fit |
| `theme` | String | theme's `--ar-code-theme` (`github-light` by default) | a Shiki theme name for this snippet |

Frame, size and highlights: [Code](../guide/code.md).

## Notes

Speaker notes, anywhere inside a `Slide`: one per slide. Never drawn on the slide: no room, no
step, no title. The presenter view shows them in its notes panel; `npm run export -- --notes`
prints them. No props.

Slot: default, anything a slide holds (paragraphs, lists, tables, `Icon`, `Snippet`, your own
components). Sizes inside are canvas px: the panel draws the notes 1000 px wide, scaled to fit
it, with its own text size.

- **Steps**: `v-step`, `.only`, `.collapse` and `v-step-from` work inside, on the slide's step
  numbers. They follow the slide's steps but add none (nor does a `Snippet`'s highlights or
  `useSlide().requireSteps` there): the audience counts the same steps as the presenter. A note at
  a step the slide does not reach never shows.
- The presenter panel marks what the step on screen has just brought into the notes and scrolls
  to it. The export's notes pages print every step of the notes, each labelled ("From step 2",
  "At step 3" for `.only`, in [the interface language](../guide/presenting.md#interface-language)).
- Several `Notes` in one slide follow one another in the order written.
- Outside a `Slide` it warns and shows nowhere.

```pug
Slide
  h2 Pricing
  p(v-step="2") Three tiers
  Notes
    p Start with the story of the first customer.
    p(v-step="2") Tiers: say why there are exactly three.
```

## Agenda

The talk's agenda, inside a `Slide` of any layout (typically the default one): an `ol`
(`.ar-agenda`) of the titles of the deck's section slides, those of `kind="section"` whatever
their layout ([The kind of a slide](../guide/slides-and-layouts.md#the-kind-of-a-slide)), in their order,
kept up to date by the deck (a section added, moved or renamed is in it), in big rows numbered in
the accent. A slide that only wears the `section` layout (`layout="section"`, no kind) is not in
it. No slot.

| Prop | Type | Default | |
|---|---|---|---|
| `highlight` | Boolean | `true` | `false` (`:highlight="false"`, bound in Pug too) draws the plain list: no state class, no `aria-current` |
| `current` | Number, String or `false` | none | the section shown as current, whatever the slide: its place among the sections, 1-based (`:current="2"`, or `current="2"`), or its title (`current="How it works"`, matched as `useDeck().slides` gives it, whitespace collapsed); done and upcoming follow from it. A title is tried before a number, and the first section with that title wins (pick another by its number). One that names no section warns in development, and the slide's own rule applies. `false` (`:current="false"` or `current="false"`) keeps the parts already given marked and highlights none as current. With `:highlight="false"` it has no effect |

Each item (`li.ar-agenda-item`) carries one state, as seen from the slide the `Agenda` is on.
The section the talk is in is the last section slide at or before that slide (the slide itself,
when it is a section), or the one `current` names:

| Class | Which sections |
|---|---|
| `ar-agenda-done` | those before the current one |
| `ar-agenda-current` | the section the talk is in; it also has `aria-current="step"` |
| `ar-agenda-upcoming` | those after the current one |

Before the first section slide (an agenda on the opening slides) the talk is in none: no section
is current, none is done, every one is upcoming. With `:highlight="false"`, an item carries
`ar-agenda-item` alone.

- Its look is its own, whatever the layout: big numbered rows; done dimmed, number and all,
  current in the accent and bold, upcoming as it is. The rows' size and gap, the numbers' colour,
  and a colour, a number colour, an opacity and a weight per state are tokens
  (`--ar-agenda-size`, `--ar-agenda-done-color`…: [Agenda tokens](theme-tokens.md#agenda)), set
  in a theme or on one slide (`Slide(style="--ar-agenda-done-opacity: 1")`). The same values for
  the three states show no state on every agenda they reach; one agenda, `:highlight="false"`.
- It is drawn the same on any slide, a `section` included: there its numbers and its current
  part are in the section's second accent ([The second accent](theme-tokens.md#the-second-accent)),
  which reads on its background, but the parts already given, in the theme's muted colour, may
  not. Set its tokens for
  `.layout-section` there, in the section's text colour (`[data-theme="x"] .layout-section {
  --ar-agenda-current-color: currentColor; … }`: [Agenda tokens](theme-tokens.md#agenda)), or on
  one slide in its `style`.
- Its size is a token (a part of `--ar-title`), not the body's text; `Slide(fit)` and the scales
  shrink it all the same, with the rest of the body: an agenda too long for its slide fits with
  `Slide(fit)`, down to 60%. A size you give it (`--ar-agenda-size`: px, `em`, the slide's text,
  or from the title's tokens, `calc(var(--ar-title) * .5)`) shrinks with them too. It is read
  from the slide, at full size: set it in a theme, at `:root` or on the `Slide`
  (`Slide(style="--ar-agenda-size: 48px")`); on the `Agenda` itself, or on a block inside the
  body, it is not read. Put a scale on the slide or a block around it, not on the `Agenda` itself
  (there, its size would be the text's). Past 60%: a smaller `--ar-agenda-size` (or
  `--ar-agenda-gap`), or fewer sections.
- A hand-written `ol` with the class `agenda` (`ol.agenda`) gets the same rows and numbers, with
  no state, as an `Agenda` with `:highlight="false"`.
- The titles are the sections' first headings (their name in the jump menu), the same in the
  audience view, the presenter view (its slide and its preview, each seen from its own copy of
  the slide), the export and a deck's thumbnail.
- Written on several slides (after each section slide, or on each section slide), each copy
  shows where the talk stands there. `useDeck().slides` is the list it reads ([Composables](composables.md#usedeck)).
- Outside a `Slide` it warns and draws nothing.

```pug
Slide
  h2 Agenda
  Agenda                         //- before the first section: every part upcoming
Slide(kind="section")
  h1 Why a framework
Slide(kind="section")
  h1 How it works
Slide
  h2 Where we are
  Agenda                         //- 1 done, 2 current, 3 upcoming
Slide
  h2 Coming up
  Agenda(current="What comes next")
Slide(kind="section")
  h1 What comes next
```

## Card

A surface for one block: a feature, a plan, a person, a figure ([Cards and
badges](../guide/composition.md#cards-and-badges)). It goes where a block goes: straight in columns
(as tall as its row), in a `.stack` or a `.row`, as a side of `split` (its `divider` gives way to
it), as a block of `grid`, in a zone.

| Prop | Type | Default | |
|---|---|---|---|
| `tone` | `neutral`, `accent`, `info`, `success`, `warning`, `danger` | none | what it means, one of the palette's six ([Palette](theme-tokens.md#palette)): the one that stands out (the recommended plan) in `accent`. An edge and its heading in the tone's colour (`--ar-<tone>-color`, the accent's `--ar-accent-color`), its first `Icon` and its rule too, and, soft, a fill of the tone's tint (`--ar-<tone>-tint`; `--ar-card-tint` for every tone); its text keeps its colour. None: a card of no tone, its `Icon` and its rule in `--ar-card-accent-color` |
| `look` | `soft`, `outlined` | `soft` | soft: a fill (`--ar-card-tint`: its tone's tint, with no tone its text colour at 6 %), no edge unless it has a tone (`--ar-card-tone-border`); outlined: an edge (`--ar-card-border`, or its tone's), no fill |

Its content is the default slot, a column: its first heading straight in it (after a `Badge` or an
`Icon`), whatever its tag, is the card's (bold, 1.15 times its text, in its text colour, in its
tone's with one; in a `Card.row` or the first `.row` in it, the first in the text beside the icon;
not one further in), an `Icon` first in it in its accent, or its tone. It is a surface, raised
above the slide by default, a shadow under it ([Elevation](#utility-classes)), and drawn the same
on any slide, a `section` included (its fill translucent, a tint of what is under it). Its box is
the look, so `!important` as the classes' sizes and colours are: its padding, edge, fill, corners
and shadow win over a layout's rules for its blocks (grid's padding, split's divider),
and it has no side margin; change them through its tokens (`Card(style="--ar-card-pad-y: .6em")`).
The heading and the text of a side of `split` or a block of `grid` stay the layout's. Its class
and its style are its root's (a `div`): a placement class (`Card.row`, `Card.center`), a modifier
(`Card.rule-start`, `Card.elevated`, [Rules](#utility-classes)) and a token in its `style` are the
card's. In development it warns about a `tone` or a `look` it does not know, and draws it with
none, soft.

What is rounded inside a card (a card, a `Callout`, a table) takes the corners left inside it, the
card's less its padding (inside a `Callout`, the same) (never less than
half of them), so that the two run alike.

```pug
.cols-3
  Card
    h3 Starter
    p One deck, a PDF
  Card(tone="accent")
    Badge(tone="accent" look="solid" pin) Most popular
    h3 Team
    p Every deck, one theme
  Card.row(look="outlined")
    Icon(name="lucide:users" size="96")
    .grow
      h3 Ana Ruiz #[Badge(tone="success" dot) Lead]
      p.muted Platform lead
```

- It exists as the component: written `Card`, never as a class by hand. Its look is its tokens.
- Its tokens: [Cards and badges](theme-tokens.md#cards-and-badges).

## Badge

A small label on a pill: a word or two (New, Beta, Recommended, a status), in a heading, in text,
in a table's cell, or straight in a card (there as wide as its words, at the start). Its words are
its default slot, set smaller than the text around it (`--ar-badge-size`: of a heading's size in a
heading) and bold, a label's size and weight ([Labels](theme-tokens.md#labels)); as written
(`--ar-badge-case`), read as written by a screen reader and in the PDF's text, and part of the
heading it is in. A pill (`--ar-badge-pad-y` and `-x`, `--ar-badge-radius`: the pill radius step), its words
in its middle: its padding (`--ar-badge-pad-y`) around a content box as tall as its capitals,
whatever its words, and in that pill its words centred from their baseline to the top of their
ink, the tallest of their letters. The `Badge` measures its words on their font (a capital, a
tall letter, a figure, an accent: as high as each rises in that font), so a word of short letters
(`new`, `sale`) is centred on its x-height, a word with a capital or tall letters (`New`, `Beta`,
`neutral`, `v2.4`, `Éxito`) on its capitals', its tall letters' or its accent's height, a word in
capitals (`NEW`, `42`, `.upper`, `--ar-badge-case: uppercase`) on its capitals'; a descender
(p, g, y) is no part of it, and hangs into the padding below, as on a printed label (`Shipped`).
Only its text counts, as drawn: an icon, an svg, or a part of it that is `display: none` does not.
Centring is measured on the font's default glyphs: its style, weight, stretch, caps, kerning and
letter-spacing count, but not what a canvas cannot draw (`font-feature-settings`,
`font-variant-numeric`, `font-variation-settings`, an optical size), so lining figures asked of a
font whose default figures are old-style are centred as old-style ones.
It measures them again when they, or a class or a style on it or inside it, change; when its case
changes (a `--ar-badge-case` set or unset on it or around it; its own wins over the one around
it); when the deck wears another theme; when a font has loaded; and when its slide is entered. A
font changed around it by other means (a class on a block that gives it another family or
weight, its font already loaded) is measured on the next of those (a size alone changes nothing:
its measure is in em). It says on itself whether its words are in capitals (`data-ar-case="upper"`,
or `"lower"`), which is what centres them before it has measured them (a render on a server): on
their capitals' height in capitals, on the x-height otherwise. With no transition on it
(`transition: none`, or a browser that cannot transition a discrete property), a case changed
around it is read when its slide is entered or its words change. The pill is of one height,
whatever its words, so that badges side by side line up, their tops and bottoms, while
`--ar-badge-pad-y` is at least about `.15em` (`.2em` for an accented capital; `.4em` by default):
under that, a badge whose letters rise well above its x-height is a little taller. In a browser
without CSS `text-box`, its words are near the middle, where the font puts them. Flat: one fill, no
gradient, no shadow. `.muted` on it makes it quieter (a solid one, a pill of the muted colour),
`.upper` sets it in capitals.

| Prop | Type | Default | |
|---|---|---|---|
| `tone` | `neutral`, `accent`, `info`, `success`, `warning`, `danger` | `neutral` | what it means, one of the palette's six ([Palette](theme-tokens.md#palette)), its text's colour and its tint's: `--ar-<tone>-color` (the accent's `--ar-accent-color`; `neutral`'s, the muted text colour) |
| `look` | `soft`, `solid`, `outlined` | `soft` | soft: its words in its tone, on its tone's tint (`--ar-<tone>-tint`; `--ar-badge-tint` for every tone); solid: on its tone, its words black or white, whichever reads better on it (`--ar-<tone>-foreground`), on a section as on any slide (only a browser without relative colour syntax falls back to the theme's background, the accent's `--ar-accent-foreground`); outlined: an edge and its words in its tone, no fill |
| `dot` | Boolean | `false` | a status dot before its words, in its tone (on a solid one, in its words' colour) |
| `pin` | Boolean, or `top-start`, `top`, `top-end`, `bottom-start`, `bottom`, `bottom-end` | `false` | on the edge of its surface (below): `pin` alone where the theme says (by default the middle of the top edge), a place where it says |

Its tone and its dot are colour: its words say what it is. It is one line, as wide as its words:
where it would wrap (too long for its cell) the layout lint says so (`Badge(data-ar-lines="2")`
allows two). In development it warns about a `tone`, a `look` or a `pin` it does not know, and
draws it neutral, soft, where the theme pins.

**Pinned**, the "Most popular" tab: it sits on the edge of its nearest surface (a `Card`, a
`StatCard`, a `Callout`, a table, a block `.elevated`), wherever it is written in it: straight in a
card, in a heading, in a `StatCard`'s caption (its default slot), in a `Callout`'s text, in a
table's header cell. Out of the flow, it takes no room: what is in the surface stays where it is
without it. Raised (`--ar-badge-pin-shadow`), opaque (its tint over `--ar-bg-color`), at the size it has
straight in its surface wherever it is written (no larger in a heading, no smaller in a caption).
On an edge, half of it lies in the surface's padding, clear of its first and last line; at the
start or the end, clear of the corners. A bare `pin` is where `--ar-badge-pin-x` (0 the surface's
content start, 1 its end) and `--ar-badge-pin-y` (0 its top edge, 1 its bottom one) say; a place
given is where it is, whatever they say; `--ar-badge-pin-dx` and `--ar-badge-pin-dy` nudge any (em
of the badge). A value of your own goes in its `style`, its surface's or a block's around it
([Theme tokens](theme-tokens.md#cards-and-badges)). `--ar-elevation: none` lays it flat.

How it is placed: the surface it is in is the box it is placed against (its containing block),
whatever is positioned between them: the badge is `position: fixed`, and a surface with a pin in
it gets `translate: 0`, which moves nothing and makes it the containing block of what is fixed
in it (a `translate` of the deck's on it, any but `none`, keeps that). So:

- A ruled table's rows, a `.pros` list's items, a `Timeline`'s items, a `Process`'s steps and a
  `position: relative` of the deck's, all positioned, do not take it: it stays on its surface's
  edge.
- A box between them that is transformed, filtered or contained (a `Snippet` is: a size
  container) is the containing block of what is fixed in it: it pins to that box instead.
- A surface with a pin does not clip: its overflow is visible (half of the badge is outside it,
  and Safari clips a rounded box on both axes where one is asked), over the clip of a column of
  `.cols` or a side of `split`; what spills out of the surface shows. An overflow of the deck's
  own on it (a class that clips, or scrolls) wins, and cuts the badge.
- A surface with a pin is a stacking context (its `translate`): the badge's `z-index` counts
  inside it.
- A step that opens or closes (`v-step.collapse`) and makes what is around it glide leaves the
  badge on its surface's edge: the surface carries it when it glides, and a box between them that
  holds it (a heading it is written in) does not glide, whatever its position: it lands in its
  new place at once, as a glide would take the badge.
- Outside any surface it is not pinned: it is drawn where it is written.
- A table's box holds its caption: a pin on the edge on its caption's side (the bottom one, for a
  caption under it) sits on the caption, not on the rows.

The layout lint says when it is in no surface, taken by a box in between, cut by its surface's
overflow, or on a table's caption (`[arao] layout: … is pinned, but …`, `… is pinned on a …
that clips …`, `… is pinned to the bottom edge of a table …`).

```pug
h2 Release notes #[Badge(tone="accent" look="solid") New]
.cols-3
  Card(tone="accent")
    Badge(tone="accent" look="solid" pin) Most popular
    h3 Team
    p Every deck, one theme
  StatCard(value="98.6%" label="Uptime" delta="+0.4 pt")
    Badge(tone="success" pin="top-end") SLA met
  Callout(type="warning" title="Code freeze")
    Badge(tone="warning" look="solid" pin="bottom-end") Friday
    | No deploys after noon.
```

- It is no surface: a rule on it draws nothing (the lint says so, a modifier warning); `.elevated` on it gives
  it a shadow and no more. In a `.kicker` it is drawn at the kicker's size.
- It exists as the component: written `Badge`, never as a class by hand. Its look is its tokens.
- Its tokens: [Cards and badges](theme-tokens.md#cards-and-badges).

## Table

A table as a component: a plain `<table>`, its rows in its default slot, written as in HTML
(`caption`, `thead`, `tbody`, `tfoot`, `tr`, `th`, `td`, `col`), its props the table's own
classes: `Table(compact)` is `table.compact`. The same element, so the same look
([Tables](#utility-classes)), the same columns of figures found, raised the same, and the same
modifiers (`Table.rule-start`, `Table.elevated`). A plain `table` stays as good. There is no
`data` or `columns` prop: its cells are what it says.

| Prop | Type | Default | |
|---|---|---|---|
| `compact` | Boolean | `false` | tighter cells (`--ar-table-compact-pad-y`, `-x`), for more rows |
| `num` | Boolean | `false` | every column but the first (its labels) a column of figures, the header too |
| `text` | Boolean | `false` | no column is found to hold figures |

It is a surface: raised above the slide (`--ar-table-elevation`, else `--ar-elevation`), flat
inside another surface; a pinned `Badge` in one of its cells sits on its edge. Its class and its
style are its table's, so every other class of a table is written on it as on a table; on its
rows and cells, as in any table (`th.highlight`, `td.num`, `td.yes`).

```pug
Table(compact)
  caption Source: finance, unaudited
  thead
    tr
      th Region
      th 2024
      th.highlight 2025
  tbody
    tr
      td EMEA
      td €4.1M
      td €5.3M
```


## Timeline

Milestones on a line, a dot for each: a roadmap, a migration plan, how we got here. It holds
`TimelineItem`s, one per milestone, and draws the rest: a dot beside or over each label, a line
from dot to dot. What is drawn is the items' own `::before` and `::after`, so the list keeps its
semantics: an `ol`, an `li` per item. Guide:
[Timelines and processes](../guide/composition.md#timelines-and-processes).

| Prop | Type | Default | |
|---|---|---|---|
| `direction` | `vertical` or `horizontal` | `vertical` | `vertical`: the items down the block, a dot beside each label, the text from the start; in a centred block (`Slide(align="center")`, `.center`) the list is centred, its text still from the start. `horizontal`: across the block, a column per item, of equal width, the dots on one line, each label and text centred under its dot (3 to 6 items, 7 short ones at most). Another value warns in development and is drawn vertical |
| `advance` | Boolean | `false` | every item shown from the start, the current one a step further at each step of the slide. The timeline takes a step of its slide per item, the next ones in the order the slide is written: on a slide where nothing before it has a step, its first item is current at step 1, the second at step 2… ([Which item is current](#which-item-is-current)). With `current` too, `advance` wins (a warning says so in development) |
| `current` | Number, a number in a String, or `false` | none | where the timeline stands ([Which item is current](#which-item-is-current)): the place of the current item, 1-based (`current="2"`, `:current="2"`, or bound to an expression of the slide's `step`); `false` (`:current="false"` or `current="false"`) none current, the items shown done. Unset: automatic when its items carry `v-step`. Any other value warns in development and counts as unset |

### TimelineItem

A milestone, written inside a `Timeline`. Its default slot is its text, a size down (0.8x): a few
words, or a `p` or two.

| Prop | Type | Default | |
|---|---|---|---|
| `label` | String | none | its label (a date, a quarter, a name), bold, on a line of its own over its text, at the list's size; none: its text alone |
| `state` | `done`, `current` or `upcoming` | none | its own state, over the Timeline's ([below](#which-item-is-current)). Another value is refused by the type check and warns in development |

One element, an `li`: the classes, the `style` (a token for that item alone) and the `v-step`
written on it go on it. Outside a `Timeline` it warns in development, and has its own `state`
only.

```pug
Timeline                             //- automatic: the last item shown is current
  TimelineItem(label="Q1 · Discovery") Twelve customer interviews
  TimelineItem(label="Q2 · Private beta" v-step="2") Three design partners
  TimelineItem(label="Q3 · General availability" v-step="3") SLA, SSO and audit logs
Timeline(advance)                    //- every item shown, the current one moving, a step per item
  TimelineItem(label="Q1") Twelve customer interviews
  TimelineItem(label="Q2") A private beta
  TimelineItem(label="Q3") General availability
Timeline(direction="horizontal" current="2")
  TimelineItem(label="2014") A script on one laptop
  TimelineItem(label="2016") The first paying team
  TimelineItem(label="2018") Open-sourced
```

| State | Its look |
|---|---|
| `done` | its dot filled (`--ar-timeline-color`), the line up to it in that colour |
| `current` | its dot filled and ringed, its label in the timeline's colour; it also has `aria-current="step"` |
| `upcoming` | its dot hollow, its text muted (`--ar-muted-color`) |
| (none) | every dot filled, on a faint line (`--ar-timeline-line-color`) |

- Its sizes are in `em` of its text: `.text-sm` or `.text-lg` on it make the whole of it smaller or
  larger, and `Slide(fit)` and the scales shrink it with the rest of the body. Its look is
  `--ar-timeline-*`, a colour, an opacity and a weight per state among them
  ([Timelines and processes](theme-tokens.md#timelines-and-processes)), set in a theme, on a
  slide, on the `Timeline` or on one item.
- `v-step` on an item reveals it: the line to the last item shown waits for the next one to show,
  and a line to an item still hidden (revealed out of order) waits for it; with `v-step.collapse`,
  the line goes to the next item shown.
- A horizontal one runs left to right, its columns and its line, whatever the page's `dir`.
- It is not raised: a line on the slide, the same on any slide. Put it in a card to raise it.

## Process

The steps of a method or a pipeline, across the block: a band of chevrons, one per
`ProcessStep`, its number in it (`01`, `02`), its title and its text centred under it.
Horizontal only: steps down the block are a [`Timeline`](#timeline)'s items. What is drawn (an
chevron, its number, the pointer under the current one) is the steps' own `::before` and `::after`,
so the list keeps its semantics: an `ol`, an `li` per step, its numbers the list's own count.

| Prop | Type | Default | |
|---|---|---|---|
| `advance` | Boolean | `false` | every step shown from the start, the current one a step further at each step of the slide, as a Timeline's `advance`: the process takes a step of its slide per `ProcessStep` |
| `current` | Number, a number in a String, or `false` | none | where the process stands, as a Timeline's `current` ([Which item is current](#which-item-is-current)): a step's place in the list, whatever its number |
| `start` | Number, or a number in a String | `1` | the first step's number, as an `ol`'s (`start="4"`: `04`, `05`…) |
| `reversed` | Boolean | `false` | its numbers counting down, as an `ol`'s |

### ProcessStep

A step, written inside a `Process`: its title, its `title` prop, and its text, its default slot,
a size down: a few words, or a `p` or two.

| Prop | Type | Default | |
|---|---|---|---|
| `title` | String | none | its title (a word or two), bold, on a line of its own over its text, at the list's size; none: its text alone |
| `state` | `done`, `current` or `upcoming` | none | its own state, over the Process's. Another value is refused by the type check and warns in development |

One element, an `li`, as a `TimelineItem`. Outside a `Process` it warns in development, and has
its own `state` only.

```pug
Process(current="2")
  ProcessStep(title="Discover") Who needs it
  ProcessStep(title="Define") One problem worth solving
  ProcessStep(title="Build") The smallest fix
  ProcessStep(title="Measure") Then decide
```

| State | Its look |
|---|---|
| `done` | its chevron in the process's colour (`--ar-process-color`), its number in `--ar-process-number-color` |
| `current` | the same, a pointer under its chevron, its title in the process's colour; it also has `aria-current="step"` |
| `upcoming` | its chevron faint (its text's colour at 18 %), its number and its text muted |
| (none) | every chevron in the process's colour |

- 3 to 6 steps across the slide, 7 short ones at most (a column is then about 200 px wide); in a
  side of `split`, 3 or 4 short ones. Its columns are of equal width, at most 8 `em` of its text:
  two or three steps sit together in the middle of the block. A text that wraps makes its column
  taller, never wider.
- `v-step` on a step reveals its chevron with it: with a plain `v-step` the hidden steps keep their
  columns, with `v-step.collapse` they take none, and the last chevron shown ends at its column.
- Its sizes are in `em` of its text, as a Timeline's; its look is `--ar-process-*`, the chevrons'
  height, their shade, and a colour,
  a chevron colour, a number colour, an opacity and a weight per state
  ([Timelines and processes](theme-tokens.md#timelines-and-processes)).
- It runs left to right, whatever the page's `dir`. It is not raised: a band on the slide.
- A screen reader reads the list, and each step's number before its title (a chevron's `01` is
  read as 1, where the browser supports alternative text for generated content).

### Which item is current

A `Timeline`'s items and a `Process`'s steps each carry one state, `done`, `current` or
`upcoming`, or none. For each item, the first of these that applies:

1. its own `state` (`TimelineItem(state="done")`);
2. the list's `advance`: the list takes a step of its slide per item, and at each of them its
   item is current, those before it done, those after it upcoming. Before its first step, all
   upcoming; past its last, all done;
3. the list's `current`: the item at that place is current, those before it done, those after it
   upcoming. `0` or less: all upcoming; past the last: all done. `false`: none current, the items
   shown done, the hidden ones upcoming;
4. automatic, when at least one of its items carries `v-step`: the last item shown is current,
   those shown before it done, the others upcoming. Before any item shows, none is current. An
   item hidden again (`v-step.only`) is not shown;
5. none: no state, every marker in the colour.

| Mode | Example | The current item |
|---|---|---|
| advancing | `Process(advance)` | one further at each step of the slide, every item shown; the list takes a step of its slide per item, after those of what comes before it |
| fixed | `Timeline(current="3")` | the third item, at every step |
| automatic | `TimelineItem(v-step="2")` on the items, no `current` | the last item revealed |
| bound | `Slide(v-slot="{ step }")`, then `Process(:current="…")`, an expression of `step` | the place the expression gives, at each step; the slide's steps come from what else is on it |
| none | `Process(:current="false")` | nothing current; what shows is done |

```pug
Slide
  h2 Our method
  .stack
    //- steps 1 to 4: the first step current, then the second…
    Process(advance)
      ProcessStep(title="Discover") Who needs it
      ProcessStep(title="Define") One problem worth solving
      ProcessStep(title="Build") The smallest fix
      ProcessStep(title="Measure") Then decide
    //- step 5: every step done
    p(v-step="5") And again
```

- An advancing list takes the next steps of its slide in the order the slide is written, as a
  run of [`v-step`](directives.md#v-step)s goes on: what comes before it takes its steps first
  (a `v-step`, a `Snippet`'s highlights, another advancing list), then the list takes one step
  per item, from the one after the highest of them. With nothing before it that has a step, its
  first item is current at step 1. Two advancing lists on one slide play one after the other.
- Nested advancing lists play in document order, the outer first: a list in an item of another
  takes the steps after the outer list's last.
- What comes after it keeps the step its `v-step` says: give it the one after the list's last
  (`p(v-step="5")` after a list of four that starts the slide), and the list is all done there.
- What holds the list places it and starts nothing before it: a `v-step` on the list itself or on
  a block around it shows the list at that step, its items counted from the steps before it all
  the same. `p(v-step="2")` and then `Process(advance v-step="3")` show the process at step 3,
  its first item current.
- [`v-step-from`](directives.md#v-step-from-relative-steps-for-reusable-components) on the list or
  on a block around it pins where it starts, whatever comes before it:
  `Timeline(advance v-step-from="3")` has its first item current at the slide's step 3, and none
  before it (all upcoming).
- `advance` with `current` too warns in development: `advance` wins.
- Each drawing of the slide works out its own state: the audience's, the presenter view's slide
  and its preview of the next step, every page of the export (a page per step, as for any step).
  Automatic is read from the items as they are drawn: the hidden items are upcoming, so their
  look only shows once they do; to show the items still to come, write `advance` (or fix
  `current`) and leave the items without `v-step`.
- A bound `current` adds no step to its slide: a slide's step count comes from the `v-step`s on
  it, from `useSlide().requireSteps` ([Directives](directives.md#v-step)) and from the advancing
  lists on it. Bind it for what `advance` does not do (`:current="step - 1"`: none current at the
  slide's first step); with nothing else on the slide, `step` stays at 1. The slot's `step` is the
  slide's own (absolute), not relative to a `v-step-from` around the list: inside
  `v-step-from="n"`, the block's step is `step - n + 1`.
- The state is `data-ar-state` on the item (`done`, `current`, `upcoming`; none without one), a hook
  for a theme's or a deck's CSS, and the current item has `aria-current="step"`, which a screen
  reader announces. The rest of a state is drawn, not said: say it in the words too
  (`Q2 · now`), when it matters.

## Stat

A key figure, in a block of its own: the number set big, what it is under it, how it changed, and
a source. One in any slide; a row of two to four in columns (`.cols`, `.cols-3`), the blocks of a
`grid`, a stack on a side of `split`, or one alone in a centred slide. It never draws a box: on a
card, [`StatCard`](#statcard). A whole slide that is one figure and a line under it is a
[`Statement`](#statement) instead ([Key figures](../guide/composition.md#key-figures)).

| Prop | Type | Default | |
|---|---|---|---|
| `value` | String or Number | required | the figure, as written (`"98.6%"`, `"€1.2M"`, `"3×"`; `:value="n"` for a number): big, bold, in the heading font, its digits of one width (tabular) and of capital height (lining) |
| `unit` | String | none | a unit after it, at half its size, on its baseline (`unit="ms"`, `unit="%"`, `unit="k"`); written in `value` instead, it is the figure's size |
| `label` | String | none | what it is, under it |
| `delta` | String or Number | none | how it changed, as written (`"+12%"`, `"−42 ms"`, `"+0.4 pt vs Q2"`): its sign is its trend, and what a screen reader and the PDF's text say. A number is written with its sign (`:delta="12"` shows `+12`, `:delta="-3"` `−3`, `:delta="0"` `0`) |
| `trend` | `up`, `down`, `flat`, `none` | the delta's sign | which way it went, for its mark: `+` up; `−`, `-` or `–` down; `±` flat; no sign, none. Given, it wins (`trend="flat"` for `"0.0 pt"`; `none` for no mark) |
| `good` | `up`, `down`, `none` | `up` | which way is better, for its colour: `down` for a latency, a cost, an error rate; `none` for neither (a headcount) |

The default slot is the caption: a source, a period, a footnote, small and muted under the rest
(`Stat(value="€1.2M" label="Revenue") Finance, Q3 report`). It may hold markup (a link, an
`em`); a slot, not a prop, for that. A pinned [`Badge`](#badge) in it sits on the edge of the
surface around the Stat (a `StatCard`'s card); a caption of pinned badges alone draws no caption.

Its parts, top to bottom, each with a class of its own (`ar-stat-…`, hooks for a theme's or a
deck's CSS), in `ar-stat-inner` (which takes the Stat's rows as its own, a CSS subgrid). It is a grid of six rows, one per part and one more for each other
place of the delta (above the figure, at the foot), each part in its own row whether the others
are there or not (one it has not leaves its row empty, of no height); in the page, and to a screen
reader, the delta comes right after the value, before the label, wherever it is drawn:

| Part | Class | |
|---|---|---|
| the figure | `ar-stat-value` | `--ar-stat-size`, in the figure's colour; its unit `ar-stat-unit`. Marked `data-ar-nowrap`: the layout lint says when it wraps |
| the label | `ar-stat-label` | in the text colour (`--ar-stat-label-color`) |
| the delta | `ar-stat-delta` | a [`Badge`](#badge), soft, of the tone its colour says (good `success`, bad `danger`, neutral `neutral`) in the Stat's own colours (`--ar-stat-good-color`, `-bad-color`, `-neutral-color`), at the label's size (times `--ar-stat-delta-size`), in a row of its own (`ar-stat-delta-row`); a mark before its words in it, `ar-stat-mark`, drawn in CSS: its trend's icon, a token (`--ar-stat-icon-up`, `-down`, `-flat`: a triangle up or down, a bar for flat, by default), in the delta's colour. One of `ar-stat-up`, `ar-stat-down`, `ar-stat-flat` (none without a trend), and one of `ar-stat-good`, `ar-stat-bad`, `ar-stat-neutral`, its colour |
| the caption | `ar-stat-caption` | the default slot, small, in `--ar-muted-color` |

The colour says better or worse, not up or down: a trend the way `good` says is good
(`--ar-stat-good-color`, `--ar-success-color`), the other way bad (`--ar-stat-bad-color`, `--ar-danger-color`);
flat, no trend, or `good="none"`, neutral (`--ar-stat-neutral-color`, `--ar-neutral-color`: the muted
colour). A latency that went
down: `Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down")`, in green.

It draws no box, so no fill, edge, corners, shadow or rule: `.elevated` on a Stat warns
in development and points to `StatCard`, and a rule class on it (`rule`, `rule-start`…) draws
nothing and gets a layout warning. A rule on a key figure is its `StatCard`'s
(`StatCard.rule-start`).

The delta is one piece, a badge (it never breaks inside). Its pill is trimmed to its capitals, whatever
its words (a unit's small letters, `pt`, `ms`, too), and its trend mark is as tall as them, from the baseline up, as its figures are: its words and mark sit in
the pill's middle whatever the theme's font. The mark's shape is a token per trend,
`--ar-stat-icon-up`, `--ar-stat-icon-down` and `--ar-stat-icon-flat`: any CSS image (a
`url()` of an SVG, a `data:` URI), drawn as a mask in the delta's colour (its alpha is the shape),
as large as fits its box (a little wider than it is tall, as tall as the capitals), in the middle.
A theme, a slide, a block or one Stat sets it, in CSS ([Stat tokens](theme-tokens.md#stat)).

### Where the delta is

`--ar-stat-delta-place` (a theme, the project's `:root`, a slide, a block around the Stats, or one
Stat's `style`: `Stat(style="--ar-stat-delta-place: top-end")`) picks one of three places. Each is a row of
its own, so Stats side by side keep it level, and one without a delta keeps the row, empty:

| Value | |
|---|---|
| `below` (default) | under the label, where the text is aligned: at the start, centred in a centred slide, at the end in text aligned there |
| `top-end` | above the figure, at its end (flush right in a left-to-right deck), the figure a row down |
| `bottom-end` | at the foot, under the caption, at its end |

It is read with a container style query: any other value, or a browser without style queries,
draws `below`. Stats of one row may each have their own place: each place is a row of its own,
so their figures, their labels and their captions still line up, and each delta is in its place's
row (a Stat beside one whose delta is `top-end` keeps that room above its figure, level with it).

```pug
Slide(align="start")
  h2 Q3 in numbers
  .cols-3
    Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down") vs Q2
    Stat(value="€1.2M" label="Revenue" delta="+12%" v-step="2") Finance, Q3 report
    Stat(value="98.6%" label="Uptime" delta="0.0 pt" trend="flat" v-step="3") Status page

Slide(align="center")
  h2 Since the move to the platform
  Stat.text-lg(value="3×" label="faster from merge to production" style="--ar-stat-size: 4.4em")

Slide(style="--ar-stat-delta-place: top-end")
  h2 Cost
  .cols-3
    Stat(value="€84k" label="Cloud, a month" delta="−9%" good="down")
    Stat(value="€1.2M" label="Saved this year" delta="+€300k vs plan")
    Stat(value="31" label="Services moved")
```

- Every size in it is in `em`, of its own text (the text of the block it is in): it is one piece.
  A `.text-sm`, `.text-lg` or `.text-xl` on it makes all of it smaller or larger; `--ar-stat-size`
  in its `style` makes the figure alone larger (a hero figure, above), `--ar-stat-delta-size` the
  delta alone (`1.2`: a fifth larger than the label). `Slide(fit)` and the scales shrink it with
  the rest of what they are on.
- Stats side by side share their rows (CSS subgrid): in `.cols`, `.cols-2`, `.cols-3` and
  `.cols-4` (a Stat, or a block that holds a Stat alone, a `Card` or a `StatCard`), and in the
  options of a [`Compare`](#compare) (an option that is a Stat or a `StatCard`, or holds one alone), each row is
  as tall as its tallest part across them, so a label on two lines, or a delta or a caption one
  has and another has not, leaves the others level (and every card as tall as its neighbours).
  There the columns' rows have no gap between them: a row of Stats after the first is the gap
  apart by its own top margin (`--ar-gap-md`, or `.gap-sm`'s, `.gap-lg`'s). A block beside them
  that is not a Stat (a card of text) spans the same six rows; when it is taller, the last row
  grows, and the Stat's parts stay together at its top. The `grid` layout's
  blocks do not share them, nor a `.row`, which centres its children top to bottom: use `.cols`.
  Alone in the body of a `Slide(align="center")`, it is as wide as its content, in the middle.
- A figure is one line. One with no space in it (`"€14.3M"`) cannot wrap: wider than its column,
  it is cut at the column's edge, and the overflow warning says so; one with a space
  (`"1 234 567"`) would wrap, and the layout lint says so (`[arao] layout: … wraps onto 2 lines`).
  Three in a row hold figures of six characters (`"€12.4M"`, `"99.95%"`), four (`.cols-4`) of
  five (`"98.6%"`, `"€1.2M"`); four `StatCard`s leave less room: `.cols-4.text-sm` makes the four
  a size smaller, and they hold five again. Longer: `Slide(fit)`, a unit (`value="12.4" unit="M"`),
  or fewer columns.
- The mark is decorative (`aria-hidden`, no text in the PDF): the delta's sign says the trend.
  In development, a `trend` whose delta has no sign, or one that contradicts its sign (`up` or
  `down` against the other sign, `flat` against a `+` or a `−`), warns, as do a `trend` or a
  `good` it does not know; a delta with no sign under `trend="flat"` (`"0.0 pt"`) is fine.
  The colour says better or worse to those who see it; the label and the sign say what changed
  and how, in text. A hyphen starting the value or the delta, before a figure or a currency sign,
  is drawn as a minus sign (`-42` shows `−42`, `-€3` `−€3`); before a word (`-n/a`) it stays a
  hyphen, and is no sign.
- In its text the figure and its unit are one word (`120ms`), as in `value="120ms"`: a unit a
  listener should hear as a word (`users`, `days`) reads better in the label.
- It is drawn the same on any slide: on a `section`, its green or red may not read on its
  background; set `--ar-stat-good-color` and `--ar-stat-bad-color` for `.layout-section` there (the
  sign and the mark still say which way it went).
- Its parts are `div`s, never a heading: a Stat never names its slide (start the slide with its
  `h2`), and a layout's rule for the paragraphs of its blocks (a block of `grid`'s `p`) does not
  restyle it. A figure that is the whole slide, with a line under it, is a
  [`Statement`](#statement).
- No count-up, no animation: `v-step` on it reveals it like any block (`Stat(v-step="2")`).
- Its tokens: [Stat](theme-tokens.md#stat).

## StatCard

A key figure on a card: a [`Card`](#card) with a [`Stat`](#stat) in it, in one tag, the same as
writing the two (`Card: Stat(…)`). It takes a Stat's props (`value`, `unit`, `label`, `delta`,
`trend`, `good`) and its default slot, the caption, and passes them to the Stat it holds;
and a card's, `tone` and `look`, which it passes to its card. It has no slot of its own: a
pinned [`Badge`](#badge) written in its caption sits on the card's edge, as in any surface.

Its root is the card, so the classes written on it are the card's, as
on any card: a rule (`StatCard.rule-start`, `rule-top`), `elevated`. It is a surface, raised as
every card is ([Elevation](#utility-classes)): `--ar-card-elevation`, else `--ar-elevation`;
`none` on it or around it lays it flat. A `Stat` takes no rule: a rule on a key figure is its
`StatCard`'s. Its look is the card's alone; its padding is `--ar-stat-card-pad-y` and `-x` (`.75em`
and `.85em`, narrower than a card's: a figure in a third of the row fits), and
`style="--ar-card-pad-y: 1em"` on it still
sets its own. A token in its `style` reaches the Stat in it
(`style="--ar-stat-delta-place: top-end"`). Its corners are a card's (inside another card, the
corners left inside it).

```pug
Slide
  h2 Cost
  .cols-2
    StatCard(value="€84k" label="Cloud, a month" delta="−9%" good="down")
    StatCard.rule-start(value="64" unit="%" label="Gross margin" delta="+3 pt")
    StatCard(value="31" label="Services moved" delta="+12" look="outlined") Since March
    StatCard(value="98.6%" label="Uptime" tone="success")
      Badge(tone="success" look="solid" pin) SLA met
```

- Side by side, in columns or in a [`Compare`](#compare), its Stat shares its rows with its neighbours' (above),
  and every card is as tall as its neighbours.
- Straight in the body of a `Slide(align="center")`, it is as wide as its content, in the middle.
- Its tokens: `--ar-stat-card-pad-y` and `-x` ([Stat](theme-tokens.md#stat)) and a card's
  ([Cards and badges](theme-tokens.md#cards-and-badges)).

## Compare

Options to choose between, side by side: build or buy, A, B or C, a before and an after. It holds
two to four `CompareOption`s, one column each, of equal width and as tall as the tallest, from
the top, a faint line between two; with three or more written (revealed or not), their text a
step smaller. Guide: [Options side by side](../guide/composition.md#options-side-by-side).

| Prop | Type | Default | |
|---|---|---|---|
| `marker` | String | none | a sign between two options, in a disc of one size, centred on the gap and on the row of options whatever their heights: short words on one line, never wrapped (`vs`, `or`: two or three letters); an arrow (`→`, `←`, `↔`, `↑`, `↓`, `↕`, `↗`, `↘`, `↙`, `↖`, their double and long forms `⇒`, `⟶`…, or typed `->`, `=>`, `<->`) is drawn as an icon (in CSS, never the font's), one per direction, for a before and an after. `none`, or empty: no sign |
| `divider` | Boolean | `true` | the faint line between two options; `:divider="false"` for none |

### CompareOption

An option, written inside a `Compare`: what it is, as anywhere. Its name is the `h3` it starts
with (after a `Badge` or two and a `.kicker`, if any: a kicker a line over it); an `h4` in it is
a small heading of its own, a label, as a table's header (`h4 Pros` before its `ul.pros`); then
its text, its lists (`ul.pros`, `ul.cons`: [Pros and cons](#utility-classes)), a table, a `Card`,
a `StatCard`, a `Callout`. A block with `.bottom` in it sits at its bottom (a price under the
text, level with the others'). No props: one element, a `div`; the classes, the `style` and the
`v-step` written on it go on it. Outside a `Compare` it warns in development, and is a plain
block.

```pug
Compare(marker="vs")
  CompareOption
    Card
      h3 Build
      ul.cons(aria-label="Cons")
        li Six months to a first release
  CompareOption(v-step="2")
    Card(tone="accent")
      Badge(tone="accent" pin) Recommended
      h3 Buy
      ul.pros(aria-label="Pros")
        li Live next quarter
```

- Its content is centred across (a list a block in the middle, its items at their start; a table
  and a card in their own alignment); `--ar-compare-align: start` puts it at its start, on the
  `Compare` or on one option (`CompareOption(style="--ar-compare-align: start")`).
- Compare draws no box: an option that wants one holds a card. A card (a `StatCard`) or a
  `Callout` that is all an option holds is as tall as the option, so the boxes of a row are as
  tall as each other, and a card's content is laid out as an option's (its name, its labels, its
  lists). The option to pick is said by what is in it, as anywhere: a `Card(tone="accent")`, a
  `Badge(tone="accent")` over its name, a `Badge(pin)` on a card's edge. The words are the deck's.
- Options that are a `Stat` or a `StatCard`, or hold one alone (a card with a Stat in it), share
  their rows: their figures on one line, their labels on the next, then their deltas and their
  captions, so a part one has and another has not leaves the rest level. An option beside them
  that is no Stat, taller, makes the last row taller: a Stat's parts stay together at its top.
- `v-step` on an option reveals it, and the marker and the line before it with it: they stand
  between two options shown, so revealing out of order (the third before the second) shows no
  sign beside an empty column. An option with `v-step.collapse` takes no column until it shows.
- Its options are as wide as each other, one column each. Its gap, its line and the marker's
  colours are tokens: `--ar-compare-gap` (a length), `--ar-compare-divider`, `--ar-compare-marker-*`
  ([Compare](theme-tokens.md#compare)). Over a `Background` picture, the ring that parts the
  marker from the line (`--ar-compare-marker-ring-color`, the slide's background by default) is a
  patch of that colour: give it a colour of the picture, or `transparent`.
- A screen reader reads the options in order, and the marker's sign before the option it stands
  beside ("vs"; the drawn arrow has no text).
- It is drawn left to right, the marker and the line on an option's left edge. Its sizes are in
  `em` of its text and from the theme's tokens: `Slide(fit)` and the scales shrink it whole. The
  same on any slide; `Slide(align="start")` centres it under the title.

## Callout

A boxed note that stands out from the body: a tip, a warning, the point to remember, a decision.
A block, in any slide: after a list in the body, inside a side of `split` or a block of `grid`
(or as one), in columns (`.cols`, `.cols-3`), in a card, alone in a centred slide
(`Slide(align="center")`: as wide as its text, in the middle). Its content is the default slot: a
sentence, paragraphs, a list, a `Snippet`.

| Prop | Type | Default | |
|---|---|---|---|
| `type` | String | `note` | `note`, `tip`, `important`, `warning` or `caution` (GitHub's alerts): its tone (below), its icon and the word a screen reader says first. Another value warns in development (once) and draws a note |
| `tone` | String | its type's | its colour, by name, instead of its type's: one of the palette's, `neutral`, `accent`, `info`, `success`, `warning`, `danger` or `important` ([Palette](theme-tokens.md#palette)). Never a colour: a colour of your own is a class of the deck's setting `--ar-callout-color` (below). Another value warns in development (once) and keeps its type's |
| `title` | String | none | a line over its content, bold, in its colour. None by default: the slide says it in its own words and language (`title="Watch out"`, `title="Decision"`) |
| `icon` | String | the type's | an `Icon` name instead of the type's (`icon="lucide:rocket"`, written out like any icon name), or `none` for no icon |

| Type | For | Icon | Tone (its colour) |
|---|---|---|---|
| `note` | something to know, beside the point | `lucide:info` | `neutral`, the muted grey (`--ar-muted-color`) |
| `tip` | a better way to do it | `lucide:lightbulb` | `info`, a blue (`--ar-info-color`) |
| `important` | the one thing to remember: the takeaway, a decision | `lucide:key-round` | `important`, a violet (`--ar-important-color`) |
| `warning` | a risk, a pitfall | `lucide:alert-triangle` | `warning`, an amber (`--ar-warning-color`) |
| `caution` | what breaks, or cannot be undone | `lucide:alert-octagon` | `danger`, a red (`--ar-danger-color`) |

A type it does not know warns and draws a note. Its `tone` changes its colour alone: its icon and
its word stay its type's (`Callout(type="tip" tone="success")` is a tip, in green).

It has one look: the box filled with its colour mixed into the theme's background (18 % of it, an
opaque fill, no edge), its title and its icon in its colour, its text in the theme's text colour;
its icon on its first line, centred on its capitals (its title's; its text's, with none:
`--ar-callout-icon-align: center` puts it in the middle of its content), raised above the
slide as a card is, a surface, a shadow under it ([Elevation](#utility-classes):
`--ar-callout-elevation`, else `--ar-elevation`; `none` on it or around it lays it flat). No
rule by default: `rule-start` (or `rule`, or another side) draws one in its colour
(a tone class, `.rule-danger`…, else `--ar-rule-color`, where set) inside its rounded corners
([Rules](#utility-classes)).

```pug
Slide
  h2 Why one platform
  ul
    li Twelve teams, twelve ways to deploy
    li Onboarding took three weeks
  Callout(type="important" title="Takeaway" v-step="2") One starter, one version, one way to ship.
Slide(align="center")
  h2 The decision
  Callout(type="important" title="Decision") We move to Postgres in Q3.
Slide
  h2 Before you call it
  .cols.grow.middle(style="--ar-cols: 3fr 2fr")
    Snippet(file="Hello.java")
    .stack.gap-sm
      Callout(type="tip") Run it with #[code java Hello.java].
      Callout.rule-start(type="warning" title="Watch out") The class name must match the file's.
Slide
  h2 Shipped
  .cols
    Callout(type="tip" tone="success" title="Green") A tip, in the success tone.
    Callout.brand(icon="lucide:palette" title="Ours") In the brand's own colour.
```

```css
/* the deck's: a colour of its own, for the Callouts that have the class */
.brand { --ar-callout-color: #0b7285; }
```

- **Accessible.** Its colour and its icon are not all it says: its first child is its type's word
  ("Warning:", "Important:"; left out when its title already says it, below), visually hidden, so a screen reader says it before the title and the
  text; the PDF's text has it too. The icon is decorative (`aria-hidden`). The title is a `div`,
  not a heading: a `Callout` never names its slide (the slide's first heading does).
- **The word's language** is the engine's, not the deck's: the
  [interface language](../guide/presenting.md#interface-language), the one the controls are in,
  with its `lang`. It is the language of the browser that shows the deck, and in a PDF from
  `arao export`, of the machine that exported it. A deck written in Spanish, read by a screen
  reader in an English browser, says "Warning:" before its Spanish title, and the same deck
  exported on a German machine has "Warnung:" in its PDF's text.
- **A title that starts with the word** says it already: `title="Warning"`, `title="warning: the
  quota"` (any case; the word alone, not "Warnings") leave the hidden word out, so it is not read
  twice. Only in the interface language: a title in the deck's own language that means the same
  ("Advertencia" in an English browser) is not recognised, and the word is said before it.
- **Its colour** is one token, `--ar-callout-color` ([Callout tokens](theme-tokens.md#callout)):
  unset, its tone's, a colour of the palette ([Palette](theme-tokens.md#palette)), the ones a
  badge's tones use too, which a theme may adjust. A colour of your own is a class setting it
  (`.brand { --ar-callout-color: #0b7285 }`, then `Callout.brand`), never a prop. Its fill is
  opaque and its text the theme's, so it is drawn the same on any slide: on a `section` and over a
  picture it is the box it is elsewhere.
- **Its size** is its text's: everything in it is in `em` (its icon is 1.1em wide and a line
  tall), so `Slide(fit)` and the scales shrink it with the rest, and a `.text-*` class on it (or on
  columns of them) makes it smaller or larger.
- **In a layout.** Its box (padding, corners, fill, shadow) is its own, whatever the layout does
  to its blocks: as a block of `grid` or a side of `split` it keeps its look, and is as tall as
  the block or the side. As a cell of `.cols`, `.cols-3`, `.rows` or a `.row` it has no margin
  (the gap spaces it), so it is as tall as the cells beside it: a `Callout` beside cards in
  `.cols-3` is as tall as they are. Inside a `div` side it is as tall as its content. As the
  right-hand side of `split` it starts at its column, and `divider` draws no line beside it (its
  box's edge is the line); inside a `div` side, the divider is drawn as on any side. A `p` inside
  one in a block of `grid` is that block's caption, small and muted, as any `p` there: write its
  text without a `p`, or put the callouts in `.cols-3`.
- **In a card** its corners are the corners left inside the card (never larger than its own, the
  middle radius step), and what is rounded inside it (a table, a card) takes the corners left
  inside the `Callout` the same way.
- **A `Snippet` in it** takes its natural height and the callout's width, its code at the theme's
  size, smaller when its longest line would not fit (`fit` makes the window hug the code). In
  `Slide(align="center")`, where a `Callout` is as wide as its text, one with a `Snippet` in it takes the
  body's width instead (a `Snippet` has no width of its own to give it), the window in the middle
  of it, up to `--ar-code-width`.
- `v-step` reveals it like any element, `v-step.collapse` too.
- **Its icons** are `lucide` names every published `@iconify-json/lucide` has, but `key-round`
  (the `important` type's), there since 1.1.97 (June 2023). A set is looked up in the project first
  ([Icons](../guide/icons.md)): a project that installs an older one of its own gets a dashed
  placeholder for that icon, and a build warning; update it, or remove it (Arao ships a current
  one).
- Its classes (`ar-callout`…) are its own, internal, and may change: change its look through its
  tokens ([Callout tokens](theme-tokens.md#callout)), its colour through `--ar-callout-color`.

## Quote

A quotation, big, bold and centred between its marks, its author under it, small and muted after
a dash. A block, in any slide; a quote that is the slide is a centred slide with a `Quote` in it.
Its default slot is the quote's words (a sentence, or a `p` or two; or blocks, a list, a heading,
code, an `Img`: below).

| Prop | Type | Default | |
|---|---|---|---|
| `author` | String | none | who said it, under the quote |
| `mark` | String | `“` | the mark that opens it, in the accent (`mark="«"`); the one that closes it is its pair (`”` for `“`, `»` for `«`, `“` for `„`; a mark with no pair, itself); `none`, or empty, for none |

Slots:
- `#author`: the author when it is more than a line of text: an [`Avatar`](#avatar), inline or
  stacked (its picture, its name and its role), or markup (a link, a `span` around a role). Given
  with the `author` prop, it wins. One that writes nothing (blank text, or only a `v-if` that is
  off) is none: the `author` prop is the author then, as an `Img`'s `#caption`.

```pug
Slide(align="center")
  Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.
Slide(align="center")
  Quote Simplicity is prerequisite for reliability.
    template(#author)
      Avatar(inline name="Edsger W. Dijkstra" role="Computer scientist")
```

- A `figure` in a block: the quote a `blockquote`, its author the `figcaption` (the prop's text
  or the template's), so a screen reader reads the quote and then who said it. The marks are
  drawn (`aria-hidden`): a screen reader reads the words alone. An `Avatar` as the author has no
  dash before it, and stands a little further from the quote.
- The block or the slide it is in places its box, as wide as its content: in the middle in a
  centred slide, at the start elsewhere (a side of `split`). Inside it, its lines, its marks and
  its author are where its tokens put them. The quote is at most 24 `em` of its own text wide.
- Its look is tokens, not props: where its lines and its author align, where its marks sit, both
  marks or the opening one, their size and their colour, the words' weight
  ([Quote, Statement](theme-tokens.md#quote-statement)). The default is a keynote's quote:
  centred and bold, both marks set in the words, in the accent; it reads best for a line or two.
  Two other looks are sets of those tokens, to paste in a theme, at the project's `:root` (every
  quote) or in one `Quote`'s `style`:

| Look | Its tokens |
|---|---|
| Keynote, the default | none to set |
| Hanging: the opening mark outside the first line, every line from one edge; for a longer quote | `--ar-quote-mark-place: hang; --ar-quote-marks: open; --ar-quote-align: start; --ar-quote-author-align: start; --ar-quote-weight: 400` |
| Watermark: one giant faint mark behind the first line | `--ar-quote-mark-place: behind; --ar-quote-marks: open; --ar-quote-weight: 600` |

```css
:root {                                   /* every quote of the project, hanging */
  --ar-quote-mark-place: hang;
  --ar-quote-marks: open;
  --ar-quote-align: start;
  --ar-quote-author-align: start;
  --ar-quote-weight: 400;
}
```

```pug
//- one quote, a watermark
Quote(author="Edsger W. Dijkstra" style="--ar-quote-mark-place: behind; --ar-quote-marks: open; --ar-quote-weight: 600")
  | Simplicity is prerequisite for reliability.
```

- Each token is one axis, so any mix is a look: the hanging look's marks in the text's colour
  (`--ar-quote-mark-color: currentColor`), the keynote's words at 400, both marks above.
  The keywords are read by container style queries: any other word, or a browser without them,
  draws the default. A word a `Quote` does not take is a modifier warning (`[arao] modifier: …`,
  in development, at the end of the export and in `check-deck`; `--strict-layout` fails on it),
  wherever it is set and whenever (a class or a theme that sets it later is read then).
- Words that are more than text and paragraphs (a list, a heading, code, an `Img`: a block in
  them) have no line for a mark to open or close: their marks stand above and under them, as
  `above` draws them, whatever the place (`behind` stays a watermark, under the start of the
  first block and the end of the last). The first block keeps no room over it, the last none
  under it.
- `hang` keeps room at the quote's side for a mark of one character: a longer one
  (`mark="<<"`) reaches past the box, over what is beside it, and nothing warns unless the
  slide's edge cuts it off (below). Keep it to one character there, or make it smaller
  (`--ar-quote-mark-size`).
- Its size is a part of the title's token: `Slide(fit)` and the scales shrink it as they shrink
  the title. Its marks count where they are in the lines (inline, above) as its words do: a
  closing mark past the bottom is something that does not fit, and `Slide(fit)` shrinks for it.
  A mark that reaches past its own box (a tall `mark` under the last line) counts as far as it
  reaches. A mark hung out of the lines, or a watermark, is decoration: only what of it the
  slide's edge (or a box that clips) cuts off counts, one finding for each `Quote` cut, with
  what to do (room, a smaller mark). Either is overflow: `arao export --strict` fails on it.
- Its words are told apart by the tags of the slot's own children, not by how they are drawn: a
  `span` styled as a block still counts as text (its marks set around it in the lines), and a
  component written in a line that draws a `div` counts as a block (its marks above and under
  it). A mark under an element drawn turned or scaled inside the slide is measured as if it were
  not (its ink at the slide's scale): check that slide by eye.
- The blanks a template leaves at the two ends of the words (spaces, tabs, line breaks, as an HTML
  `<Quote>` on its own line has them) are taken off, so no space sits between a mark and its
  word; a space written on purpose (`&nbsp;`) stays.
- Its look before this one (a single large mark above the first line, the words at the theme's
  weight) is close to `--ar-quote-mark-place: above; --ar-quote-marks: open; --ar-quote-weight:
  400`, pasted where the look above is (`:root`, a theme, a `Quote`'s `style`). Close, not
  the same: the mark is .1em further from the words, the lines are evened out (`text-wrap:
  balance`) where they were filled one by one, two paragraphs are .4em apart where they were a
  slide's .6em, and 400 is the words' weight where it was the theme's body weight (400 in the
  built-in themes).

## Statement

One statement, huge: a figure (`90 %`) or a phrase to remember, in the accent, and what it means
under it, small and muted. A block, in any slide; a statement that is the slide is a centred
slide with a `Statement` in it.

| Prop | Type | Default | |
|---|---|---|---|
| `value` | String or Number | required | the figure or the phrase, as written (`"90 %"`, `"Nothing ships without a test."`; `:value="n"`) |

Its default slot is what explains it, under it: a few words, or a `p` or two; none, the value
alone.

```pug
Slide(align="center")
  Statement(value="90 %") of our releases ship on a Friday
```

- Its parts are `div`s, never a heading (as a `Stat`'s): a Statement never names its slide. Its
  slide's name in the jump menu is its first heading: an `h2` over it, or a visually hidden one
  (`h2.visually-hidden Releases`).
- It is always centred inside its box: the block or the slide it is in only places
  that box (in the middle in a centred slide, at the start elsewhere). It has no `align` prop. Its
  size is a part of the title's token (1.5x `--ar-title`): `Slide(fit)` and the scales shrink it
  as they shrink the title.
- A figure with its label, its change or its source is a [`Stat`](#stat).
- Its tokens: [Quote, Statement](theme-tokens.md#quote-statement).

## Avatar

A picture, a name and a line, for a person, a company or an organisation: a speaker, a team, a
row of partners, a quote's author, a contact. A block, in any slide: a layout places it (a block
of `grid`, a side of `split`), and a `.row` puts several side by side.

| Prop | Type | Default | |
|---|---|---|---|
| `file` | String | none | its picture, in the images folder, as an `Img`'s (`team/ana.jpg`); wins over `src` |
| `src` | String | none | its picture, any URL |
| `name` | String | none | who it is: its first line, and its initials where there is no picture |
| `role` | String | none | what they do, under the name, small and muted |
| `alt` | String | none | a picture alone, with no `name`: who it is, for a screen reader; `alt=""`: decoration (an `alt` of blanks alone, `alt=" "`, names no one, as none) |
| `inline` | Boolean | `false` | the text beside the picture; stacked, the picture over the text, by default |
| `logo` | Boolean | `false` | a company or an organisation: its logo whole, in a rounded tile half as wide again as it is tall |
| `tone` | `neutral`, `accent`, `info`, `success`, `warning`, `danger` | `neutral` | its initials' colour, one of the palette's six ([Palette](theme-tokens.md#palette)): the letters in `--ar-<tone>-color` (with a little of the text colour, for contrast) on its tint; `--ar-avatar-color` and `--ar-avatar-tint`, set, win over it |
| `initials` | String | the name's | its initials, where the name's first and last words do not give them (`Acme Inc.`: `initials="A"`; `initials="CNG"`) |

Its default slot is anything more, under the role and as it: a handle, a link, an email, a line
of a bio. A picture of it: [People and companies](../guide/composition.md#people-and-companies).

```pug
Slide(layout="split" layout-columns="3fr 2fr")
  h2 Scaling the edge without a rewrite
  p How we moved the risk checks of every payment to the edge.
  Avatar(file="speakers/ana.jpg" name="Ana García" role="Staff engineer" style="--ar-avatar-size: 6em") @anagarcia
Slide(align="center")
  h2 Questions? Talk to us
  .row
    Avatar(inline file="speakers/ana.jpg" name="Ana García" role="Staff engineer") ana@example.com
    Avatar(inline name="Luis Pardo" role="Site reliability") luis@example.com
Slide(align="center")
  h2 Thank you
  .row
    Avatar(file="team/ben.jpg" alt="Ben Okafor")
    Avatar(file="team/chen.jpg" alt="Chen Wei")
```

- Every part is optional: a picture with no name and no role is the picture alone (a row of faces,
  each named by its `alt`); a name with no picture is the name and its initials.
- Stacked, the picture is over the text and all of it centred; `inline`, the picture is at the
  start and the text beside it, aligned at the start. The Avatar's box is as wide as what it
  holds, placed by the text alignment around it, as a `Quote`'s: in the middle of a `grid`'s
  block or a centred slide, at the start elsewhere.
- No picture, or one that does not load: its initials in its place, the first letter of the
  name's first word and of its last one (`Ana de la Fuente`: AF; a letter is what a reader takes
  for one, an accented one or an emoji of several joined included), in the tone's colour on its
  tint, neutral by default; with no name and no `initials`, a silhouette. A missing file still
  warns in development, as an `Img`'s does, but draws no dashed box: the initials are there.
  While its picture loads, its initials stay, and the picture replaces them once it is in (the
  export waits for it, as for an `Img`).
- Its initials are the tone's colour with 15 % of the text colour around it: at 3:1 at least on
  their tile (large text: they are bold, 1.26em of the text around it) in every built-in theme
  and every tone, on the slide's own background at the default size. The tile is a see-through
  tint, so over a section background, a picture or a tinted surface, or at a smaller
  `--ar-avatar-size`, check the letters yourself. `--ar-avatar-color` and `--ar-avatar-tint`, set on it or around it, win over
  its `tone`, as given: `.brand { --ar-avatar-color: #0b7285 }` in the deck's CSS, `.brand` on
  a block of Avatars.
- `logo`: a company's or an organisation's picture is drawn whole (`contain`, never cropped),
  with a margin, in a tile on the tone's tint, as tall as a face and half as wide again (a
  wordmark in a square is a line of small print), its corners the middle radius step; with no
  picture, its initials in the same tile. A dark logo on a dark theme is the deck's to avoid: pick
  a theme it reads on, or a version of the logo that does.
- Its picture's name, for a screen reader: with a `name`, none: the picture is decoration
  (`aria-hidden`), and the name is read once, as text, beside it, not twice. With no name, `alt`
  names it (`role="img"`, photo or initials alike, so a photo that does not load still says who
  it is), and `alt=""` makes it decoration. With neither (or an `alt` of blanks alone), it is
  decoration too, and the picture lint warns, `[arao] picture: …`, once per slide, naming how
  many there are (a screen reader passes them by): in development, at the end of the export
  (`picture warnings`) and in the skill's `check-deck`; `arao export --strict-layout` fails on
  it. The `name` is always drawn.
- Its sizes are `em` of the text around it: the picture 3.5 times it, the name at its size, the
  role and the slot small. One Avatar of another size: `--ar-avatar-size` in its `style`. In a
  `Quote`, it is the author: its [`#author`](#quote) template.
- In development it warns about a `tone` it does not know, and draws it neutral.
- Its tokens: [Avatar](theme-tokens.md#avatar).

## Qr

A QR code: an address on a closing slide ("Scan for the slides"), any text. One SVG in module
units, crisp at any size and in the PDF, the same for the same value and tokens. Its content
props say what it says; everything it looks like is a token, and its look props are only the
shape tokens' defaults. A block, in any slide: the slide's layout places it
([A QR code](../guide/composition.md#a-qr-code)).

| Prop | Type | Default | |
|---|---|---|---|
| `value` | String | required | what the code says: an address, any text |
| `logo` | String | none | a logo on a plate in its centre: a file of the images folder (`logo.svg`) or a URL |
| `ecc` | `L`, `M`, `Q` or `H` | `M`; `Q` with a logo | the error correction (never under `Q` with a logo) |
| `label` | String | its value | its name for a screen reader |
| `module` | `rounded`, `square` or `dots` | `rounded` | the modules' shape: a default, `--ar-qr-module` wins |
| `eye-outer` | `rounded`, `square`, `circle`, `squircle`, `pill`, `leaf`, `drop` or `cut` | `rounded` | the eyes' outer part: a default, `--ar-qr-eye-outer` wins |
| `eye-inner` | `rounded`, `square`, `circle`, `squircle`, `leaf`, `drop`, `cut`, `sound` or `bars` | `rounded` | their inner part: a default, `--ar-qr-eye-inner` wins |

**Which wins.** Content props (`value`, `logo`, `ecc`, `label`) win: no token changes what the
code says. Look props (`module`, `eye-outer`, `eye-inner`) are defaults: a token set anywhere
(a theme, the deck's CSS, a block round the code, its `style`) wins over them, then the prop,
then `rounded`. A deck draws its codes in leaves with `Qr(eye-outer="leaf" eye-inner="leaf")`; a
conference's theme that sets `--ar-qr-eye-outer: square` still draws them square. A word that
names no shape falls back (a token's to the prop, a prop's to `rounded`), with a warning in
development. It has no placement prop: the slide's layout places it, as any block.

Its `#logo` template is a logo of any markup (an `Icon`), and wins over `logo`.

On a closing slide, beside the words: `split`, the words in its first side and the code in the
second, as wide as it is (`layout-columns="1fr auto"`).

```pug
Slide(layout="split" layout-columns="1fr auto")
  .middle
    h1 Thank you
    p Scan for the slides
  .middle
    Qr(value="https://example.com/talk" logo="logo.svg" style="--ar-qr-size: 15em")
```

- **Its tile is drawn only where it is needed or asked for**, from what is painted behind it (the
  blocks round it, a section's colour or gradient, a `Background`), not from the theme alone.
  Where a colour around it reads dark on all of that at 4.5:1 (a light theme's slide) it has none:
  the code sits on the slide, its quiet zone the slide's colour, its ink the text's. Anywhere
  else (a dark theme, a dark section, a gradient dark in parts, a picture, which no colour
  describes) its tile is the lighter of the theme's two colours and its ink the darker: a camera
  reads dark on light. A tile a token paints (`--ar-qr-bg-color`) close to what is behind it
  (white on a cream slide) gets a card's edge (`--ar-qr-border`, unset `--ar-card-border`), so
  it reads as a surface and not as a shadow.
- **Its look is tokens**, set once by a theme (`[data-theme="x"] .ar-qr { … }`) or the deck's
  CSS, and on one code by its `style` or a class of the deck's own: its size, its colours (unset,
  the ink is the one of the slide's text and background farther from the tile, the slide where
  it has none: so it is dark on light in every theme and on any tile a token sets; where neither
  is 3:1 from that tile, black or white), its quiet zone, the shapes of its modules and its eyes
  (words: `--ar-qr-module: dots`, `--ar-qr-eye-outer: circle`), and its logo's plate. There is no
  preset class: a look is a block of tokens to paste ([Looks to paste](theme-tokens.md#looks-to-paste)).
  Every token, with its default: [Qr](theme-tokens.md#qr).
- **A logo sits on a plate**, a shape of its own (`--ar-qr-logo-shape: rounded | circle | square`):
  every module within `--ar-qr-logo-gap` modules of it (1) is left out whole, so none is cut and
  none comes nearer it than the gap. It is unfilled and unedged unless `--ar-qr-logo-background`
  and `--ar-qr-logo-border` say, the picture inside it contained or covering it
  (`--ar-qr-logo-fit`, `--ar-qr-logo-padding`) and clipped to its shape. With a logo the error
  correction goes up to `Q` (`H` where it fits), and the version where the plate needs it: the
  plate is as large as the error correction pays for, unless `--ar-qr-logo-size` says. A size
  larger than that, or whose knock-out would reach a finder, the timing, the format, the version
  or the dark module, is never drawn: the plate is drawn as large as the error correction pays
  for, and the QR lint says so.
- **`.elevated`** puts it on a card's surface, raised: in a light theme a card's fill
  (`--ar-card-tint`, a tint of the ink), its edge and the shadow (`--ar-elevation`); in a dark
  theme its light tile, raised. Its tile's colour, corners and quiet zone are its own tokens. For
  a white tile in a dark theme: `Qr.elevated(style="--ar-qr-bg-color: #fff")`.
- **Over a picture, raise it on a tile of its own.** Over a `Background` picture it draws its
  light tile (no colour of a picture can be trusted). For a raised white one:
  `Qr.elevated(style="--ar-qr-bg-color: #fff")`, dark on light in every theme. A tile a token
  paints that lets the picture through (`transparent`, a see-through colour) cannot be measured:
  the lint says so.
- **Readability is linted** as the slide is made, as overflow and layout are, and again whenever
  the code or a token round it changes: too little contrast (every colour as painted: a
  see-through one over what is behind it, a gradient behind it as its stops and the colours
  between them, `currentColor` and a token's `var()` worked out on the code; blend modes,
  filters and what is positioned over the code are not worked out), a quiet zone under 4
  modules, modules under 4 px on the canvas, dots too small, bar-shaped eyes, a logo plate drawn
  smaller than asked, a value too long. In the console in development (`[arao] qr: …`), at the
  end of `arao export`, in the skill's `check-deck` (which also decodes every QR as drawn, with
  jsQR and paulmillr's `qr` if the project has them); `--strict-layout` fails on them.
- **A deck without one never fetches its code**: the encoder ([uqr](https://github.com/unjs/uqr),
  MIT) and the drawing are a chunk of their own (13 KB gzipped), fetched when a deck that has a QR
  starts; every deck carries only its placeholder and its CSS (about 1.5 KB gzipped). Until the
  chunk is in, the placeholder holds the code's box, busy (`data-ar-busy`): the export waits for it,
  and for each code until it is drawn and its logo is in, each by a name of its own (one that never
  comes is given up on alone).
- Its tokens, and looks to paste: [Qr](theme-tokens.md#qr).

## Addons

Components placed inside `Deck` but outside any `Slide`, drawn over every slide in canvas space
(absolute positioning, `z-index: 10`). They are copied onto every export page. They are imported
by the deck (`import { ProgressBar, SlideNumber } from 'araojs'`):

```pug
Deck
  ProgressBar(position="top")
  SlideNumber
```

| Addon | Props | What it draws |
|---|---|---|
| `ProgressBar` | `position`: `"bottom"` (default) or `"top"` | a full-width bar, `--ar-progress-height` tall (8 px), filled with `--ar-accent-color` by `progress` |
| `SlideNumber` | none | `n / total`, bottom right, 24 px, `--ar-muted-color`; on the line of the footer band, outside its content (with a footer, `{{ number }} / {{ total }}` in `#footer` puts the number inside it) |

Writing one of your own: [Extending](../guide/extending.md#writing-an-addon).
