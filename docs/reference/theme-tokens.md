# Theme tokens

Every token, with its default (the `default` theme). Themes set tokens only; the engine's CSS
(each component's styles, and `styles/base.css`) reads them. Sizes on the canvas are canvas px;
the interface's are window px.

How themes are written, found and applied: [Themes](../guide/themes.md).

To override a token from the project's own CSS ([Overriding tokens](../guide/themes.md#overriding-tokens)):

- `:root, [data-theme] { --ar-accent: … }` in every theme. A plain `:root` reaches only `default`
  (and the tokens a theme leaves alone): each theme declares its tokens on the deck's element
  (`[data-theme="x"]`), and an element's own declaration beats what it inherits from `:root`.
- `[data-theme="aurora"] { … }` in one theme.
- `[data-theme] .layout-section { … }` for a token a theme sets inside a layout.
- The project's CSS loads after araojs's, as it does from `src/main.js` (imported after `araojs`)
  or a deck's `<style>`: at equal specificity, the later rule wins.

The layouts' colours and sizes default to the tokens below, so `--ar-accent` restyles every
layout at once.

## Colours and type

| Token | Default | Meaning |
|---|---|---|
| `--ar-bg` | `#f6f3ec` | slide background colour |
| `--ar-fg` | `#1b2a3a` | text colour |
| `--ar-muted` | `#5b6b7b` | secondary text (`.muted`, slide number, footer); on a `section`, its text colour at 85 %, on an `overlay` at 80 % (each layout sets it: their backgrounds are not `--ar-bg`) |
| `--ar-accent` | `#2a7de1` | `h2`, cover bar, section background (their layouts' defaults), progress, highlights |
| `--ar-accent-fg` | `#fff` | text on accent (section slides) |
| `--ar-success` | a green (`#1f7a4d`) at 68 % mixed with the text colour | good news: a tip, a change for the better, a `success` badge; dark on a light slide, light on a dark one |
| `--ar-warning` | an amber (`#b86e00`) at 68 % mixed with the text colour | a caution: a warning, a `warning` badge |
| `--ar-danger` | a red (`#c0282d`) at 68 % mixed with the text colour | bad news: a danger, a change for the worse, a `danger` badge |
| `--ar-on-image` | `#fff` | text over a picture: an `overlay` slide's text, its title and its footer (its layout's `color` default) |
| `--ar-scrim` | `#000` | the shade laid over a picture to keep the text on it legible: the colour of `overlay`'s scrim, which the layout's `scrim` makes stronger or weaker |
| `--ar-letterbox` | `#1b2a3a` | around the canvas when the window shape differs |
| `--ar-font-sans` | `"Gelasio", Georgia, serif` | text font; a web font named here is fetched at build time ([Fonts](../guide/themes.md#fonts)), as `default`'s Gelasio is (Georgia's metrics; Georgia where it cannot be fetched) |
| `--ar-font-mono` | `ui-monospace, Menlo, monospace` | code font; a web font named here is fetched at build time |
| `--ar-font-heading` | none: the font around the heading (the text font) | the headings' font (`h1`–`h6` in a slide, the cover's and the section's titles included); a web font named here is fetched at build time |
| `--ar-text-base` | `42px` | base font size of a slide |
| `--ar-title` | `96px` | the type scale: `h1` size; `h2` is 0.6x; the slide title 0.6x and its subtitle 0.45x by default (`--ar-title-size`, `--ar-subtitle-size`); the cover's title 1.25x and the section's 1.4x by default ([Layouts](#layouts)) |
| `--ar-text-small` | `.75em` | `.text-sm` ([utility classes](components.md#utility-classes)) |
| `--ar-text-large` | `1.25em` | `.text-lg` |
| `--ar-text-xlarge` | `1.6em` | `.text-xl` |
| `--ar-highlight` | `--ar-accent` at 25 % over transparent | the marker behind `.highlight` text: a CSS background (a colour or a gradient) |
| `--ar-placeholder` | `currentColor` (the text colour where drawn) | colour of the missing-picture and missing-icon boxes |

## Spacing and shape

| Token | Default | Meaning |
|---|---|---|
| `--ar-pad-y` | `110px` | slide padding, the safe margin: top and bottom (and the text side of `image-*`); the bottom is always at least `--ar-footer-height`, so the content never sits under the footer |
| `--ar-pad-x` | `140px` | slide padding, the safe margin: both sides (and the footer's sides) |
| `--ar-radius` | `4px` | the theme's corner radius: the steps below are made of it, and every component reads a step |
| `--ar-radius-sm` | half `--ar-radius` | the small step: the marker behind `.highlight` text |
| `--ar-radius-md` | `--ar-radius` | the middle step: a `Callout`, `Img rounded`, the missing-picture box, `grid`'s cards |
| `--ar-radius-lg` | twice `--ar-radius` | the large step: a card (a `StatCard` too), a boxed, striped or elevated table, compare's panels, a connected process's cards |
| `--ar-radius-pill` | `999px` | what is always round, whatever its size: a badge, a badge's dot, a Stat's `delta-pill`, compare's marker, a timeline's dots, a process's circles, a rule's ends (`terminal`: `0px`, square as the rest of its screen) |
| `--ar-gap-sm` / `-md` / `-lg` | `24px` / `48px` / `80px` | `.gap-sm`, `.gap`, `.gap-lg`; `md` is the gap of `.cols`, `.rows`, `.stack` and `.row`; `lg` between `split`'s sides; `sm` between `grid`'s blocks and the footer's children |

A theme sets `--ar-radius` and leaves the steps to follow it; it sets a step only where its look
asks for one apart (`terminal`, whose radius is `0px`, squares the pill step too). No component
takes a multiple of its own: each reads a step, and its own token (`--ar-card-radius`,
`--ar-badge-radius`…) defaults to that step, for a theme that sets one component apart.

Corners inside corners: a card, a `Callout` and compare's panels give what is inside them the
corners left inside them, their own corners less their padding, never less than half their own
corners (a step down: a card's large step gives the middle one). A card (a `StatCard`'s too), a
`Callout`, a table or a connected process's card inside one takes the smaller of those and its
own corners, so that the two run alike, a padding apart: nothing to write, a `StatCard` in a card,
a table in a card, a card in a compare panel do it by themselves. What is round (a badge) stays
round wherever it is.
Where the padding is as large as half the corners or larger (most themes at their own radius),
what is inside has half the corners around it; with rounder corners (`aurora`, a larger
`--ar-radius`) it has those corners less the padding. A boxed, striped or elevated table's corners
are also never more than a line of its text (`1lh`), so that its lowest corner row, a compact
header, keeps to them.

Inside what `Slide.fit` and the scales shrink (the body of a slide with `.fit` or a `.scale-*`, a
block with a `.scale-*`), `--ar-title`, `--ar-gap-sm`, `-md`, `-lg` and `--ar-text-base` are
declared again at the factor they shrink it by, from the slide's own value: whatever reads them
there shrinks with the text, a heading, a gap, an `Agenda`, the CSS of your own layouts too
([When it does not fit](../guide/composition.md#when-it-does-not-fit)). Set them in a theme, at
`:root` or on the slide; one set on the body or on that block is taken as given.

Sizes in `em` there are worked out on the slide, in the slide's text, before the factor:
- one of those tokens given in `em` (a theme's `--ar-gap-md: 1em`) is the slide's text inside
  what fit and the scales shrink, and the text of the element that uses it everywhere else (a
  `.text-lg` around a `.cols` widens its gap there, not inside a fitted body);
- a layout's own sizes are always worked out on the slide, so one given in `em` is the slide's
  text wherever it is drawn: a `statement`'s or a `quote`'s `size="3em"`, a `grid`'s
  `icon-size`, `gap` and `text-size`, `split`'s `gap`, a `caption`'s `caption-size`, the
  `cover`'s title size and `--ar-title-gap` (as the header has them), and `--ar-agenda-size`.

## Background, motion, addons

| Token | Default | Meaning |
|---|---|---|
| `--ar-slide-bg-image` | `none` | default slide background: a gradient, or `url(…)` relative to the theme file; drawn over the slide's own colour (a section's accent, `style="background: …"`), not on a slide with a `Background` |
| `--ar-slide-bg-position` | `center` | its position |
| `--ar-slide-bg-opacity` | `1` | its opacity |
| `--ar-step-duration` | `.35s` | fade time of `v-step` (and of the glide of `.collapse` steps) |
| `--ar-slide-duration` | `.4s` | fade from one slide to the next |
| `--ar-progress-height` | `8px` | `ProgressBar` height |
| `--ar-progress-duration` | `.35s` | `ProgressBar`'s move to the new position |
| `--ar-slide-number-size` | `24px` | `SlideNumber`'s text size |
| `--ar-pattern-opacity` | `.3` | `BackgroundPattern`: the strength of all of its shapes (its `opacity` prop wins) |
| `--ar-pattern-stroke` | `3px` | `BackgroundPattern`: the width of its outlines, at any size |
| `--ar-pattern-color-1` | `--ar-accent` | `BackgroundPattern`: most of its shapes (on a section, its text colour, as the two below) |
| `--ar-pattern-color-2` | `--ar-muted` | … what sits behind them |
| `--ar-pattern-color-3` | `--ar-accent` mixed with `--ar-fg` | … the accents among them |

A theme can leave a layout without its default background, and a slide can too:
`[data-theme="x"] .layout-section { --ar-slide-bg-image: none; }`, `Slide(style="--ar-slide-bg-image: none")`.

## Slide zones and content

The title tokens style the slide's title (`.ar-title`: the heading its header starts with, in
every layout), not every `h1`/`h2`; the subtitle tokens its subtitle (`.ar-subtitle`: the
headings right after it, of another tag). The title looks the same whatever its tag, `h1` or
`h2` ([Titles](../guide/slides-and-layouts.md#titles)). A layout may set them for its slides or
style its own title: the cover's and the section's take their size from their layout
([Layouts](#layouts)), the cover's is in the text colour, a section's title and subtitle in its
text colour, a statement's is the statement.

| Token | Default | Meaning |
|---|---|---|
| `--ar-title-size` | 0.6x `--ar-title` | the title's font size, whatever its tag |
| `--ar-title-color` | `--ar-accent` | the title's colour |
| `--ar-title-align` | `match-parent` (as the slide's text) | `start`, `center`, `end`: the title's and its subtitle's |
| `--ar-title-gap` | 0.6x the title's size | space under the header (the title and its subtitle), before the body; a length (em there is the slide's text size) |
| `--ar-subtitle-size` | 0.45x `--ar-title` | the subtitle's font size |
| `--ar-subtitle-color` | `--ar-muted` (on a section: its text colour) | the subtitle's colour |
| `--ar-subtitle-gap` | `.2em` (of the subtitle) | space above the subtitle, under the title |
| `--ar-header-height` | `auto` (as tall as the title) | a length: a header band, at least this tall, the title centred in it, `--ar-title-gap` under the band |
| `--ar-body-align` | `start` | `start`, `center` or `end`: where the body sits (on one slide, the classes `.top`, `.center`, `.bottom` set it); anything else is `start` |
| `--ar-list-gap` | `0` | space between list items |
| `--ar-footer-height` | `88px` | the footer band, at the bottom of the slide, in its bottom padding (made at least this tall where the footer shows) |
| `--ar-footer-size` | `24px` | footer text size |
| `--ar-footer-color` | `--ar-muted` (on a section: its text colour) | footer text colour |
| `--ar-footer-align` | `space-between` | how the footer's children spread: `flex-start`, `center`, `flex-end`, `space-between` |

A table's ([Tables](../guide/slides-and-layouts.md#tables)): a plain one, and the classes that vary
it.

| Token | Default | Meaning |
|---|---|---|
| `--ar-table-pad` | `.5em .8em` | cell padding; set on the table or around it, its `em` are the table's text, the header's cells included (their smaller text keeps it); set on a row group, a row or a cell, it pads those cells, in their own `em` |
| `--ar-table-compact-pad` | `.22em .6em` | cell padding of `table.compact` |
| `--ar-table-border` | `1px solid` the text colour at 16 % | the hairline under every row (a CSS `border`); none in `striped` and `minimal` |
| `--ar-table-head-bg` | `none` | the header cells' background (the `th` of a `thead`) |
| `--ar-table-head-color` | `--ar-muted` | their text colour |
| `--ar-table-head-size` | `.72em` | their size, of the table's text |
| `--ar-table-head-case` | `uppercase` | their `text-transform`: `uppercase`, `none`, `capitalize` |
| `--ar-table-head-tracking` | `.06em` | their `letter-spacing` (a theme that drops the capitals sets it to `0`) |
| `--ar-table-head-rule` | `2px solid` the header's colour | the strong line under the header and over a `tfoot` (a CSS `border`) |
| `--ar-table-stripe` | the text colour at 5 % | the band of every other body row of `table.striped` (a table without the class has none; see below) |
| `--ar-table-surface` | the text colour at 5 % over `--ar-bg` | the card of `table.boxed` (a CSS background) |
| `--ar-table-radius` | `--ar-radius-lg`, the large step | the corners of `table.boxed`, `table.striped` and `table.elevated`: never more than a line of its text, nor, inside a card, a `Callout` or a compare panel, than the corners left inside it |
| `--ar-table-highlight` | `--ar-accent` at 13 % | behind a highlighted row, cell or column (`.highlight`, `table.highlight-<n>`) |
| `--ar-table-highlight-color` | `--ar-accent` | the text of a highlighted column's header (its other cells keep theirs) |
| `--ar-table-yes` | `--ar-accent` | the check mark of `td.yes` |
| `--ar-table-no` | `--ar-muted` | the cross of `td.no` |
| `--ar-table-partial` | `--ar-accent` | the half-filled circle of `td.partial` |

`--ar-table-stripe` bands only `table.striped`. Up to 0.5, a theme or a deck that set it banded
every table: to keep that look, add `.striped` to those tables. A theme cannot do it for them; the
built-in ones that set it (meridian, aurora, carbon) band only `table.striped` now.

On a `section` slide, whose background is the accent, the section draws what a table draws in the
accent (the marks of `yes` and `partial`, a highlight, a highlighted column's header) in its text
colour, the header in its muted text (`--ar-muted`, its text colour dimmed), and `boxed`'s card as
a tint of it: change them for `.layout-section`, as `--ar-title-color`.

Tokens may be set per layout, or on any element, like every token:

```css
[data-theme="venue"] .layout-default { --ar-title-color: #fff; --ar-title-gap: 120px; } /* content slides */
[data-theme="venue"] .layout-section { --ar-footer-color: #fff; }
```

```pug
table.dense(style="--ar-table-pad: 12px 20px")
//- one row of a table tighter, in its own em
tr(style="--ar-table-pad: .2em .8em")
```

## Pros and cons

The marks of the [utility classes](components.md#utility-classes) `.pros` and `.cons`. Each is a
colour mixed with the text colour (`currentColor`, where the mark is drawn), so the same green or
red is darker on a light slide and lighter on a dark one; on a `section` slide, whose background
is the accent, and on an `overlay` one, over a picture, the layout sets both to its text colour
(change them for `.layout-section` or `.layout-overlay`, as `--ar-title-color`). Set them in a theme, at the project's `:root`, on one slide, or on the list.

| Token | Default | Meaning |
|---|---|---|
| `--ar-pros-color` | `#1a7f37` at 70 % over the text colour, in oklab (the text colour on a section or an overlay) | a pro's check |
| `--ar-cons-color` | `#cf222e` at 70 % over the text colour, in oklab (the text colour on a section or an overlay) | a con's cross |

```css
[data-theme="venue"] {
  --ar-pros-color: var(--ar-accent);
  --ar-cons-color: var(--ar-muted);
}
```

## Kicker

The `.kicker` line above a title, and its `.line`
([Kicker](../guide/slides-and-layouts.md#kicker)). Its line follows its text's colour
(`currentColor`), so a mark on it (`p.kicker.line.muted`, `.accent`) recolours it too. On a
`section`, whose background is the accent, the section sets its colour to its text colour
(`currentColor`); on an `overlay`, to the overlay's text colour (the accent may be faint on a
picture): change them for `.layout-section` or `.layout-overlay`, as `--ar-title-color`. A pill
above a title is a badge in the kicker (`p.kicker: span.badge Case study`), drawn at the kicker's
size with the badge's tokens ([Cards and badges](#cards-and-badges)).

| Token | Default | Meaning |
|---|---|---|
| `--ar-kicker-size` | `.7em` (of the text around it: the slide's, in the header) | its font size |
| `--ar-kicker-color` | `--ar-accent` (on a section and an overlay: their text colour) | its colour (`--ar-muted` for a quieter one) |
| `--ar-kicker-case` | `uppercase` | its `text-transform`: `uppercase`, `none`, `capitalize` |
| `--ar-kicker-tracking` | `.12em` | its `letter-spacing` (a smaller one, `0`, reads better with `--ar-kicker-case: none`) |
| `--ar-kicker-gap` | `.5em` (of its own size) | the space under it, above the title |
| `--ar-kicker-line-width` | `1.6em` (of its size) | `.line`'s rule: its length |
| `--ar-kicker-line-color` | its text's colour (`currentColor`) | `.line`'s rule: its colour |

Its font is the heading font (`--ar-font-heading`, else the slide's), and its weight 600.

```css
/* quieter kickers: muted, in their own case */
[data-theme="venue"] { --ar-kicker-color: var(--ar-muted); --ar-kicker-case: none; --ar-kicker-tracking: 0; }
```

## Layouts

Each layout's CSS file (the library's `layouts/`, the project's `src/layouts`) reads tokens of its
own, `--ar-layout-<layout>-<thing>`. Set them in a theme, in the project's CSS (as any token:
`:root, [data-theme]`, above), or on one slide, where each is also an attribute of `Slide`, its
`<thing>` (`Slide(layout="image-right" columns="3fr 2fr")`: [Layout parameters](../guide/slides-and-layouts.md#layout-parameters)).
A `*-footer` token is the footer's CSS `display`: `none` hides it, `flex` shows it; a slide's
`.no-footer` or `.with-footer` wins over it. Their defaults, and every colour and size a layout
draws with, are the tokens above or proportions of them, never literals
([Its values](../guide/slides-and-layouts.md#its-values)): a theme that changes `--ar-accent`,
`--ar-title` or `--ar-on-image` changes the layouts with it.

| Token | Attribute | Default | Meaning |
|---|---|---|---|
| `--ar-layout-cover-title-size` | `title-size` | 1.25x `--ar-title` | the cover's title size (its `h1`), and its `.bar`'s in proportion |
| `--ar-layout-cover-bar` | `bar` | `--ar-accent` | the colour of its `.bar` |
| `--ar-layout-cover-footer` | `footer` | `none` | the deck's footer on covers |
| `--ar-layout-section-bg` | `bg` | `--ar-accent` | a section's background (the theme's `--ar-slide-bg-image` is drawn over it) |
| `--ar-layout-section-fg` | `fg` | `--ar-accent-fg` | its text, its title and its footer, and what cards and badges on it would draw in the accent |
| `--ar-layout-section-title-size` | `title-size` | 1.4x `--ar-title` | its title size (its `h1`) |
| `--ar-layout-section-footer` | `footer` | `none` | the deck's footer on sections |
| `--ar-layout-split-columns` | `columns` | `1fr 1fr` | the two sides' widths (the body's two children), left to right, as CSS grid columns |
| `--ar-layout-split-gap` | `gap` | `--ar-gap-lg` | the space between them |
| `--ar-layout-split-divider` | `divider` | `none` | a line between them, as a CSS border (`2px solid currentColor`); none beside a right-hand side that is a `Callout` |
| `--ar-layout-grid-columns` | `columns` | balanced by the count | blocks per row, whatever their count |
| `--ar-layout-grid-rows` | `rows` | none | how many rows, whatever the count: a row holds the count divided by it, rounded up (up to 24 blocks; `columns` wins) |
| `--ar-layout-grid-max-columns` | `max-columns` | `5` | the most blocks in a row: 13 and more wrap there, no balanced row is wider |
| `--ar-layout-grid-gap` | `gap` | `--ar-gap-sm` (x .75 from 11 blocks, x .5 from 12, x .4 from 16) | the space between the blocks (the cards) |
| `--ar-layout-grid-align` | `align` | `center` | a block's content: `center` or `start` |
| `--ar-layout-grid-cards` | `cards` | `none` | each block's background, making it a card (a colour, a gradient) |
| `--ar-layout-grid-icon-size` | `icon-size` | `3em` (`2em` from 9 blocks, `1.75em` from 11, `1.5em` from 12, `1.2em` from 16) | the size of a block's leading picture or icon |
| `--ar-layout-grid-text-size` | `text-size` | `--ar-text-small` (x .9 from 11 blocks, x .82 from 12, x .72 from 16, the `h3` too) | the size of a block's text, its `p`; `1em` keeps the slide's (columns of text); given, it stays as given |
| `--ar-layout-compare-look` | `look` | `panels` | how the options are drawn: `panels`, each on a surface (the text colour at 6 %, corners `--ar-radius-lg`), or `columns`, plain columns with a line between them (any other value is `panels`) |
| `--ar-layout-compare-columns` | `columns` | one equal column per option | the options' widths, left to right, as CSS grid columns |
| `--ar-layout-compare-gap` | `gap` | `--ar-gap-lg` (1.5 times it in `columns`, room for the marker on the line) | the space between them, a length (not a percentage: the marker and the line, placed from an option, would read it as a share of the option's width) |
| `--ar-layout-compare-divider` | `divider` | `.05em solid` the text colour at 22 % | in `columns`, the line between them, as a CSS border; `none` for none |
| `--ar-layout-compare-align` | `align` | `center` | an option's content across: `center` (a list a block in the middle, its items at their start; a table or a card in its own alignment) or `start`; one option's own in its `style` |
| `--ar-layout-compare-marker` | `marker` | `none` | a sign in a disc of one size between two options, centred on the gap and on the row of options, a CSS string, quotes written (`marker="'vs'"`; `'→'` an arrow, drawn in CSS; `marker="vs"` is no string, and draws nothing) |
| `--ar-layout-compare-accent` | `accent` | `--ar-accent` | the marker's disc |
| `--ar-layout-compare-accent-fg` | `accent-fg` | `--ar-accent-fg` (`aurora`: its `--ar-bg`) | the marker's sign, on the disc |
| `--ar-layout-compare-backdrop` | `backdrop` | `--ar-bg` | the ring that parts the marker from the panels; over a `Background` picture, a colour of it, or `transparent` |
| `--ar-layout-quote-size` | `size` | 0.8x `--ar-title` | the quote's size |
| `--ar-layout-quote-mark` | `mark` | `'“'` | the decorative mark, a CSS string (quotes written: `mark="'«'"`) |
| `--ar-layout-quote-mark-color` | `mark-color` | `--ar-accent` | its colour |
| `--ar-layout-quote-align` | `align` | `center` | `center` or `start` |
| `--ar-layout-statement-size` | `size` | 1.5x `--ar-title` | the statement's size |
| `--ar-layout-statement-color` | `color` | `--ar-accent` | its colour |
| `--ar-layout-statement-align` | `align` | `center` | `center` or `start` |
| `--ar-layout-overlay-position` | `position` | `bottom-left` | where the text sits, its lines aligned to that side: `top-left`, `top`, `top-right`, `left`, `center`, `right`, `bottom-left`, `bottom` or `bottom-right` (any other value is the default) |
| `--ar-layout-overlay-scrim` | `scrim` | `.6` | how dense the scrim (`--ar-scrim`) between the picture and the text is, `0` (none; `none` too) to `1`: darkest at the corner or side the text is at and fading away from it, an even veil for `center` |
| `--ar-layout-overlay-color` | `color` | `--ar-on-image` | the text's colour, its title's and its footer's |
| `--ar-layout-caption-caption-size` | `caption-size` | `--ar-text-small` | the caption's size |
| `--ar-layout-caption-caption-align` | `caption-align` | `center` | the caption's alignment |
| `--ar-layout-image-left-columns` / `--ar-layout-image-right-columns` | `columns` | `1fr 1fr` | the two sides' widths, left to right, as CSS grid columns (`3fr 2fr`, `1fr 720px`) |
| `--ar-layout-image-left-inset` / `--ar-layout-image-right-inset` | `inset` | `0px` | padding around the picture in its zone |
| `--ar-layout-image-left-footer` / `--ar-layout-image-right-footer` | `footer` | `flex` | the deck's footer on those slides, over the picture |
| `--ar-layout-image-left-footer-bg` / `--ar-layout-image-right-footer-bg` | `footer-bg` | `none` | a backdrop under that footer (a colour, a gradient), to keep it legible over a photo |

```css
[data-theme="venue"] {
  --ar-layout-section-bg: #0b3d2e;
  --ar-layout-image-right-footer-bg: linear-gradient(transparent, color-mix(in srgb, var(--ar-scrim) 45%, transparent));
}
```

## Code (Snippet)

| Token | Default | Meaning |
|---|---|---|
| `--ar-code-theme` | `github-light` | Shiki theme; set to nothing, the code shows without colours |
| `--ar-code-size` | `42px` | standard code font size |
| `--ar-code-width` | `1520px` | standard window width |
| `--ar-code-aspect` | `16 / 9` | window shape (width / height); the window is as large as fits with this shape |
| `--ar-code-bg` | `#ffffff` | window background |
| `--ar-code-bar` | `#e9e6df` | title bar |
| `--ar-code-fg` | `#24292e` | text before colours load |
| `--ar-code-muted` | `#8b95a1` | line numbers |
| `--ar-code-title` | `#3b4048` | title bar text |
| `--ar-code-title-size` | `34px` | title bar text size |
| `--ar-code-hl` | `--ar-accent` | highlight colour: the line numbers of highlighted lines, and the highlight background unless `--ar-code-hl-bg` says |
| `--ar-code-hl-bg` | `--ar-code-hl` at 14 % (a line) or 22 % (a word) | background of highlighted lines and words; a pale colour keeps the code's colours legible on a light window (the tint of a dark highlight colour lowers their contrast) |
| `--ar-code-radius` | `14px` | window corner radius |
| `--ar-code-shadow` | `0 30px 70px rgba(0,0,0,.35), 0 8px 20px rgba(0,0,0,.2), inset 0 0 0 1px rgba(255,255,255,.06)` | the window's shadow |
| `--ar-code-shadow-room` | `70px` | room kept on each side of the window in a column of `.cols`, `.cols-*` or `.rows`, a side of `split` or a zone (they clip what is wider than them), so its shadow is not cut: keep it at least the shadow's sideways reach, its blur + spread + x offset (the widest of its shadows; `aurora` sets `90px`, `carbon` `80px`). Only sideways: they clip no height |
| `--ar-code-light-1` / `-2` / `-3` | `#ff5f57` / `#febc2e` / `#28c840` | the title bar's three lights, left to right |
| `--ar-code-duration` | `.3s` | lines and words dimming and lighting up between steps |

## Stat

[`Stat`](components.md#stat)'s look, in any slide. Set them in a theme, at the project's `:root`,
on one slide or on one Stat, in its `style` (`Stat(style="--ar-stat-size: 4em")`). Its sizes are
in `em`, of the Stat's text, so a `.text-*` class on it, `Slide.fit` and the scales size it whole;
a length in px stays as given. On a `section` slide, whose background is the accent, the section
sets `--ar-stat-good`, `--ar-stat-bad` and `--ar-stat-rule-color` to its text colour (a green, a
red or the accent would not read there; the delta's sign and mark still say which way it went):
change them for `.layout-section`, as `--ar-title-color`.

| Token | Default | Meaning |
|---|---|---|
| `--ar-stat-size` | `2.6em` | the figure's size (its unit is half of it) |
| `--ar-stat-value-color` | `currentColor` (the text's) | the figure's colour |
| `--ar-stat-label-color` | `currentColor` | the label's |
| `--ar-stat-delta-size` | `.72em` | the delta's size; beside the figure (`delta-inline`, `delta-sup`, `delta-pill`) a part of it, 17/18, 31/36 and 5/6 |
| `--ar-stat-good` | `--ar-success` | a change for the better: dark on a light slide, light on a dark one |
| `--ar-stat-bad` | `--ar-danger` | a change for the worse, mixed the same way |
| `--ar-stat-neutral` | `--ar-muted` | a change that is neither: flat, no trend, `good="none"` |
| `--ar-stat-card-pad` | `.75em` | [`StatCard`](components.md#statcard)'s padding, its card's `--ar-card-pad`: at its top and bottom, its sides .1em more; narrower than a card's, so that a figure in a third of the row fits. Its fill, edge and corners are the card's ([Cards and badges](#cards-and-badges)) |
| `--ar-stat-rule-color` | `--ar-accent` (on a section, its text colour) | a rule's colour on it (`.rule-top`: [Elevation and rules](#elevation-and-rules)) |

```css
[data-theme="venue"] {
  --ar-stat-value-color: var(--ar-accent);   /* the figures in the accent */
  --ar-stat-label-color: var(--ar-muted);
  --ar-stat-good: #0b7a4b;                   /* a brand's own green and red */
  --ar-stat-bad: #b42318;
}
```

## Timelines and processes

The look of the [utility classes](components.md#utility-classes) `.timeline` and `.process`
([Timelines and processes](../guide/composition.md#timelines-and-processes)). Their sizes are in
`em` of the list's text (resolved on the list, so the items, their text a size down, share them):
`Slide.fit`, the scales and a `.text-*` class on the list shrink or grow them with it. Their lines,
a connected card's fill and the muted text of what is still to come are tints of the text colour
(`currentColor`, `--ar-muted`), so they read on any background. On a `section` slide, whose
background is the accent, the section sets the accent of both to its text colour
(`--ar-timeline-color`, `--ar-process-color`) and the numbers to its background
(`--ar-process-number-color`): change them for `.layout-section`, as `--ar-title-color`. Set them
in a theme, at the project's `:root`, on one slide or on the list itself, in its `style`.

| Token | Default | Meaning |
|---|---|---|
| `--ar-timeline-color` | `--ar-accent` (a section's text colour on one) | a timeline's dots, its line up to the current or last done item, the current item's label and the ring around its dot |
| `--ar-timeline-line` | the text colour at 25 % over transparent | the line from dot to dot (a CSS colour) |
| `--ar-timeline-dot-size` | `.55em` | the dots' size |
| `--ar-timeline-gap` | `.8em` | the space between items: down a vertical timeline, across a horizontal one |
| `--ar-timeline-upcoming-color` | `--ar-muted` | an item still to come (`.upcoming`, or unmarked after the last done or current one): its text and its hollow dot |
| `--ar-process-color` | `--ar-accent` (a section's text colour on one) | a process's circles and chevrons, its line (or arrows) up to the current or last done step, the current step's title, ring, edge and pointer (a chevron's) |
| `--ar-process-number-color` | `--ar-accent-fg` (a section's background on one) | the numbers on them (`aurora`: its `--ar-bg`, which reads on its pink and, on a section, on the white circles) |
| `--ar-process-line` | the text colour at 25 % over transparent | the line from circle to circle (`.circles`), the arrow from card to card (`.connected`) |
| `--ar-process-size` | `1.6em` | the circles' size, the chevrons' height; a connected card's circle is 0.75x |
| `--ar-process-gap` | `1em` | the space between steps |
| `--ar-process-card-bg` | the text colour at 6 % over transparent | a connected card's fill |
| `--ar-process-chevron-gap` | `.3` | the gap between two chevrons, in em of the list's text (a number: `.3` is .3em) |
| `--ar-process-chevron-shade` | `linear-gradient(to right, rgb(0 0 0 / .08), rgb(255 255 255 / .08))`: a little darker at its start, lighter at its point, along the flow | a CSS image laid over each chevron's fill (`none`: flat), a gradient of white or black at a few percent, so that it shades whatever the fill is: the accent, the current step, a faint upcoming one; the current step's pointer keeps the plain fill |
| `--ar-process-radius` | `--ar-radius-lg`, the large step | a connected card's corners |
| `--ar-process-upcoming-color` | `--ar-muted` | a step still to come: its text, its number and its hollow circle (a chevron's fill is this colour at 18 %) |

```css
[data-theme="venue"] {
  --ar-timeline-dot-size: .7em;
  --ar-process-line: color-mix(in srgb, currentColor 40%, transparent);
}
```

## Agenda

[`Agenda`](components.md#agenda)'s look, in any slide (and a hand-written `ol.agenda`'s: its rows
and numbers). Set them in a theme, at the project's `:root`, or on one slide, in its `style`
(`Slide(style="--ar-agenda-done-opacity: 1")`). On a `section` slide, whose background is the
accent, the section sets the colours to its text colour (`currentColor`; done at 80 % of it):
change them for `.layout-section`, as `--ar-title-color`. An `Agenda` with `:highlight="false"`
marks no state, whatever these say.

| Token | Default | Meaning |
|---|---|---|
| `--ar-agenda-size` | 0.65x `--ar-title` | the rows' size: a length (px, `em`: the slide's text, or from the title's tokens), which `Slide.fit` and the scales shrink with the rest of the body; read from the slide (a theme, `:root`, the `Slide`), not from the `Agenda` itself |
| `--ar-agenda-gap` | `.35em` | the space between rows |
| `--ar-agenda-number-color` | `--ar-accent` | the numbers' colour |
| `--ar-agenda-done-color` / `-number-color` / `-opacity` / `-weight` | `--ar-muted` at 80 % / its colour / `1` / `400` | a part already given (`ar-agenda-done`): dimmed by its colour, at least 3:1 on every built-in theme |
| `--ar-agenda-current-color` / `-number-color` / `-opacity` / `-weight` | `--ar-accent` / `--ar-agenda-number-color` / `1` / `700` | the part the talk is in (`ar-agenda-current`) |
| `--ar-agenda-upcoming-color` / `-number-color` / `-opacity` / `-weight` | `currentColor` / `--ar-agenda-number-color` / `1` / `400` | the parts still to come (`ar-agenda-upcoming`): those after the current one, every one before the first section |

```css
[data-theme="venue"] {
  /* an agenda that shows no state: the three states alike */
  --ar-agenda-done-color: currentColor;
  --ar-agenda-done-number-color: var(--ar-accent);
  --ar-agenda-current-color: currentColor;
  --ar-agenda-current-weight: 400;
}
```

## Cards and badges

The look of the [utility classes](components.md#utility-classes) `.card` and `.badge`
([Cards and badges](../guide/composition.md#cards-and-badges)). A card's padding and a badge's
sizes are in `em`, of the card's text and of the badge's, so `Slide.fit` and the scales shrink them
with it; a card's edge, corners and shadow are lengths (px, as a table's rules), which stay. Their
fills and edges are tints of the text colour (`currentColor`) where they are not the accent's, so
they read on any background, a section's or a picture's too. On a `section` slide, whose
background is the accent, the section sets their accent to its text colour (`--ar-card-accent`,
`--ar-badge-accent`) and an accent badge's text to its background (`--ar-badge-accent-color`):
change them for `.layout-section`, as `--ar-title-color`. An elevated card keeps the theme's own
colours there ([Elevation and rules](#elevation-and-rules)).

| Token | Default | Meaning |
|---|---|---|
| `--ar-card-pad` | `.9em` | a card's padding, one length: at its top and bottom; its sides .1em more (one length, so that what is inside the card takes the corners left inside it) |
| `--ar-card-radius` | `--ar-radius-lg`, the large step | its corners (inside another card, a `Callout` or a compare panel, never more than the corners left inside it) |
| `--ar-card-bg` | the text colour at 6 % over transparent | a flat card's fill (a card with no variant, `.card.flat`) |
| `--ar-card-border` | `2px solid` the text colour at 22 % | an outlined card's edge, a CSS `border`; every card keeps its room, unseen on a flat one, so that the content of every card sits alike |
| `--ar-card-accent` | `--ar-accent` (a section's text colour on one) | a card's accent: the `Icon` first in it, an accent card's heading, and the two below |
| `--ar-card-accent-bg` | `--ar-card-accent` at 12 % over transparent | an accent card's fill (a flat one, elevated or not: an outlined one has none) |
| `--ar-card-accent-border` | `2px solid` `--ar-card-accent` | an accent card's edge, a CSS `border` |
| `--ar-badge-size` | `.65em` | a badge's text, of the text around it (of a heading's in a heading) |
| `--ar-badge-pad` | `.4em .7em` | its padding, around its words from the top of their capitals to their baseline (its line is trimmed to them): the same above and below keeps them in the middle, whatever the font |
| `--ar-badge-radius` | `--ar-radius-pill`, round | its corners (`terminal`: square, its pill step `0px`) |
| `--ar-badge-tint` | `14%` | how much of its tone fills a soft badge (the default style) |
| `--ar-badge-shade` | `none`, flat | a CSS image laid over a soft or solid badge's fill, e.g. a gradient of white or black at a few percent (`linear-gradient(rgb(255 255 255 / .2), transparent)`: lighter at its top), so it lifts or shades every tone |
| `--ar-badge-shadow` | `none`, flat | and its edges, a CSS `box-shadow` in `em` of its text, e.g. a line of light along its top edge and a hairline lift |
| `--ar-badge-edge` | `transparent`, none | a soft or solid badge's edge, a colour, e.g. its tone faint (`color-mix(in oklab, currentColor 14%, transparent)`) so a tint holds its shape on any background; an outlined badge's edge is its tone |
| `--ar-badge-pin-x` | `.5` | a pinned badge (`.badge.pin`, first in a card) across the card's edge, a fraction: `0` at the start of the card's content, `.5` in the middle, `1` at its end |
| `--ar-badge-pin-y` | `0` | and down: `0` on the card's top edge, `1` on its bottom one; between them inside the card, past them outside it |
| `--ar-badge-pin-dx` / `--ar-badge-pin-dy` | `0em` | a nudge across and down, a length (in `em`, of the badge) |
| `--ar-badge-pin-shadow` | a hairline shadow and a soft one under it | its lift above the card, a CSS `box-shadow` (`none`: flat; `--ar-elevation: off` lays it flat too) |
| `--ar-badge-accent` | `--ar-accent` (a section's text colour on one) | an accent badge's tone: its text and tint, a solid one's fill, an outlined one's edge |
| `--ar-badge-accent-color` | `--ar-accent-fg` (a section's background on one) | a solid accent badge's text, on `--ar-badge-accent` (`aurora`: its `--ar-bg`, which reads on its pink and, on a section, on the white badge) |

A badge's other tones are the status colours (`--ar-success`, `--ar-warning`, `--ar-danger`:
[Colours and type](#colours-and-type)); a solid one's text is the slide's background (`--ar-bg`).

The pin's place is plain CSS maths: `--ar-badge-pin-x` and `--ar-badge-pin-y` are fractions, not
percentages. The `.pin-start`, `.pin-center`, `.pin-end`, `.pin-top` and `.pin-bottom` classes set
them for one badge; a value of your own goes in the card's `style`
(`.card(style="--ar-badge-pin-x: .2")`). The pinned badge takes no room in the card, wherever it is.

```css
[data-theme="venue"] {
  --ar-card-radius: 0px;
  --ar-card-border: 2px dashed color-mix(in srgb, currentColor 30%, transparent);
}
```

```pug
//- one card a little tighter
.card(style="--ar-card-pad: .6em")
```

## Elevation and rules

`.elevated` on a card, a table or a Callout, and `.rule-top` / `-right` / `-bottom` / `-left` on
those and a Stat ([utility classes](components.md#utility-classes)). An elevated element is lifted,
a shadow under it, and nothing else: it keeps the colour and the corners it has without it. It
keeps the theme's own colours, as the theme sets them on the deck (`--ar-bg`, `--ar-fg`,
`--ar-muted`, the card's and the badge's accents), so on a section's accent and over an overlay's
picture, which change them around it, it lies on a sheet of the theme's background and reads
there. A Stat has no box to raise (`StatCard.elevated`). A rule is drawn inside the element's box,
its rounded corners kept; its colour is the element's (a Callout's type colour, a Stat's
`--ar-stat-rule-color`, a card's accent) or `--ar-rule-color`.

| Token | Default | Meaning |
|---|---|---|
| `--ar-elevation` | `on` | `off` turns `.elevated` off wherever it is set (a theme, the project's `:root`, a slide): no sheet, no shadow, each element as it is without it; a pinned badge lies flat too |
| `--ar-elevated-surface` | none on a slide in the theme's colours; on a `section` and an `overlay`, the theme's background (their layouts set it) | the sheet, under the element's own look; its text is `--ar-fg` |
| `--ar-elevated-shadow` | a hairline shadow and a soft one under it | its `box-shadow`; keep its blur not much more than the spread it is pulled in by, so it falls under the element and a box that clips its sides (a column, a side of `split`) cuts none of it |
| `--ar-rule-width` | `.22em` | a rule's thickness, of the element's text |
| `--ar-rule-look` | `band` | how a rule is drawn: `band`, the whole side, its ends cut by the rounded corners; `capsule`, a rounded bar inset from the corners; `short`, a short rounded bar at the side's start (a Stat, with no corners, always draws a line) |
| `--ar-rule-color` | `--ar-accent` | a rule's colour where the element has none of its own |

## Callout

[`Callout`](components.md#callout)'s look, in any slide. Set them in a theme, at the project's
`:root`, on one slide or on one Callout, in its `style` (`Callout(style="--ar-callout-pad: .4em")`). A type's colour is its rule, border or ring, its icon, its title and its tint (that colour over
transparent); its text keeps the text colour. Its sizes are in `em`, of its text, so `Slide.fit`,
the scales and a `.text-*` class on it size it whole; a length in px stays as given. On a
`section` slide, whose background is the accent, the section sets the five colours to its text
colour, and `--ar-callout-tint` and `--ar-callout-fill` to `0%` (a tint of its text colour over
the accent would lower its text's contrast): change them for `.layout-section`, as
`--ar-title-color`. A theme whose accent is close
to one of the fixed hues changes that type's colour (`folio`, whose accent is a vermilion, draws
`danger` in a wine red).

| Token | Default | Meaning |
|---|---|---|
| `--ar-callout-note` | `--ar-muted` at 80 % mixed with the text colour | a note's colour |
| `--ar-callout-tip` | `--ar-success` | a tip's: dark on a light slide, light on a dark one |
| `--ar-callout-key` | `--ar-accent` at 70 % mixed with the text colour | a key point's (the accent alone is under 4.5:1 on some themes' backgrounds) |
| `--ar-callout-warning` | `--ar-warning` | a warning's |
| `--ar-callout-danger` | `--ar-danger` | a danger's |
| `--ar-callout-pad` | `.55em` | its padding, one length: at its top and bottom; its sides .25em more |
| `--ar-callout-radius` | `--ar-radius-md`, the middle step | its corners (inside a card or a compare panel, never more than the corners left inside it) |
| `--ar-callout-tint` | `7%` | how much of its colour fills it, in its default look |
| `--ar-callout-fill` | `12%` | how much fills `Callout.filled` |
| `--ar-callout-border-width` | `.05em` | `Callout.outlined`'s border (transparent in the other looks, so all are one size), `Callout.ring`'s ring |
| `--ar-callout-icon-align` | `center` | its icon beside its content: `center`, in the middle of its height; `start`, on its first line |

The defaults keep its title at 4.5:1 or more on its box, in each look, in every built-in theme; a
colour of your own should too (its icon needs 3:1). On a `section`, with no tint, its title and
text have the section's own contrast, its text colour on the accent: 4.5:1 or more in every
built-in theme but `default`, whose white on its blue is 4.1:1, a section's own.

```css
[data-theme="venue"] {
  --ar-callout-key: var(--ar-fg);           /* the key point in the text colour */
  --ar-callout-tip: #0b6e4f;                /* a brand's own green */
  --ar-callout-tint: 0%;                    /* no tint: a rule (.rule-left) or a ring alone */
}
```

## Interface

The deck's own interface, outside the canvas (window px): the controls, the notice above them,
the presenter view, the list of decks, the export. The controls and the export's notes pages sit
inside the theme the deck wears; the presenter view and the list of decks sit outside every theme
(set their tokens at `:root`).

| Token | Default | Meaning |
|---|---|---|
| `--ar-ui-font` | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | the interface's font (and the notes pages'); not fetched: a system font, or `arao({ fonts: { families: [{ name, global: true }] } })` |
| `--ar-ui-mono` | `ui-monospace, "SFMono-Regular", Menlo, monospace` | code in the presenter's notes |
| `--ar-ui-text` | `16px` | the interface's base text size; its other sizes are multiples of it |
| `--ar-ui-duration` | `.2s` | panels, notices and step dots coming and going |
| `--ar-ui-duration-fast` | `.15s` | hover and press feedback |
| `--ar-ui-duration-slow` | `.25s` | the floating controls showing and hiding |

Controls (frosted glass) and the notice above them (the presenter window was blocked):

| Token | Default | Meaning |
|---|---|---|
| `--ar-controls-bg` | `rgba(28, 28, 34, .84)` | the bar's tint |
| `--ar-controls-panel-bg` | `rgba(28, 28, 34, .92)` | the jump menu's and theme picker's tint |
| `--ar-controls-sheen` | a white top-down gradient, `.16` → `.02` | the glass's sheen, over the tint |
| `--ar-controls-blur` | `blur(28px) saturate(180%) brightness(1.05)` | the backdrop filter |
| `--ar-controls-shadow` | a drop shadow and a specular edge | the bar's and panels' `box-shadow` |
| `--ar-controls-border` | `rgba(255, 255, 255, .16)` | the bar's and panels' border |
| `--ar-controls-fg` | `rgba(255, 255, 255, .94)` | text and icons |
| `--ar-controls-dim` | `rgba(255, 255, 255, .5)` | secondary text, step dots |
| `--ar-controls-line` | `rgba(255, 255, 255, .14)` | dividers, the search field's border, swatch edges |
| `--ar-controls-hover` / `--ar-controls-hover-shadow` | `rgba(255, 255, 255, .1)` / `inset 0 1px 0 rgba(255, 255, 255, .1)` | a button or item under the pointer |
| `--ar-controls-active` | `rgba(255, 255, 255, .16)` | the button of the open panel |
| `--ar-controls-field-bg` / `--ar-controls-field-shadow` | `rgba(255, 255, 255, .08)` / `inset 0 1px 2px rgba(0, 0, 0, .25)` | the search field |
| `--ar-controls-scrollbar` | `rgba(255, 255, 255, .2)` | the jump menu's scrollbar |
| `--ar-controls-accent` | `--ar-accent` (docked in the presenter view: `--ar-controls-fg`) | the current step dot, the current slide's number, the focused field |
| `--ar-controls-radius` | `8px` | items; buttons and the field 1.125x, the bar and panels 2x, the notice 1.5x, swatches .625x |
| `--ar-toast-bg` / `--ar-toast-shadow` / `--ar-toast-link` | `#1c1c22` / `0 12px 32px rgba(0, 0, 0, .35)` / `#8ab4ff` | the notice (its text and border are the controls') |

Presenter view (its own dark look, whatever the deck theme):

| Token | Default | Meaning |
|---|---|---|
| `--ar-presenter-bg` | `#14161b` | the page |
| `--ar-presenter-bar` | `#101216` | the top bar |
| `--ar-presenter-panel` | `#1c1f26` | the next step's and the notes' panels, buttons, the length editor |
| `--ar-presenter-hover` | `#272b34` | a button under the pointer |
| `--ar-presenter-frame` | `#0d0f13` | where the next step would be, after the last one |
| `--ar-presenter-line` | `#2b2f39` | borders |
| `--ar-presenter-edge` | `rgba(255, 255, 255, .16)` | the slides' own edge |
| `--ar-presenter-fg` / `-dim` / `-strong` | `#eceef2` / `#949bab` / `#fff` | text, secondary text, bold text in the notes |
| `--ar-presenter-accent` | `#5b9dff` | the notes of the step just reached, a changed length, focus rings |
| `--ar-presenter-low` / `-over` | `#f5b13d` / `#ff5a4f` | the countdown's last minutes / past the end (and an invalid length) |
| `--ar-presenter-code-bg` | `#2a2e38` | inline code in the notes |
| `--ar-presenter-scrollbar` | `#3a3f4b` | the notes' scrollbar |
| `--ar-presenter-shadow` | `0 16px 40px color-mix(in srgb, var(--ar-presenter-bg) 85%, transparent)` | the length editor's shadow (it follows `--ar-presenter-bg` set at `:root`) |
| `--ar-presenter-radius` | `10px` | buttons, the slides' corners; panels 1.4x, the length editor 1.2x, its fields .8x, inline code .5x |
| `--ar-presenter-notes-size` | `clamp(18px, .85vw + 9px, 28px)` | the notes' text size |

List of decks (`/`, its own dark look, whatever the decks' themes; its text sizes are multiples of
`--ar-ui-text`, and each cover wears its deck's theme):

| Token | Default | Meaning |
|---|---|---|
| `--ar-selector-bg` | `#14161b` | the page |
| `--ar-selector-panel` / `-raised` | `#1c1f26` / `#222631` | a card (and the notice of a missing deck) / a card under the pointer |
| `--ar-selector-frame` | `#0d0f13` | a cover's frame: around a cover of another shape, and until it is drawn |
| `--ar-selector-line` / `-line-hover` | `#2b2f39` / `#3c4252` | borders / a card's border under the pointer |
| `--ar-selector-edge` | `rgba(255, 255, 255, .08)` | a cover frame's own edge |
| `--ar-selector-sheen` / `-still` | `rgba(255, 255, 255, .11)` / `rgba(255, 255, 255, .05)` | going by in a frame until its cover is drawn / its still tint (reduced motion) |
| `--ar-selector-fg` / `-dim` | `#eceef2` / `#949bab` | text / the count, a cover's heading, a path, the arrow |
| `--ar-selector-accent` | `#5b9dff` | the heading's bar, the notice's edge, focus rings, the arrow under the pointer |
| `--ar-selector-shadow` | `0 18px 40px rgba(0, 0, 0, .38), 0 2px 8px rgba(0, 0, 0, .24)` | a card under the pointer |
| `--ar-selector-radius` | `14px` | a card; a cover's frame .5x, the notice 5/7 |

Export (`?export`; canvas px for the notes pages):

| Token | Default | Meaning |
|---|---|---|
| `--ar-export-bg` | `#2a2a2e` | behind the pages, on screen |
| `--ar-notes-page-bg` / `-fg` | `#fff` / `#1c1c22` | a notes page (`&notes`) |
| `--ar-notes-page-muted` / `-line` | `#5c5c66` / `#d4d4da` | its head (the slide's number and title) and the rule under it |
| `--ar-notes-page-step` | `#8a5a00` | "From step n" over a step's notes |
| `--ar-notes-page-text` / `-head-size` / `-step-size` | `34px` / `28px` / `24px` | its text sizes |

Set by the engine, read-only: `--ar-scale` (the stage's current scale factor; `1` in export).
