# Theme tokens

Every token, with its default (the `base` theme). Themes set tokens only, over these
defaults; the engine's CSS (each component's styles, and `styles/base.css`) reads them. A deck
that lists no theme wears `meridian`, which sets its own colours, fonts, radius, table and code
window over them ([Built-in themes](../guide/built-in-themes.md#meridian)). Sizes on the
canvas are canvas px; the interface's are window px.

How themes are written, found and applied: [Themes](../guide/themes.md).

To override a token from the project's own CSS ([Overriding tokens](../guide/themes.md#overriding-tokens)):

- `:root, [data-theme] { --ar-accent: … }` in every theme. A plain `:root` reaches only `base`
  (and the tokens a theme leaves alone, `meridian` included, which a deck that lists none wears):
  each theme declares its tokens on the deck's element (`[data-theme="x"]`), and an element's own
  declaration beats what it inherits from `:root`.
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
| `--ar-muted` | `#5b6b7b` | secondary text (`.muted`, slide number, footer), and the neutral tone ([Palette](#palette)); the same on every slide: a `.muted` line straight on a `section` is its text colour at 85 %, on an `overlay` at 80 % (each layout dims its own text; one in a card keeps this) |
| `--ar-accent` | `#2a7de1` | `h2`, cover bar, section background (their layouts' defaults), progress, highlights |
| `--ar-accent-fg` | `#fff` | text on the accent: a section's text, a process's numbers, compare's marker |
| `--ar-on-image` | `#fff` | text over a picture: an `overlay` slide's text, its title and its footer (its layout's `color` default) |
| `--ar-scrim` | `#000` | the shade laid over a picture to keep the text on it legible: the colour of `overlay`'s scrim, which the layout's `scrim` makes stronger or weaker |
| `--ar-letterbox` | `#1b2a3a` | around the canvas when the window shape differs |
| `--ar-font-sans` | `"Gelasio", Georgia, serif` | text font; a web font named here is fetched at build time ([Fonts](../guide/themes.md#fonts)), as `base`'s Gelasio is (Georgia's metrics; Georgia where it cannot be fetched) |
| `--ar-font-mono` | `ui-monospace, Menlo, monospace` | code font; a web font named here is fetched at build time |
| `--ar-font-heading` | none: the font around the heading (the text font) | the headings' font (`h1`–`h6` in a slide, the cover's and the section's titles included); a web font named here is fetched at build time |
| `--ar-text-base` | `42px` | base font size of a slide |
| `--ar-title` | `96px` | the type scale: `h1` size; `h2` is 0.6x; the slide title 0.6x and its subtitle 0.45x by default (`--ar-title-size`, `--ar-subtitle-size`); the cover's title 1.25x and the section's 1.4x by default ([Layouts](#layouts)) |
| `--ar-text-small` | `.75em` | `.text-sm` ([utility classes](components.md#utility-classes)) |
| `--ar-text-large` | `1.25em` | `.text-lg` |
| `--ar-text-xlarge` | `1.6em` | `.text-xl` |
| `--ar-highlight` | `--ar-accent` at 25 % over transparent | the marker behind `.highlight` text: a CSS background (a colour or a gradient) |
| `--ar-placeholder` | `currentColor` (the text colour where drawn) | colour of the missing-picture and missing-icon boxes |

## Palette

Six tones, the colours a component draws a meaning in: `neutral`, `accent`, `info`, `success`,
`warning`, `danger`. Each has a colour, a soft background (its tint) and an on-colour (the colour
of what is drawn on the tone itself: a solid badge's words). A badge takes any of them by its
class; a `Callout`'s types, a `Stat`'s delta, a table's marks and the checks and crosses of
`ul.pros` and `ul.cons` read them too (each in its section below). A theme sets the palette
once; each component's own token still wins, for a tweak of one component alone.

| Token | Default | Meaning |
|---|---|---|
| `--ar-neutral-color` | `--ar-muted` | the neutral tone: a neutral badge, a `Stat`'s flat delta |
| `--ar-accent` | `#2a7de1` | the accent tone ([Colours and type](#colours-and-type)) |
| `--ar-info-color` | an indigo (`#6a5be0`) at 68 % mixed with the text colour | something to know: an `info` badge, a `note` Callout |
| `--ar-success-color` | a green (`#1f7a4d`) at 68 % mixed with the text colour | good news: a `success` badge, a `tip` Callout, a Stat's good delta, a table's yes, a pro's check |
| `--ar-warning-color` | an amber (`#b86e00`) at 68 % mixed with the text colour | a risk: a `warning` badge, a `warning` Callout, a table's partial |
| `--ar-danger-color` | a red (`#c0282d`) at 68 % mixed with the text colour | bad news: a `danger` badge, a `caution` Callout, a Stat's bad delta, a table's no, a con's cross |
| `--ar-<tone>-tint` | the tone at 12 % over transparent | its soft background: a soft badge's fill, a `Callout`'s, an accent card's (`--ar-accent-tint`) |
| `--ar-<tone>-on-color` | black or white, whichever has the higher contrast with the tone's colour where it is drawn | what is drawn on the tone: a solid badge's words and dot. Worked out from the colour itself, not the background around it, so it reads on any (at 4.5:1 at least: every colour has that with black or with white), a section's tone included; the accent's is worked out the same way, and has no token |

Mixed with the text colour (`currentColor`, resolved where each is drawn), the default status
colours are dark on a light slide and light on a dark one. A theme gives its own hues, picked so
that none is mistaken for its accent and each reads on its background (4.5:1 at least):

```css
[data-theme="venue"] {
  --ar-info-color: #1f5fc4;
  --ar-success-color: #2a6e2e;
  --ar-warning-color: #94580a;
  --ar-danger-color: #b42318;
}
```

A tint is translucent: on a section, or over a picture, it is a tint of what is under it. The
palette is the same on every slide, a section's included, and so is the muted colour
(`--ar-muted`: a section or an overlay dims only its own text); a solid badge's words are black
or white by the colour of its fill. A tone drawn on a background of its own hue (an accent badge on
a section whose background is the accent), or a neutral one on a background it does not read
on, is the deck's call: a `bg` of the slide's own, or another tone.

A component's own colour moves its fill too: a `Callout`'s `--ar-callout-<type>-color`, where it
is set, gives it a fill of that colour at 12 %, so a purple tip is on a purple tint, not on the
success tone's green. Its fill token (`--ar-callout-tint`), where it is set, still wins. A card's
and a badge's tones are the palette's: a tone of your own for them is its `--ar-<tone>-color`
(and its tint), or their fill tokens (`--ar-card-tint`, `--ar-badge-tint`).

## Labels

The small, bold, spaced-out capitals of a label: a table's header, a `CompareOption`'s `h4`, a
kicker, a badge. Each of them has its own tokens, which default to these, a table header's look,
but for two: a kicker is in the accent (`--ar-kicker-color`), and a badge keeps its words as
written, a little spaced (`--ar-badge-case`, `--ar-badge-tracking`).

| Token | Default | Meaning |
|---|---|---|
| `--ar-label-size` | `.72em` | its size, of the text around it |
| `--ar-label-case` | `uppercase` | its `text-transform`: `uppercase`, `none`, `capitalize` (a badge's is its own) |
| `--ar-label-tracking` | `.06em` | its `letter-spacing` (a theme that drops the capitals sets it to `0`; a badge's is its own) |
| `--ar-label-weight` | `700` | its weight |
| `--ar-label-color` | `--ar-muted` | its colour: a table header's, a `CompareOption`'s `h4`'s (a kicker is in the accent, a badge in its tone) |

```css
[data-theme="venue"] { --ar-label-case: none; --ar-label-tracking: 0; --ar-label-color: var(--ar-accent); }
```

## Spacing and shape

| Token | Default | Meaning |
|---|---|---|
| `--ar-pad-y` | `110px` | slide padding, the safe margin: top and bottom (and the text side of `image-*`); the bottom is always at least `--ar-footer-height`, so the content never sits under the footer |
| `--ar-pad-x` | `140px` | slide padding, the safe margin: both sides (and the footer's sides) |
| `--ar-radius` | `4px` | the theme's corner radius: the three steps below are made of it ([Corners](../guide/themes.md#corners)) |
| `--ar-radius-sm` | half `--ar-radius` | the small step: the marker behind `.highlight` text |
| `--ar-radius-md` | `--ar-radius` | the middle step: a `Callout` (`--ar-callout-radius`), `Img rounded`, the missing-picture box, `grid`'s cards |
| `--ar-radius-lg` | twice `--ar-radius` | the large step: a card (`--ar-card-radius`; a `StatCard` too), a table (`--ar-table-radius`), `compare`'s panels (`look="panels"`), the code window (`--ar-code-radius`) |
| `--ar-radius-pill` | `999px` | the step of what is always round, whatever its size: a badge (`--ar-badge-radius`), a badge's dot, a timeline's dots, a rule's ends, a Stat's delta, a `Compare`'s marker, the cover's `.bar` (terminal squares them: `0px`) |
| `--ar-gap-sm` / `-md` / `-lg` | `24px` / `48px` / `80px` | `.gap-sm`, `.gap`, `.gap-lg`; `md` is the gap of `.cols`, `.rows`, `.stack` and `.row`; `lg` between `split`'s sides; `sm` between `grid`'s blocks and the footer's children |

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
| `--ar-table-stripe` | the text colour at 5 % | the band of every other body row (`none`: no bands) |
| `--ar-table-border` | `none` | a line between body rows (a CSS `border`; none under the last, which the table's end or the `tfoot`'s rule closes), with the bands or instead of them |
| `--ar-table-radius` | `--ar-radius-lg` | its corners; never more than a line of its text, and inside a surface that leaves less room in its corners, that |
| `--ar-table-head-bg` | `none` | the header cells' background (the `th` of a `thead`) |
| `--ar-table-head-color` | `--ar-label-color` (`--ar-muted`) | their text colour |
| `--ar-table-head-size` | `--ar-label-size` (`.72em`) | their size, of the table's text |
| `--ar-table-head-case` | `--ar-label-case` (`uppercase`) | their `text-transform`: `uppercase`, `none`, `capitalize` |
| `--ar-table-head-tracking` | `--ar-label-tracking` (`.06em`) | their `letter-spacing` (a theme that drops the capitals sets it to `0`) |
| `--ar-table-head-weight` | `--ar-label-weight` (`700`) | their weight |
| `--ar-table-head-rule` | `2px solid` the header's colour | the strong line under the header and over a `tfoot` (a CSS `border`) |
| `--ar-table-highlight` | `--ar-accent` at 13 % | behind a highlighted row, cell or column (`tr.highlight`, `td.highlight`, `thead th.highlight`) |
| `--ar-table-highlight-color` | `--ar-accent` | the text of a highlighted column's header (its other cells keep theirs) |
| `--ar-table-yes` | `--ar-success-color` | the check mark of `td.yes` |
| `--ar-table-no` | `--ar-danger-color` | the cross of `td.no` |
| `--ar-table-partial` | `--ar-warning-color` | the half-filled circle of `td.partial` |

Up to 0.5, a plain table had a line under every row (`--ar-table-border`, 2px) and no bands unless
a theme set `--ar-table-stripe`. Now it has the bands and no line: a theme or a deck that set
`--ar-table-border` still gets its line, with the bands (`--ar-table-stripe: none` drops them).
The built-in themes no longer set it.

A table is drawn the same on every slide, a `section` included: its marks in the palette's
tones, its header in the label's colour, its bands and its highlight translucent, a tint of what
is under them. On a section whose background is the accent, set the ones that should read there
for `.layout-section`, as `--ar-title-color`.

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

## Kicker

The `.kicker` line above a title, and its looks: `line`, the default, `pill` and `plain`
([Kicker](../guide/slides-and-layouts.md#kicker)). Its line follows its text's colour
(`currentColor`), and its pill is a tint of it, so a mark on it (`p.kicker.muted`, `.accent`)
recolours them too. Its size,
case, tracking and weight are a label's ([Labels](#labels)) unless set here; its colour is the
accent. In the header of a `section`, whose background is the accent, the section sets its
colour to its text colour (`currentColor`), as its title's: it is part of its header; in the
header of an `overlay`, to the overlay's text colour (the accent may be faint on a picture). They
set it on the header alone: a kicker further in (a card's, a side's) is in the accent, as on any
slide. Change the header's for `.layout-section > .ar-header` or `.layout-overlay > .ar-header`
(a theme's `--ar-kicker-color` for `.layout-section` alone reaches the kickers in its cards, not
its header's). A badge in
the kicker (`p.kicker.kicker-plain: Badge(tone="success") Shipped`, a pill of another tone) is drawn at
the kicker's size with the badge's tokens ([Cards and badges](#cards-and-badges)).

| Token | Default | Meaning |
|---|---|---|
| `--ar-kicker-size` | `--ar-label-size` (`.72em`, of the text around it: the slide's, in the header) | its font size |
| `--ar-kicker-color` | `--ar-accent` (in the header of a section and of an overlay: their text colour) | its colour (`--ar-muted` for a quieter one) |
| `--ar-kicker-case` | `--ar-label-case` (`uppercase`) | its `text-transform`: `uppercase`, `none`, `capitalize` |
| `--ar-kicker-tracking` | `--ar-label-tracking` (`.06em`) | its `letter-spacing` (a smaller one, `0`, reads better with `--ar-kicker-case: none`) |
| `--ar-kicker-weight` | `--ar-label-weight` (`700`) | its weight |
| `--ar-kicker-gap` | `.5em` (of its own size) | the space under it, above the title |
| `--ar-kicker-look` | `line` | the look of a kicker that names none: `line` (a short rule before its words), `pill` (its words on a soft pill) or `plain` (its words alone); read on its parent, so a theme, the project's `:root`, a slide or a block around it sets it (a class on one kicker, `kicker-line`, `kicker-pill` or `kicker-plain`, wins) |
| `--ar-kicker-line-width` | `1.6em` (of its size) | the line's rule: its length |
| `--ar-kicker-line-color` | its text's colour (`currentColor`) | the line's rule: its colour |
| `--ar-kicker-pill-pad` | `.4em .7em` (of its text) | the pill's padding, around its words from the top of their short letters (in capitals, of their capitals: its case, `uppercase` by default, or `.upper`) to their baseline, as a badge's |
| `--ar-kicker-pill-tint` | its colour at 12 % over transparent | the pill's fill |
| `--ar-kicker-pill-radius` | `--ar-radius-pill`, round | the pill's corners |

Its font is the heading font (`--ar-font-heading`, else the slide's). `--ar-kicker-look` is read
with a container style query; a browser without them draws the line.

```css
/* quieter kickers: muted, in their own case */
[data-theme="venue"] { --ar-kicker-color: var(--ar-muted); --ar-kicker-case: none; --ar-kicker-tracking: 0; }
```

## Elevation and rules

A surface is what content sits on: a card (a `StatCard` too), a `Callout`, a table, or any block
`.elevated` makes one. Each is raised above the slide by default, and `.rule`, `.rule-start`,
`.rule-end`, `.rule-top` and `.rule-bottom` draw a bar along one of its sides (start is the left,
end the right; on anything that is no surface, a `Stat` included, a rule draws nothing)
([modifiers](components.md#utility-classes)). A raised element is lifted, a shadow under it,
and nothing else: it keeps the colour and the corners it has without it (`.elevated` adds no
edge and rounds nothing), and it is drawn the same on any slide, a `section` or an `overlay`
included (its fill, translucent, a tint of what is under it). Its shadow is its surface's own
token, else `--ar-elevation`; a table inside another surface (a card, a `Callout`, an
`.elevated` block, another table) lies flat unless `.elevated` is on it. A rule is drawn inside the element's
box, its rounded corners kept; its colour is its surface's own token, else `--ar-rule-color`,
wherever either is set (the theme, the project's `:root`, a slide, a block around it, the
element's `style`), else a card's tone (its accent with none), a `Callout`'s type colour, the accent on a table or an
`.elevated` block.

| Token | Default | Meaning |
|---|---|---|
| `--ar-elevation` | a hairline shadow and a soft one under it | the system's elevation, a CSS `box-shadow`: what a card, a `Callout`, a table and `.elevated` are raised with, unless their own token says; keep its blur not much more than the spread it is pulled in by, so it falls under the element and a box that clips its sides (a column, a side of `split`) cuts none of it. `none` lays flat what is raised where it is set (a theme, the project's `:root`, a slide, a block around it, the element itself); what is no surface keeps its own shadow (a pinned badge, `--ar-badge-pin-shadow`; a `Snippet`'s window, `--ar-code-shadow`) |
| `--ar-card-elevation` | unset: `--ar-elevation` | a card's shadow (a `StatCard`'s too), a CSS `box-shadow` (`none`: flat); where set, it wins over `--ar-elevation`, wherever that one is set: a theme that sets it keeps its cards raised in a block set `--ar-elevation: none` (set this one there) |
| `--ar-callout-elevation` | unset: `--ar-elevation` | a `Callout`'s shadow, the same way |
| `--ar-table-elevation` | unset: `--ar-elevation` | a table's shadow, the same way; inside another surface a table lies flat whatever it says |
| `--ar-rule-width` | `.22em` | a rule's thickness, of the element's text |
| `--ar-rule-look` | `band` | how a rule is drawn: `band`, the whole side, its ends cut by the rounded corners; `capsule`, a rounded bar inset from the corners; `short`, a short rounded bar at the side's start |
| `--ar-rule-side` | `start` | the side of a `.rule` that names none: `start` (the left), `end` (the right), `top` or `bottom` (a `rule-*` class on it wins); read on the element, so a theme, a slide or the element's `style` sets it |
| `--ar-rule-color` | unset: the surface's own colour | a rule's colour, set anywhere (a theme, the project's `:root`, a slide, a block around it, the element's `style`): over a card's tone (its accent with none), a `Callout`'s type colour and the accent on a table or an `.elevated` block. A surface's own token, where set, wins |
| `--ar-card-rule-color` | unset | a rule's colour on a card or a `StatCard`, over `--ar-rule-color` |
| `--ar-callout-rule-color` | unset | a rule's colour on a `Callout`, over `--ar-rule-color` |
| `--ar-table-rule-color` | unset | a rule's colour on a table, over `--ar-rule-color` |

`--ar-rule-look` and `--ar-rule-side` are read with a container style query; a browser without
them draws a band, and a plain `.rule` on the left.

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

The `compare`, `quote`, `statement` and `caption` layouts are superseded by components, whose
tokens are their own ([Compare](#compare), [Quote, Statement, Caption](#quote-statement-caption)):
the `--ar-layout-compare-*`, `-quote-*`, `-statement-*` and `-caption-*` tokens below reach the
layouts only.

| Token | Attribute | Default | Meaning |
|---|---|---|---|
| `--ar-layout-cover-title-size` | `title-size` | 1.25x `--ar-title` | the cover's title size (its `h1`), and its `.bar`'s in proportion |
| `--ar-layout-cover-bar` | `bar` | `--ar-accent` | the colour of its `.bar` |
| `--ar-layout-cover-footer` | `footer` | `none` | the deck's footer on covers |
| `--ar-layout-section-bg` | `bg` | `--ar-accent` | a section's background (the theme's `--ar-slide-bg-image` is drawn over it) |
| `--ar-layout-section-fg` | `fg` | `--ar-accent-fg` | its own text: its title, the kicker in its header, its footer, the text straight on it, and a `.muted` line straight on it at 85 % (what is on it, a card or a badge, is drawn as on any slide) |
| `--ar-layout-section-title-size` | `title-size` | 1.4x `--ar-title` | its title size (its `h1`) |
| `--ar-layout-section-footer` | `footer` | `none` | the deck's footer on sections |
| `--ar-layout-split-columns` | `columns` | `1fr 1fr` | the two sides' widths (the body's two children), left to right, as CSS grid columns |
| `--ar-layout-split-gap` | `gap` | `--ar-gap-lg` | the space between them |
| `--ar-layout-split-divider` | `divider` | `none` | a line between them, as a CSS border (`2px solid currentColor`) |
| `--ar-layout-grid-columns` | `columns` | balanced by the count | blocks per row, whatever their count |
| `--ar-layout-grid-rows` | `rows` | none | how many rows, whatever the count: a row holds the count divided by it, rounded up (up to 24 blocks; `columns` wins) |
| `--ar-layout-grid-max-columns` | `max-columns` | `5` | the most blocks in a row: 13 and more wrap there, no balanced row is wider |
| `--ar-layout-grid-gap` | `gap` | `--ar-gap-sm` (x .75 from 11 blocks, x .5 from 12, x .4 from 16) | the space between the blocks (the cards) |
| `--ar-layout-grid-align` | `align` | `center` | a block's content: `center` or `start` |
| `--ar-layout-grid-cards` | `cards` | `none` | each block's background, making it a card (a colour, a gradient) |
| `--ar-layout-grid-icon-size` | `icon-size` | `3em` (`2em` from 9 blocks, `1.75em` from 11, `1.5em` from 12, `1.2em` from 16) | the size of a block's leading picture or icon |
| `--ar-layout-grid-text-size` | `text-size` | `--ar-text-small` (x .9 from 11 blocks, x .82 from 12, x .72 from 16, the `h3` too) | the size of a block's text, its `p`; `1em` keeps the slide's (columns of text); given, it stays as given |
| `--ar-layout-compare-look` | `look` | `columns` | how the options are drawn: `columns`, plain columns with a line between them (any other value too), or `panels`, each on a faint surface (the text colour at 6 %, corners `--ar-radius-lg`) |
| `--ar-layout-compare-columns` | `columns` | one equal column per option | the options' widths, left to right, as CSS grid columns |
| `--ar-layout-compare-gap` | `gap` | 1.5 times `--ar-gap-lg`, room for the marker on the line (`--ar-gap-lg` in `panels`) | the space between them, a length (not a percentage: the marker and the line, placed from an option, would read it as a share of the option's width) |
| `--ar-layout-compare-divider` | `divider` | `.05em solid` the text colour at 22 % | in `columns`, the line between them, as a CSS border; `none` for none |
| `--ar-layout-compare-align` | `align` | `center` | an option's content across: `center` (a list a block in the middle, its items at their start; a table or a card in its own alignment) or `start`; one option's own in its `style` |
| `--ar-layout-compare-marker` | `marker` | `none` | a sign in a disc of one size between two options, centred on the gap and on the row of options, a CSS string, quotes written (`marker="'vs'"`; `'→'` an arrow, drawn in CSS; `marker="vs"` is no string: it draws nothing, and warns in development); one line, never wrapped: two or three letters |
| `--ar-layout-compare-accent` | `accent` | `--ar-accent` | the marker's disc |
| `--ar-layout-compare-accent-fg` | `accent-fg` | `--ar-accent-fg` | the marker's sign, on the disc |
| `--ar-layout-compare-backdrop` | `backdrop` | `--ar-bg` | the ring that parts the marker from the line and the panels; over a `Background` picture, a colour of it, or `transparent` |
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
| `--ar-code-radius` | `--ar-radius-lg`, the large step | window corner radius |
| `--ar-code-shadow` | `0 30px 70px rgba(0,0,0,.35), 0 8px 20px rgba(0,0,0,.2), inset 0 0 0 1px rgba(255,255,255,.06)` | the window's shadow |
| `--ar-code-shadow-room` | `70px` | room kept on each side of the window in a column of `.cols`, `.cols-*` or `.rows`, a side of `split` or a zone (they clip what is wider than them), so its shadow is not cut: keep it at least the shadow's sideways reach, its blur + spread + x offset (the widest of its shadows; `aurora` sets `90px`, `carbon` `80px`). Only sideways: they clip no height |
| `--ar-code-light-1` / `-2` / `-3` | `#ff5f57` / `#febc2e` / `#28c840` | the title bar's three lights, left to right |
| `--ar-code-duration` | `.3s` | lines and words dimming and lighting up between steps |

## Timelines and processes

The look of [`Timeline`](components.md#timeline) and [`Process`](components.md#process)
([Timelines and processes](../guide/composition.md#timelines-and-processes)). Their sizes are in
`em` of the list's text (worked out on the list, so the items, their text a size down, share
them): `Slide.fit`, the scales and a `.text-*` class on the list shrink or grow them with it. A
timeline's line, the muted text of what is still to come and its faint arrows are tints of the
text colour (`currentColor`, `--ar-muted`), so they read on any background. They are drawn the
same on every slide, a `section` included, in the theme's colours, its muted one too: on one
whose background is the accent, set their colours for `.layout-section`, as `--ar-title-color`.
Set them in a theme, at the project's `:root`, on one slide, on the list in its `style`, or on one
item (the colours and each state's tokens are read on the item).

| Token | Default | Meaning |
|---|---|---|
| `--ar-timeline-color` | `--ar-accent` | a timeline's dots, its line up to the last done or current item, the current item's label and the ring around its dot |
| `--ar-timeline-line` | the text colour at 25 % over transparent | the line from dot to dot (a CSS colour) |
| `--ar-timeline-dot-size` | `.55em` | the dots' size (round: `--ar-radius-pill`, square in `terminal`) |
| `--ar-timeline-gap` | `.8em` | the space between items: down a vertical timeline, across a horizontal one |
| `--ar-timeline-done-color` / `-dot-color` / `-opacity` / `-weight` | `currentColor` / `--ar-timeline-color` / `1` / `400` | an item done: its text (its label and the rest), its dot, its opacity, its text's weight (its label stays bold) |
| `--ar-timeline-current-color` / `-dot-color` / `-opacity` / `-weight` | `currentColor` / `--ar-timeline-color` / `1` / `400` | the current item; unset, its label is in `--ar-timeline-color`, set, in this colour too |
| `--ar-timeline-upcoming-color` / `-dot-color` / `-opacity` / `-weight` | `--ar-muted` / its colour / `1` / `400` | an item still to come: its text, its hollow dot's ring |
| `--ar-process-color` | `--ar-accent` | a process's arrows, the pointer under the current step, that step's title |
| `--ar-process-number-color` | `--ar-accent-fg` | the numbers in the arrows |
| `--ar-process-size` | `1.6em` | the arrows' height (their numbers are 0.42x, their points 0.4x deep) |
| `--ar-process-gap` | `1em` | the space between the steps' columns |
| `--ar-process-chevron-gap` | `.3em` | the gap between two arrows, along their edge: a length (`em`: of the list's text); one that is no length is `0` |
| `--ar-process-chevron-shade` | `linear-gradient(to right, rgb(0 0 0 / .08), rgb(255 255 255 / .08))` | a CSS image laid over each arrow's fill, darker at its start and lighter at its point; `none`: flat arrows |
| `--ar-process-done-color` / `-chevron-color` / `-number-color` / `-opacity` / `-weight` | `currentColor` / `--ar-process-color` / `--ar-process-number-color` / `1` / `400` | a step done: its text (its title and the rest), its arrow's fill, its number, its opacity, its text's weight (its title stays bold) |
| `--ar-process-current-color` / `-chevron-color` / `-number-color` / `-opacity` / `-weight` | `currentColor` / `--ar-process-color` / `--ar-process-number-color` / `1` / `400` | the current step (its arrow's colour is its pointer's too); unset, its title is in `--ar-process-color`, set, in this colour too |
| `--ar-process-upcoming-color` / `-chevron-color` / `-number-color` / `-opacity` / `-weight` | `--ar-muted` / its colour at 18 % / its colour / `1` / `400` | a step still to come: its text, its faint arrow, its number |

An item with no state (a list with no `current`, no `v-step` and no `state`) is drawn in
`--ar-timeline-color` and `--ar-process-color`, its text in the text colour.

```css
[data-theme="venue"] {
  --ar-timeline-dot-size: .7em;
  --ar-process-chevron-shade: none;    /* flat arrows */
  --ar-process-chevron-gap: .2em;
  --ar-process-done-opacity: .6;       /* the steps done, dimmed */
}
```

Earlier versions took a number for `--ar-process-chevron-gap` (`.3`, in `em`): write it as a length
now (`.3em`).

## Pros and cons

The marks of the [utility classes](components.md#utility-classes) `.pros` and `.cons`. By default
the palette's success and danger tones (`--ar-success-color`, `--ar-danger-color`:
[Palette](#palette)), the same pair a success or danger badge, a `Stat`'s delta and a table's marks
use: by default a colour mixed with the text colour (`currentColor`, where the mark is drawn), so
the same green or red is darker on a light slide and lighter on a dark one. They are the same on
every slide, a `section` and an `overlay` included (change them for `.layout-section` or
`.layout-overlay`, as `--ar-title-color`). Set them in a theme, at the project's `:root`, on one
slide, or on the list.

| Token | Default | Meaning |
|---|---|---|
| `--ar-pros-color` | `--ar-success-color` | a pro's check |
| `--ar-cons-color` | `--ar-danger-color` | a con's cross |

```css
[data-theme="venue"] {
  --ar-pros-color: var(--ar-accent);
  --ar-cons-color: var(--ar-muted);
}
```

## Agenda

[`Agenda`](components.md#agenda)'s look, in any slide (and a hand-written `ol.agenda`'s: its rows
and numbers). Set them in a theme, at the project's `:root`, or on one slide, in its `style`
(`Slide(style="--ar-agenda-done-opacity: 1")`). It is drawn the same on every slide, a
`section` included: on one whose background is the accent, set its colours for
`.layout-section` (below), as `--ar-title-color`. An `Agenda` with `:highlight="false"` marks no
state, whatever these say.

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
/* an agenda on a section whose background is the accent: in its text colour */
[data-theme="venue"] .layout-section {
  --ar-agenda-number-color: currentColor;
  --ar-agenda-current-color: currentColor;
  --ar-agenda-done-color: color-mix(in srgb, currentColor 80%, transparent);
  --ar-agenda-done-number-color: currentColor;
}
```

## Cards and badges

The look of [`Card`](components.md#card) and [`Badge`](components.md#badge)
([Cards and badges](../guide/composition.md#cards-and-badges)). A card's padding and a badge's
sizes are in `em`, of the card's text and of the badge's, so `Slide.fit` and the scales shrink them
with it; a card's edge, corners and shadow are lengths (px, as a table's rules), which stay. Their
fills and edges are tints of the text colour (`currentColor`) or of a tone ([Palette](#palette)),
translucent, so they read on any background, a section's or a picture's too. They are drawn the
same on every slide, a `section` included: an accent card or badge on a section whose background
is the accent is the deck's call (another tone, or a `bg` of the slide's own). A card's shadow is
`--ar-card-elevation`, else `--ar-elevation` ([Elevation and rules](#elevation-and-rules)).

| Token | Default | Meaning |
|---|---|---|
| `--ar-card-pad` | `.9em` | a card's padding, one length: at its top and bottom; its sides .1em more (one length, so that what is inside the card takes the corners left inside it) |
| `--ar-card-radius` | `--ar-radius-lg`, the large step | its corners (inside another card, never more than the corners left inside it) |
| `--ar-card-bg` | the text colour at 6 % over transparent | a soft card's fill, with no tone (the default look) |
| `--ar-card-border` | `2px solid` the text colour at 22 % | an outlined card's edge, with no tone, a CSS `border`; every card keeps its room, unseen on a soft one with no tone, so that the content of every card sits alike |
| `--ar-card-accent` | `--ar-accent` | the accent of a card with no tone: the `Icon` first in it, its rule (a toned card's are its tone's) |
| `--ar-card-tint` | its tone's tint (`--ar-<tone>-tint`) | a toned soft card's fill, a colour, for every tone (an outlined one has none) |
| `--ar-card-tone-border` | `2px solid` its tone's colour | a toned card's edge, a CSS `border`, for every tone |
| `--ar-badge-size` | `--ar-label-size` (`.72em`) | a badge's text, of the text around it (of a heading's in a heading) |
| `--ar-badge-weight` | `--ar-label-weight` (`700`) | its weight ([Labels](#labels)) |
| `--ar-badge-case` | `none`: its words as written | its `text-transform` (`uppercase`: in capitals, as `.upper` does for one badge) |
| `--ar-badge-tracking` | `.02em` | its `letter-spacing` |
| `--ar-badge-pad` | `.4em .7em` | its padding, around its words from the top of their short letters (the x-height; in capitals, from the top of their capitals) to their baseline (its line is trimmed to them): the same above and below keeps them in the middle, whatever the font |
| `--ar-badge-radius` | `--ar-radius-pill`, round | its corners (`terminal`: square, its pill step `0px`) |
| `--ar-badge-tint` | its tone's tint (`--ar-<tone>-tint`) | a soft badge's fill (the default style), a colour, for every tone |
| `--ar-badge-pin-x` | `.5` | a pinned badge (`Badge(pin)`, anywhere in a surface) across its surface's edge, a fraction: `0` at the start of the surface's content, `.5` in the middle, `1` at its end |
| `--ar-badge-pin-y` | `0` | and down: `0` on the surface's top edge, `1` on its bottom one; between them inside it, past them outside it |
| `--ar-badge-pin-dx` / `--ar-badge-pin-dy` | `0em` | a nudge across and down, a length (in `em`, of the badge) |
| `--ar-badge-pin-shadow` | a hairline shadow and a soft one under it | its lift above its surface, a CSS `box-shadow` (`none`: flat; its own: `--ar-elevation` leaves it) |

A badge's tones are the palette's six ([Palette](#palette)): its words in the tone, on the tone's
tint; a solid one on the tone, its words in the tone's on-colour (`--ar-<tone>-on-color`): black
or white, whichever reads better on its fill, worked out from the fill itself, on a section as on
any slide.

The pin's place is plain CSS maths: `--ar-badge-pin-x` and `--ar-badge-pin-y` are fractions, not
percentages. They place a bare `pin`; a place given (`pin="top-end"`) is where it is, whatever
they say, and `--ar-badge-pin-dx` and `-dy` nudge either. A value of your own goes in the
badge's `style`, or its surface's (`Card(style="--ar-badge-pin-x: .2")`). The pinned badge takes
no room in its surface, wherever it is.

```css
[data-theme="venue"] {
  --ar-card-radius: 0px;
  --ar-card-border: 2px dashed color-mix(in srgb, currentColor 30%, transparent);
}
```

```pug
//- one card a little tighter
Card(style="--ar-card-pad: .6em")
```

## Stat

[`Stat`](components.md#stat)'s look, in any slide, and [`StatCard`](components.md#statcard)'s.
Set them in a theme, at the project's `:root`, on one slide, on a block around some Stats, or on
one Stat, in its `style` (`Stat(style="--ar-stat-size: 4em")`). Its sizes are in `em`, of the
Stat's text, so a `.text-*` class on it, `Slide.fit` and the scales size it whole; a length in px
stays as given. `--ar-stat-delta-size` is the one that is no length: a plain number (a length there
is ignored, and the delta keeps the label's size). It is drawn the same on every slide, a
`section` included (change them for `.layout-section`, as `--ar-title-color`).

| Token | Default | Meaning |
|---|---|---|
| `--ar-stat-size` | `2.6em` | the figure's size (its unit is half of it) |
| `--ar-stat-value-color` | `currentColor` (the text's) | the figure's colour |
| `--ar-stat-label-color` | `currentColor` | the label's |
| `--ar-stat-delta-size` | `1` | the delta's size, a ratio of the label's, a plain number: `1` the label's size, `1.2` a fifth larger, `.9` a tenth smaller |
| `--ar-stat-delta-place` | `below` | where the delta is, a keyword: `below` (under the label, where the text is aligned), `top-end` (above the figure, at its end) or `bottom-end` (at the foot, under the caption, at its end). Each is a row of its own that Stats side by side keep level. Any other value, or a browser without container style queries, `below`. One Stat's: in its `style` |
| `--ar-stat-icon-up` | a triangle up (an SVG `data:` URI) | the mark before a delta that went up: any CSS image, its shape (its alpha) drawn in the delta's colour, as large as fits a box as tall as the delta's capitals and a little wider, in its middle (an image, not `none`: a mask of none hides nothing, and the whole box is drawn; `trend="none"` on a Stat drops its mark) |
| `--ar-stat-icon-down` | a triangle down | the mark before a delta that went down |
| `--ar-stat-icon-flat` | a bar | the mark before a flat delta |
| `--ar-stat-good` | `--ar-success-color` | a change for the better: dark on a light slide, light on a dark one |
| `--ar-stat-bad` | `--ar-danger-color` | a change for the worse, mixed the same way |
| `--ar-stat-neutral` | `--ar-neutral-color` (`--ar-muted`) | a change that is neither: flat, no trend, `good="none"` |
| `--ar-stat-card-pad` | `.75em` | [`StatCard`](components.md#statcard)'s padding, its card's `--ar-card-pad`: at its top and bottom, its sides .1em more; narrower than a card's, so that a figure in a third of the row fits. Its fill, edge, corners and lift are the card's ([Cards and badges](#cards-and-badges)) |

`--ar-stat-delta-place` is read with a container style query, as `--ar-rule-side` is: on the
Stat's own parts, from the Stat, so it may be set on the Stat itself, or anywhere around it.

```css
[data-theme="venue"] {
  --ar-stat-value-color: var(--ar-accent);   /* the figures in the accent */
  --ar-stat-label-color: var(--ar-muted);
  --ar-stat-good: #0b7a4b;                   /* a brand's own green and red */
  --ar-stat-bad: #b42318;
  --ar-stat-delta-place: top-end;            /* every delta above its figure */
  --ar-stat-icon-up: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 19V5M5 12l7-7 7 7'/%3E%3C/svg%3E");
                                             /* an arrow up for a rise (its stroke the shape) */
}
```

```pug
//- one slide's deltas a little larger, at the foot
Slide(style="--ar-stat-delta-size: 1.2; --ar-stat-delta-place: bottom-end")
```

## Compare

[`Compare`](components.md#compare)'s look, in any slide. Set them in a theme, at the project's
`:root`, on one slide, or on the `Compare` in its `style`; `--ar-compare-align` on one
`CompareOption` too.

| Token | Default | Meaning |
|---|---|---|
| `--ar-compare-columns` | one equal column per option | the options' widths, left to right, as CSS grid columns (`2fr 1fr`) |
| `--ar-compare-gap` | 1.5 times `--ar-gap-lg`, room for the marker on the line | the space between them, a length (not a percentage: the marker and the line, placed from an option, would read it as a share of the option's width) |
| `--ar-compare-divider` | `.05em solid` the text colour at 22 % | the line between two options, a CSS border (`Compare(:divider="false")` for none) |
| `--ar-compare-align` | `center` | an option's content across: `center` (a list a block in the middle, its items at their start; a table or a card in its own alignment) or `start` |
| `--ar-compare-marker-bg-color` | `--ar-accent` | the marker's disc |
| `--ar-compare-marker-fg-color` | `--ar-accent-fg` | its sign, on the disc |
| `--ar-compare-marker-ring-color` | `--ar-bg` | the ring that parts the marker from the line; over a `Background` picture, a colour of it, or `transparent` |

The marker's sign is `--ar-compare-marker-fg-color` on `--ar-compare-marker-bg-color`: a theme
whose `--ar-accent-fg` is faint on its accent sets the first.

## Callout

[`Callout`](components.md#callout)'s look, in any slide. Set them in a theme, at the project's
`:root`, on one slide or on one Callout, in its `style` (`Callout(style="--ar-callout-pad: .4em")`).
A type's colour is its icon, its title and a rule on it (`--ar-callout-rule-color` or
`--ar-rule-color`, where set, win there); its text keeps the text colour. Its fill
is its tone's tint, or, where its colour is set (`--ar-callout-<type>-color`), that colour at
12 %: a tip given a brand's purple is on a purple tint (`--ar-callout-tint`, set, wins over
both). The five types are GitHub's alerts, and their colours the palette's tones
([Palette](#palette)): `note` the info tone, `tip` success, `important` the accent, `warning`
warning, `caution` danger. Its sizes are in `em`, of its text, so `Slide.fit`, the scales and a
`.text-*` class on it size it whole; a length in px stays as given. It is raised as a card is
([Elevation and rules](#elevation-and-rules)): `--ar-callout-elevation`, else `--ar-elevation`;
`none` on it or around it lays it flat. It is drawn the same on every slide, a `section` included, its tint translucent,
a tint of what is under it: change its colours for `.layout-section`, as `--ar-title-color`,
where they should read on a section's background.

| Token | Default | Meaning |
|---|---|---|
| `--ar-callout-note-color` | `--ar-info-color` | a note's colour |
| `--ar-callout-tip-color` | `--ar-success-color` | a tip's: dark on a light slide, light on a dark one |
| `--ar-callout-important-color` | `--ar-accent` | an important one's |
| `--ar-callout-warning-color` | `--ar-warning-color` | a warning's |
| `--ar-callout-caution-color` | `--ar-danger-color` | a caution's |
| `--ar-callout-pad` | `.55em` | its padding, one length: at its top and bottom; its sides .25em more |
| `--ar-callout-radius` | `--ar-radius-md`, the middle step | its corners (inside a card, never more than the corners left inside it) |
| `--ar-callout-tint` | its type's tone's tint (`--ar-<tone>-tint`); where its type's colour is set, that colour at 12 % | its fill, a colour, for every type |
| `--ar-callout-icon-align` | `center` | its icon beside its content: `center`, in the middle of its height; `start`, on its first line |

The built-in themes keep a type's title at 4.5:1 or more on its box, but `base`'s `important`,
the accent, at 3.2:1 (its title is large text, which needs 3:1); a colour of your own should
too (its icon needs 3:1).

```css
[data-theme="venue"] {
  --ar-callout-important-color: var(--ar-fg); /* the important one in the text colour */
  --ar-callout-tip-color: #0b6e4f;            /* a brand's own green, on a tint of it */
  --ar-callout-icon-align: start;             /* the icon on the first line */
}
```

## Quote, Statement, Caption

[`Quote`](components.md#quote), [`Statement`](components.md#statement) and
[`Caption`](components.md#caption), in any slide. Set them in a theme, at the project's `:root`,
on one slide, or on the component in its `style`. The sizes from `--ar-title` are parts of the
title's token, so `Slide.fit` and the scales shrink them as they shrink the title.

| Token | Default | Meaning |
|---|---|---|
| `--ar-quote-size` | 0.8x `--ar-title` | the quote's size |
| `--ar-quote-mark-color` | `--ar-accent` | its decorative mark (the mark itself is the `mark` prop) |
| `--ar-quote-author-color` | `--ar-muted` | its author, under it |
| `--ar-statement-size` | 1.5x `--ar-title` | the statement's figure or phrase |
| `--ar-statement-value-color` | `--ar-accent` | its colour |
| `--ar-statement-text-color` | `--ar-muted` | what explains it, under it (at the text's size) |
| `--ar-caption-size` | `--ar-text-small` | a Caption's text, under its picture |
| `--ar-caption-color` | `--ar-muted` | its colour |
| `--ar-caption-align` | `center` | its alignment: `center`, `start` or `end` |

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
