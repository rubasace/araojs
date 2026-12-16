# Theme tokens

Every token, with its default: the engine's, which the `base` theme wears but for four colours
its page needs to read (`--ar-muted-color`, `--ar-success-color`, `--ar-warning-color`,
`--ar-table-head-color`: [base](../guide/built-in-themes.md#base)). Themes set tokens only, over these
defaults; the engine's CSS (each component's styles, and `styles/base.css`) reads them. A deck
that lists no theme wears `meridian`, which sets its own colours, fonts, radius, table and code
window over them ([Built-in themes](../guide/built-in-themes.md#meridian)). Sizes on the
canvas are canvas px; the interface's are window px.

How themes are written, found and applied: [Themes](../guide/themes.md).

To override a token from the project's own CSS ([Overriding tokens](../guide/themes.md#overriding-tokens)):

- `:root, [data-theme] { --ar-accent-color: … }` in every theme. A plain `:root` reaches only `base`
  (and the tokens a theme leaves alone, `meridian` included, which a deck that lists none wears):
  each theme declares its tokens on the deck's element (`[data-theme="x"]`), and an element's own
  declaration beats what it inherits from `:root`.
- `[data-theme="aurora"] { … }` in one theme.
- `[data-theme] .layout-section { … }` for a token a theme sets inside a layout.
- The project's CSS loads after araojs's, as it does from `src/main.js` (imported after `araojs`)
  or a deck's `<style>`: at equal specificity, the later rule wins.

The layouts' colours and sizes default to the tokens below, so `--ar-accent-color` restyles every
layout at once.

Every token is named the same way:

- a colour ends in `-color` (`--ar-accent-color`, `--ar-card-accent-color`), and what is drawn on
  a colour, in `-foreground` (`--ar-accent-foreground`, `--ar-<tone>-foreground`);
- a soft fill, a colour too, ends in `-tint` (`--ar-<tone>-tint`, `--ar-card-tint`,
  `--ar-badge-tint`, `--ar-table-stripe-tint`);
- a padding is two lengths, `-pad-y` at the top and bottom and `-pad-x` at the sides
  (`--ar-pad-y`, `--ar-card-pad-x`); a size ends in `-size`, a gap in `-gap`;
- a side is `start`, `end`, `top` or `bottom` (`.rule-end`), a place one of the nine points,
  `top-start` … `bottom-end` (`--ar-stat-delta-place: top-end`);
- a component's tokens start with its name (`--ar-card-…`, `--ar-process-chevron-…`), a layout's
  with `--ar-layout-<name>-…` (each also `layout-<thing>` on its slide);
- a keyword token names every value it takes, its default included (`--ar-rule-look: band`,
  `--ar-kicker-look: line`, `--ar-stat-delta-place: below`), so a theme or a slide can ask for
  the default by name.

What the engine works out from a token is a private copy of the same name, `--_ar-…`
(`--ar-card-tint` → `--_ar-card-tint`): never set one, it is no part of the API.

## Colours and type

| Token | Default | Meaning |
|---|---|---|
| `--ar-bg-color` | `#f6f3ec` | slide background colour |
| `--ar-fg-color` | `#1b2a3a` | text colour |
| `--ar-muted-color` | `#64748b` (a standard slate grey; `base`'s `#607086`) | secondary text (`.muted`, slide number, footer), and the neutral tone ([Palette](#palette)): one grey; the same on every slide: a `.muted` line straight on a `section` is its text colour at 85 % (the layout dims its own text; one in a card keeps this) |
| `--ar-accent-color` | `#2a7de1` | `h2`, cover bar, section background (their layouts' defaults), progress, highlights |
| `--ar-accent-foreground` | `#fff` | text on the accent: a section's text, a process's numbers, a `Compare`'s marker |
| `--ar-accent-alt-color` | unset: the section's background with its lightness flipped, its hue kept (light on a dark section, dark on a light one), at 4.5:1 on it at least | the second accent: a section's accent ([The second accent](#the-second-accent)) |
| `--ar-accent-alt-foreground` | unset: black or white, whichever has the higher contrast with the second accent | text on the second accent: on a section, a process's numbers, a solid accent badge's words |
| `--ar-letterbox-color` | `#1b2a3a` | around the canvas when the window shape differs |
| `--ar-font-sans` | `"Gelasio", Georgia, serif` | text font; a web font named here is fetched at build time ([Fonts](../guide/themes.md#fonts)), as `base`'s Gelasio is (Georgia's metrics; Georgia where it cannot be fetched) |
| `--ar-font-mono` | `ui-monospace, Menlo, monospace` | code font; a web font named here is fetched at build time |
| `--ar-font-heading` | none: the font around the heading (the text font) | the headings' font (`h1`–`h6` in a slide, the cover's and the section's titles included); a web font named here is fetched at build time |
| `--ar-text-base` | `42px` | base font size of a slide |
| `--ar-title` | `96px` | the type scale: `h1` size; `h2` is 0.6x; the slide title 0.6x and its subtitle 0.45x by default (`--ar-title-size`, `--ar-subtitle-size`); the cover's title 1.25x and the section's 1.4x by default ([Layouts](#layouts)) |
| `--ar-text-small` | `.75em` | `.text-sm` ([utility classes](components.md#utility-classes)) |
| `--ar-text-large` | `1.25em` | `.text-lg` |
| `--ar-text-xlarge` | `1.6em` | `.text-xl` |
| `--ar-highlight-color` | `--ar-accent-color` | a highlight's colour, a colour: the marker behind `.highlight` text is it at 25 %; a highlighted row, cell or column of a table, at 13 %, and the header of a highlighted column, in it; a `Snippet`'s highlights too, unless `--ar-code-hl-color` says ([Code](#code-snippet)). A `highlight-<tone>` class on one wins |
| `--ar-placeholder-color` | `currentColor` (the text colour where drawn) | colour of the missing-picture and missing-icon boxes |

## Palette

Six tones, the colours a component draws a meaning in: `neutral`, `accent`, `info`, `success`,
`warning`, `danger`. Each has a colour, a soft background (its tint) and a foreground (the colour
of what is drawn on the tone itself: a solid badge's words). A badge takes any of them by its
`tone`; a `Callout`'s types, a `Stat`'s delta, a table's marks and the checks and crosses of
`ul.pros` and `ul.cons` read them too (each in its section below). And one colour more, of no
tone (no tint, no foreground: no badge or card takes it): `important`, an important `Callout`'s,
`.rule-important`'s and `.highlight-important`'s, a colour of its own, never the accent. A theme
sets the palette once; each component's own token still wins, for a tweak of one component alone.

| Token | Default | Meaning |
|---|---|---|
| `--ar-neutral-color` | `--ar-muted-color` | the neutral tone: a neutral badge, a `Stat`'s flat delta, a `note` Callout |
| `--ar-accent-color` | `#2a7de1` | the accent tone ([Colours and type](#colours-and-type)) |
| `--ar-info-color` | `#2563eb` (a blue) | something to know: an `info` badge, a `tip` Callout |
| `--ar-success-color` | `#16a34a` (a green; `base`'s `#038e3d`) | good news: a `success` badge, a Stat's good delta, a table's yes, a pro's check |
| `--ar-warning-color` | `#d97706` (an amber; `base`'s `#bc6604`) | a risk: a `warning` badge, a `warning` Callout, a table's partial |
| `--ar-danger-color` | `#dc2626` (a red) | bad news: a `danger` badge, a `caution` Callout, a Stat's bad delta, a table's no, a con's cross |
| `--ar-important-color` | `#7c3aed` (a violet) | the one thing to remember: an `important` Callout, `.rule-important`, `.highlight-important` |
| `--ar-<tone>-tint` | the tone at 12 % over transparent | its soft background: a soft badge's fill, a toned card's (`--ar-accent-tint` an accent one's) |
| `--ar-<tone>-foreground` | black or white, whichever has the higher contrast with the tone's colour where it is drawn | what is drawn on the tone: a solid badge's words and dot. Worked out from the colour itself, not the background around it, so it reads on any opaque colour (at 4.5:1 at least: every colour has that with black or with white), a section's tone included; the accent's is worked out the same way, and has no token. A tone's colour is opaque: of a translucent one, it is the pick of that colour alone, not of what shows through it (in development, a solid badge on one warns). In a browser without relative colour syntax from `currentColor` (CSS `color(from currentColor …)`, which older browsers lack), the theme's background where it is drawn (`--ar-bg-color`), and the accent's `--ar-accent-foreground`: a theme's palette is set against them, but a colour of the deck's may not read on them; set `--ar-<tone>-foreground` where those browsers matter |

The defaults are standard colours, the same on every slide (the neutral one is the muted grey,
which each theme sets for its page). A theme sets its own where one does not read on its page, in
its hue (the built-in light themes a darker `success` and `warning`, the dark ones a lighter
`important`: [Contrast](../guide/built-in-themes.md#contrast)), or apart from its accent, and leaves
its accent as it is:

```css
[data-theme="venue"] {
  --ar-success-color: #2a6e2e;   /* a green further from a green accent */
}
```

A tint is translucent: on a section, or over a picture, it is a tint of what is under it. The
palette is the same on every slide, a section's included (but the accent, which on a section is
its second one: [The second accent](#the-second-accent)), and so is the muted colour
(`--ar-muted-color`: a section dims only its own text); a solid badge's words are black or white by
the colour of its fill. A neutral tone, or another, on a background it does not read on is the
deck's call: a `layout-bg-color` of the slide's own, or another tone.

A `Callout`'s colour is its tone's, one token, `--ar-callout-color` ([Callout](#callout)): its
fill, opaque, follows it. A card's and a badge's tones are the palette's: a tone of your own for
them is its `--ar-<tone>-color` (and its tint), or their fill tokens (`--ar-card-tint`,
`--ar-badge-tint`); an `Avatar`'s, `--ar-avatar-color` and `--ar-avatar-tint` ([Avatar](#avatar)).

## The second accent

On a section, whose background is the accent, the accent would not stand out. So a `section`
slide (`layouts/section.css`) makes the second accent its accent, inside itself: everything
drawn there in the accent (its `.kicker`, an accent `Badge`, the current item of an `Agenda`, a
`Timeline` or a `Process`, a rule, a highlight, `.accent` text) is in `--ar-accent-alt-color`,
and what is drawn on it (a process's numbers, a solid accent badge's words) in
`--ar-accent-alt-foreground`. No component knows: the section sets `--ar-accent-color` and
`--ar-accent-foreground` on its children. Its own background (`layout-bg-color`, the theme's
accent by default) stays the theme's accent.

A theme sets them; unset, the second accent is the section's background (its colour, not a
picture or a gradient a theme draws over it) with its lightness flipped and its hue kept, light
on a dark section and dark on a light one, as far as it needs to be from it to read at 4.5:1
(black or white at the limit: on a mid-tone blue, `base`'s, a navy close to black), and the text
on it black or white, whichever reads better. `aurora` sets its own, a pale pink, over its
gradient; every other built-in theme takes the default. In a browser without relative colour
syntax, the default is the section's text colour, and the text on it its background: a theme that
sets only its accent (a light one, under white text) sets these two where such browsers matter.

A token whose default is the accent follows the section's (a table's head, a highlight, a rule):
its default is worked out where it is drawn. A reference to another token is worked out where it
is set, though: `var(--ar-accent-color)` or `var(--ar-fg-color)` set at a theme's root is its
page's colour everywhere, on a section too, whose background may hide it (a section changes its
text colour, not `--ar-fg-color`). That is right for a colour meant to stay the page's; one that
should follow a nested context (a section, a tone) is not aliased at the root: leave it unset for
the accent, set it to `currentColor` for the text colour where it is drawn (a section's on a
section), or set it in that context, where it is then worked out: a colour of its own at the root
and the default back on a section
(`[data-theme="venue"] .layout-section { --ar-table-head-color: initial; }`), or a reference set
on the section itself (`terminal`'s section text,
`--ar-layout-section-fg-color: var(--ar-accent-color)` on `.layout-section`: its page's green, on
purpose).

```css
[data-theme="venue"] {
  --ar-accent-alt-color: #ffd23f;        /* the section's accent: a yellow on the blue */
  --ar-accent-alt-foreground: #0e0f11;
}
```

## Labels

The small, bold, spaced-out capitals of a label: a table's header, a `CompareOption`'s `h4`, a
kicker, a badge. Each of them has its own tokens, which default to these, a table header's look,
but for three: a kicker and a table's header are in the accent (`--ar-kicker-color`,
`--ar-table-head-color`), and a badge keeps its words as written, a little spaced
(`--ar-badge-case`, `--ar-badge-tracking`).

| Token | Default | Meaning |
|---|---|---|
| `--ar-label-size` | `.72em` | its size, of the text around it |
| `--ar-label-case` | `uppercase` | its `text-transform`: `uppercase`, `none`, `capitalize` (a badge's is its own) |
| `--ar-label-tracking` | `.06em` | its `letter-spacing` (a theme that drops the capitals sets it to `0`; a badge's is its own) |
| `--ar-label-weight` | `700` | its weight |
| `--ar-label-color` | `--ar-muted-color` | its colour: a `CompareOption`'s `h4`'s (a kicker and a table's header are in the accent, a badge in its tone) |

```css
[data-theme="venue"] { --ar-label-case: none; --ar-label-tracking: 0; --ar-label-color: currentColor; }
```

## Spacing and shape

| Token | Default | Meaning |
|---|---|---|
| `--ar-pad-y` | `110px` | slide padding, the safe margin: top and bottom (and the text side of `image-*`); the bottom is at least `--ar-footer-height`, so the content never sits under the footer (`full`, which has no padding, aside) |
| `--ar-pad-x` | `140px` | slide padding, the safe margin: both sides (and the footer's sides) |
| `--ar-radius` | `4px` | the theme's corner radius: the three steps below are made of it ([Corners](../guide/themes.md#corners)) |
| `--ar-radius-sm` | half `--ar-radius` | the small step: the marker behind `.highlight` text |
| `--ar-radius-md` | `--ar-radius` | the middle step: a `Callout` (`--ar-callout-radius`), `Img rounded`, the missing-picture box |
| `--ar-radius-lg` | twice `--ar-radius` | the large step: a card (`--ar-card-radius`; a `StatCard` too), a table (`--ar-table-radius`), a window (`--ar-frame-radius`: a `Frame`'s, a `Snippet`'s too) |
| `--ar-radius-pill` | `999px` | the step of what is always round, whatever its size: a badge (`--ar-badge-radius`), a badge's dot, a timeline's dots, a rule's ends, a Stat's delta, a `Compare`'s marker, the cover's `.bar` (terminal squares them: `0px`) |
| `--ar-gap-sm` / `-md` / `-lg` | `24px` / `48px` / `80px` | `.gap-sm`, `.gap`, `.gap-lg`; `md` is the gap of `.cols`, `.rows`, `.stack` and `.row`; `lg` between `split`'s sides; `sm` between `grid`'s blocks and the footer's children |

Inside what `Slide(fit)` and the scales size (the body of a slide with `fit` or a `scale`, a
block with a `.scale-*`), `--ar-title`, `--ar-gap-sm`, `-md`, `-lg` and `--ar-text-base` are
declared again at the factor they size it by, from the slide's own value: whatever reads them
there shrinks with the text, a heading, a gap, an `Agenda`, the CSS of your own layouts too
([When it does not fit](../guide/composition.md#when-it-does-not-fit)). Set them in a theme, at
`:root` or on the slide; one set on the body or on that block is taken as given.

Sizes in `em` there are worked out on the slide, in the slide's text, before the factor:
- one of those tokens given in `em` (a theme's `--ar-gap-md: 1em`) is the slide's text inside
  what fit and the scales shrink, and the text of the element that uses it everywhere else (a
  `.text-lg` around a `.cols` widens its gap there, not inside a fitted body);
- a layout's own sizes are always worked out on the slide, so one given in `em` is the slide's
  text wherever it is drawn: a `grid`'s `layout-icon-size="3em"`, `layout-gap` and
  `layout-text-size`, `split`'s `layout-gap`, the `cover`'s title size and `--ar-title-gap` (as
  the header has them), and `--ar-agenda-size`.

## Background, motion, addons

| Token | Default | Meaning |
|---|---|---|
| `--ar-slide-bg-image` | `none` | default slide background: a gradient, or `url(…)` relative to the theme file; drawn over the slide's own colour (a section's accent, `style="background: …"`), not on a slide with a `Background` (its own, or the deck's) |
| `--ar-slide-bg-position` | `center` | its position |
| `--ar-slide-bg-opacity` | `1` | its opacity |
| `--ar-background-tint-color` | `--ar-bg-color` | a `Background`'s tint where `tint` names no colour (`Background(tint)`); `tint="bg"` is always `--ar-bg-color` |
| `--ar-background-tint-opacity` | `.5` | how strong a tint is, `0`..`1` (its `tint-opacity`) |
| `--ar-background-tint-reach` | `85%` | how far a tint's gradient goes from its side, a percentage of the slide (its `tint-reach`) |
| `--ar-background-tint-soft` | `.6` | how soon a tint's gradient fades, `0`..`1`: `0` holds the full tint up to its reach, `1` fades from the edge (its `tint-soft`) |
| `--ar-step-duration` | `.35s` | fade time of `v-step` (and of the glide of `.collapse` steps) |
| `--ar-slide-duration` | `.4s` | fade from one slide to the next |
| `--ar-progress-height` | `8px` | `ProgressBar` height |
| `--ar-progress-duration` | `.35s` | `ProgressBar`'s move to the new position |
| `--ar-slide-number-size` | `24px` | `SlideNumber`'s text size |

A theme can leave a layout without its default background, and a slide can too:
`[data-theme="x"] .layout-section { --ar-slide-bg-image: none; }`, `Slide(style="--ar-slide-bg-image: none")`.
The tint tokens are a `Background`'s, its props win over them on that one
([Background](components.md#background)); set on a `Background` with a class, they apply to it alone.

## Slide zones and content

The title tokens style the slide's title (`.ar-title`: the heading its header starts with, in
every layout), not every `h1`/`h2`; the subtitle tokens its subtitle (`.ar-subtitle`: the
headings right after it, of another tag). The title looks the same whatever its tag, `h1` or
`h2` ([Titles](../guide/slides-and-layouts.md#titles)). A layout may set them for its slides or
style its own title: the cover's and the section's take their size from their layout
([Layouts](#layouts)), the cover's is in the text colour, a section's title and subtitle in its
text colour; on a `full` slide the title is read, not drawn.

| Token | Default | Meaning |
|---|---|---|
| `--ar-title-size` | 0.6x `--ar-title` | the title's font size, whatever its tag |
| `--ar-title-color` | `--ar-accent-color` | the title's colour |
| `--ar-title-align` | `match-parent` (as the slide's text) | `start`, `center`, `end`: the title's and its subtitle's, on the slides that give no `align` (a slide's `align` sets it on that slide) |
| `--ar-title-gap` | 0.6x the title's size | space under the header (the title and its subtitle), before the body; a length (em there is the slide's text size) |
| `--ar-subtitle-size` | 0.45x `--ar-title` | the subtitle's font size |
| `--ar-subtitle-color` | `--ar-muted-color` (on a section: its text colour) | the subtitle's colour |
| `--ar-subtitle-gap` | `.2em` (of the subtitle) | space above the subtitle, under the title |
| `--ar-header-height` | `auto` (as tall as the title) | a length: a header band, at least this tall, the title centred in it, `--ar-title-gap` under the band |
| `--ar-body-align` | `start` | `start`, `center` or `end`: where the body sits, top to bottom (on one slide, its `align` sets it: [Placing the content](../guide/slides-and-layouts.md#placing-the-content)); anything else is `start` |
| `--ar-list-gap` | `0` | space between list items |
| `--ar-footer-height` | `88px` | the footer band, at the bottom of the slide, in its bottom padding (made at least this tall where the footer shows) |
| `--ar-footer-size` | `24px` | footer text size |
| `--ar-footer-color` | `--ar-muted-color` (on a section: its text colour) | footer text colour |
| `--ar-footer-align` | `space-between` | how the footer's children spread: `flex-start`, `center`, `flex-end`, `space-between` |

A table's ([Tables](../guide/slides-and-layouts.md#tables)): a plain one, and the classes that vary
it.

| Token | Default | Meaning |
|---|---|---|
| `--ar-table-pad-y` | `.5em` | a cell's padding at its top and bottom; set on the table or around it, its `em` are the table's text, the header's cells included (their smaller text keeps it); set on a row group, a row or a cell, it pads those cells, in their own `em` |
| `--ar-table-pad-x` | `.8em` | and at its sides, read the same way |
| `--ar-table-compact-pad-y` / `--ar-table-compact-pad-x` | `.22em` / `.6em` | a cell's padding in `table.compact` |
| `--ar-table-stripe-tint` | the page's text colour (`--ar-fg-color`) at 5 % | the band of every other body row (`none`: no bands) |
| `--ar-table-border` | `none` | a line between body rows (a CSS `border`; none under the last, which the table's end or the `tfoot`'s rule closes), with the bands or instead of them |
| `--ar-table-radius` | `--ar-radius-lg` | its corners; never more than a line of its text, and inside a surface that leaves less room in its corners, that |
| `--ar-table-head-bg-color` | `transparent` | the header cells' background (the `th` of a `thead`) |
| `--ar-table-head-color` | `--ar-accent-color` (on a section, its second one) | their text colour (`base`'s its grey on its page, the default on a section; `meridian`'s and `folio`'s the text colour where they are drawn, `currentColor`, and `aurora`'s on a section) |
| `--ar-table-head-size` | `--ar-label-size` (`.72em`) | their size, of the table's text |
| `--ar-table-head-case` | `--ar-label-case` (`uppercase`) | their `text-transform`: `uppercase`, `none`, `capitalize` |
| `--ar-table-head-tracking` | `--ar-label-tracking` (`.06em`) | their `letter-spacing` (a theme that drops the capitals sets it to `0`) |
| `--ar-table-head-weight` | `--ar-label-weight` (`700`) | their weight |
| `--ar-table-head-rule` | `2px solid` the header's colour | the strong line under the header and over a `tfoot` (a CSS `border`) |
| `--ar-table-yes-color` | `--ar-success-color` | the check mark of `td.yes` |
| `--ar-table-no-color` | `--ar-danger-color` | the cross of `td.no` |
| `--ar-table-partial-color` | `--ar-warning-color` | the half-filled circle of `td.partial` |

A table is drawn the same on every slide, a `section` included: its marks in the palette's
tones, its header in the label's colour, its bands and its highlight translucent, a tint of what
is under them (its highlight, in the accent, is in a section's second one:
[The second accent](#the-second-accent)). On a section, set the ones that should read on its
background for `.layout-section`, as `--ar-title-color`.

Tokens may be set per layout, or on any element, like every token:

```css
[data-theme="venue"] .layout-default { --ar-title-color: #fff; --ar-title-gap: 120px; } /* content slides */
[data-theme="venue"] .layout-section { --ar-footer-color: #fff; }
```

```pug
table.dense(style="--ar-table-pad-y: 12px; --ar-table-pad-x: 20px")
//- one row of a table tighter, in its own em
tr(style="--ar-table-pad-y: .2em")
```

## Kicker

The `.kicker` line above a title, and its looks: `line`, the default, and `plain`
([Kicker](../guide/slides-and-layouts.md#kicker)). Its line follows its text's colour
(`currentColor`), so a mark on it (`p.kicker.muted`, `.accent`) recolours it too. Its size,
case, tracking and weight are a label's ([Labels](#labels)) unless set here; its colour is the
accent, on a `section` too, where the accent is the section's second one
([The second accent](#the-second-accent)), which stands out on its background. A badge in
the kicker (`p.kicker.kicker-plain: Badge(tone="success") Shipped`: a pill above a title) is drawn at
the kicker's size with the badge's tokens ([Cards and badges](#cards-and-badges)).

| Token | Default | Meaning |
|---|---|---|
| `--ar-kicker-size` | `--ar-label-size` (`.72em`, of the text around it: the slide's, in the header) | its font size |
| `--ar-kicker-color` | `--ar-accent-color` (on a section: its second accent) | its colour (`--ar-muted-color` for a quieter one) |
| `--ar-kicker-case` | `--ar-label-case` (`uppercase`) | its `text-transform`: `uppercase`, `none`, `capitalize` |
| `--ar-kicker-tracking` | `--ar-label-tracking` (`.06em`) | its `letter-spacing` (a smaller one, `0`, reads better with `--ar-kicker-case: none`) |
| `--ar-kicker-weight` | `--ar-label-weight` (`700`) | its weight |
| `--ar-kicker-gap` | `.5em` (of its own size) | the space under it, above the title |
| `--ar-kicker-look` | `line` | the look of a kicker that names none: `line` (a short rule before its words) or `plain` (its words alone); read on its parent, so a theme, the project's `:root`, a slide or a block around it sets it (a class on one kicker, `kicker-line` or `kicker-plain`, wins) |
| `--ar-kicker-line-width` | `1.6em` (of its size) | the line's rule: its length |
| `--ar-kicker-line-color` | its text's colour (`currentColor`) | the line's rule: its colour |

Its font is the heading font (`--ar-font-heading`, else the slide's). `--ar-kicker-look` is read
with a container style query; a browser without them draws the line.

```css
/* quieter kickers: muted, in their own case */
[data-theme="venue"] { --ar-kicker-color: var(--ar-muted-color); --ar-kicker-case: none; --ar-kicker-tracking: 0; }
```

## Elevation and rules

A surface is what content sits on: a card (a `StatCard` too), a `Callout`, a table, or any block
`.elevated` makes one. Each is raised above the slide by default, and `.rule`, `.rule-start`,
`.rule-end`, `.rule-top` and `.rule-bottom` draw a bar along one of its sides (start is the left,
end the right; on anything that is no surface, a `Stat` included, a rule draws nothing)
([modifiers](components.md#utility-classes)). A raised element is lifted, a shadow under it,
and nothing else: it keeps the colour and the corners it has without it (`.elevated` adds no
edge and rounds nothing), and it is drawn the same on any slide, a `section` included (its
fill, translucent, a tint of what is under it). Its shadow is its surface's own
token, else `--ar-elevation`; a table inside another surface (a card, a `Callout`, an
`.elevated` block, another table) lies flat unless `.elevated` is on it. A rule is drawn inside the element's
box, its rounded corners kept; its colour is a tone class on it (`.rule-success`…), else `--ar-rule-color`,
wherever it is set (the theme, the project's `:root`, a slide, a block around it, the
element's `style`), else a card's tone (its accent with none), a `Callout`'s colour, the accent on a table or an
`.elevated` block.

| Token | Default | Meaning |
|---|---|---|
| `--ar-elevation` | a hairline shadow and a soft one under it | the system's elevation, a CSS `box-shadow`: what a card, a `Callout`, a table, `.elevated` and a `Frame` are raised with, unless their own token says; keep its blur not much more than the spread it is pulled in by, so it falls under the element and a box that clips its sides (a column, a side of `split`) cuts none of it. `none` lays flat what is raised where it is set (a theme, the project's `:root`, a slide, a block around it, the element itself). A `Frame` (a `Snippet`'s window too) is raised with it where `--ar-frame-shadow` is unset ([Frames](#frames)); a pinned badge keeps its own shadow, `--ar-badge-pin-shadow` |
| `--ar-card-elevation` | unset: `--ar-elevation` | a card's shadow (a `StatCard`'s too), a CSS `box-shadow` (`none`: flat); where set, it wins over `--ar-elevation`, wherever that one is set: a theme that sets it keeps its cards raised in a block set `--ar-elevation: none` (set this one there) |
| `--ar-callout-elevation` | unset: `--ar-elevation` | a `Callout`'s shadow, the same way |
| `--ar-table-elevation` | unset: `--ar-elevation` | a table's shadow, the same way; inside another surface a table lies flat whatever it says |
| `--ar-elevated-pad-y` | `0px` | the padding of a ruled block `.elevated` makes a surface (a `div`, a figure; not a card, a `Callout` or a table, which have their own) on the side its rule is on, top or bottom, under the rule's room: `0px`, the room alone. It pads nothing else: a block with no rule, and a ruled one's other sides, keep their own padding. A length (`0px`, not `0`, which cannot be added to) |
| `--ar-elevated-pad-x` | `0px` | … the same, on the start or the end |
| `--ar-rule-width` | `.22em` | a rule's thickness, of the element's text. The side it is on has room for 3.2 times as much, so a thick rule never covers the text: on a card, a `StatCard`, a `Callout` and a table, its padding there (its own where that is more); on an `.elevated` block, its padding token there (`--ar-elevated-pad-y` or `-x`) and that room (on a plain list's start, the browser's indent for its markers too), the bar inside its border (its other sides, its size, its edge, its shadow and what it clips are its own). A padding written on an `.elevated` block's ruled side itself (its `style`), not through its token, is its own: that room is not kept |
| `--ar-rule-look` | `band` | how a rule is drawn: `band`, the whole side, its ends cut by the rounded corners; `capsule`, a rounded bar inset from the corners; `short`, a short rounded bar at the side's start |
| `--ar-rule-color` | unset: the surface's own colour | a rule's colour, set anywhere (a theme, the project's `:root`, a slide, a block around it, the element's `style`): over a card's tone (its accent with none), a `Callout`'s colour and the accent on a table or an `.elevated` block. A tone class on the element (`.rule-info`…) wins |

`--ar-rule-look` is read with a container style query; a browser without them draws a band. The
side is a class: `.rule` alone is on the start, as `.rule-start`.

## Layouts

Each layout's CSS file (the library's `layouts/`, the project's `src/layouts`) reads tokens of its
own, `--ar-layout-<layout>-<thing>`. Set them in a theme, in the project's CSS (as any token:
`:root, [data-theme]`, above), or on one slide, where each is also an attribute of `Slide`,
`layout-<thing>` (`Slide(layout="image-right" layout-columns="3fr 2fr")`: [Layout parameters](../guide/slides-and-layouts.md#layout-parameters)).
Whether a layout shows the deck's footer is its own CSS, no token; a slide's `footer` prop
(`footer`, `:footer="false"`) wins over it. The tokens' defaults, and every colour and size a layout
draws with, are the tokens above or proportions of them, never literals
([Its values](../guide/slides-and-layouts.md#its-values)): a theme that changes `--ar-accent-color` or
`--ar-title` changes the layouts with it. `full` has none: it places one thing on the whole
canvas, and draws nothing.

| Token | Attribute | Default | Meaning |
|---|---|---|---|
| `--ar-layout-cover-title-size` | `layout-title-size` | 1.25x `--ar-title` | the cover's title size (its `h1`), and its `.bar`'s in proportion |
| `--ar-layout-cover-bar-color` | `layout-bar-color` | `--ar-accent-color` | the colour of its `.bar` |
| `--ar-layout-section-bg-color` | `layout-bg-color` | `--ar-accent-color` | a section's background (the theme's `--ar-slide-bg-image` is drawn over it) |
| `--ar-layout-section-fg-color` | `layout-fg-color` | `--ar-accent-foreground` | its own text: its title, its footer, the text straight on it, and a `.muted` line straight on it at 85 % (what is on it, a card or a badge, is drawn as on any slide, the accent there its second one: [The second accent](#the-second-accent)) |
| `--ar-layout-section-title-size` | `layout-title-size` | 1.4x `--ar-title` | its title size (its `h1`) |
| `--ar-layout-split-columns` | `layout-columns` | `1fr 1fr` | the two sides' widths (the body's two children), left to right, as CSS grid columns |
| `--ar-layout-split-gap` | `layout-gap` | `--ar-gap-lg` | the space between them |
| `--ar-layout-split-divider` | `layout-divider` | `none` | a line between them, as a CSS border (`2px solid currentColor`) |
| `--ar-layout-grid-columns` | `layout-columns` | balanced by the count | blocks per row, whatever their count |
| `--ar-layout-grid-rows` | `layout-rows` | none | how many rows, whatever the count: a row holds the count divided by it, rounded up (up to 24 blocks; `layout-columns` wins) |
| `--ar-layout-grid-max-columns` | `layout-max-columns` | `5` | the most blocks in a row: 13 and more wrap there, no balanced row is wider |
| `--ar-layout-grid-gap` | `layout-gap` | `--ar-gap-sm` (x .75 from 11 blocks, x .5 from 12, x .4 from 16) | the space between the blocks |
| `--ar-layout-grid-align` | `layout-align` | `center` | a block's content: `center` or `start` (where the rows sit is the slide's `align`) |
| `--ar-layout-grid-icon-size` | `layout-icon-size` | `3em` (`2em` from 9 blocks, `1.75em` from 11, `1.5em` from 12, `1.2em` from 16) | the size of a block's leading picture or icon |
| `--ar-layout-grid-text-size` | `layout-text-size` | `--ar-text-small` (x .9 from 11 blocks, x .82 from 12, x .72 from 16, the `h3` too) | the size of a block's text, its `p`; `1em` keeps the slide's (columns of text); given, it stays as given |
| `--ar-layout-image-left-columns` / `--ar-layout-image-right-columns` | `layout-columns` | `1fr 1fr` | the two sides' widths, left to right, as CSS grid columns (`3fr 2fr`, `1fr 720px`) |
| `--ar-layout-image-left-inset` / `--ar-layout-image-right-inset` | `layout-inset` | `0px` | padding around the picture in its zone |
| `--ar-layout-image-left-footer-bg` / `--ar-layout-image-right-footer-bg` | `layout-footer-bg` | `none` | a backdrop under the deck's footer, drawn over the picture (a colour, a gradient), to keep it legible over a photo |

```css
[data-theme="venue"] {
  --ar-layout-section-bg-color: #0b3d2e;
  --ar-layout-image-right-footer-bg: linear-gradient(transparent, color-mix(in srgb, var(--ar-bg-color) 70%, transparent));
}
```

## Img

An [`Img`](components.md#its-caption)'s caption, under its picture. Set them in a theme, at the
project's `:root`, on one slide, or on the `Img` in its `style`.

| Token | Default | Meaning |
|---|---|---|
| `--ar-caption-size` | `--ar-text-small` | the caption's text |
| `--ar-caption-color` | `--ar-muted-color` | its colour |
| `--ar-caption-align` | `center` | its alignment: `center`, `start` or `end` |

## Code (Snippet)

The code's own look, in a [`Snippet`](components.md#snippet). Its window is a `Frame`'s: the bar,
its lights and title, the corners, the shadow, the window's shape and width are the frames'
tokens ([Frames](#frames)).

| Token | Default | Meaning |
|---|---|---|
| `--ar-code-theme` | `github-light` | Shiki theme; set to nothing, the code shows without colours |
| `--ar-code-size` | `42px` | the code's standard font size (a `Snippet`'s `size` says its own): a snippet that would not fit at it shrinks, down to `--ar-frame-min-scale` of it; a terminal `Frame`'s text too |
| `--ar-code-bg-color` | `#ffffff` | under the code: a `Snippet`'s window, a terminal `Frame`'s screen |
| `--ar-code-fg-color` | `#24292e` | text before colours load; a terminal `Frame`'s text |
| `--ar-code-muted-color` | `#8b95a1` | line numbers |
| `--ar-code-hl-color` | unset: `--ar-highlight-color` (the accent, unless the theme sets it) | highlight colour: the line numbers of highlighted lines, and the highlight background unless `--ar-code-hl-tint` says. A theme's highlight colour is its code's too, unless it sets this one |
| `--ar-code-hl-tint` | `--ar-code-hl-color` at 14 % (a line) or 22 % (a word) | background of highlighted lines and words; a pale colour keeps the code's colours legible on a light window (the tint of a dark highlight colour lowers their contrast) |
| `--ar-code-duration` | `.3s` | lines and words dimming and lighting up between steps |

**Renamed in this version.** The window's tokens were the code's; the window is a `Frame`'s now,
and they are the frames', for a `Frame` and a `Snippet` alike. The old names are gone, with no
alias: a theme that sets one sets nothing. Rename them:

| Old name | New name |
|---|---|
| `--ar-code-bar-color` | `--ar-frame-bar-color` |
| `--ar-code-title-color` | `--ar-frame-bar-foreground` |
| `--ar-code-title-size` | `--ar-frame-text-size` |
| `--ar-code-light-1-color` / `-2` / `-3` | `--ar-frame-light-1-color` / `-2` / `-3` |
| `--ar-code-radius` | `--ar-frame-radius` |
| `--ar-code-shadow` | `--ar-frame-shadow` |
| `--ar-code-shadow-room` | `--ar-frame-shadow-room` |
| `--ar-code-aspect` | `--ar-frame-aspect` |
| `--ar-code-width` | `--ar-frame-width` |

Their defaults are a frame's: the bar a shade of the slide and its title the text colour at 78 %
(they were fixed colours), the shadow `--ar-elevation` where `--ar-frame-shadow` is unset
(lighter than the old one; `--ar-elevation: none` lays a snippet flat there), and the room beside
it `24px` (it was `70px`; the built-in themes that keep a larger shadow set theirs). The highlight
colour's default is `--ar-highlight-color` (it was the accent; no built-in theme sets
`--ar-highlight-color`, so none changes). And a snippet's code no longer shrinks without end: it
stops at `--ar-frame-min-scale` (`.6`) of its size, as a `Frame`'s content does, and is cut past
it, which the layout lint says (`--ar-frame-min-scale: 0` on the `Snippet` or its slide shrinks it
as before).

## Frames

The look of a [`Frame`](components.md#frame), and of a `Snippet`'s window, which is one. Every
value is a token: set them in a theme, at the project's `:root`, on one slide, on a block around
it, or on one `Frame` in its `style`. The ones whose default is another token follow it, and the
frame's `chrome` (`light`, `dark`) changes the default of the bar's, the body's and a terminal
screen's colours to its own palette, below: a default, which these tokens, set anywhere around
the frame or on it, win over.

A window (`browser`, `window`, `terminal`, a `Snippet`'s):

| Token | Default | Meaning |
|---|---|---|
| `--ar-frame-aspect` | `16 / 9` | a window's shape (width / height), its bar included: it is as large as fits with this shape |
| `--ar-frame-width` | `1520px` | the widest a window is (with `fit` too) |
| `--ar-frame-bar-size` | `80px` | the bar's height |
| `--ar-frame-bar-pad` | `30px` | its padding at both ends |
| `--ar-frame-text-size` | `34px` | a title's and an address's size |
| `--ar-frame-light-size` | `24px` | the three lights' size |
| `--ar-frame-light-gap` | `18px` | the space between them |
| `--ar-frame-light-1-color` / `-2` / `-3` | `#ff5f57` / `#febc2e` / `#28c840` | the three lights, left to right |
| `--ar-frame-field-size` | `52px` | a browser's address field: its height |
| `--ar-frame-chrome-min` | `.7` | a number: the least the bar shrinks to. The bar's sizes above are its full size, in a window 1380px wide or more; in a narrower one they shrink with it, down to this share of them |
| `--ar-frame-bar-color` | the text colour at 8 % over the slide's background | a window's bar: a shade of the slide, as a card's fill |
| `--ar-frame-bar-foreground` | the text colour at 78 % over the slide's background | its title, its address and its marks (4.5:1 at least on the address field) |
| `--ar-frame-field-color` | `--ar-frame-bar-foreground` at 11 % over the bar | a browser's address field |
| `--ar-frame-field-radius` | `--ar-radius-md`, the middle step | its corners (never rounder than a pill) |
| `--ar-frame-edge-color` | `--ar-frame-bar-foreground` at 16 % (a device's: `--ar-frame-body-foreground` at 16 %) | a hairline around the frame's edge, and under a window's bar |
| `--ar-frame-radius` | `--ar-radius-lg`, the large step | a window's corners: square in a square theme (`terminal`) |
| `--ar-frame-font` | `--ar-font-sans` | a title's and an address's font |

Its screen:

| Token | Default | Meaning |
|---|---|---|
| `--ar-frame-pad` | `.6em .8em` | the padding around text or blocks on the screen (`em`: of its text); none around one `Img`, `img`, `video` or `Deck` alone on it |
| `--ar-frame-min-scale` | `.6` | the least what is on a screen shrinks to when it would not fit, a share of its size (as `Slide(fit)`'s floor), a `Snippet`'s code too (of its standard size): past it, it is cut, and the layout lint says so (kind `frame`). `0`: no floor, it shrinks as far as it must |
| `--ar-frame-screen-color` | `--ar-bg-color` | under what is on the screen |
| `--ar-frame-screen-foreground` | the text colour around it (`currentColor`) | its text |
| `--ar-frame-terminal-color` | `--ar-code-bg-color` | a terminal's screen |
| `--ar-frame-terminal-foreground` | `--ar-code-fg-color` | its text |
| `--ar-frame-terminal-font` | `--ar-font-mono` | its font |
| `--ar-frame-terminal-size` | `--ar-code-size` | its text's size, before it shrinks to fit |

A `Snippet`'s window sets its own screen: the code's background (`--ar-code-bg-color`) and text, no
padding (the code has its own).

A device (`phone`, `tablet`, `laptop`, `desktop`, `watch`):

| Token | Default | Meaning |
|---|---|---|
| `--ar-frame-body-color` | the text colour at 88 % over the slide's background | a device's body, its bezel: its outline stands out on any slide |
| `--ar-frame-body-foreground` | `--ar-bg-color` | what is drawn on it (a camera, a laptop's notch) |
| `--ar-frame-island-color` | nearly black (the body at 12 % in black) | a phone's island, whatever the body, as a real one |
| `--ar-frame-camera-color` | `--ar-frame-body-foreground` at 35 % over the body | a camera, a laptop's notch |
| `--ar-frame-base-color` | the body with 15 % of `--ar-frame-body-foreground` | a laptop's base, a desktop's stand, a watch's band |

A device keeps its own shape and corners in every theme (a phone is round whatever the theme's
radius). Each part is a fraction of the device's width, a number with no unit (devices.css's
measures), so it fits any box:

| Token | Default | Meaning |
|---|---|---|
| `--ar-frame-<kind>-aspect` | phone `.4931`, tablet `.7198`, laptop `1.7584`, desktop `1.3187`, watch `.5618` | its shape, width / height: an iPhone 14 Pro (428 x 868), an iPad Pro (560 x 778), a MacBook Pro with its base (740 x 421), a 16:9 screen with its chin and its stand, a 45 mm watch with its band |
| `--ar-frame-<kind>-bezel` | phone `.044`, tablet `.048`, laptop `.0122`, desktop `.018`, watch `.07` | the bezel around its screen |
| `--ar-frame-<kind>-radius` | phone `.159`, tablet `.064`, laptop `.027`, desktop `.018`, watch `.24` | its body's corners (a laptop's lid: its top ones) |
| `--ar-frame-<kind>-screen-radius` | phone `.115`, tablet `.02`, laptop `.008`, desktop `.004`, watch `.17` | its screen's corners |
| `--ar-frame-phone-island-width` / `-height` / `-top` | `.28` / `.082` / `.068` | a phone's island: its width, its height, and how far below the body's top |
| `--ar-frame-tablet-camera` | `.011` | a tablet's camera, its size (a laptop's and a desktop's are a part of their bezel) |
| `--ar-frame-laptop-lid` | `.835` | a laptop's lid, its width (its base is the whole width) |
| `--ar-frame-laptop-chin` / `--ar-frame-desktop-chin` | `.031` / `.06` | the bezel under the screen |
| `--ar-frame-laptop-base` / `-notch` | `.028` / `.16` | a laptop's base, its height; the notch to open it, its width |
| `--ar-frame-desktop-stand-width` / `-stand-height` / `-foot-width` | `.14` / `.12` / `.3` | a desktop's stand: its neck's width and height, its foot's width |
| `--ar-frame-watch-band` | `.7` | a watch's band, its width |

Raised, and its palettes:

| Token | Default | Meaning |
|---|---|---|
| `--ar-frame-shadow` | unset: `--ar-elevation` | its shadow, a CSS `box-shadow` drawn around its outline (a phone's corners, a laptop's base), not its box; `none`: flat. Where set it wins over `--ar-elevation`: every built-in theme but `base` sets its own, so `--ar-elevation: none` leaves its frames raised (set this one there too). `.elevated` on a frame raises it with `--ar-elevation` whatever this says |
| `--ar-frame-shadow-room` | `24px` | room kept on each side of a frame in a column of `.cols`, `.cols-*` or `.rows`, a side of `split` or a zone (they clip what is wider than them), so its shadow is not cut: keep it at least the shadow's sideways reach, its blur + spread + x offset (the widest of its shadows; `meridian`, `folio` and `terminal` set `70px`, `carbon` `80px`, `aurora` `90px`). Only sideways: they clip no height |
| `--ar-frame-chrome-light-color` / `-foreground` | `#e3e5e9` / `#3b3f47` | `chrome="light"`: the default of a window's bar and a device's body, and of what is drawn on them (the title, the address); `--ar-frame-bar-color`, `--ar-frame-bar-foreground`, `--ar-frame-body-color` or `--ar-frame-body-foreground`, where set, win |
| `--ar-frame-chrome-light-screen-color` / `-screen-foreground` | `#f7f8fa` / `#1f2328` | … of a terminal's screen, and its text (`--ar-frame-terminal-color` and `-foreground` win) |
| `--ar-frame-chrome-dark-color` / `-foreground` | `#24262b` / `#c6c9d0` | `chrome="dark"`: the same |
| `--ar-frame-chrome-dark-screen-color` / `-screen-foreground` | `#15161a` / `#e4e6eb` | … a terminal's screen, and its text |

```css
/* a theme's frames: flat, square, a darker bar */
[data-theme="venue"] {
  --ar-frame-shadow: none;
  --ar-frame-radius: 0px;
  --ar-frame-bar-color: #d9dde3;
}
```

## Timelines and processes

The look of [`Timeline`](components.md#timeline) and [`Process`](components.md#process)
([Timelines and processes](../guide/composition.md#timelines-and-processes)). Their sizes are in
`em` of the list's text (worked out on the list, so the items, their text a size down, share
them): `Slide(fit)`, the scales and a `.text-*` class on the list shrink or grow them with it. A
timeline's line, the muted text of what is still to come and its faint chevrons are tints of the
text colour (`currentColor`, `--ar-muted-color`), so they read on any background. They are drawn the
same on every slide, a `section` included, in the theme's colours (the accent, on a section, its
second one: [The second accent](#the-second-accent)), its muted one too: on a section, set the
colours that should read on its background for `.layout-section`, as `--ar-title-color`.
Set them in a theme, at the project's `:root`, on one slide, on the list in its `style`, or on one
item (the colours and each state's tokens are read on the item).

| Token | Default | Meaning |
|---|---|---|
| `--ar-timeline-color` | `--ar-accent-color` | a timeline's dots, its line up to the last done or current item, the current item's label and the ring around its dot |
| `--ar-timeline-line-color` | the text colour at 25 % over transparent | the line from dot to dot (a CSS colour) |
| `--ar-timeline-dot-size` | `.55em` | the dots' size (round: `--ar-radius-pill`, square in `terminal`) |
| `--ar-timeline-gap` | `.8em` | the space between items: down a vertical timeline, across a horizontal one |
| `--ar-timeline-done-color` / `-dot-color` / `-opacity` / `-weight` | `currentColor` / `--ar-timeline-color` / `1` / `400` | an item done: its text (its label and the rest), its dot, its opacity, its text's weight (its label stays bold) |
| `--ar-timeline-current-color` / `-dot-color` / `-opacity` / `-weight` | `currentColor` / `--ar-timeline-color` / `1` / `400` | the current item; unset, its label is in `--ar-timeline-color`, set, in this colour too |
| `--ar-timeline-upcoming-color` / `-dot-color` / `-opacity` / `-weight` | `--ar-muted-color` / its colour / `1` / `400` | an item still to come: its text, its hollow dot's ring |
| `--ar-process-color` | `--ar-accent-color` | a process's chevrons, the pointer under the current step, that step's title |
| `--ar-process-number-color` | `--ar-accent-foreground` | the numbers in the chevrons |
| `--ar-process-chevron-size` | `1.6em` | the chevrons' height (their numbers are 0.42x, their points 0.4x deep) |
| `--ar-process-gap` | `1em` | the space between the steps' columns |
| `--ar-process-chevron-shade` | `linear-gradient(to right, rgb(0 0 0 / .08), rgb(255 255 255 / .08))` | a CSS image laid over each chevron's fill, darker at its start and lighter at its point; `none`: flat chevrons |
| `--ar-process-done-color` / `-chevron-color` / `-number-color` / `-opacity` / `-weight` | `currentColor` / `--ar-process-color` / `--ar-process-number-color` / `1` / `400` | a step done: its text (its title and the rest), its chevron's fill, its number, its opacity, its text's weight (its title stays bold) |
| `--ar-process-current-color` / `-chevron-color` / `-number-color` / `-opacity` / `-weight` | `currentColor` / `--ar-process-color` / `--ar-process-number-color` / `1` / `400` | the current step (its chevron's colour is its pointer's too); unset, its title is in `--ar-process-color`, set, in this colour too |
| `--ar-process-upcoming-color` / `-chevron-color` / `-number-color` / `-opacity` / `-weight` | `--ar-muted-color` / its colour at 18 % / its colour / `1` / `400` | a step still to come: its text, its faint chevron, its number |

An item with no state (a list with no `current`, no `v-step` and no `state`) is drawn in
`--ar-timeline-color` and `--ar-process-color`, its text in the text colour.

```css
[data-theme="venue"] {
  --ar-timeline-dot-size: .7em;
  --ar-process-chevron-shade: none;    /* flat chevrons */
  --ar-process-done-opacity: .6;       /* the steps done, dimmed */
}
```

## Pros and cons

The marks of the [utility classes](components.md#utility-classes) `.pros` and `.cons`. By default
the palette's success and danger tones (`--ar-success-color`, `--ar-danger-color`:
[Palette](#palette)), the same pair a success or danger badge, a `Stat`'s delta and a table's marks
use: by default a colour mixed with the text colour (`currentColor`, where the mark is drawn), so
the same green or red is darker on a light slide and lighter on a dark one. They are the same on
every slide, a `section` included (change them for `.layout-section`, as `--ar-title-color`).
Set them in a theme, at the project's `:root`, on one
slide, or on the list.

| Token | Default | Meaning |
|---|---|---|
| `--ar-pros-color` | `--ar-success-color` | a pro's check |
| `--ar-cons-color` | `--ar-danger-color` | a con's cross |

```css
[data-theme="venue"] {
  --ar-pros-color: var(--ar-accent-color);
  --ar-cons-color: var(--ar-muted-color);
}
```

## Agenda

[`Agenda`](components.md#agenda)'s look, in any slide (and a hand-written `ol.agenda`'s: its rows
and numbers). Set them in a theme, at the project's `:root`, or on one slide, in its `style`
(`Slide(style="--ar-agenda-done-opacity: 1")`). It is drawn the same on every slide, a
`section` included: its numbers and its current part in the accent, there the section's second
one ([The second accent](#the-second-accent)), its parts already given in the theme's muted
colour, which may not read on a section's background: set its colours for `.layout-section`
(below), as `--ar-title-color`. An `Agenda` with `:highlight="false"` marks no state, whatever
these say.

| Token | Default | Meaning |
|---|---|---|
| `--ar-agenda-size` | 0.65x `--ar-title` | the rows' size: a length (px, `em`: the slide's text, or from the title's tokens), which `Slide(fit)` and the scales shrink with the rest of the body; read from the slide (a theme, `:root`, the `Slide`), not from the `Agenda` itself |
| `--ar-agenda-gap` | `.35em` | the space between rows |
| `--ar-agenda-number-color` | `--ar-accent-color` | the numbers' colour |
| `--ar-agenda-done-color` / `-number-color` / `-opacity` / `-weight` | `--ar-muted-color` at 80 % / its colour / `1` / `400` | a part already given (`ar-agenda-done`): dimmed by its colour, at least 3:1 on every built-in theme |
| `--ar-agenda-current-color` / `-number-color` / `-opacity` / `-weight` | `--ar-accent-color` / `--ar-agenda-number-color` / `1` / `700` | the part the talk is in (`ar-agenda-current`) |
| `--ar-agenda-upcoming-color` / `-number-color` / `-opacity` / `-weight` | `currentColor` / `--ar-agenda-number-color` / `1` / `400` | the parts still to come (`ar-agenda-upcoming`): those after the current one, every one before the first section |

```css
[data-theme="venue"] {
  /* an agenda that shows no state: the three states alike */
  --ar-agenda-done-color: currentColor;
  --ar-agenda-done-number-color: var(--ar-accent-color);
  --ar-agenda-current-color: currentColor;
  --ar-agenda-current-weight: 400;
}
/* an agenda on a section: in its text colour, its parts already given too */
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
sizes are in `em`, of the card's text and of the badge's, so `Slide(fit)` and the scales shrink them
with it; a card's edge, corners and shadow are lengths (px, as a table's rules), which stay. Their
fills and edges are tints of the text colour (`currentColor`) or of a tone ([Palette](#palette)),
translucent, so they read on any background, a section's or a picture's too. They are drawn the
same on every slide, a `section` included: an accent card or badge on a section is in its second
accent ([The second accent](#the-second-accent)). A card's shadow is
`--ar-card-elevation`, else `--ar-elevation` ([Elevation and rules](#elevation-and-rules)).

| Token | Default | Meaning |
|---|---|---|
| `--ar-card-pad-y` | `.9em` | a card's padding at its top and bottom |
| `--ar-card-pad-x` | `1em` | and at its sides; what is inside the card takes the corners left inside it, its corners less the smaller of the two |
| `--ar-card-radius` | `--ar-radius-lg`, the large step | its corners (inside another card, never more than the corners left inside it) |
| `--ar-card-border` | `2px solid` the text colour at 22 % | an outlined card's edge, with no tone, a CSS `border`; every card keeps its room, unseen on a soft one with no tone, so that the content of every card sits alike |
| `--ar-card-accent-color` | `--ar-accent-color` | the accent of a card with no tone: the `Icon` first in it, its rule (a toned card's are its tone's) |
| `--ar-card-tint` | its tone's tint (`--ar-<tone>-tint`); with no tone, the text colour at 6 % | a soft card's fill, a colour, for every tone and for none (an outlined one has none) |
| `--ar-card-tone-border` | `2px solid` its tone's colour | a toned card's edge, a CSS `border`, for every tone |
| `--ar-badge-size` | `--ar-label-size` (`.72em`) | a badge's text, of the text around it (of a heading's in a heading) |
| `--ar-badge-weight` | `--ar-label-weight` (`700`) | its weight ([Labels](#labels)) |
| `--ar-badge-case` | `none`: its words as written | its `text-transform` (`uppercase`: in capitals, as `.upper` does for one badge) |
| `--ar-badge-tracking` | `.02em` | its `letter-spacing` |
| `--ar-badge-pad-y` | `.4em` | its padding above and below its content, a box as tall as its capitals whatever its words, their ink centred in the pill (from their baseline to the top of their tallest letter; a descender hangs into the padding below): every badge of one height while it is at least about `.15em` (`.2em` for an accented capital); under that, a badge whose letters rise well above its x-height is a little taller |
| `--ar-badge-pad-x` | `.7em` | and at its sides |
| `--ar-badge-radius` | `--ar-radius-pill`, round | its corners (`terminal`: square, its pill step `0px`) |
| `--ar-badge-tint` | its tone's tint (`--ar-<tone>-tint`) | a soft badge's fill (the default style), a colour, for every tone |
| `--ar-badge-pin-x` | `.5` | a pinned badge (`Badge(pin)`, anywhere in a surface) across its surface's edge, a fraction: `0` at the start of the surface's content, `.5` in the middle, `1` at its end |
| `--ar-badge-pin-y` | `0` | and down: `0` on the surface's top edge, `1` on its bottom one; between them inside it, past them outside it |
| `--ar-badge-pin-dx` / `--ar-badge-pin-dy` | `0em` | a nudge across and down, a length (in `em`, of the badge) |
| `--ar-badge-pin-shadow` | a hairline shadow and a soft one under it | its lift above its surface, a CSS `box-shadow` (`none`: flat; its own: `--ar-elevation` leaves it) |

A badge's tones are the palette's six ([Palette](#palette)): its words in the tone, on the tone's
tint; a solid one on the tone, its words in the tone's foreground (`--ar-<tone>-foreground`): black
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
Card(style="--ar-card-pad-y: .6em")
```

## Stat

[`Stat`](components.md#stat)'s look, in any slide, and [`StatCard`](components.md#statcard)'s.
Set them in a theme, at the project's `:root`, on one slide, on a block around some Stats, or on
one Stat, in its `style` (`Stat(style="--ar-stat-size: 4em")`). Its sizes are in `em`, of the
Stat's text, so a `.text-*` class on it, `Slide(fit)` and the scales size it whole; a length in px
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
| `--ar-stat-good-color` | `--ar-success-color` | a change for the better: dark on a light slide, light on a dark one |
| `--ar-stat-bad-color` | `--ar-danger-color` | a change for the worse, mixed the same way |
| `--ar-stat-neutral-color` | `--ar-neutral-color` (`--ar-muted-color`) | a change that is neither: flat, no trend, `good="none"` |
| `--ar-stat-card-pad-y` / `--ar-stat-card-pad-x` | `.75em` / `.85em` | [`StatCard`](components.md#statcard)'s padding, its card's `--ar-card-pad-y` and `-x`; narrower than a card's, so that a figure in a third of the row fits. Its fill, edge, corners and lift are the card's ([Cards and badges](#cards-and-badges)) |

`--ar-stat-delta-place` is read with a container style query: on the
Stat's own parts, from the Stat, so it may be set on the Stat itself, or anywhere around it.

```css
[data-theme="venue"] {
  --ar-stat-value-color: var(--ar-accent-color);   /* the figures in the accent */
  --ar-stat-label-color: var(--ar-muted-color);
  --ar-stat-good-color: #0b7a4b;                   /* a brand's own green and red */
  --ar-stat-bad-color: #b42318;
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
| `--ar-compare-gap` | 1.5 times `--ar-gap-lg`, room for the marker on the line | the space between them, a length (not a percentage: the marker and the line, placed from an option, would read it as a share of the option's width) |
| `--ar-compare-divider` | `.05em solid` the text colour at 22 % | the line between two options, a CSS border (`Compare(:divider="false")` for none) |
| `--ar-compare-align` | `center` | an option's content across: `center` (a list a block in the middle, its items at their start; a table or a card in its own alignment) or `start` |
| `--ar-compare-marker-bg-color` | `--ar-accent-color` | the marker's disc |
| `--ar-compare-marker-fg-color` | `--ar-accent-foreground` | its sign, on the disc |
| `--ar-compare-marker-ring-color` | `--ar-bg-color` | the ring that parts the marker from the line; over a `Background` picture, a colour of it, or `transparent` |

The marker's sign is `--ar-compare-marker-fg-color` on `--ar-compare-marker-bg-color`: a theme
whose `--ar-accent-foreground` is faint on its accent sets the first.

## Callout

[`Callout`](components.md#callout)'s look, in any slide. Set them in a theme, at the project's
`:root`, on one slide or on one Callout, in its `style` or a class of the deck's
(`Callout(style="--ar-callout-pad-y: .4em")`). Its colour, `--ar-callout-color`, is its fill's, its
title's, its icon's and a rule's on it (a tone class on the rule, or `--ar-rule-color`, where set,
win there); unset, its tone's, a colour of the palette ([Palette](#palette)) by name: its `tone`
prop's, else its type's (`note` neutral, `tip` info, `important` important, `warning` warning,
`caution` danger). Its fill is opaque: its colour at 18 % in the theme's background
(`--ar-bg-color`), with no edge; its text is the theme's text colour (`--ar-fg-color`). So it reads
the same on every slide, a `section` included (whose own text colour it does not take) and over a
picture. Its sizes are in `em`, of its text, so `Slide(fit)`, the scales and a `.text-*` class on
it size it whole; a length in px stays as given. It is raised as a card is
([Elevation and rules](#elevation-and-rules)): `--ar-callout-elevation`, else `--ar-elevation`;
`none` on it or around it lays it flat.

| Token | Default | Meaning |
|---|---|---|
| `--ar-callout-color` | unset: its tone's colour (its `tone`'s, else its type's) | its colour: its fill (at 18 % in the theme's background), its title, its icon, a rule on it. A colour of your own for one Callout: a class setting it (`.brand { --ar-callout-color: #0b7285 }`, `Callout.brand`) |
| `--ar-callout-pad-y` | `.55em` | its padding at its top and bottom |
| `--ar-callout-pad-x` | `.8em` | and at its sides |
| `--ar-callout-radius` | `--ar-radius-md`, the middle step | its corners (inside a card, never more than the corners left inside it) |
| `--ar-callout-icon-align` | `first baseline` | its icon beside its content: `first baseline`, on its first line, centred on its capitals (its title's; its text's, with none); `center`, in the middle of its height |

Its title is large text (bold), which needs 3:1 on its box: the built-in themes keep it there,
setting their own palette colour where the standard one falls short, but for `base`'s accent
(`tone="accent"`, 3.0:1; [Contrast](../guide/built-in-themes.md#contrast)); its text, the theme's
own, keeps 10:1 at least. A theme that wants more sets the palette's colour
(`--ar-warning-color`…), which its badges and marks read too.

```css
[data-theme="venue"] {
  --ar-callout-icon-align: center;            /* the icon in the middle of its content */
}
.brand { --ar-callout-color: #0b7285; }       /* Callout.brand(title="Ours"): a brand's own colour */
```

## Quote, Statement

[`Quote`](components.md#quote) and [`Statement`](components.md#statement), in any slide. Set them
in a theme, at the project's `:root`, on one slide, or on the component in its `style`. The sizes
from `--ar-title` are parts of the title's token, so `Slide(fit)` and the scales shrink them as
they shrink the title.

| Token | Default | Meaning |
|---|---|---|
| `--ar-quote-size` | 0.8x `--ar-title` | the quote's size |
| `--ar-quote-mark-color` | `--ar-accent-color` | its decorative mark (the mark itself is the `mark` prop) |
| `--ar-quote-author-color` | `--ar-muted-color` | its author, under it |
| `--ar-statement-size` | 1.5x `--ar-title` | the statement's figure or phrase |
| `--ar-statement-value-color` | `--ar-accent-color` | its colour |
| `--ar-statement-text-color` | `--ar-muted-color` | what explains it, under it (at the text's size) |

## Avatar

[`Avatar`](components.md#avatar), in any slide, read on the Avatar. Set them in a theme, at the
project's `:root`, on one slide, or on the component in its `style`
(`Avatar(style="--ar-avatar-size: 6em")`). Its sizes in `em` are of the text around it. The
initials' colours are the palette's ([Palette](#palette)), by its `tone`; `--ar-avatar-color` and
`--ar-avatar-tint`, set, win over the tone (a look prop is a default: a token wins), for every
tone: a class of the deck's, `.brand { --ar-avatar-color: #0b7285 }`, colours the Avatars in it.

| Token | Default | Meaning |
|---|---|---|
| `--ar-avatar-size` | `3.5em` | its picture's side; a logo's tile is as tall, and half as wide again |
| `--ar-avatar-radius` | `--ar-radius-pill` | its picture's corners: round (a theme that squares its pills squares it too) |
| `--ar-avatar-logo-radius` | `--ar-radius-md` | a logo's tile's corners (`Avatar(logo)`) |
| `--ar-avatar-gap` | `--ar-gap-sm` | between the picture and the text |
| `--ar-avatar-name-size` | `1em` | its name, in the heading font |
| `--ar-avatar-name-weight` | `700` | its name's weight |
| `--ar-avatar-role-size` | `--ar-text-small` | its role, and what its slot adds under it |
| `--ar-avatar-role-color` | `--ar-muted-color` | their colour |
| `--ar-avatar-color` | unset: its tone's colour (`--ar-<tone>-color`) with 15 % of the text colour around it | its initials' colour (a silhouette's, with no name). The mix keeps the letters at 3:1 at least (large text: they are bold, 1.26em of the text around it) on their tile in every built-in theme and every tone, on the slide's own background at the default size (the tile is a see-through tint: over another background or at a smaller size, check it); a colour of your own is drawn as given |
| `--ar-avatar-tint` | unset: its tone's tint (`--ar-<tone>-tint`) | the fill behind its initials, and a logo's tile |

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
| `--ar-controls-bg-color` | `rgba(28, 28, 34, .84)` | the bar's tint |
| `--ar-controls-panel-bg-color` | `rgba(28, 28, 34, .92)` | the jump menu's and theme picker's tint |
| `--ar-controls-sheen` | a white top-down gradient, `.16` → `.02` | the glass's sheen, over the tint |
| `--ar-controls-blur` | `blur(28px) saturate(180%) brightness(1.05)` | the backdrop filter |
| `--ar-controls-shadow` | a drop shadow and a specular edge | the bar's and panels' `box-shadow` |
| `--ar-controls-border-color` | `rgba(255, 255, 255, .16)` | the bar's and panels' border |
| `--ar-controls-fg-color` | `rgba(255, 255, 255, .94)` | text and icons |
| `--ar-controls-dim-color` | `rgba(255, 255, 255, .5)` | secondary text, step dots |
| `--ar-controls-line-color` | `rgba(255, 255, 255, .14)` | dividers, the search field's border, swatch edges |
| `--ar-controls-hover-color` / `--ar-controls-hover-shadow` | `rgba(255, 255, 255, .1)` / `inset 0 1px 0 rgba(255, 255, 255, .1)` | a button or item under the pointer |
| `--ar-controls-active-color` | `rgba(255, 255, 255, .16)` | the button of the open panel |
| `--ar-controls-field-bg-color` / `--ar-controls-field-shadow` | `rgba(255, 255, 255, .08)` / `inset 0 1px 2px rgba(0, 0, 0, .25)` | the search field |
| `--ar-controls-scrollbar-color` | `rgba(255, 255, 255, .2)` | the jump menu's scrollbar |
| `--ar-controls-accent-color` | `--ar-accent-color` (docked in the presenter view: `--ar-controls-fg-color`) | the current step dot, the current slide's number, the focused field |
| `--ar-controls-radius` | `8px` | items; buttons and the field 1.125x, the bar and panels 2x, the notice 1.5x, swatches .625x |
| `--ar-toast-bg-color` / `--ar-toast-shadow` / `--ar-toast-link-color` | `#1c1c22` / `0 12px 32px rgba(0, 0, 0, .35)` / `#8ab4ff` | the notice (its text and border are the controls') |

Presenter view (its own dark look, whatever the deck theme):

| Token | Default | Meaning |
|---|---|---|
| `--ar-presenter-bg-color` | `#14161b` | the page |
| `--ar-presenter-bar-color` | `#101216` | the top bar |
| `--ar-presenter-panel-color` | `#1c1f26` | the next step's and the notes' panels, buttons, the length editor |
| `--ar-presenter-hover-color` | `#272b34` | a button under the pointer |
| `--ar-presenter-frame-color` | `#0d0f13` | where the next step would be, after the last one |
| `--ar-presenter-line-color` | `#2b2f39` | borders |
| `--ar-presenter-edge-color` | `rgba(255, 255, 255, .16)` | the slides' own edge |
| `--ar-presenter-fg-color` / `-dim-color` / `-strong-color` | `#eceef2` / `#949bab` / `#fff` | text, secondary text, bold text in the notes |
| `--ar-presenter-accent-color` | `#5b9dff` | the notes of the step just reached, a changed length, focus rings |
| `--ar-presenter-low-color` / `-over-color` | `#f5b13d` / `#ff5a4f` | the countdown's last minutes / past the end (and an invalid length) |
| `--ar-presenter-code-bg-color` | `#2a2e38` | inline code in the notes |
| `--ar-presenter-scrollbar-color` | `#3a3f4b` | the notes' scrollbar |
| `--ar-presenter-shadow` | `0 16px 40px color-mix(in srgb, var(--ar-presenter-bg-color) 85%, transparent)` | the length editor's shadow (it follows `--ar-presenter-bg-color` set at `:root`) |
| `--ar-presenter-radius` | `10px` | buttons, the slides' corners; panels 1.4x, the length editor 1.2x, its fields .8x, inline code .5x |
| `--ar-presenter-notes-size` | `clamp(18px, .85vw + 9px, 28px)` | the notes' text size |

List of decks (`/`, its own dark look, whatever the decks' themes; its text sizes are multiples of
`--ar-ui-text`, and each cover wears its deck's theme):

| Token | Default | Meaning |
|---|---|---|
| `--ar-selector-bg-color` | `#14161b` | the page |
| `--ar-selector-panel-color` / `-raised-color` | `#1c1f26` / `#222631` | a card (and the notice of a missing deck) / a card under the pointer |
| `--ar-selector-frame-color` | `#0d0f13` | a cover's frame: around a cover of another shape, and until it is drawn |
| `--ar-selector-line-color` / `-line-hover-color` | `#2b2f39` / `#3c4252` | borders / a card's border under the pointer |
| `--ar-selector-edge-color` | `rgba(255, 255, 255, .08)` | a cover frame's own edge |
| `--ar-selector-sheen-color` / `-still-color` | `rgba(255, 255, 255, .11)` / `rgba(255, 255, 255, .05)` | going by in a frame until its cover is drawn / its still tint (reduced motion) |
| `--ar-selector-fg-color` / `-dim-color` | `#eceef2` / `#949bab` | text / the count, a cover's heading, a path, the arrow |
| `--ar-selector-accent-color` | `#5b9dff` | the heading's bar, the notice's edge, focus rings, the arrow under the pointer |
| `--ar-selector-shadow` | `0 18px 40px rgba(0, 0, 0, .38), 0 2px 8px rgba(0, 0, 0, .24)` | a card under the pointer |
| `--ar-selector-radius` | `14px` | a card; a cover's frame .5x, the notice 5/7 |

Export (`?export`; canvas px for the notes pages):

| Token | Default | Meaning |
|---|---|---|
| `--ar-export-bg-color` | `#2a2a2e` | behind the pages, on screen |
| `--ar-notes-page-bg-color` / `-fg-color` | `#fff` / `#1c1c22` | a notes page (`&notes`) |
| `--ar-notes-page-muted-color` / `-line-color` | `#5c5c66` / `#d4d4da` | its head (the slide's number and title) and the rule under it |
| `--ar-notes-page-step-color` | `#8a5a00` | "From step n" over a step's notes |
| `--ar-notes-page-text` / `-head-size` / `-step-size` | `34px` / `28px` / `24px` | its text sizes |

Set by the engine, read-only: `--ar-scale` (the stage's current scale factor; `1` in export).
