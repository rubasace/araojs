# Making a theme

A theme is how a deck looks: a brand's colours and fonts, a venue's dark room, a conference's
template. This page is how to make one from nothing, which tokens to set first, how to keep its
text legible, what a theme must not change, and how to check it. Where themes are found and how
they apply: [Themes](themes.md); every token with its default: [Theme tokens](../reference/theme-tokens.md).

## What a theme is

A theme is one CSS rule over the tokens, `[data-theme="<name>"] { --ar-…: …; }`, in a CSS file of a
theme source (`src/themes/` in a slides project). It declares only the tokens it changes; every
other one keeps its default, declared once in the engine's `styles/tokens.css`. Nothing in a slide
changes: the same deck wears any theme.

- **`base`** is `tokens.css` as it is, with only what its page needs to read over it: the
  defaults, and its own muted grey, `success`, `warning` and table head.
- **`meridian`** is the theme a deck wears when it lists none. It is a theme like any other, over
  the defaults: a project theme starts from the defaults too, not from `meridian`.
- The six [built-in themes](built-in-themes.md) are written this way, one file each in the
  package's `themes/` folder (`node_modules/araojs/themes/`): read them as worked examples.

## From scratch

1. **A file and a name.** `src/themes/acme.css`, holding `[data-theme="acme"] { }`. The plugin
   loads it; the name is the selector's, not the file's.
2. **Wear it.** `Deck(:themes="['acme']")`, or `?theme=acme` on any deck's URL while you work
   (`t` goes through the themes a deck offers).
3. **The page's colours**: `--ar-bg-color`, `--ar-fg-color`, `--ar-muted-color`, `--ar-accent-color`, `--ar-accent-foreground`,
   `--ar-letterbox-color`. Most of what the engine draws is made of these, so with them alone the theme
   already reads as yours.
