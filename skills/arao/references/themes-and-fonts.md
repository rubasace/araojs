# Themes and fonts

Slides say *what*; themes say *how it looks*. Change the look in a theme, never in the slides.
Full guide: `docs/guide/themes.md`; every token with its default: `docs/reference/theme-tokens.md`.
Making a theme (a brand, a venue) from scratch, its contrast, what it must not change, and
checking it: [theme-authoring.md](theme-authoring.md).

## Contents

- Writing a theme
- Overriding tokens
- Choosing themes per deck
- Where themes come from (folders, packages)
- Fonts
- Styling inside a deck without breaking themes

## Writing a theme

A theme is a `[data-theme="<name>"] { --ar-…: …; }` block in a CSS file of `src/themes/`
(`src/themes/<name>.css`), declaring only the tokens it changes over the defaults:

```css
/* src/themes/midnight.css: a dark venue, an orange accent and a dark code window */
[data-theme="midnight"] {
  --ar-bg-color: #11151b;
  --ar-fg-color: #e9e6df;
  --ar-muted-color: #8e99a6;
  --ar-accent-color: #ff6a3d;
  --ar-accent-foreground: #11151b;
  --ar-letterbox-color: #0a0d11;
  --ar-font-sans: "Inter", system-ui, sans-serif;
  --ar-title-align: center;
  /* the code: its defaults are light */
  --ar-code-theme: github-dark-default;
  --ar-code-bg-color: #0d1117;
  --ar-code-fg-color: #e6edf3;
  --ar-code-muted-color: #6e7681;
  --ar-code-hl-color: #58a6ff;
  /* the windows' bar (a Snippet's, a Frame's): a shade of the page unset */
  --ar-frame-bar-color: #1b2129;
  --ar-frame-bar-foreground: #c9d1d9;
}
```

- **A dark theme sets the code tokens too**: the code's defaults are light
  (`--ar-code-theme: github-light`, a white `--ar-code-bg-color`), so a dark page with them shows a
  white editor. `--ar-code-theme` is a Shiki theme name (`github-dark-default`,
  `material-theme-darker`…). The window around it is a `Frame`'s, its tokens `--ar-frame-*`
  (the bar, its title, the lights, the corners, the shadow), shared with every `Frame`: unset,
  its bar is a shade of the page and a device's body the text colour, so they follow a dark page.
  They were `--ar-code-bar-color`, `--ar-code-title-color`, `--ar-code-shadow`… before this
  version: renamed, with no alias ([theme-authoring.md](theme-authoring.md), step 6). A
  `Snippet`'s highlight is the theme's highlight colour (`--ar-highlight-color`, the accent by
  default) unless `--ar-code-hl-color` is set. Tables follow the theme's colours (their bands are the text colour
  at 5 %, the header's rule the header's colour, a highlight the accent, the marks the palette's
  success, danger and warning), so they need nothing; a header background is `--ar-table-head-bg-color`, the bands `--ar-table-stripe-tint`, a line
  between rows `--ar-table-border`, a header without capitals `--ar-table-head-case: none` with
  `--ar-table-head-tracking: 0` (or every label: `--ar-label-case`, `--ar-label-tracking`). Corners: set `--ar-radius` alone; every component reads a step
  made of it (`--ar-radius-sm`, `-md`, `-lg`, `--ar-radius-pill`).

- Nothing to import: the plugin loads every CSS file there and takes the theme's name from the
  selector, not the file name. One file may hold several themes.
- Every token has a default, and the defaults are the `base` theme (always there: the library
  ships it, and it sets over the defaults only what its page needs to read: its muted grey, its
  success and warning, its table head). A theme, `meridian` included, changes some
  of them; a project theme starts from the defaults, not from `meridian`.
- A deck that lists no theme wears `meridian` (always there too). For the defaults' look (a warm
  light page, Gelasio, a blue accent), list `base`: `Deck(:themes="['base']")`.
- Title colour, size, alignment and gap, list spacing, table look, footer position: tokens
  (`--ar-title-*`, `--ar-list-gap`, `--ar-table-*`, `--ar-footer-*`), set in the theme. A slide's
  `align` wins over `--ar-title-align` on that slide.
- Where the body sits on every slide: `--ar-body-align` (`start`, the default: right under the
  title; `center`; `end`). A slide's `align` wins over it.
- A `Background`'s tint: `--ar-background-tint-color` (what a bare `Background(tint)` draws; the
  slide background, `--ar-bg-color`, by default), `--ar-background-tint-opacity` (`.5`),
  `--ar-background-tint-reach` (`85%`) and `--ar-background-tint-soft` (`.6`). Its props win
  over them on that one `Background`.
- Each layout has tokens of its own, `--ar-layout-<name>-<thing>`, each described by
  `npx arao layouts` (its parameters): `--ar-layout-cover-title-size`,
  `--ar-layout-section-bg-color`, `--ar-layout-image-right-columns`,
  `--ar-layout-image-right-footer-bg` (a backdrop that keeps the footer legible over photos)…
  Set them in the theme like any token; on one slide they are attributes too, prefixed `layout-`
  (`Slide(kind="section" layout-bg-color="#0b3d2e")`).
- A token whose default is another token follows it (`--ar-footer-color` defaults to
  `--ar-muted-color`): change the base one unless you mean to split them.
