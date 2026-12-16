# Themes

A deck that lists no theme wears `meridian`: calm and corporate, a cool white page, navy titles, a
quiet teal accent, Manrope and Source Sans 3. It is one of the library's six
[built-in themes](built-in-themes.md), each with a character of its own (light and corporate,
dark, editorial, vivid, terminal, and the defaults as they are). Every deck can wear them
(`arao({ builtinThemes })` turns them off, all or some), and `meridian` and `base` are always
there. No built-in theme is named `default`.

Every token the engine reads has a default ([Theme tokens](../reference/theme-tokens.md), most of
them declared in `styles/tokens.css`), and the `base` theme is the defaults' look: a warm light
page, Gelasio (a web font with Georgia's metrics), a blue accent, a light code window, with four
colours of its own that its page needs to read ([base](built-in-themes.md#base); list it,
`Deck(:themes="['base']")`, to wear it). Every theme, `meridian` included, declares only what it
changes over the defaults.

A project theme too: over the defaults, not over `meridian`. This one is the examples'
(`docs/examples/themes/`; in a slides project, `src/themes/ocean.css`), with a deck that wears it:

<!-- example:themes/ocean.css -->

```css
/* docs/examples/themes/ocean.css: a theme declares only the tokens it changes */
[data-theme="ocean"] {
  --ar-bg-color: #1b2a3a;
  --ar-fg-color: #edf1f4;
  --ar-muted-color: #9aabbb;
  --ar-accent-color: #6aaee8;
  --ar-accent-foreground: #1b2a3a;
  --ar-letterbox-color: #111c27;
  --ar-font-sans: "Inter", system-ui, sans-serif;
  --ar-title-align: center;
  --ar-footer-color: var(--ar-accent-color);
}
```

<!-- /example -->

<!-- example:theme -->

```vue
<template lang="pug">
Deck(:themes="['ocean', 'sage', 'midnight', 'base']")
  template(#footer="{ number, total }")
    span ACME · DevConf 2026
    span {{ number }} / {{ total }}

  Slide(layout="grid" layout-align="start" layout-text-size="1em")
    h2 Same slides, another venue
    div
      h3 #[Icon.accent(name="lucide:palette")] Colours
      p Background, text, accent
    div
      h3 #[Icon.accent(name="lucide:type")] Type
      p Fonts and their sizes
    div
      h3 #[Icon.accent(name="lucide:panel-bottom")] Zones
      p Title, body, footer
</template>
```

<!-- /example -->

![The theme example: the same components in the ocean theme](../assets/shots/theme.png)

Every token, with its default: [Theme tokens](../reference/theme-tokens.md). A theme of your own,
step by step (the tokens to set first, contrast, what a theme must not change, how to check it):
[Making a theme](making-a-theme.md).

## Where themes are found

A theme is a CSS rule `[data-theme="<name>"] { --ar-…: …; }` in a CSS file of a **theme source**:
the library's own themes folder (its [built-in themes](built-in-themes.md)); then the project's
themes folder (`src/themes`), or any folder or package named in the
[plugin](../reference/vite-plugin.md)'s `themes` option. It declares only the tokens it changes,
over the defaults. The plugin loads every CSS file directly in each source's folder, after the
engine's CSS, with nothing to import, and names the themes by their selectors:

- a theme's name is the one in `[data-theme="<name>"]` (quoted or not), not the file's: one file
  may hold several themes (`[data-theme="venue"]` and `[data-theme="venue-dark"]`), and rules for
  several at once (`[data-theme^="venue"] { … }`, which names none by itself); comments do not
  count;
- a file that names no theme is still loaded (shared rules, `@font-face`) and Vite warns about
  it;
- a selector inside `:not(…)` names no theme; a name is read as the browser reads it (CSS escapes
  resolved, nothing trimmed), and one with white space in it is no theme's (Vite warns and it is
  skipped);
- subfolders hold what the themes use (pictures, `@import`-ed partials) and are not loaded on
  their own. The plugin follows a file's `@import` of a local partial (a path relative to the file,
  or from the project's root, `/styles/x.css`), all the way down, and its selectors name themes
  too; an `@import` of a package or a URL is not followed;
- a file added, removed or renamed while `npm run dev` runs is picked up, and so is an edit of a
  partial it imports (the page reloads when the theme names change).

**Where a theme can come from.** Only from the theme sources: the library's own, which needs no
option, and `arao({ themes })` in `vite.config.js`, the project's: one, or a list, in order
(default `'src/themes'`):

```js
// vite.config.js
import arao from 'araojs/vite'
export default defineConfig({
  plugins: [arao({ themes: ['src/themes', 'src/styles/venues', 'arao-themes'] })],
})
```

- **a folder**: a path from the project's root, or absolute (`'src/themes'`, `'../shared/themes'`).
  The rule: a bare lowercase name (`'themes'`, `'@acme/x'`) is a package; anything else is a folder,
  so a folder right at the root is written `'./themes'`.
- **a package**: an npm name (`'arao-themes'`, `'@acme/arao-themes'`), installed in the project
  (`npm i -D arao-themes`). A theme package publishes plain CSS files, no build step needed
  (minified is fine), in a `themes/` folder at its root; one that keeps them elsewhere says so in
  its `package.json`: `"arao": { "themes": "dist" }` (a folder inside the package). A linked
  package (`file:`, `npm link`, a workspace) works the same, watched where its files really are.
  A package that is not installed, or whose folder gives no theme, stops the build with an
  `[arao]` error.

Every theme the sources give is offered: `meridian` first, then the project's, source after source
(alphabetical in each), then the other built-in ones (`base` among them). A name two of the
project's sources give is offered once, where it comes first, and Vite warns: both files are
loaded, source after source, and both apply; at equal specificity the later source wins.

A project theme named like a built-in one (`src/themes/folio.css` with `[data-theme="folio"]`)
**replaces** it: the built-in file is not loaded at all (nor the fonts it names), so the project's
theme looks exactly as it says, over the defaults, and Vite says so once
(`theme "folio" of src/themes replaces the built-in one`). To start from a built-in theme, copy its
file (`node_modules/araojs/themes/<name>.css`) into `src/themes/`: under the same name it replaces
the built-in one, under another the deck offers both. A project's `meridian` replaces the built-in
one the same way, and is then what a deck that lists no theme wears. A project's `base`
replaces the built-in `base`, which sets only what its page needs to read (its muted grey, its
`success` and `warning`, its table head): it refines the defaults while a deck wears it.

**The built-in themes to load**: `arao({ builtinThemes })`, `true` by default (all of them),
`false` (none but `meridian` and `base`), or a list of their names (`['folio', 'carbon']`, and
`meridian` and `base` with them; another name stops the build). `meridian` and `base` are
always loaded: `meridian` is what a deck that lists no theme wears, and `base` is the defaults. A
built-in theme left out is not in the build at all: no CSS, no fonts, no name to offer.

A CSS file the project imports itself (from `src/main.js`, a `.scss` file, a deck's own `<style>`)
is no theme source: its rules apply, but a `[data-theme]` in it is not a theme a deck can list. Put
its folder, or its package, in `themes` instead.

`Deck(:themes)` picks the themes a deck can wear, in its order (the first is the one it opens in);
without it, the deck offers every theme there is: `meridian`, the project's, then the other
built-in ones, each source in alphabetical order, and opens in `meridian`. A name there that no
source gives (above) is skipped, with one `[arao]` warning; a list left with no theme is
`['meridian']`. `?theme=<name>` and `t` (or the controls' picker) change the theme while
presenting; a `?theme=` that no source gives (`?theme=default`, say, unless a project theme
has that name) warns once and the deck wears the first of its list. `useDeck().themes` is the deck's list.

## Overriding tokens

Where tokens apply, from weakest to strongest:

1. the defaults, declared at the root with zero specificity (`:where(:root)`): they reach
   everything Arao draws, inside a theme or not (the presenter view and its notes, the deck
   list);
2. any rule of the project's own, `:root { --ar-accent-color: … }` included, which wins over a default;
3. the theme's rule, on the element that wears it (the audience's window, each slide area of the
   presenter view, the export's book);
4. a token set on any element inside (a layout, a slide, a table, `style="--ar-…"`).

So a plain `:root` rule reaches `base`, and the tokens a theme leaves alone, but no further:
each theme declares its tokens on the element that wears it (`[data-theme="aurora"]`), and an
element's own declaration beats the value it inherits from `:root`. That holds for `meridian`,
which a deck that lists no theme wears: a plain `:root { --ar-accent-color: … }` does not change its
accent (list `base` to wear the defaults with the `:root` rule over them, or use the first
rule below). To change a token from the project's own CSS:

- **in every theme**: `:root, [data-theme] { --ar-accent-color: … }`;
- **in one theme**: `[data-theme="aurora"] { … }`;
- **where a theme sets it inside a layout** (aurora, meridian and terminal give
  `.layout-section` a background of their own): `[data-theme] .layout-section { … }`, scoped as
  the theme scopes it.

```css
/* src/styles/brand.css, imported in src/main.js after araojs */
:root, [data-theme] { --ar-accent-color: #e8590c; }                /* every theme */
[data-theme="aurora"] { --ar-accent-foreground: #fff; }               /* aurora only */
[data-theme] .layout-section { --ar-slide-bg-image: none; }   /* sections, in every theme */
```

`[data-theme]` weighs the same as `[data-theme="aurora"]`, so these rules win over a theme's by
coming later: the project's CSS must load after araojs's. It does where it usually goes, a file
imported in `src/main.js` after `import … from 'araojs'`, or a deck's `<style>` block. A slide's
own value (an attribute, `style="--ar-…"`) still wins over them. The theme picker's swatches
follow too: each shows what its theme wears, so a colour overridden in every theme shows in all of
them.

Layouts have tokens too, `--ar-layout-<layout>-<thing>` (the section's colours, the cover's title
size, the image layouts' proportions), set in a theme like any other:
`[data-theme="venue"] { --ar-layout-section-bg-color: #0b3d2e; --ar-layout-cover-title-size: 140px; }`
([Layout tokens](../reference/theme-tokens.md#layouts)); on one slide each is also an attribute
(`Slide(kind="section" layout-bg-color="#0b3d2e")`: [Layout parameters](slides-and-layouts.md#layout-parameters)).
So is where a slide's body sits top to bottom:
`--ar-body-align: center` centres every body; a slide's `align`
wins over it ([Placing the content](slides-and-layouts.md#placing-the-content)).

Their colours and sizes default to the design-system tokens above (the section's background is
`--ar-accent-color`, the cover's title a multiple of `--ar-title`), so changing `--ar-accent-color` restyles
every layout at once; set a layout's own token only to set it apart.

A token whose default is another token (`--ar-footer-color` is `--ar-muted-color`, the slide title's
colour is `--ar-accent-color`) follows that token wherever it is read: a theme that changes `--ar-muted-color`
changes the footer too, unless it sets `--ar-footer-color`. So with the code's highlight: a
`Snippet`'s highlight colour (`--ar-code-hl-color`) is the theme's highlight colour
(`--ar-highlight-color`), itself the accent unless the theme sets it; and with the frames: a
window's bar (`--ar-frame-bar-color`) is a shade of the page, and its corners the large radius
step ([Frames](../reference/theme-tokens.md#frames)). The deck's own interface (the
controls, the presenter view, the export's notes pages) has tokens too: a theme restyles the
controls and the notes pages (they sit inside it); the presenter view sits outside every theme,
so its tokens are set at `:root`.

## Another theme

```css
/* src/themes/venue.css: found and loaded by the plugin; Deck(:themes) may name 'venue' */
[data-theme="venue"] {
  --ar-letterbox-color: #111; --ar-bg-color: #fff; --ar-fg-color: #222; --ar-muted-color: #777;
  --ar-accent-color: #0a7;
  --ar-font-sans: system-ui, sans-serif;
  --ar-title: 88px; --ar-radius: 12px;
  --ar-code-bg-color: #f6f8fa; --ar-frame-bar-color: #e6e8eb;
}
```

In a slide, style through tokens (`color: var(--ar-accent-color)`,
`background: color-mix(in srgb, var(--ar-fg-color) 8%, var(--ar-bg-color))`) rather than fixed colours or
fonts: a venue-specific look is a new theme, not edits to slides. How to make one, from scratch to
checked: [Making a theme](making-a-theme.md).

## Corners

A theme sets one radius, `--ar-radius`, and every rounded thing Arao draws reads a step made of
it: `--ar-radius-sm`, half of it (the `.highlight` marker); `--ar-radius-md`, itself (a
`Callout`, `Img rounded`, the box of a missing picture); `--ar-radius-lg`, twice it (a card, a `StatCard`, a table, a window: a `Frame`'s, a `Snippet`'s); and `--ar-radius-pill`,
round whatever the size (a badge, a badge's dot, a timeline's dots, a rule's ends, a Stat's delta, a `Compare`'s marker, the cover's `.bar`). What is rounded inside a card (a
table, another card, a `StatCard`, a `Callout`) takes the corners left inside it, the card's less its padding, so that the
two run alike; inside a `Callout`, the same. So `--ar-radius: 12px` makes the whole deck rounder or sharper at once. Set a
step only where the theme's look sets one thing apart:

```css
[data-theme="venue"] {
  --ar-radius: 0px;          /* square corners, every step with them */
  --ar-radius-pill: 0px;     /* the round things square too (terminal does this) */
}
```

Each step and what reads it is in [Spacing and shape](../reference/theme-tokens.md#spacing-and-shape).

## Fonts

A theme names its fonts in its tokens, and the build fetches them:

```css
[data-theme="venue"] {
  --ar-font-heading: "Space Grotesk", sans-serif;
  --ar-font-sans: "Inter", sans-serif;
  --ar-font-mono: "JetBrains Mono", monospace;
}
```

`--ar-font-heading` is the headings' font (`h1` to `h6` in a slide); without it they keep the text's.

The [Vite plugin](../reference/vite-plugin.md) reads the families in `font-family` declarations
and in the `--ar-font-*` tokens. For a family that no stylesheet declares with `@font-face` and
that is not a system font, it asks the font providers in turn: **Google Fonts, Bunny Fonts,
Fontshare, Fontsource** and **npm** (a font package the project installed). It puts the files in
the build (`assets/_fonts`) and adds the `@font-face` rules, plus fallbacks with matched metrics
so the text does not jump when the font arrives. The dev server serves the same files, and the PDF
export waits for them. This is [fontless](https://github.com/unjs/fontaine/tree/main/packages/fontless), the engine of Nuxt Fonts.

It is on by default: a theme that names a web font (Inter, Roboto…) gets it, rather than a font
of the machine.

What it fetches: weights 400, 600 and 700, each upright and italic, in every subset the provider
splits the font into (the browser downloads only the subsets a page uses). With a variable font,
one file covers the weights.

System fonts are never fetched: fontless's own list (Georgia, Helvetica, Times New Roman,
Segoe UI, Menlo, Courier New, Verdana, Tahoma…) and the plugin's (Arial, Calibri, Futura,
Gill Sans, Palatino, Trebuchet MS, SF Pro… in `vite/fonts.js`). Generic names (`sans-serif`,
`system-ui`, `ui-monospace`) never are either.

**Limits**

- **Only families a provider has.** For another font, write its `@font-face` in the theme file,
  pointing at its files: a family declared with `@font-face` is left alone.
- **The build asks the providers.** Each family name goes to Google, Bunny, Fontshare and
  Fontsource at build time (the deck's viewers never contact them: the files are served with the
  deck). Turn it off for a family, or altogether, below.
- **The defaults name one too**: Gelasio, `base`'s text font, is in the engine's own CSS, so
  every build fetches and ships it, whatever the themes: six files (a variable font, upright and
  italic, in three subsets), about 180 KB. `fonts: false`, or
  `fonts: { families: [{ name: 'Gelasio', provider: 'none' }] }`, leaves it out, and the text falls
  back to Georgia (or the system's serif).
- **The built-in themes name fonts too**, thirteen families between them: with all of them loaded
  (the default), every build fetches and ships them, about 140 files, some 2.6 MB in
  `assets/_fonts` (a viewer's browser downloads only the files of the theme on screen). So even a
  project whose own themes use only system fonts ships them, on top of Gelasio's six; offline,
  its build takes longer and warns for each family the providers do not answer.
  `arao({ builtinThemes: false })`, or the list of the ones the decks wear, keeps the others'
  fonts out, but not `meridian`'s three (Manrope, Source Sans 3, Source Code Pro): it is always
  loaded, as the theme a deck that lists none wears, so every build ships them too. List them
  with `provider: 'none'` in `families` to leave them out (the text falls back to the system's
  sans-serif and monospace); `fonts: false` fetches none, and the built-in themes fall back to
  system fonts.
- **Network at build time.** The files are cached in `node_modules/.cache/fontless`, but the
  providers' catalogues are cached for a week only (and again on a new version), and a fresh
  install (`npm ci` in CI) starts empty. Offline, or with a provider that does not answer (a
  timeout, `ETIMEDOUT`), a build still passes: fontless and the plugin warn (`[arao] fonts: …`;
  fontless's own warnings cannot be quieted, not even by `arao export`), and the text uses the
  family's next fonts. To fail the build instead (CI), set `fonts: { throwOnError: true }`.
- **Behind a proxy** (`HTTPS_PROXY`), fetching goes through it on Node 22.19 or later only (the
  proxy support needs a newer `undici` than Node 20 runs; npm may warn about its engine on
  install). On older Node a build behind a proxy gets no fonts, as offline.
- **`--ar-ui-font`** (the controls and the presenter view) is not read: use a system font, or
  name the family in `families` with `global: true` (`fonts: { families: [{ name: 'Inter', global: true }] }`),
  which loads it on every page.
- **The licence is the font's.** The providers above serve open fonts.

**Options**: `arao({ fonts: false })` turns it off. An object is passed to
[fontless](https://github.com/unjs/fontaine/tree/main/packages/fontless#configuration), over the plugin's defaults, key by key: `defaults`
(`weights`, `styles`, `subsets`), `providers`, `priority`, `families`, `throwOnError`…

```js
arao({
  fonts: {
    defaults: { weights: [400, 700] },
    families: [
      { name: 'Brand Sans', provider: 'none' },     // never fetched (its @font-face is ours)
      { name: 'Inter', provider: 'bunny' },          // from Bunny only
    ],
    throwOnError: true,                              // a font that cannot be fetched fails the build
  },
})
```

## Sizes

Rules of thumb for a 1920x1080 canvas (and what the defaults do):

- **Safe margin** ≈ 5–7 % of each side, for projectors that crop the edges: `--ar-pad-y`
  and `--ar-pad-x` (110 x 140 px).
- **Header** ≈ 12–15 % of the height for the title zone (a band, if any: `--ar-header-height`).
- **Footer** ≈ 5–8 % of the height: the default band is 88 px, in the bottom padding (which is
  made at least as tall where the footer shows), with 24 px text.
- **Body text** 36–44 px (`--ar-text-base`: 42 px); nothing under ≈ 28 px except the footer and
  dense code.
