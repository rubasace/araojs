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
2. Colours: `--ar-bg-color`, `--ar-fg-color`, `--ar-muted-color`, `--ar-accent-color`, `--ar-accent-foreground`, `--ar-letterbox-color`;
   `--ar-title-color: currentColor` when the titles should not be in the accent (the text colour
   where they are drawn, a section's on a section). A `var(--ar-…)` reference is worked out where
   it is set: at the theme's root it is the page's colour on a section too. Alias at the root only
   what should stay the page's; what should follow a section or a tone is left unset, is
   `currentColor`, or is set in that context (`[data-theme="acme"] .layout-section { … }`).
3. Fonts: `--ar-font-heading`, `--ar-font-sans`, `--ar-font-mono`. The build fetches families
   Google Fonts, Bunny Fonts, Fontshare or Fontsource have; another needs its `@font-face` in the
   theme file; system fonts need nothing.
4. Corners: `--ar-radius` alone (the steps `-sm` / `-md` / `-lg` are made of it);
   `--ar-radius-pill: 0px` squares badges, dots, rules' ends, deltas, the cover's bar too. A
   window (a `Frame`'s, a `Snippet`'s) reads the large step (`--ar-frame-radius` sets its own); a
   device (a phone, a laptop) keeps its own corners in every theme.
5. Depth: `--ar-elevation` (cards, `StatCard`s, `Callout`s, tables, `.elevated`, and the frames:
   one shadow; one kind apart: `--ar-card-elevation`, `--ar-callout-elevation`,
   `--ar-table-elevation`, `--ar-frame-shadow`), `--ar-elevation: none` for a flat look (a kind
   whose own token the theme sets stays raised: set that one to `none` too; the pin's shadow is
   its own, `--ar-badge-pin-shadow`: `none` too). Frames (a `Frame`, a `Snippet`'s window):
   `--ar-frame-shadow`, drawn around the outline, with `--ar-frame-shadow-room` (`24px`) at least
   as wide as it reaches sideways (blur + spread + x offset).
6. A dark page: the code too (`--ar-code-theme`, a Shiki theme; `--ar-code-bg-color`,
   `-fg-color`, `-muted-color`): the defaults are a light editor (a terminal `Frame` takes them
   too). The windows' bars and the devices' bodies follow the page with nothing set
   (`--ar-frame-bar-color` a shade of the slide, `--ar-frame-bar-foreground` the text at 78 %,
   `--ar-frame-body-color` the text colour); set them, and the lights
   (`--ar-frame-light-1-color` / `-2` / `-3`), where the look calls for it. The highlight is the
   theme's highlight colour (`--ar-code-hl-color` unset: `--ar-highlight-color`, the accent unless
   the theme sets it; `--ar-code-hl-tint` made from it) unless the code theme's colours need
   another.

   **Renamed in this version** (no aliases: an old name sets nothing). The window's tokens are
   the frames', for a `Frame` and a `Snippet` alike: `--ar-code-bar-color` → `--ar-frame-bar-color`;
   `--ar-code-title-color` → `--ar-frame-bar-foreground`; `--ar-code-title-size` →
   `--ar-frame-text-size`; `--ar-code-light-1-color` / `-2` / `-3` → `--ar-frame-light-1-color` /
   `-2` / `-3`; `--ar-code-radius` → `--ar-frame-radius`; `--ar-code-shadow` →
   `--ar-frame-shadow`; `--ar-code-shadow-room` → `--ar-frame-shadow-room` (default `24px`, was
   `70px`); `--ar-code-aspect` → `--ar-frame-aspect`; `--ar-code-width` → `--ar-frame-width`. The
   code keeps `--ar-code-theme`, `-size`, `-bg-color`, `-fg-color`, `-muted-color`, `-hl-color`,
   `-hl-tint`, `-duration`. Every `--ar-frame-*` token, with its default:
   `docs/reference/theme-tokens.md#frames`.
7. The palette, six tones (`neutral`, `accent`, `info`, `success`, `warning`, `danger`) and
   `important` (`--ar-important-color`, a violet, no tint): the standard colours by default
   (`info` `#2563eb`, `success` `#16a34a`, `warning` `#d97706`, `danger` `#dc2626`,
   `important` `#7c3aed`, `neutral` the muted grey `#64748b`), read by badge tones, Stat
   deltas, Callouts, table marks, pros and cons. A theme sets its own only where it must, in the
   same hue: a colour too close to its accent (a green accent and `success`), or one short of
   3:1 as a Callout's title on its fill (on a light page `success` and `warning`, darker; on a
   dark one `important`, lighter: the built-in themes do).
   Each tone has a tint (`--ar-<tone>-tint`, 12 % by default) and a foreground
   (`--ar-<tone>-foreground`: black or white by contrast with the tone, worked out from it; the
   accent's too): a solid badge's words, on a section too. Tone colours are opaque (the pick is
   of the colour alone; a solid badge on a translucent one warns in dev). The neutral tone is
   `--ar-muted-color`, at 4.5:1 on the page. Labels (table head, kicker, badge): `--ar-label-size`, `-case`,
   `-tracking`, `-weight`, `-color` (the muted colour; a kicker and a table's head are in the
   accent, a badge in its tone, its words as written: `--ar-badge-case`). Never set a token to
   `var(--ar-accent-color)` at the theme's root: it is fixed there to the theme's accent, which a
   section hides; leave it unset where its default is the accent, or set a colour.
8. Only where the look calls for it, a component's own tokens: tables (`--ar-table-head-bg-color`,
   `-head-color`, `-stripe-tint`, `-head-case`, `-head-tracking`, `-border`), cards (`--ar-card-tint`,
   `-border`, `-accent-color`), badges (`--ar-badge-tint`, `--ar-badge-pin-x` / `-y`), `Stat`
   (`--ar-stat-value-color`, `-label-color`, `--ar-stat-good-color` / `-bad-color` / `-neutral-color`,
   `--ar-stat-delta-place`, `--ar-stat-delta-size`, the trend's marks `--ar-stat-icon-up` /
   `-down` / `-flat`, CSS images drawn as a mask in the delta's colour), `Callout` (its colours the palette's;
   `--ar-callout-pad-y` / `-pad-x`, `--ar-callout-radius`, `--ar-callout-elevation`,
   `--ar-callout-icon-align`: `first baseline` or `center`), process and timeline (`--ar-process-color`,
   `--ar-process-number-color`, `--ar-process-chevron-shade`,
   `--ar-timeline-color`, each state's `--ar-process-done-color`, `--ar-timeline-upcoming-opacity`…),
   rules (`--ar-rule-look`, `--ar-rule-color`, one colour for every
   surface), kicker
   (`--ar-kicker-color`, `-case`, `-tracking`, `-weight`, `--ar-kicker-look`: `line`,
   `plain`), `Compare`'s marker (`--ar-compare-marker-bg-color`, `-fg-color`), `Quote` and
   `Statement` (`--ar-quote-mark-color`, `--ar-statement-value-color`), `Avatar`
   (`--ar-avatar-radius`, `--ar-avatar-logo-radius`, `--ar-avatar-role-color`; its initials the palette's,
   `--ar-avatar-color` and `--ar-avatar-tint` over its tone).
9. Sections: `--ar-layout-section-bg-color` / `-fg-color`, a gradient with
   `[data-theme="acme"] .layout-section { --ar-slide-bg-image: … }`.
   A section recolours its own text (its title, its `.muted` lines straight on it) and swaps the
   accent inside it for the second one, `--ar-accent-alt-color` / `--ar-accent-alt-foreground`
   (its kicker, an accent badge, an Agenda's or a Process's current item; unset, the section's
   background with its lightness flipped, at 4.5:1 on the background colour: set it where the
   section has a gradient or a picture, which the default does not see).
   The rest on it is drawn in the palette and the theme's `--ar-muted-color` and
   `--ar-bg-color`, as on any slide (set their tokens on `.layout-section` if the theme wants
   them otherwise).

## Contrast

4.5:1 for text, 3:1 for titles, marks and icons, measured over what is really behind them (a
`--ar-slide-bg-image` gradient included).

- `--ar-fg-color` and `--ar-muted-color` on the page; the accent as text (titles, kicker): a pale accent on a
  light page fails, so titles go to `--ar-fg-color`.
- `--ar-accent-foreground` on `--ar-accent-color`: a section's text, a process's
  numbers (`--ar-process-number-color`), `Compare`'s marker (`--ar-compare-marker-fg-color`), all
  from it. A light accent wants dark text there (`aurora`'s is its night).
- The palette: each status colour on `--ar-bg-color`, on its own tint and on a `Callout`'s fill
  (18 % of it in `--ar-bg-color`): 3:1, a badge's words and a Callout's title being large text.
- Section slides: `--ar-layout-section-fg-color` on `--ar-layout-section-bg-color` (and its
  gradient); `--ar-accent-alt-color` on it at 4.5:1. What else is on a section is drawn as on any
  slide: a neutral badge in the theme's grey may not read there.
- Code: every colour of the code theme on `--ar-code-bg-color` and on `--ar-code-hl-tint`; a
  window's title and address (`--ar-frame-bar-foreground`) on its bar (`--ar-frame-bar-color`).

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
  `--ar-process-chevron-shade`); small `em` spacing within what the built-ins do (`--ar-list-gap` `0` to `.3em`);
  closed sets of fixed slots, each reserving the same room:
  `--ar-stat-delta-place` (`below`, `top-end`, `bottom-end`), `--ar-badge-pin-x` / `-y`.
- Not allowed: composition (grid's `columns`, `rows`, `align`, the columns of `split` and the
  image layouts, `Compare`'s columns: the deck's, per slide); which
  variant a component has (one look each: no outlined-by-default cards, no solid-by-default
  badges); CSS that changes a component's size, place or room (a part's class, `ar-stat-value`,
  `ar-callout-title`, may be styled where no token reaches, for colour, type or depth only).

## Check it

- `node <skill>/scripts/check-deck.mjs <url> deck-check --themes acme,meridian`: every deck the
  theme is for, compared with a built-in theme. A slide that fits in `meridian` and not in yours
  is the theme's (fonts, sizes, spacing): fix the theme, not the deck. `--themes all` (the
  default) walks every theme the deck offers.
- A deck with one slide per component (table, cards and badges, `Stat`s and `StatCard`s,
  `Callout`s of every type, a timeline and a process, a `Compare`, a kicker, a section, text over
  a `Background`, code), walked in the theme ([recipes.md](recipes.md)).
- `--webkit` too: WebKit draws text a little wider or narrower; a tight font shows it first.
- `npx arao export --theme acme --deck <name>`: the end of its output lists what does not fit and
  the layout warnings. Details: [verify.md](verify.md).