- The library ships six themes: `meridian` (what a deck that lists none wears), `base`,
  `aurora`, `carbon`, `folio`, `terminal` (`docs/guide/built-in-themes.md`: their look, fonts
  and contrast). The plugin loads them all unless `arao({ builtinThemes: false })` (or a list of
  names, `['folio']`), which keeps all but `meridian` and `base` out: nothing to import.
  Before writing a theme, see whether one of them fits.
- A project theme named like a built-in one replaces it (the built-in file is not loaded; Vite says
  so). To start from one, copy `node_modules/araojs/themes/<name>.css` into `src/themes/`: same name
  to replace it, another name to offer both.

## Overriding tokens

From the project's own CSS, which must load after araojs's (a file imported in `src/main.js` after
`araojs`, or a deck's `<style>`):

```css
:root, [data-theme] { --ar-accent-color: #e8590c; }                /* every theme */
[data-theme="aurora"] { --ar-accent-foreground: #fff; }               /* one theme */
[data-theme] .layout-section { --ar-slide-bg-image: none; }   /* what a theme sets inside a layout */
```

- A plain `:root` reaches only `base` (and the tokens a theme leaves alone): a theme declares
  its tokens on the deck's element, which beats what that element inherits from `:root`. So a
  deck that lists no theme (it wears `meridian`) keeps meridian's accent under a plain
  `:root { --ar-accent-color: … }`: write `:root, [data-theme]`, or list `base`.
- The theme picker's swatches follow: each shows what its theme wears. Don't exclude them.
- Layout tokens default to the design-system ones: change `--ar-accent-color`, not each layout's.

## Choosing themes per deck

- A deck without `themes` offers every theme and opens in the first: `meridian`, then the
  project's (each source's, in order), then the other built-in ones (`base` among them).
- `Deck(:themes="['venue', 'folio']")` picks some, in order; the first is the one it opens in.
  The colon matters: it is an array.
- A name no theme source gives is skipped with an `[arao]` warning.
- While presenting: `t` cycles themes, the controls' picker chooses one, `?theme=<name>` opens in
  one.

## Where themes come from

Only from **theme sources**: the library's own (the built-in themes), and the project's,
`arao({ themes })` in `vite.config.js` (default `'src/themes'`):

```js
arao({ themes: ['src/themes', 'src/styles/venues', 'arao-themes'] })
```

- **A folder**: a path from the project's root. A bare lowercase name is a package, so a folder
  right at the root is written `'./themes'`.
- **A package**: an installed npm package (`npm i -D arao-themes`) with plain CSS in a `themes/`
  folder at its root, or in the folder its `package.json` names with `"arao": { "themes": "dist" }`.
  Missing, or with no theme in it: the build stops with an `[arao]` error.
- **Never import theme CSS by hand** (from `src/main.js`, a `.scss`, a deck's `<style>`): its rules
  apply, but its `[data-theme]` is not a theme a deck can wear. Put its folder or package in
  `themes`.
- A name two sources give is offered once; both files apply, and at equal specificity the later
  source wins (Vite warns).

## Fonts

Fonts are fetched, not installed. A theme names a web font in `--ar-font-sans` / `--ar-font-mono` /
`--ar-font-heading` (the headings'; unset, they keep the text's font) and the build downloads it (Google Fonts, Bunny, Fontshare, Fontsource, or an installed npm font
package) and serves it with the deck, with matched fallbacks:

```css
[data-theme="venue"] {
  --ar-font-heading: "Space Grotesk", sans-serif;
  --ar-font-sans: "Inter", sans-serif;
  --ar-font-mono: "JetBrains Mono", monospace;
}
```

- No `@font-face`, no font files, no `<link>` for a font a provider has.
- System fonts (Georgia, Arial, Helvetica, Menlo…) and generic names are never fetched.
- The defaults' text font is Gelasio (Georgia's metrics), fetched by every build; with
  `fonts: false` or offline, Georgia.
- Weights 400, 600 and 700, upright and italic, are fetched by default.
- The first build needs the network; the catalogue cache lasts a week, and `npm ci` starts empty.
  Offline or on a provider timeout the build still passes with an `[arao] fonts:` warning and the
  stack's fallback fonts. For CI that must fail instead: `arao({ fonts: { throwOnError: true } })`.
- A font no provider has: write its own `@font-face` in the theme file, pointing at its files.
- The built-in themes name web fonts too: with all of them loaded, every build fetches and ships
  them (about 2.6 MB; a viewer downloads only the theme on screen's). `builtinThemes: false` or a
  list of the ones the decks wear keeps the rest out, but not `meridian`'s (Manrope, Source Sans 3,
  Source Code Pro): it is always loaded.
- `--ar-ui-font` (controls, presenter view) is not fetched: use a system font there.
- Off: `arao({ fonts: false })`; per family: `fonts: { families: [{ name: 'Brand', provider: 'none' }] }`.

Options and limits: `docs/guide/themes.md#fonts`, `docs/reference/vite-plugin.md`.

## Styling inside a deck without breaking themes

When a deck needs a local class, use tokens so every theme still works:

```css
.hot { color: var(--ar-accent-color); }
.panel { background: color-mix(in srgb, var(--ar-fg-color) 8%, var(--ar-bg-color)); }
```

- No literal colours or font names in decks; no `vw`/`vh`/`%` font sizes or media queries.
- A venue-specific look is a new theme, not edits to slides.
