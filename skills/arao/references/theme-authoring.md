# Making a theme

A brand's or a venue's look is a theme, never edits to slides. Full guide, with the reasons:
`docs/guide/making-a-theme.md`; every token with its default: `docs/reference/theme-tokens.md`;
where themes are found and how tokens apply: [themes-and-fonts.md](themes-and-fonts.md). Use only
tokens that page lists: a name it does not list does nothing.

## What a theme is

`[data-theme="<name>"] { --ar-…: …; }` in a CSS file of `src/themes/`, declaring only what it
changes over the defaults (`tokens.css`). `base` is the defaults as they are; `meridian` is what a
deck that lists no theme wears, a theme like the others: yours starts from the defaults, not from
`meridian`. The six built-in themes (`node_modules/araojs/themes/*.css`) are worked examples; to
start from one, copy it into `src/themes/` under another name.

## Steps

1. `src/themes/acme.css` with `[data-theme="acme"] { }`; wear it with `?theme=acme` or
   `Deck(:themes="['acme']")`.
2. Colours: `--ar-bg`, `--ar-fg`, `--ar-muted`, `--ar-accent`, `--ar-accent-fg`, `--ar-letterbox`;
   `--ar-title-color: var(--ar-fg)` when the titles should not be in the accent.
3. Fonts: `--ar-font-heading`, `--ar-font-sans`, `--ar-font-mono`. The build fetches families
   Google Fonts, Bunny Fonts, Fontshare or Fontsource have; another needs its `@font-face` in the
   theme file; system fonts need nothing.
4. Corners: `--ar-radius` alone (the steps `-sm` / `-md` / `-lg` are made of it);
   `--ar-radius-pill: 0px` squares badges, dots, rules' ends, deltas too. Code: `--ar-code-radius`.
5. Depth: `--ar-elevated-shadow` (cards, `StatCard`s, `Callout`s, `table.elevated`: one shadow),
   `--ar-elevation: off` for a flat look, `--ar-badge-pin-shadow`; code: `--ar-code-shadow` with
   `--ar-code-shadow-room` as wide as it reaches sideways.
6. A dark page: the code window too (`--ar-code-theme`, a Shiki theme; `--ar-code-bg`, `-bar`,
   `-fg`, `-muted`, `-title`): the defaults are a light window. The highlight follows the accent
   (`--ar-code-hl`, `-hl-bg` from it) unless the code theme's colours need another.
7. Status colours `--ar-success`, `--ar-warning`, `--ar-danger` (badge tones, Stat deltas, Callout
   types, pros and cons). Keep the default's form, a hue mixed with the text colour,
   `color-mix(in oklab, #1f7a4d 68%, currentColor)`, so it reads on light, dark and section slides.
8. Only where the look calls for it, a component's own tokens: tables (`--ar-table-head-bg`,
   `-head-color`, `-stripe`, `-head-case`, `-head-tracking`, `-border`), cards (`--ar-card-bg`,
   `-border`, `-accent`), badges (`--ar-badge-tint`, `--ar-badge-accent`,
   `--ar-badge-accent-color`, `--ar-badge-pin-x` / `-y`), `Stat` (`--ar-stat-value-color`,
   `-label-color`, `--ar-stat-good` / `-bad` / `-neutral`, `--ar-stat-delta-place`,
   `--ar-stat-delta-size`), `Callout` (`--ar-callout-note` / `-tip` / `-key` / `-warning` /
   `-danger`, `--ar-callout-tint`), process and timeline (`--ar-process-color`,
   `--ar-process-number-color`, `--ar-process-chevron-shade`, `--ar-process-chevron-gap`,
   `--ar-timeline-color`), rules (`--ar-rule-look`, `--ar-rule-side`, `--ar-rule-color`), kicker
   (`--ar-kicker-color`, `-case`, `-tracking`), compare's marker
   (`--ar-layout-compare-accent`, `-accent-fg`).
9. Sections and overlays: `--ar-layout-section-bg` / `-fg`, a gradient with
   `[data-theme="acme"] .layout-section { --ar-slide-bg-image: … }`; `--ar-on-image`, `--ar-scrim`.

## Contrast

4.5:1 for text, 3:1 for titles, marks and icons, measured over what is really behind them (a
`--ar-slide-bg-image` gradient included).

- `--ar-fg` and `--ar-muted` on the page; the accent as text (titles, kicker): a pale accent on a
  light page fails, so titles go to `--ar-fg`.
- `--ar-accent-fg` on `--ar-accent`: a section's text, and by default a solid accent badge's
  (`--ar-badge-accent-color`), a process's numbers (`--ar-process-number-color`), compare's marker
  (`--ar-layout-compare-accent-fg`). A light accent wants dark text there (`aurora` sets all three
  to its background).
- Section slides draw what is in the accent elsewhere in the section's text colour, and raised
  things on a sheet of the theme's background: check `--ar-layout-section-fg` on
  `--ar-layout-section-bg` (and its gradient); nothing per component.
- Overlays: `--ar-on-image` over the picture and its scrim.
- Code: every colour of the code theme on `--ar-code-bg` and on `--ar-code-hl-bg`; a `Callout`'s
  title on its tint.

## The limit

**A theme changes how things look, never where they go or how much room they take.** Test for any
token: *could changing it make a slide that fits overflow, or a line that fits wrap?* Then it is
not the theme's, but for the type (families, scale), the safe margins and the small spacings
below, which every theme chooses: set them within those bounds and check every deck the theme is
for.

- Allowed: colour; typography with care (families, case, tracking; `--ar-text-base` and
  `--ar-title` and the margins `--ar-pad-x` / `-y` change the room every slide has: the
  built-ins keep 34 to 42 px and 88 to 104 px);
  radius; depth (shadows, `--ar-elevation`); textures and gradients (`--ar-slide-bg-image`,
  `--ar-process-chevron-shade`); small `em` spacing within what the built-ins do (`--ar-list-gap` `0` to `.3em`,
  `--ar-process-chevron-gap`); closed sets of fixed slots, each reserving the same room:
  `--ar-stat-delta-place` (`below`, `top-end`, `bottom-end`), `--ar-rule-side`,
  `--ar-badge-pin-x` / `-y`.
- Not allowed: composition (compare's `look` and `align`, grid's `columns`, `rows`, `align`, the
  columns of `split` and the image layouts, overlay's `position`: the deck's, per slide); which
  variant a component has (one look each: no outlined-by-default cards, no solid-by-default
  badges); CSS that changes a component's size, place or room (a part's class, `ar-stat-value`,
  `ar-callout-title`, may be styled where no token reaches, for colour, type or depth only).

## Check it

- `node <skill>/scripts/check-deck.mjs <url> deck-check --themes acme,meridian`: every deck the
  theme is for, compared with a built-in theme. A slide that fits in `meridian` and not in yours
  is the theme's (fonts, sizes, spacing): fix the theme, not the deck. `--themes all` (the
  default) walks every theme the deck offers.
- A deck with one slide per component (table, cards and badges, `Stat`s and `StatCard`s,
  `Callout`s of every type, a timeline and a process, `compare`, a kicker, a section, an overlay,
  code), walked in the theme ([recipes.md](recipes.md)).
- `--webkit` too: WebKit draws text a little wider or narrower; a tight font shows it first.
- `npx arao export --theme acme --deck <name>`: the end of its output lists what does not fit and
  the layout warnings. Details: [verify.md](verify.md).
