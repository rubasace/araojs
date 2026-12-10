# Components

Every component a deck writes: their props, slots and rules. Sizes are canvas px (the canvas is
1920x1080 unless `Deck` says otherwise). Examples are Pug, the recommended form; the same props,
slots and directives work in an HTML template ([Pug or HTML](../guide/concepts.md#pug-or-html)).

Globally registered: `Deck`, `Slide`, `Background`, `Img`, `Icon`, `Snippet`, `Notes`, `Agenda`,
`Stat`, `StatCard`, `Callout`, and the directives `v-step` and `v-step-from` ([Directives](directives.md)). Imported
by hand from `'araojs'`: the [addons](#addons) (`ProgressBar`, `SlideNumber`, `BackgroundPattern`) and the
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
[Notes](#notes) · [Agenda](#agenda) · [Stat](#stat) · [StatCard](#statcard) · [Callout](#callout) · [Addons](#addons)

## Deck

The root of a deck: the canvas, the slides, the controls, the keyboard, the URL, the presenter
view and export mode. One per deck file (`src/decks/<Name>.vue`).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `themes` | Array of strings | every theme there is: `default`, then the project's theme sources' themes, source by source, then the [built-in ones](../guide/built-in-themes.md), alphabetical within each | the themes this deck can wear, in this order; the first is the one it opens in. Each is the name of a theme a theme source gives: `default` (the defaults) or another [built-in theme](../guide/built-in-themes.md), or a `[data-theme="<name>"]` rule in a CSS file of `src/themes` or of another folder or package in the plugin's `themes` option ([Themes](../guide/themes.md)); any other name warns once (`[arao]`) and is skipped (a list left empty is `['default']`). |
| `duration` | String or Number | none | the talk's length, for the presenter's countdown. `90` / `"90"` / `"7.5"` (minutes), `"45m"`, `"45min"`, `"1h30m"`, `"1h 30m"`, `"1h30"`, `"90s"`, `"45:00"` (m:ss), `"1:30:00"` (h:mm:ss). Anything else warns and shows no countdown; a length under 1 minute or over 24 hours warns and still counts. It is the default: the presenter can change it live, without editing the deck, and that change wins until it is reset ([Presenter view](../guide/presenting.md#presenter-view)). |
| `width` | Number | `1920` | canvas width in px |
| `height` | Number | `1080` | canvas height in px |
| `hideCursorAfter` | Number (ms) | `5000` | hide the mouse cursor after this long without movement; `0` never hides it |

Slots:
- default: the slides and the addons, in any order. Slide order is the order in the template
  (document order), even for slides mounted later by `v-if` or moved by a keyed `v-for`.
- `#footer`: the deck's footer, drawn at the bottom of every slide whose layout shows it (all but
  `cover` and `section`; the classes `no-footer` and `with-footer` decide on one slide:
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
Deck(:themes="['default', 'acme']" duration="45m")
  ProgressBar
  SlideNumber
  Slide
    h1 Hello
```

## Slide

One slide. Its one prop names its layout; the rest is CSS: its section carries the class
`layout-<name>`, and the layout's CSS arranges the slide's parts, which every slide finds the
same way: the header (its title), the body (the rest of the default slot), a zone per named
template and the deck's footer ([Zones](../guide/slides-and-layouts.md#zones-header-body-footer)).
The layout's tokens are attributes of the slide (below).

| Prop | Type | Default | Accepted values |
|---|---|---|---|
| `layout` | String (typed: `keyof SlideLayouts`) | `default` | a layout's name: the library's (below) or the project's (`src/layouts/<name>.css`: [A layout of your own](../guide/slides-and-layouts.md#a-layout-of-your-own)). Any other name works as `default`, with the class `layout-<name>` for a theme or a deck to style. In a type-checked template only the layouts there are pass: the library's, and the project's, which the Vite plugin declares ([Layouts in the editor](../guide/slides-and-layouts.md#layouts-in-the-editor)) |

The layout's parameters: each token of its own the layout's CSS reads, `--ar-layout-<layout>-<thing>`,
is an attribute `<thing>` of its slides (kebab-case or camelCase), a string set as that token on
the slide, verbatim, instead of an attribute of its section: `Slide(layout="image-right"
columns="3fr 2fr")` is `--ar-layout-image-right-columns: 3fr 2fr`. The library's are in
[Theme tokens](theme-tokens.md#layouts) (`columns`, `gap`, `divider`, `cards`, `size`, `align`,
`title-size`…: `npx arao layouts` lists them by layout); a project layout's are its own file's. In a type-checked template a
slide takes its layout's, no other's ([Layout parameters](../guide/slides-and-layouts.md#layout-parameters)).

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
`h1`/`h2`/`h3` (outside its background and the footer).

A class or a style on a `Slide` goes on its section, so CSS sets anything for one slide: a colour
or a gradient (`style="background: …"`: [Backgrounds](../guide/images-and-backgrounds.md#a-colour-or-a-gradient-css)),
any token (`style="--ar-title-size: 80px"`; a layout's parameter, given as an attribute too,
wins over the same token there), and the classes the engine knows:

| Class | Effect |
|---|---|
| `.top` | the body from the top (the default, unless the theme's `--ar-body-align` says otherwise) |
| `.center` | the body centred both ways, its text (the title's too) centred |
| `.bottom` | the body at the bottom |
| `.no-footer` | no deck footer on this slide, whatever its layout says |
| `.with-footer` | the deck footer on this slide, whatever its layout says |
| `.fit` | its body shrunk just enough to fit when it overflows, down to 60% of its size: its text and everything inside with it ([When it does not fit](../guide/composition.md#when-it-does-not-fit)) |
| `.scale-90`, `.scale-80`, `.scale-70` | its body at 90, 80, 70% of its size, everything inside with its text |

What a slide shows is measured: in development, a slide on screen whose content does not fit (cut
off at the bottom, under the footer, wider than its box) gets a console warning, and `arao export`
lists the slides that overflow at the end of its run
([When it does not fit](../guide/composition.md#when-it-does-not-fit)). `.fit` and the scales set
the body's font-size from the slide's: a font-size a layout of your own sets on `.ar-body` gives
way to them (set it on the slide instead).

Attributes the engine reads on any element inside a slide:

| Attribute | Effect |
|---|---|
| `data-ar-bleed` | the element is meant to reach past its box (a picture pulled out to the slide's edge with negative margins): the overflow check skips it and what is inside it |
| `data-ar-busy` | the element is still loading: the export waits for it before taking the page, and the overflow check before measuring ([Late content](../guide/export.md#late-content)) |

### Layouts

Each is one CSS file of the library (its `layouts/` folder), whose doc block says what it is for,
how to use it, its zones and its parameters (`npx arao layouts` prints it, the editor shows it on
hover); its tokens, with their defaults, are in [Theme tokens](theme-tokens.md#layouts). A project
file of the same name replaces it.

| Layout | What it does | Slots |
|---|---|---|
| `default` | the header, then the body filling the rest, inside the slide's padding; the body from the top (`--ar-body-align`); the footer shown | default, `#title` |
| `cover` | the header and the body as one group, centred vertically, left-aligned; its title (an `h1`) at 1.25x `--ar-title`, in the text colour; a `.bar` element draws a short bar in the accent; no footer | default, `#title` |
| `section` | everything centred both ways, on `--ar-accent` in `--ar-accent-fg` (the title, its subtitle, the footer, an [`Agenda`](#agenda) and a table's marks and highlight too; `.muted` text that colour at 85 %; cards and badges in that colour where they would be in the accent); its title (an `h1`) at 1.4x `--ar-title`; no footer | default, `#title` |
| `split` | the header across the top, then the body's two children side by side, its two sides, filling the rest; a side may start with an `h3` (after a badge or two, or a `.kicker`), its heading (`columns="2fr 1fr"`, `gap`, `divider="2px solid …"`; default `1fr 1fr`, no divider) | default, `#title` |
| `grid` | each child of the body a block (a leading `Icon`/`Img`/`img`/`svg` at one size, an `h3`, a muted `p`), in rows balanced by their count (1-3 in a row, 4: 2+2, 5: 3+2, 6: 3+3, 7: 4+3, 8: 4+4, 9: 3+3+3, 10: 5+5, 11: 4+4+3, 12: 4x3, 13 and more at `max-columns`), the last one centred; the more blocks, the smaller their pictures, padding, gap and text (from 9, 11, 12 and 16 blocks), so that up to 20 fit, each a title and a one-line description; a block's parts found at any depth in it (`columns`, `rows`, `max-columns`, `gap`, `align`, `cards`, `icon-size`, `text-size`) | default, `#title` |
| `compare` | each child of the body an option, the `h3` it starts with (after a `.badge` and a `.kicker`, if any) its name, side by side in a column each, as tall as the tallest, from the top (with three or more written, revealed or not, their text a step smaller); its content centred across (a list a block in the middle, its items at their start; a table or a card in its own alignment), `align="start"` at its start (one option: `style="--ar-layout-compare-align: start"`); the one to pick said by what is in it, as anywhere (a `.card.accent` as the option, a `span.badge.accent` over its name, in its flow, or a `.badge.pin` on a card's edge): compare draws no mark of its own; an `h4` in an option a small heading; options that are `Stat`s share their rows; drawn left to right (`look`: `panels`, each on a surface, by default, or `columns`, plain with a line between them; `marker`, a sign in a disc of one size, centred on the gap and on the row of options, between two options shown, a CSS string, quotes written: `'vs'`, `'→'` an arrow; `columns`, `gap` (a length), `divider`, `accent`, `accent-fg`, `backdrop`, the marker's disc, its sign and its ring) | default, `#title` |
| `quote` | a `blockquote` opened by a big mark, and its `cite` (small, muted), in the middle; also two `p` (`size`, `mark`, `mark-color`, `align`); the footer shown | default, `#title` |
| `statement` | its title (an `h2`) huge in the accent, the rest small under it, in the middle; also a `p` first (`size`, `color`, `align`) | default, `#title` |
| `overlay` | for a slide with a `Background`: the title and the text, in `--ar-on-image` (white by default), in one of nine places (`position`: `top-left`, `top`, `top-right`, `left`, `center`, `right`, `bottom-left` by default, `bottom`, `bottom-right`), their lines aligned to that side, over a scrim (`--ar-scrim`, black by default) that darkens the picture from there (`scrim`: `0` to `1`, default `.6`; `color`); on Firefox < 151 and Safari < 18 every position falls back to the bottom left | default, `#title` |
| `caption` | a `figure`: its `Img` as big as the space allows, whole, its `figcaption` small and centred under it; also an `Img` followed by a `p` (`caption-size`, `caption-align`) | default, `#title` |
| `image-left` / `image-right` | `#image` fills its side, full height and edge to edge (no padding); the other side is the text, padded like any slide: the header at the height of every other slide's title, then the body. The footer stays, over the picture. Widths: `columns="3fr 2fr"` (`--ar-layout-image-left-columns` / `--ar-layout-image-right-columns`), left to right (default `1fr 1fr`) | default (the text side), `#title`, `#image` |

- A zone keeps its width: wider content is clipped at the zone's edge. Heights do not clip.
- In the page, zones come after the header and the body, in the order written, whatever side the
  layout draws them on: in `image-left` the text is read before the picture.
- In `#image`, an `Img` (and an `img` or a `video`) covers the zone (`fit="contain"` still
  wins); any other element fills it.
- Content styles from `Slide.vue`'s CSS: the title (`.ar-title`), whatever its tag, is 0.6x
  `--ar-title` in `--ar-accent` and its subtitle (`.ar-subtitle`) 0.45x in `--ar-muted`, unless
  the `--ar-title-*` / `--ar-subtitle-*` tokens or the layout say otherwise; in the body, `h1` is
  `--ar-title`, `h2` 0.6x `--ar-title` in `--ar-accent`; `p` has a bottom margin of 0.6em; lists and tables: [Lists and tables](../guide/slides-and-layouts.md#lists-and-tables).

How the zones, lists and tables of a slide work, and how to write a layout: [Slides and layouts](../guide/slides-and-layouts.md).

## Background

A slide's background: anywhere inside a `Slide`, it draws behind all of the slide's content,
edge to edge, instead of the theme's default background, and never catches the pointer. Its
content, without `src`, is the background instead (a video, an `svg`, a gradient `div`): each
element of it covers the slide, stacked in order.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `src` | String | — | a URL (it starts with a scheme or `/`: `https://…`, `/from-public.jpg`, served under Vite's `base`), else a file of the images folder (`city.jpg`, `team/ana.png`); a missing file shows its name in a dashed box and warns |
| `opacity` | Number or String | `1` | `0`..`1`, of all of it, over the slide's colour |
| `blur` | Number or String | `0` | px (`4` or `"4px"`), of all of it |
| `position` | String | `center` | CSS `object-position` of its pictures and videos, e.g. `"center 30%"` |
| `fit` | String | `cover` | `cover` or `contain`, for its pictures and videos |

- Slot: default, the background when there is no `src`.
- `v-step` works on it (`Background(v-step="2")`), around it and inside it.
- A class or a style on it goes on what it draws (scoped styles of the deck included). Several stack in the order they are drawn.
  Headings in it are not the slide's title. Outside a `Slide` it warns and draws nothing.

```pug
Slide
  Background(src="city.jpg" opacity="0.25" position="center 30%")
  h2 Built for the city
```

How backgrounds work, and a colour or a gradient on one slide: [Images and backgrounds](../guide/images-and-backgrounds.md#backgrounds).

## Utility classes

A small set of classes a deck writes on an element of a slide, every value a theme token, so a
theme restyles them. They arrange and mark what is inside a block (the body, a side of `split`,
a block of `grid`, a zone); a slide's structure is its layout's: when columns or rows are the
whole slide, write `split` or `grid` ([Composition](../guide/composition.md)). `npx arao layouts`
lists them, after the layouts, from their stylesheet's own docs (`src/styles/utilities.css` in the
package).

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

**Cards**: a surface for one block ([Cards and badges](../guide/composition.md#cards-and-badges)).
A `.card` goes where a block goes: straight in columns (as tall as its row), in a `.stack` or a
`.row`, as a side of `split` (its `divider` gives way to it), as a block of `grid`, in a zone. Its
content is a column, its first heading straight in it the card's own (bold, 1.15 times its text,
in its text colour, whatever its tag; in a `.card.row` or the first `.row` in it, the first in
the text beside the icon; not one further in), an `Icon` first in it in the accent. On a
`section` its accent is the section's text colour (`--ar-card-accent`, set by the layout). Its
box is the look, so `!important` as the classes' sizes and colours are: its padding, edge, fill,
corners and shadow win over a layout's rules for its blocks (grid's padding and `cards`, split's
divider), and it has no side margin; change them through its tokens
(`.card(style="--ar-card-pad: .6em")`). The heading and the text of a side of `split` or a block
of `grid` stay the layout's. One look, `.elevated` with any of them or alone, and `.accent` with
any:

| Class | Effect |
|---|---|
| `.card` | padded (`--ar-card-pad`), rounded (`--ar-card-radius`: the large radius step; inside another card, a `Callout` or a compare panel, the corners left inside it), its content a column; `flat` unless a variant says |
| `.flat` | on a card: a faint fill of its text colour (`--ar-card-bg`), no edge: the look of a card with no variant, kept whatever the default becomes |
| `.outlined` | on a card: an edge (`--ar-card-border`), no fill |
| `.elevated` | on a card: raised, a shadow under it ([Elevation and rules](#elevation-and-rules)); its fill, its edge and its corners as without it |
| `.accent` | on a card: the one that stands out: an edge (`--ar-card-accent-border`) and its heading in the card's accent (`--ar-card-accent`), and on a flat card a fill of it (`--ar-card-accent-bg`); its text keeps its colour |

**Badges**: a small label on a pill, in a heading, in text, in a table's cell, or straight in a
card (there as wide as its words, at the start). Text set smaller than the text around it
(`--ar-badge-size`: of a heading's size in a heading) and bold; read as written, by a screen reader
and in the PDF's text, and part of the heading it is in.

| Class | Effect |
|---|---|
| `.badge` | a pill (`--ar-badge-pad`, `--ar-badge-radius`: the pill radius step, round wherever it is), its words in its middle whatever the font (its line trimmed to their capitals, from their top to the baseline; a descender hangs into the padding); flat, unless a theme gives it depth (`--ar-badge-shade` over its fill, `--ar-badge-shadow`, `--ar-badge-edge`; an outlined badge stays flat); `.muted` makes it quieter, `.upper` sets it in capitals |

A badge has a tone and a style, one of each. Its tone is its colour, its text's and its tint's:

| Class | Tone |
|---|---|
| `.neutral` | its text colour: the tone of a badge with none, kept whatever the default becomes |
| `.accent` | the accent (`--ar-badge-accent`; on a section, its text colour) |
| `.success`, `.warning`, `.danger` | a status: `--ar-success`, `--ar-warning`, `--ar-danger` |

| Class | Style |
|---|---|
| (none) | soft: its words in its tone, on a tint of it (`--ar-badge-tint`) |
| `.solid` | on its tone, its words the slide's background (an accent one: `--ar-badge-accent-color`) |
| `.outlined` | an edge and its words in its tone, no fill |
| `.dot` | with any: a status dot before its words, in its tone (on a solid one, in its words' colour) |

A badge first in a `.card` can sit on the card's edge, the "Most popular" tab: `.pin` on it takes
it out of the card's flow, raised (`--ar-badge-pin-shadow`), opaque (its tint over the slide's
background). It takes no room in the card: what is in the card stays where it is without it,
wherever it is pinned. On an edge, half of it lies in the card's padding, clear of the card's
first and last line; pinned further in (a `--ar-badge-pin-y` between 0 and 1), it covers what is
there. Where on the edge is the theme's (`--ar-badge-pin-x`, `--ar-badge-pin-y`, nudged by
`--ar-badge-pin-dx` and `--ar-badge-pin-dy`: [Theme tokens](theme-tokens.md#cards-and-badges)), or
a class on the badge; a value of your own goes in the card's `style`. `--ar-elevation: off` lays it
flat. The card that holds it does not clip at its sides as a column's child otherwise does
(Safari clips a rounded box on both axes where one is asked, which would cut the badge's outer
half): what is wider in that card than the card shows past its edge.

| Class | Effect |
|---|---|
| `.pin` | on a badge first in a card: on the card's edge, raised, where the theme says (by default the middle of its top edge) |
| `.pin-start`, `.pin-center`, `.pin-end` | on a pinned badge: at the start of the card's content, in the middle, at its end |
| `.pin-top`, `.pin-bottom` | on a pinned badge: on the card's top edge, on its bottom edge |

```pug
.cols-3
  .card
    h3 Starter
    p One deck, a PDF
  .card.accent
    span.badge.accent.pin Most popular
    h3 Team
    p Every deck, one theme
  .card.flat.elevated.row
    Icon.accent(name="lucide:users" size="96")
    .grow
      h3 Ana Ruiz #[span.badge.success.dot Lead]
      p.muted Platform lead
```

**Elevation and rules**: two marks a card, a table or a Callout take (a rule, a Stat too), with
its own look ([Theme tokens](theme-tokens.md#elevation-and-rules)).

| Class | Effect |
|---|---|
| `.elevated` | on a card, a table or a Callout: lifted, a shadow under it (`--ar-elevated-shadow`), nothing else: it keeps the colour it has without it (a card's fill, a striped table's bands, a Callout's tint) and its corners. On a `section` and an `overlay`, which change the colours around it, it keeps the theme's own (`--ar-bg`, `--ar-fg`, `--ar-muted` and the card and badge accents as the theme sets them on the deck), on a sheet of the theme's background (`--ar-elevated-surface`: none on a slide in the theme's colours), legible there. A Stat has no box to raise (`StatCard.elevated` raises its card). `--ar-elevation: off` (a theme, the project's `:root`, a slide) turns it off wherever it is written |
| `.rule-top`, `.rule-right`, `.rule-bottom`, `.rule-left` | a rule along that side, inside the element's box, its rounded corners kept (`--ar-rule-width`, `--ar-rule-look`: `band`, the default, `capsule` or `short`), in the element's colour (a Callout's type, a Stat's rule colour, a card's accent) or `--ar-rule-color` |

**Spacing**, **size** and **colour**:

| Class | Effect |
|---|---|
| `.gap-sm`, `.gap`, `.gap-lg` | the gap between the children of a block that lays them out: `--ar-gap-sm`, `--ar-gap-md` (the placement classes' own), `--ar-gap-lg` |
| `.grow` | fills the space left in its container, which lays out in a column or a row (the body, a side of `split`, a zone, a `.stack`, a `.row`) |
| `.text-sm`, `.text-lg`, `.text-xl` | smaller, larger, much larger text: `--ar-text-small` (`.75em`), `--ar-text-large` (`1.25em`), `--ar-text-xlarge` (`1.6em`) |
| `.scale-90`, `.scale-80`, `.scale-70` | everything in it at 90, 80, 70%: its text of the size it inherits, what is in em with it, and what the theme sizes in px (the headings from `--ar-title`, the gaps, an `Agenda`, a layout's own sizes, an `Icon` given a size): on a block (a side of `split`, a block of `grid`, a card), that block; on a `Slide`, its body. With a `.text-*` on the same element, both: `p.text-sm.scale-80` is 80% of a small text. A size in px written by hand does not follow ([When it does not fit](../guide/composition.md#when-it-does-not-fit)) |
| `.accent`, `.muted` | text (an `Icon` too) in `--ar-accent`, in `--ar-muted` |
| `.highlight` | a marker behind inline text: `--ar-highlight` (default the accent, light); on a table's row or cell, the table's tint (below) |
| `.upper` | text in capitals |
| `.visually-hidden` | its text unseen and taking no room, still read by a screen reader: the words of a picture shown alone (a table's mark: `td.yes: span.visually-hidden Yes`, an `Icon`). Not drawn, so not in the PDF's text either |

**Tables**: a plain `table` (its header row in `thead`, a total in `tfoot`, its source in a
`caption`) is set already; these vary it ([Tables](../guide/slides-and-layouts.md#tables)). A
variant on the `table`, one of them, and `.compact` with any:

| Class | Effect |
|---|---|
| `.lined` | a hairline under every row, the header's rule stronger: the look of a table with no class |
| `.striped` | every other body row on a band (`--ar-table-stripe`), instead of the hairlines; its corners rounded as `.boxed`'s, raised or not (`table.lined.striped`, its hairlines back, stays square) |
| `.boxed` | the table on a card (`--ar-table-surface`, rounded as `--ar-table-radius`, the large radius step, never more than a line of its text), its hairlines inside |
| `.elevated` | with any of the others: raised, a shadow under it, its bands and rules as without it ([Elevation and rules](#elevation-and-rules)), rounded as `.boxed` |
| `.minimal` | no rules but the header's (and the one over a `tfoot`) |
| `.compact` | tighter cells (`--ar-table-compact-pad`) |

On its rows and cells, and two more on the `table`:

| Class | Effect |
|---|---|
| `.num` | on a cell: a figure, right-aligned, its digits of one width; on a table: every column but the first, the header too |
| `.highlight` | on a row (`tr.highlight`) or a cell: a tint behind it, `--ar-table-highlight` (default the accent at 13 %) |
| `.highlight-1` … `.highlight-6` | on a table: that column highlighted, its header (in the accent) and its total included |
| `.yes`, `.no`, `.partial` | on a cell: a check mark (`--ar-table-yes`), a cross (`--ar-table-no`), a half-filled circle (`--ar-table-partial`), before its words (`td.yes Yes`); drawn, not text, so the words are what a screen reader and the PDF's text get (in a `.visually-hidden` for the mark alone) |
| `.accent`, `.muted` | on a row or a cell, its text, as anywhere |

**Timelines** and **processes**: a plain list drawn as a sequence
([Timelines and processes](../guide/composition.md#timelines-and-processes)). Each `li` is an item;
its first element, if a `strong`, a `b`, a `time` or a heading, is its label (a process's title),
bold on a line of its own at the list's size, and the rest its text, at 0.8x. What is drawn (dots,
lines, numbers, chevrons, arrows) is the items' own `::before` and `::after`: the list keeps its
semantics, and a process's numbers are the list's own count (`start`, `reversed` and `value`
count). Sizes in `em` of the list's text, so `.text-*` on the list, `Slide.fit` and the scales
size it whole; the look is `--ar-timeline-*` and `--ar-process-*`
([Theme tokens](theme-tokens.md#timelines-and-processes)); on a `section`, what is in the accent
is in its text colour. How they lay out their items is their own, also as a side of `split`
(whose margin and padding for its divider still apply).

| Class | Effect |
|---|---|
| `.timeline` | on a list: milestones down the block, a dot beside each label (`--ar-timeline-dot-size`), a line from dot to dot (`--ar-timeline-line`), its text from the start; in a centred block (`Slide.center`, `.center`), the list centred |
| `.horizontal` | on a timeline: across the block, a column per item, of equal width, the dots on one line, each label and text centred under its dot; 3 to 6 items across the slide, 7 short ones at most; a column at most 8em of the list's text wide, so two or three items sit in the middle at that width rather than stretch across |
| `.process` | on an `ol`: the steps of a process across the block, a column per step, each numbered, its title and text under its number; `circles` unless a variant says; 3 to 6 steps across the slide, 7 short ones at most; two or three sit in the middle, as a timeline's do |
| `.circles` | on a process: a numbered circle per step (`--ar-process-size`, `--ar-process-color`, `--ar-process-number-color`) on a line (`--ar-process-line`): the look of a process with no variant, kept whatever the default becomes |
| `.chevrons` | on a process: a band of arrows, the step's number in each (`01`, read as 1), its title and text under it |
| `.connected` | on a process: a card per step (`--ar-process-card-bg`, `--ar-process-radius`), its number in a circle, its title and text from the start, an arrow (`--ar-process-line`) from each card to the next |
| `.current` | on an item of either: the one the story is at, its marker ringed (a connected card, its edge; a chevron, a pointer under it), its label in the accent (`--ar-timeline-color`, `--ar-process-color`); the items before it look done, those after it upcoming; with two current items, each looks current and those between them done |
| `.done` | on an item: done, its marker and the line up to it in the accent; the look of an item before the current one |
| `.upcoming` | on an item: still to come, its marker hollow (a chevron, faint), its text muted (`--ar-timeline-upcoming-color`, `--ar-process-upcoming-color`); the look of an unmarked item after the last done or current one (one before a done item looks done) |

```pug
ol.timeline
  li.done #[strong Q1] Discovery
  li.current(aria-current="step") #[strong Q2] Private beta
  li #[strong Q3] General availability
ol.process.chevrons
  li #[strong Plan] Scope and budget
  li #[strong Build] Two-week sprints
  li #[strong Run] On call, measured
```

- A state is drawn, not said: a screen reader reads each item's words as written. Say it in the
  words, or add `aria-current="step"` to the current item.
- Reveal one item per step with `v-step` on each: the line or the arrow of the last item shown
  waits for the next one to show, and one to an item still hidden (revealed out of order) waits
  for it. With `v-step.collapse`, the line goes to the next item shown, and the last chevron shown
  ends at the list's edge.
- A horizontal timeline and a process are drawn left to right, their lines, chevrons and arrows
  pointing right, whatever the page's `dir`.

**Pros and cons**: on a list (a `ul`, an `ol` too), its browser's bullets replaced by a mark before
each item, an em of its text, beside the item's first line.

| Class | Effect |
|---|---|
| `.pros` | a check before each item, in `--ar-pros-color` (a sober green mixed with the text colour) |
| `.cons` | a cross before each item, in `--ar-cons-color` (a sober red mixed with the text colour) |

- The mark is drawn, not written: a screen reader and the PDF's text have the items' words only,
  so the list says what it is in words, in a heading before it (`h3 Pros`, a side of `split`'s
  heading) or, where nothing on the slide says it, in its `aria-label`
  (`ul.pros(aria-label="Pros")`: an option of `compare` holding both lists). Each item's words
  carry its meaning.
- Mixed with the text colour, the marks read on a light slide and on a dark one (at least 5:1 on
  every built-in theme); on a `section` slide, whose background is the accent, and on an
  `overlay` one, over a picture, they are its text colour: the two shapes still tell them apart. A theme sets the two tokens
  ([Theme tokens](theme-tokens.md#pros-and-cons)); one set on a list, or on an item, counts there.
- Only the list's own items are marked: a list inside an item keeps its bullets. The mark sits in
  its item's indent, so a list that is itself a side of `split` or an option of `compare` keeps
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

**Kicker**: a short line above a title (a part, a category, a step). Right before the slide's
title, it is part of the header, above the title, and the title still names the slide
([Kicker](../guide/slides-and-layouts.md#kicker)); anywhere else it looks the same. Its look is
`!important` and weighs less than the marks', so `.muted`, `.accent` and `.text-*` on it win (its
line follows its text's colour); its tokens are `--ar-kicker-*`
([Theme tokens](theme-tokens.md#kicker)). In the header its words are aligned as the title's
(`--ar-title-align`).

| Class | Effect |
|---|---|
| `.kicker` | a short line above a title: small (`--ar-kicker-size`, `.7em`), bold, spaced out, in capitals and in the accent; on a `section` or an `overlay`, the slide's text colour. Any element but a heading: `p.kicker` |
| `.kicker.line` | a short rule before its words, in its text's colour (`--ar-kicker-line-width`, `--ar-kicker-line-color`) |

A pill above a title is a badge in the kicker, drawn at the kicker's size: `p.kicker: span.badge Case study`.

**On a `Slide`** itself:

| Class | Effect |
|---|---|
| `.top`, `.middle`, `.bottom` | its body from the top (the default), centred top to bottom, at the bottom ([Placing the body](../guide/slides-and-layouts.md#placing-the-body)) |
| `.center` | its body centred both ways, its text too (the title's) |
| `.no-footer`, `.with-footer` | the deck's footer hidden, shown on it, whatever its layout says |
| `.fit` | its body shrunk just enough to fit, when it overflows, down to 60% of its size: its text, and everything inside by the same factor (what is in em, the headings, the gaps, an `Agenda`, a layout's own sizes, an `Icon` given a size); a warning when even that does not fit ([When it does not fit](../guide/composition.md#when-it-does-not-fit)) |
| `.scale-90`, `.scale-80`, `.scale-70` | its body at 90, 80, 70%, everything in it as `.fit` shrinks it (the title stays) |

`.bar` inside a `cover` slide draws the accent bar (the layout's own class).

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
  at the track's edge, never painted over its neighbour (except a card holding a `.badge.pin`,
  which does not clip); rows grow to fit their content. A child
  collapsed by `v-step.collapse` frees its track.
- `--ar-cols` and `--ar-rows` are CSS grid tracks, taken as written, and apply to the element whose
  style sets them, never inherited (columns inside columns start equal again). Write whole `fr`:
  `fr` that add up to less than 1 fill only that part (`.3fr .2fr` fills half the width).
- Sizes, colours, the marker and `.upper` are `!important`: they win over what a layout or a
  theme sets on the same element (`p.accent` in a block of `grid`, whose text is muted, is the
  accent) and over an inline `style="color: …"` on it; children get them by inheritance, so a
  child's own colour still shows. So a `.scale-*` sets its element's size from the one it
  inherits, whatever a layout gave that element: put it on the block, not on text a layout sizes
  (a block of `grid`'s `p` is a caption, `.75em`; `.scale-80` on it would be `.8em`). A theme restyles them through their tokens (`--ar-accent`,
  `--ar-muted`, `--ar-text-small`/`-large`/`-xlarge`, `--ar-highlight`). Placement, alignment
  and spacing are not `!important`, so a layout keeps its own blocks and `v-step.collapse` still
  hides.
- The names are short and common, and apply to any element inside a slide: a class of the same
  name from elsewhere (`.row`, `.stack` of Bootstrap or daisyUI, Tailwind's `text-*`, Pygments'
  `.highlight` around code pasted as HTML) gets their style there too. An accepted trade-off;
  outside the slides (the presenter view, the list of decks) they touch nothing. `.card` and
  `.badge`, Bootstrap's and daisyUI's names too, collide harder: their box, size and fill are
  `!important`, so one of those components inside a slide takes Arao's look, and only an
  `!important` rule of the deck's, more specific, gives it back.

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
| `rounded` | Boolean, String or Number | `false` | `rounded` = the theme's middle radius step, `--ar-radius-md` (its `--ar-radius`); `rounded="full"` = circle; `rounded="24"` = px; or a CSS length |

How it sizes itself, missing files, picture sizes: [Images and backgrounds](../guide/images-and-backgrounds.md#pictures-img).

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
(`.ar-agenda`) of the titles of the deck's `section` slides, in their order, kept up to date by
the deck (a section added, moved or renamed is in it), in big rows numbered in the accent. No
slot.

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
- On a `section` slide, whose background is the accent, it takes the section's text colour, as
  the title does: the numbers and the current part in it (the current one bold), the parts
  already given that colour made lighter (at least 3:1 on every built-in theme). The section
  sets those tokens on its slides: a theme changes them for `.layout-section`
  (`[data-theme="x"] .layout-section { --ar-agenda-current-color: … }`), one slide in its
  `style`.
- Its size is a token (a part of `--ar-title`), not the body's text; `Slide.fit` and the scales
  shrink it all the same, with the rest of the body: an agenda too long for its slide fits with
  `Slide.fit`, down to 60%. A size you give it (`--ar-agenda-size`: px, `em`, the slide's text,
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
Slide(layout="section")
  h1 Why a framework
Slide(layout="section")
  h1 How it works
Slide
  h2 Where we are
  Agenda                         //- 1 done, 2 current, 3 upcoming
Slide
  h2 Coming up
  Agenda(current="What comes next")
Slide(layout="section")
  h1 What comes next
```

## Stat

A key figure, in a block of its own: the number set big, what it is under it, how it changed, and
a source. One in any slide; a row of two to four in columns (`.cols`, `.cols-3`), the blocks of a
`grid`, a stack on a side of `split`, or one alone in a centred slide. It never draws a box: on a
card, [`StatCard`](#statcard). A whole slide that is one figure and a line under it is the
`statement` layout instead ([Key figures](../guide/composition.md#key-figures)).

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
`em`); a slot, not a prop, for that.

Its parts, top to bottom, each with a class of its own (`ar-stat-…`, hooks for a theme's or a
deck's CSS). It is a grid of four rows, one per part, each part in its own row whether the others
are there or not (one it has not leaves its row empty, of no height); in the page, and to a screen
reader, the delta comes right after the value, before the label:

| Part | Class | |
|---|---|---|
| the figure | `ar-stat-value` | `--ar-stat-size`, in the figure's colour; its unit `ar-stat-unit` |
| the label | `ar-stat-label` | in the text colour (`--ar-stat-label-color`) |
| the delta | `ar-stat-delta` | smaller, semibold; a mark before it, `ar-stat-mark`, drawn in CSS: a triangle up or down, a bar for flat. One of `ar-stat-up`, `ar-stat-down`, `ar-stat-flat` (none without a trend), and one of `ar-stat-good`, `ar-stat-bad`, `ar-stat-neutral`, its colour |
| the caption | `ar-stat-caption` | the default slot, small, in `--ar-muted` |

The colour says better or worse, not up or down: a trend the way `good` says is good
(`--ar-stat-good`, `--ar-success`), the other way bad (`--ar-stat-bad`, `--ar-danger`); flat, no trend, or
`good="none"`, neutral (`--ar-stat-neutral`, the muted colour). A latency that went down:
`Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down")`, in green.

A class on it (it draws no box, so no fill, edge, corners or shadow: `.card` or `.elevated` on a
Stat warns in development and points to `StatCard`):

| Class | |
|---|---|
| none | the figure and its label on the slide, nothing around them, the delta under the label |
| `rule-top` (or another side) | a line along that side, in `--ar-stat-rule-color` (the band look: a Stat has no corners), the Stat padded from it. Not `bar`: in a `cover` slide, `.bar` is the cover's accent pill |
| `delta-inline` | the delta beside the figure, on its baseline, at its own size |
| `delta-sup` | the delta beside the figure, smaller, at the top of its line, as an exponent |
| `delta-pill` | the delta beside the figure, in a pill of its colour, on the figure's middle |

With a `delta-*` class the delta takes no line of its own (its row stays empty): the figure and
the delta are one line of text, which follows the text's alignment (centred in a centred slide or
option). The delta is one piece, close to the figure: it goes to the next line only when the two
do not fit side by side, and then starts where the figure does. Its trend mark is as tall as the
delta's capitals, from the baseline up, as its figures are; in `delta-pill` the pill is trimmed to
those capitals, so its words and mark sit in its middle whatever the theme's font.

```pug
Slide.middle
  h2 Q3 in numbers
  .cols-3
    Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down") vs Q2
    Stat(value="€1.2M" label="Revenue" delta="+12%" v-step="2") Finance, Q3 report
    Stat(value="98.6%" label="Uptime" delta="0.0 pt" trend="flat" v-step="3") Status page

Slide.center
  h2 Since the move to the platform
  Stat.text-lg(value="3×" label="faster from merge to production" style="--ar-stat-size: 4.4em")

Slide
  h2 Cost
  .cols-3
    Stat.delta-pill(value="€84k" label="Cloud, a month" delta="−9%" good="down")
    Stat.rule-top(value="€1.2M" label="Saved this year" delta="+€300k vs plan")
    Stat.rule-top(value="31" label="Services moved" delta="+12")
```

- Every size in it is in `em`, of its own text (the text of the block it is in): it is one piece.
  A `.text-sm`, `.text-lg` or `.text-xl` on it makes all of it smaller or larger; `--ar-stat-size`
  in its `style` makes the figure alone larger (a hero figure, above). `Slide.fit` and the scales
  shrink it with the rest of what they are on.
- Stats side by side share their rows (CSS subgrid): in `.cols`, `.cols-2`, `.cols-3` and
  `.cols-4` (a Stat, or a block that holds a Stat alone, a `.card` or a `StatCard`) and in the
  options of `compare`, each row is as tall as its tallest part across them, so a label on two
  lines, or a delta or a caption one has and another has not, leaves the others level (and every
  card as tall as its neighbours). There the columns' rows have no gap between them: a row of Stats
  after the first is the gap apart by its own top margin (`--ar-gap-md`, or `.gap-sm`'s,
  `.gap-lg`'s). The `grid` layout's blocks do not share them, nor a `.row`, which centres its
  children top to bottom: use `.cols`. Alone in the body of a `Slide.center`, it is as wide as its
  content, in the middle (a rule's line is its, not the slide's).
- A figure does not wrap: one wider than its column is cut at the column's edge, and the overflow
  warning says so. Three in a row hold figures of six characters (`"€12.4M"`, `"99.95%"`), four
  (`.cols-4`) of five (`"98.6%"`, `"€1.2M"`); four `StatCard`s leave less room: `.cols-4.text-sm`
  makes the four a size smaller, and they hold five again. Longer: `Slide.fit`, a unit
  (`value="12.4" unit="M"`), or fewer columns.
- The mark is decorative (`aria-hidden`, no text in the PDF): the delta's sign says the trend.
  In development, a `trend` whose delta has no sign, or one that contradicts its sign (`up` or
  `down` against the other sign, `flat` against a `+` or a `−`), warns, as do a `trend` or a
  `good` it does not know; a delta with no sign under `trend="flat"` (`"0.0 pt"`) is fine. The
  colour says better or worse to those who see it; the label and the sign say what changed and
  how, in text. A hyphen starting the value or the delta, before a figure or a currency sign, is
  drawn as a minus sign (`-42` shows `−42`, `-€3` `−€3`); before a word (`-n/a`) it stays a
  hyphen, and is no sign.
- In its text the figure and its unit are one word (`120ms`), as in `value="120ms"`: a unit a
  listener should hear as a word (`users`, `days`) reads better in the label.
- On a `section`, whose background is the accent, the delta and the rule take the section's text
  colour (a green, a red or the accent would not read there): the sign and the mark still say
  which way it went. Over a picture (`overlay`), the green and the red are mixed with the light
  text colour, and read on the scrim.
- Its parts are `div`s, never a heading: a Stat never names its slide (start the slide with its
  `h2`), and a layout's rule for the paragraphs of its blocks (a block of `grid`'s `p`) does not
  restyle it. Not for the `statement` layout, which sets its first block as the statement: there,
  write the figure as the slide's title.
- No count-up, no animation: `v-step` on it reveals it like any block (`Stat(v-step="2")`).
- Its tokens: [Stat](theme-tokens.md#stat).

## StatCard

A key figure on a card: a `.card` with a [`Stat`](#stat) in it, in one tag, the same as writing
the two (`.card: Stat(…)`). It takes a Stat's props (`value`, `unit`, `label`, `delta`, `trend`,
`good`) and its default slot, the caption, and passes them to the Stat it holds.

Its root is the card (`.card.ar-stat-card`), so the classes written on it are the card's, as on
any card ([Cards](#utility-classes)): `outlined`, `accent`, `elevated`, `rule-top` (or another
side); and `delta-inline`, `delta-sup` or `delta-pill` place its Stat's delta. Its look is the
card's alone; its padding is `--ar-stat-card-pad` (`.75em`, narrower than a card's: a figure in a
third of the row fits), and `style="--ar-card-pad: 1em"` on it still sets its own. Its corners are
a card's (inside another card, a `Callout` or a compare panel, the corners left inside it).

```pug
Slide
  h2 Cost
  .cols-3
    StatCard(value="€84k" label="Cloud, a month" delta="−9%" good="down")
    StatCard.elevated.rule-left(value="64" unit="%" label="Gross margin" delta="+3 pt")
    StatCard.outlined.delta-pill(value="31" label="Services moved" delta="+12") Since March
```

- Side by side, in columns or in `compare`, its Stat shares its rows with its neighbours' (above),
  and every card is as tall as its neighbours.
- Straight in the body of a `Slide.center`, it is as wide as its content, in the middle.
- Its tokens: `--ar-stat-card-pad` ([Stat](theme-tokens.md#stat)) and a card's
  ([Cards and badges](theme-tokens.md#cards-and-badges)).

## Callout

A boxed note that stands out from the body: a tip, a warning, the point to remember, a decision.
A block, in any slide: after a list in the body, inside a side of `split` or a block of `grid`
(or as one), in columns (`.cols`, `.cols-3`), alone in a centred slide (`Slide.center`: as
wide as its text, in the middle). Its content is the default slot: a sentence, paragraphs, a
list, a `Snippet`.

| Prop | Type | Default | |
|---|---|---|---|
| `type` | String | `note` | `note`, `tip`, `key`, `warning` or `danger`: its colour, its icon and the word a screen reader says first. Another value warns in development (once) and draws a note |
| `title` | String | none | a line over its content, bold, in its colour. None by default: the slide says it in its own words and language (`title="Watch out"`, `title="Decision"`) |
| `icon` | String | the type's | an `Icon` name instead of the type's (`icon="lucide:rocket"`, written out like any icon name), or `none` for no icon |

| Type | For | Icon | Colour (its token) |
|---|---|---|---|
| `note` | something to know, beside the point | `lucide:info` | the muted text colour (`--ar-callout-note`) |
| `tip` | a better way to do it | `lucide:lightbulb` | a green (`--ar-callout-tip`, `--ar-success`) |
| `key` | the one thing to remember: the takeaway, a decision | `lucide:key-round` | the accent (`--ar-callout-key`) |
| `warning` | a risk, a pitfall | `lucide:alert-triangle` | an amber (`--ar-callout-warning`, `--ar-warning`) |
| `danger` | what breaks, or cannot be undone | `lucide:alert-octagon` | a red (`--ar-callout-danger`, `--ar-danger`) |

Its look is a class on it, one per slide (or per deck) is the sober choice:

| Class | Look |
|---|---|
| none | the box faintly tinted with its colour (the default) |
| `filled` | a stronger tint |
| `outlined` | a border in its colour, no tint |
| `ring` | the faint tint and a hairline ring of its colour, its title in the text colour |

With any look, `rule-left` (or another side) draws a rule in its colour inside its rounded
corners, and `elevated` raises it, a shadow under it, its tint as without it
([Elevation and rules](#elevation-and-rules));
Its icon sits in the middle of its height; `--ar-callout-icon-align: start` puts it on its first line.

```pug
Slide
  h2 Why one platform
  ul
    li Twelve teams, twelve ways to deploy
    li Onboarding took three weeks
  Callout.rule-left(type="key" title="Takeaway" v-step="2") One starter, one version, one way to ship.
Slide.center
  h2 The decision
  Callout.filled(type="key" title="Decision") We move to Postgres in Q3.
Slide
  h2 Before you call it
  .cols.grow.middle(style="--ar-cols: 3fr 2fr")
    Snippet(file="Hello.java")
    .stack.gap-sm
      Callout(type="tip") Run it with #[code java Hello.java].
      Callout.outlined(type="warning" title="Watch out") The class name must match the file's.
```

- **Accessible.** Its colour and its icon are not all it says: its first child is its type's word
  ("Warning:", "Key point:"), visually hidden, so a screen reader says it before the title and the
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
- **Its colours** are tokens, one per type ([Callout tokens](theme-tokens.md#callout)): sober hues
  mixed with the text colour, dark on a light slide and light on a dark one, the title at least
  4.5:1 on its box in every built-in theme. Its text keeps the text colour. On a `section` slide,
  whose background is the accent, every type takes the section's text colour (its icon and its
  word still say which it is), and the box has no tint and no fill: any tint of that colour would
  bring its text closer to the accent. Its rule or its border still draws the box; a `filled` one
  there is its icon and its text. Its title and text have the section's own contrast: 4.5:1 or
  more in every built-in theme but `default`, whose white on its blue is 4.1:1 (the section's
  own, whatever is on it). Over a picture (`overlay`) it keeps its colours, over the scrim.
- **Its size** is its text's: everything in it is in `em` (its icon is 1.1em wide and a line
  tall), so `Slide.fit` and the scales shrink it with the rest, and a `.text-*` class on it (or on
  columns of them) makes it smaller or larger.
- **In a layout.** Its box (padding, border, corners, fill) is its own, whatever the layout does to
  its blocks: as a block of `grid` or a side of `split` it keeps its look, and is as tall as the
  block or the side (in a row of `grid` or in `.cols-3`, callouts side by side are one height).
  Inside a `div` side it is as tall as its content. As the right-hand side of `split` it starts
  at its column, and `divider` draws no line beside it (its box's edge is the line); inside a
  `div` side, the divider is drawn as on any side. A `p` inside one in a block of `grid` is
  that block's caption, small and muted, as any `p` there: write its text without a `p`, or put
  the callouts in `.cols-3`.
- **A `Snippet` in it** takes its natural height and the callout's width, its code at the theme's
  size, smaller when its longest line would not fit (`fit` makes the window hug the code). In
  `Slide.center`, where a `Callout` is as wide as its text, one with a `Snippet` in it takes the
  body's width instead (a `Snippet` has no width of its own to give it), the window in the middle
  of it, up to `--ar-code-width`.
- `v-step` reveals it like any element, `v-step.collapse` too.
- **Its icons** are `lucide` names every published `@iconify-json/lucide` has, but `key-round`
  (the `key` type's), there since 1.1.97 (June 2023). A set is looked up in the project first
  ([Icons](../guide/icons.md)): a project that installs an older one of its own gets a dashed
  placeholder for that icon, and a build warning; update it, or remove it (Arao ships a current
  one).
- Its parts are classes (hooks for a theme's or a deck's CSS): `ar-callout` and
  `ar-callout-<type>` (the box), `ar-callout-kind` (the hidden word), `ar-callout-inner`,
  `ar-callout-icon`, `ar-callout-content`, `ar-callout-title`.

## Addons

Components placed inside `Deck` but outside any `Slide`, drawn over every slide in canvas space
(absolute positioning, `z-index: 10`), but `BackgroundPattern`, which each slide draws behind its
content ([below](#backgroundpattern)). They are copied onto every export page. They are imported
by the deck (`import { ProgressBar, SlideNumber, BackgroundPattern } from 'araojs'`):

```pug
Deck
  ProgressBar(position="top")
  SlideNumber
```

| Addon | Props | What it draws |
|---|---|---|
| `ProgressBar` | `position`: `"bottom"` (default) or `"top"` | a full-width bar, `--ar-progress-height` tall (8 px), filled with `--ar-accent` by `progress` |
| `SlideNumber` | none | `n / total`, bottom right, 24 px, `--ar-muted`; on the line of the footer band, outside its content (with a footer, `{{ number }} / {{ total }}` in `#footer` puts the number inside it) |
| `BackgroundPattern` | `type`, `seed`, `density`, `opacity`, `skip` ([below](#backgroundpattern)) | shapes in the theme's colours on the edges of every slide, each slide its own, behind the content |

### BackgroundPattern

Decorates the edges of every slide with shapes drawn from a seed, in the theme's colours, behind
the content. Each slide draws its own from the seed and its place in the deck: the slides look
different from one another, and each looks the same on every reload, in the presenter view, in a
thumbnail and in the PDF.

```pug
Deck
  BackgroundPattern(type="confetti" seed="q3-review" opacity=".25")
```

| Prop | Default | What it does |
|---|---|---|
| `type` | `"shapes"` | what it draws, below |
| `seed` | `"arao"` | any word or number: the same seed draws the same shapes, another seed others |
| `density` | `1` | how much it draws: `.5` about half, `2` about twice (`0.25`–`3`) |
| `opacity` | the theme's `--ar-pattern-opacity` (`.3`) | the strength of all of it, `0`–`1` |
| `skip` | none | layouts whose slides it leaves plain: `"cover section"`, or an array of names |

| `type` | What it draws |
|---|---|
| `shapes` | quarter rings round a corner (or a disc in a ring), and a few shapes along its edges, smaller and further apart away from it, filled and outlined |
| `outline` | outlined shapes only, alike in size, evenly along the edges from a corner |
| `confetti` | small shapes, about ten a corner, thicker near it |
| `corner` | one composition in each corner and nothing along the edges: quarter rings, a disc in a ring, or a shape and its outline |
| `mixed` | a large shape in a corner, then medium and small ones along its edges |
| `gears` | a gear round a corner and a train of smaller ones meshing with it along its edges |
| `polygons` | nested polygons round a corner, each smaller and turned a little further, and a smaller nest along an edge |
| `spiral` | golden rectangles cut into their squares along the edges, the golden spiral drawn through them |
| `rosette` | a spirograph, a rose or a Lissajous curve round a corner, smaller ones along its edges |
| `cubes` | isometric cubes in a honeycomb (tumbling blocks), thick at a corner and thinning out along its edges |
| `dots` | a few dots of a few sizes strewn along the edges, thicker near a corner |

- **Where.** Only in the slide's padding (`--ar-pad-x`, `--ar-pad-y`, and the footer's band at
  the bottom), never over the content's box: one or two corners a slide (which ones is drawn from
  the seed too; the top left one rarely, where the title starts) and along their edges. With the
  footer showing, a bottom corner keeps to the side: the footer's text runs along the bottom. A
  layout without padding gets none. Nothing it draws is measured for overflow.
- **Plain slides.** A slide with the class `no-pattern` has none, nor does a slide with a
  `Background` of its own (it takes the place of the deck's look, as it takes the theme's default
  background's), nor the slides of a layout in `skip`.
- **Its place.** A slide's shapes follow its place in the deck: a slide inserted before it gives
  it other shapes. A seed is a deck's look: change it to draw another.
- **How.** Each slide draws its shapes in its background layer, as an SVG of paths (no ids, no
  script at print time): they fade with the slide, print, and show in the presenter view and in
  thumbnails. `shapes`, `outline`, `confetti`, `corner` and `mixed` place a fixed set (a circle,
  a square, a triangle, a diamond, a hexagon, a half disc, a capsule, a cross); the mechanical
  types (`gears` to `cubes`) work out shapes of their own.
- **Colours.** `--ar-pattern-color-1` (default `--ar-accent`): most of the shapes, the outlines,
  the rings, the halftone; `--ar-pattern-color-2` (`--ar-muted`): what sits behind them, a disc in
  a ring, the large filled shapes; `--ar-pattern-color-3` (the accent mixed with the text colour):
  the accents among them. On a section, all three are its text colour. Its outlines are
  `--ar-pattern-stroke` wide (`3px`) at any size. It is decoration only: hidden from assistive
  technology (the background layer is `aria-hidden`).

Writing one of your own: [Extending](../guide/extending.md#writing-an-addon).