4. **The fonts**: `--ar-font-heading`, `--ar-font-sans`, `--ar-font-mono` (the build fetches them:
   [Fonts](themes.md#fonts)).
5. **Corners and depth**: `--ar-radius`, then `--ar-elevation`.
6. **The code**, if the page is dark: its defaults are a light editor (`--ar-code-*`); the windows
   around it and every `Frame` follow the page (`--ar-frame-*`).
7. **The palette** where your colours call for it: `--ar-info-color`, `--ar-success-color`,
   `--ar-warning-color`, `--ar-danger-color`, hues no one mistakes for your accent; then a
   component's own token where one needs another colour.
8. **Section slides, and text over a picture**: check their colours, and set a layout's tokens if
   they need it.
9. **Check it** in every slide shape it will meet ([Check a theme](#check-a-theme)).

Or start from a built-in theme: copy its file into `src/themes/` under another name and change it
([Your own on top](built-in-themes.md#your-own-on-top)).

```css
/* src/themes/acme.css: a light corporate theme, its own fonts, rounder corners */
[data-theme="acme"] {
  --ar-bg-color: #fbfaf7;
  --ar-fg-color: #1d2433;
  --ar-muted-color: #5a6475;
  --ar-accent-color: #b4232f;
  --ar-accent-foreground: #ffffff;
  --ar-letterbox-color: #12161f;
  --ar-title-color: currentColor;

  --ar-font-heading: "Manrope", system-ui, sans-serif;
  --ar-font-sans: "Source Sans 3", system-ui, sans-serif;
  --ar-font-mono: "JetBrains Mono", ui-monospace, monospace;

  --ar-radius: 8px;
  --ar-elevation: 0 1px 2px rgb(29 36 51 / .12), 0 18px 24px -18px rgb(29 36 51 / .45);

  --ar-table-head-bg-color: rgb(180 35 47 / .08);
  --ar-table-head-color: currentColor;
}
```

## The tokens that matter first

In order of how much of a deck each one changes. A token whose default is another token follows
it (`--ar-title-color` is `--ar-accent-color` unless set): set the base one, and the one that follows it
only to set it apart.

**Colours.** `--ar-bg-color` (the page), `--ar-fg-color` (the text), `--ar-muted-color` (secondary text, the
footer), `--ar-accent-color` (titles by default, highlights, the components' accent, a section's
background), `--ar-accent-foreground` (text on the accent: a section's text, a process's numbers),
`--ar-accent-alt-color` and `--ar-accent-alt-foreground` (the accent on a section, the second one:
its kicker, an accent badge, an `Agenda`'s current part; unset, the section's background with its
lightness flipped: [The second accent](../reference/theme-tokens.md#the-second-accent)),
`--ar-letterbox-color` (around the canvas). `--ar-title-color` when the titles should not be in the
accent (`meridian`, `aurora`, `carbon` and `folio` set it to the text colour).

**The palette.** Six tones a component draws a meaning in ([Palette](../reference/theme-tokens.md#palette)):
`neutral` (`--ar-neutral-color`, the muted colour by default), `accent` (`--ar-accent-color`), `info`,
`success`, `warning` and `danger` (`--ar-info-color`, `--ar-success-color`, `--ar-warning-color`,
`--ar-danger-color`), and a seventh colour, `important` (`--ar-important-color`, a violet, with no
tint: a `Callout`'s, a rule's, a highlight's), each tone with a soft background (`--ar-<tone>-tint`, the tone at 12 % over
transparent) and a foreground (`--ar-<tone>-foreground`: black or white, whichever reads better on
the tone, worked out from it; the accent's too). Give a tone an opaque colour: its foreground is
worked out from that colour alone, not from what shows through it (in development, a solid badge
on a translucent tone warns). A badge's tones read them, a `Stat`'s good, bad
and flat delta (`--ar-stat-good-color`, `--ar-stat-bad-color`, `--ar-stat-neutral-color` follow them), a `Callout`'s
five types (`note` neutral, `tip` info, `important` important, `warning` warning, `caution`
danger), a table's marks (`yes` success, `no` danger, `partial` warning) and the marks of
`ul.pros` and `ul.cons`. Set the
palette once; each component's own token is there for a tweak of one. The status colours are the
standard ones, `info` `#2563eb`, `success` `#16a34a`, `warning` `#d97706`, `danger` `#dc2626`,
`important` `#7c3aed`, and `neutral` the muted grey, `#64748b`. A theme sets its own where the
standard one does not read on its page, in the same hue: on a light page `success` and `warning`
are short of 3:1 as a `Callout`'s title on its fill, on a dark one `important`, and the built-in
themes set a darker green and amber or a lighter violet there
([Contrast](built-in-themes.md#contrast)); it may set one away from its accent too (a green accent
and `success`, a red one and `danger`). The accent stays the theme's own.

**Labels.** A table's header, a `Compare`'s `h4`s, a kicker and a badge are labels: small and
bold, the first three spaced out and in capitals. `--ar-label-size`, `--ar-label-case`,
`--ar-label-tracking`, `--ar-label-weight` and `--ar-label-color` (the muted colour) set them all
([Labels](../reference/theme-tokens.md#labels)), but a kicker's and a table header's colour
(the accent) and a badge's case and tracking (its words as written) and colour (its tone); each
has its own tokens too.

**Fonts.** `--ar-font-heading` (headings, a kicker, a `Stat`'s figure, a `Callout`'s title),
`--ar-font-sans` (the text, a badge), `--ar-font-mono` (code). A family that Google Fonts, Bunny
Fonts, Fontshare or Fontsource has, or an npm font package the project installed, is fetched by the
build with fallbacks of matched metrics; any other needs its `@font-face` in the theme file; a
system font needs nothing ([Fonts](themes.md#fonts)). Fonts differ in width: a title that fits in
one may wrap in another, so check every deck in the theme.

**Corners.** `--ar-radius`, one length: every rounded thing reads a step made of it
(`--ar-radius-sm` half of it, `-md` itself, `-lg` twice it), and what is always round reads
`--ar-radius-pill` (a badge, a timeline's dots, a rule's ends, a `Stat`'s delta, a `Compare`'s marker).
`--ar-radius: 0px` squares every step; `--ar-radius-pill: 0px` squares the round ones too, as
`terminal` does ([Corners](themes.md#corners)). A window (a `Frame`'s, a `Snippet`'s) reads the
large step (`--ar-frame-radius` sets its own); a device (a phone, a laptop) keeps its own corners
in every theme.

**Depth.** A card, a `StatCard`, a `Callout` and a table are raised by default (any other block
with `.elevated`): `--ar-elevation` is that shadow, one for all of them (a surface's own,
`--ar-card-elevation`, `--ar-callout-elevation`, `--ar-table-elevation`, sets one kind apart). Keep its blur close to the spread it is
pulled in by, so it falls under the element and a column that clips its sides cuts none of it.
`--ar-elevation: none` lays flat every surface, for a theme whose look is flat, and the frames
(a `Frame`, a `Snippet`'s window) where `--ar-frame-shadow` is unset; a pinned badge keeps its
lift, `--ar-badge-pin-shadow`: set it to `none` as well. A
frame's shadow of its own, drawn around its outline, is `--ar-frame-shadow` (`none`: flat), with
`--ar-frame-shadow-room` (`24px`) at least as wide as it reaches sideways (blur + spread + x
offset): a heavier shadow than `--ar-elevation` needs more (`meridian`, `folio` and `terminal`
set `70px`).

**Backgrounds and textures.** `--ar-slide-bg-image` (a gradient, or `url(…)` relative to the theme
file) over every slide but one with a `Background` (its own, or the deck's), or over one layout's (`[data-theme="acme"] .layout-cover { … }`, as
`meridian`'s and `aurora`'s covers and sections); `--ar-process-chevron-shade`, the gradient over a
process's chevrons (`none`: flat ones).

**The code.** `--ar-code-theme` (a Shiki theme), `--ar-code-bg-color`, `--ar-code-fg-color`,
`--ar-code-muted-color`, `--ar-code-hl-color` and `--ar-code-hl-tint` (the highlight: keep every
colour of the code theme legible on it). The defaults are a light editor: a dark theme sets the
Shiki theme and the code's colours (a terminal `Frame`'s screen takes them too). The highlight is
the theme's highlight colour (`--ar-highlight-color`, the accent by default), and
`--ar-code-hl-tint` is made from it, unless the code theme's colours need another
(`--ar-code-hl-color`).

**Windows and devices.** A `Snippet`'s window is a `Frame`'s, and every `Frame` is drawn with the
frames' tokens, `--ar-frame-*` ([Frames](../reference/theme-tokens.md#frames)). Unset, they follow
the page: a window's bar is a shade of the slide (`--ar-frame-bar-color`), its title and address
the text colour at 78 % (`--ar-frame-bar-foreground`), a device's body the text colour
(`--ar-frame-body-color`), so a dark theme gets dark bars and light devices with nothing set (a
snippet's code still needs the code's colours, above). A theme sets them where its look calls for
it: the bar and its title, the lights (`--ar-frame-light-1-color` / `-2` / `-3`: `carbon`,
`folio` and `terminal` set all three to one muted colour), the corners
(`--ar-frame-radius`), the shadow (`--ar-frame-shadow`, with `--ar-frame-shadow-room`). The
devices' shapes (`--ar-frame-phone-aspect`, `-bezel`…) are proportions, not a look: leave them.
These were the code's tokens before (`--ar-code-bar-color`, `--ar-code-title-color`,
`--ar-code-shadow`…): a theme written for an earlier version renames them
([Renamed in this version](../reference/theme-tokens.md#code-snippet)).

**Tables.** `--ar-table-head-bg-color`, `--ar-table-head-color` (the accent by default, a section's second one there; the text colour where it is drawn, a section's there too: `currentColor`; not `var(--ar-accent-color)` or `var(--ar-fg-color)` at the theme's root, which is worked out there, to its page's colour, on a section too; a colour of its own is its page's: give a section the default back, `[data-theme="acme"] .layout-section { --ar-table-head-color: initial; }`, as `base` does),
`--ar-table-stripe-tint` (the bands), `--ar-table-head-case` with `--ar-table-head-tracking` (a header
without capitals: `none` and `0`; the label's by default), `--ar-table-border` (a line between
rows); a highlighted row, cell or column takes `--ar-highlight-color` (the accent), at 13 %.

**The components' own.** Each component's colours follow the tokens above; set its own only where
the theme calls for it:

| Component | Tokens a theme sets |
|---|---|
| card | `--ar-card-tint` (a soft card's fill, every tone), `--ar-card-border`, `--ar-card-accent-color`, `--ar-card-tone-border` |
| badge | `--ar-badge-tint` (a soft badge's fill, every tone), `--ar-badge-size` and `-weight` (the label's), `--ar-badge-case` (`none`: its words as written) and `-tracking`, where a pinned badge sits: `--ar-badge-pin-x`, `--ar-badge-pin-y` |
| `Stat` | `--ar-stat-value-color`, `--ar-stat-label-color`, `--ar-stat-good-color`, `--ar-stat-bad-color`, `--ar-stat-neutral-color`; the delta's place, `--ar-stat-delta-place` (`below`, `top-end`, `bottom-end`), and size, `--ar-stat-delta-size` (a ratio of the label); its trend's mark, `--ar-stat-icon-up`, `-down`, `-flat` (a CSS image: its shape, in the delta's colour) |
| `Callout` | its colours are the palette's (above); `--ar-callout-pad-y`, `--ar-callout-pad-x`, `--ar-callout-radius`, `--ar-callout-elevation`, `--ar-callout-icon-align` (`first baseline`, `center`) |
| `Timeline`, `Process` | `--ar-timeline-color`, `--ar-timeline-line-color`, `--ar-process-color`, `--ar-process-number-color`, `--ar-process-chevron-shade`; each state's colour, opacity and weight, `--ar-timeline-done-color`, `--ar-process-upcoming-opacity`… |
| rules | `--ar-rule-look` (`band`, `capsule`, `short`), `--ar-rule-color` (one colour for every surface; a `rule-<tone>` class on one element wins), `--ar-rule-width` |
| kicker | `--ar-kicker-color` (the accent), `--ar-kicker-case`, `--ar-kicker-tracking`, `--ar-kicker-weight` (the label's by default), `--ar-kicker-look` (`line`, `plain`), `--ar-kicker-line-color` |
| `Compare` | its marker's colours, `--ar-compare-marker-bg-color`, `--ar-compare-marker-fg-color`; its line, `--ar-compare-divider` |
| `Quote`, `Statement`, an `Img`'s caption | `--ar-quote-mark-color`, `--ar-quote-author-color`, `--ar-statement-value-color`, `--ar-statement-text-color`, `--ar-caption-color` |
| `Avatar` | `--ar-avatar-radius` (round by default), `--ar-avatar-logo-radius`, `--ar-avatar-role-color`; its initials take the palette's colours, by its `tone` (`--ar-avatar-color`, `--ar-avatar-tint` win over it) |

**Sections, and text over a picture.** A section's background is `--ar-layout-section-bg-color` (the accent by
default), its text `--ar-layout-section-fg-color` (`--ar-accent-foreground`); a theme gives sections a gradient
with `--ar-slide-bg-image` on `.layout-section`. A section sets its own background and text
colour, and dims its own `.muted` lines, and swaps the accent, inside it, for the second one
(`--ar-accent-alt-color`, `--ar-accent-alt-foreground`), so its kicker, an accent badge and an
`Agenda`'s current part stand out on its background; and nothing else: what is on it is drawn in the
theme's palette, muted colour and background, as on any slide (a theme whose sections should show
its components otherwise sets their tokens on `.layout-section`). Text over a picture is a `Background` under a slide's text,
which stays the theme's: no token recolours it, and the deck keeps the picture faint or soft
(its `opacity`, its `blur`: [Text over a picture](slides-and-layouts.md#text-over-a-picture)).

## Contrast

What the measured built-in themes keep, and a theme of yours should
([Contrast](built-in-themes.md#contrast)): WCAG 2's 4.5:1 for text and 3:1 for large text (titles)
and for marks and icons.

- **The page**: `--ar-fg-color` and `--ar-muted-color` on `--ar-bg-color`, over whatever `--ar-slide-bg-image` draws
  there (measure on the gradient's lightest or darkest part, not on `--ar-bg-color` alone).
- **On the accent**: `--ar-accent-foreground` on `--ar-accent-color`. It is a section's text, a process's
  numbers (`--ar-process-number-color`) and a `Compare`'s marker
  (`--ar-compare-marker-fg-color`), all of them from it. A light accent wants dark text on it:
  `aurora`'s pink takes its night colour, white being too faint (and sets its sections' text,
  `--ar-layout-section-fg-color`, to white, over their gradient).
- **The accent as text**: titles (`--ar-title-color`), a kicker, a highlighted column's header
  are drawn in the accent on the page: a pale accent on a light page fails, and then the title
  colour goes to `--ar-fg-color` (and `--ar-kicker-color` with it).
- **The palette**: each status colour on `--ar-bg-color`, on its own tint and on a `Callout`'s
  fill (the colour at 18 % in `--ar-bg-color`): 3:1 for a badge's words and a `Callout`'s title,
  large text at the default sizes, 4.5:1 where a theme draws them smaller (the standard colours
  fall short of 3:1 in places, which the built-in themes set their own for:
  [Contrast](built-in-themes.md#contrast)). A solid badge's words are black or white by its fill
  (4.5:1 at least on any colour): a `--ar-<tone>-foreground` of the theme's own wants the same.
- **On section slides** its title and its text are in its text colour: the section needs
  `--ar-layout-section-fg-color` on `--ar-layout-section-bg-color` (and on its gradient) at
  4.5:1. Its accent is the second one: `--ar-accent-alt-color` on the section's background at
  4.5:1, and `--ar-accent-alt-foreground` on it at 4.5:1. The default, the background with its
  lightness flipped, is pushed as far as 4.5:1 on the background colour (on `base`'s mid-tone
  blue, a navy close to black), but not on a gradient over it: a theme whose sections have one
  sets its own (`aurora`'s pale pink, 4.7:1 on its gradient). What else is on
  it is drawn as on any slide, in the palette and the theme's muted colour: a status colour close
  to the section's background and the muted grey (a neutral badge, a `Stat`'s flat delta, an
  `Agenda`'s parts already given, a timeline's items still to come) may not read; a theme that
  wants its sections to show them otherwise sets their tokens on `.layout-section`.
- **Over a picture**: the theme's text over a `Background` at the `opacity` your decks use (it
  fades towards `--ar-bg-color`), or under the tint they use (`tint="bg"`, or `Background(tint)` in
  your `--ar-background-tint-color`), on the picture's lightest or darkest part.
- **Code**: every colour of the code theme on `--ar-code-bg-color` and on `--ar-code-hl-tint`; the line
  numbers (`--ar-code-muted-color`) too. A window's title and address
  (`--ar-frame-bar-foreground`) at 4.5:1 on its bar and on a browser's address field.
- **A `Callout`'s title** at 3:1 on its fill (large text, bold), its icon too: check a palette colour you change.

## What a theme may not change

**A theme changes how things look, never where they go or how much room they take.** The test for
any token: *could changing it make a slide that fits overflow, or a line that fits wrap?* If so, it
is not the theme's. The exceptions are the type itself (its families and its scale), the safe
margins and a few small spacings, which every theme has to choose and which do change the room:
those it sets with care, within the bounds below, and checks on every deck it is for, since a
slide that fits in one theme is not sure to fit in another.

A theme may set:

- **colour**: every colour token, the palette, a section's colours;
- **typography, with care**: the families, a label's case and tracking (`--ar-label-case`,
  `--ar-label-tracking`, or one label's: `--ar-kicker-case`, `--ar-table-head-case`). The type scale (`--ar-text-base`, `--ar-title`) and the safe margins
  (`--ar-pad-x`, `--ar-pad-y`) change the room every slide has: the built-in themes keep the text
  between 34 and 42 px and the title between 88 and 104 px (a wider font, a smaller size:
  `terminal`), and a theme that moves them checks every deck it is meant for;
- **corners**: `--ar-radius` and its steps;
- **depth**: the shadows, `--ar-elevation`;
- **textures and gradients**: `--ar-slide-bg-image`, `--ar-process-chevron-shade`;
- **small spacing in `em`**, within what the built-in themes do: `--ar-list-gap` (`0` in `base`,
  `.2em` to `.3em` in the others);
- **a closed set of fixed places**: where something goes, when every place is a slot the
  component already reserves, the same room in each: a `Stat`'s delta (`--ar-stat-delta-place`:
  `below`, `top-end`, `bottom-end`, each a row of its own), a pinned badge on its card's edge
  (`--ar-badge-pin-x`, `--ar-badge-pin-y`: it takes no room).

A theme does not set:

- **composition**: how a layout lays out its blocks and aligns them: `grid`'s `columns`, `rows`
  and `align`, the columns of `split` and of the image layouts, where a slide's content sits.
  Those are the deck's choice for a slide, as its attributes and its `align`
  ([Layout parameters](slides-and-layouts.md#layout-parameters),
  [Placing the content](slides-and-layouts.md#placing-the-content));
- **which variant a component has**: a theme does not make cards outlined by default, badges
  solid, or a process another shape; there is one look per component, and the props a deck
  writes (`look="outlined"`, `look="solid"`) are the deck's;
- **what tokens do not reach, past the same limit**: a theme's CSS may style a component's own
  parts where no token covers it (a `Stat`'s and a `Callout`'s parts are classes for that,
  `ar-stat-value`, `ar-callout-title`…), for its colour, type or depth only, never its size,
  place or room. Tokens first: they are what every component and every deck reads.

## Check a theme

1. **Every deck it is for, in it.** [`check-deck.mjs`](../../skills/arao/scripts/check-deck.mjs)
   (the `arao` skill's script, `node_modules/araojs/skills/arao/scripts/` in a slides project)
   walks a deck in every theme it offers, a screenshot of every step, and lists what overflows
   and what wraps or misaligns ([When it fits, but wraps or misaligns](composition.md#when-it-fits-but-wraps-or-misaligns)).
   Run it with the dev server up:

   ```bash
   node node_modules/araojs/skills/arao/scripts/check-deck.mjs http://localhost:5173/mytalk deck-check --themes acme,meridian
   ```

   A slide that fits in `meridian` and not in yours points at the theme: its fonts, its sizes, its
   spacing. `--themes all`, the default, walks every theme the deck offers.
2. **A deck that shows every component.** A theme meets more than one talk: keep a deck with a
   slide each for a table, cards with badges, `Stat`s and `StatCard`s, `Callout`s of every type, a
   timeline and a process, a `Compare`, a kicker, a section and text over a picture, and code (the examples
   of [Composition](composition.md) and [Slides and layouts](slides-and-layouts.md) have them all),
   and check it in your theme.
3. **The built-in themes as reference.** Put yours next to them on the same deck (`t` goes through
   them): six themes that pass the same checks, and whose contrast is measured
   ([Contrast](built-in-themes.md#contrast)).
4. **WebKit.** Safari's engine draws text a little wider or narrower than Chromium: `--webkit`
   walks every theme in WebKit too and lists what one engine finds that the other does not. A
   theme with a narrow margin, a tight font, shows it there first.
5. **The PDF.** `npx arao export --theme acme` prints a deck in it, and lists at the end every
   slide that does not fit and every layout warning.
