# Built-in themes

The library ships six themes, one CSS file each in its `themes/` folder: `meridian`, the one a
deck that lists no theme wears; `base`, the engine's defaults as they are; and four more with a character of their own. That folder is a theme source
like a project's ([Where themes are found](themes.md#where-themes-are-found)): every deck can wear
them, with nothing to install, import or configure.

A deck without `themes` offers them all and opens in `meridian`: `meridian` first, then the
project's own, then the other built-in ones (`base` among them). A deck that lists its themes
picks among them by name, in its order, and opens in the first:

```pug
Deck(:themes="['folio', 'carbon']")
```

`?theme=folio` opens a deck in one of its themes, and `t` (or the controls' picker) goes through
them while presenting. `arao export --theme folio` prints a deck in one.

Each theme names its fonts, a pairing for headings, text and code, and the build fetches them
([Fonts](themes.md#fonts)): weights 400, 600 and 700 only. With `fonts: false`, or offline, the text
falls back to the next fonts of each list (system fonts).

## Which ones load

All of them, by default. `arao({ builtinThemes })` in `vite.config.js` says otherwise:

```js
arao({ builtinThemes: ['folio', 'carbon'] })  // only these (and meridian and base)
arao({ builtinThemes: false })                // none but meridian and base
```

`meridian` and `base` are always loaded: `meridian` is what a deck that lists no theme wears
(and what a list left with no theme falls back to), and `base` is the defaults.

A built-in theme left out is not in the build at all: no CSS, no fonts, no name in the picker.
That matters for the fonts: together the five with fonts of their own name thirteen families, and
with all of them loaded every build fetches and ships them (about 140 files, some 2.6 MB in
`assets/_fonts`; a viewer's browser downloads only the files of the theme on screen), on top of
`base`'s Gelasio, which every build ships. A project whose decks wear their own themes, or a
couple of these, can keep the rest out; `meridian`'s three families stay, as `meridian` does
([Fonts](themes.md#fonts) says how to leave them out). A name that is no built-in theme stops the
build.

Each sheet below is the same deck, `scripts/theme-sheets/Tour.vue`, in that theme: eleven slides
(a cover, a footer and bullets, a section, code, a table, a picture, columns, cards, two zones, a
small code window, a closing cover) and, last, the presenter view.

## meridian

The theme a deck wears when it lists none. Calm and corporate: a cool white page (with a soft teal
light in the cover's corner), navy titles, a quiet teal for the details, tables with a tinted head
and striped rows, sections in a navy-to-teal gradient.

| Headings | Text | Code | Background | Text | Accent |
|---|---|---|---|---|---|
| Manrope | Source Sans 3 | Source Code Pro (`github-light-high-contrast`) | `#f6f8fb` | `#14243a` | `#0a6f86` |

![The tour deck in meridian](../assets/themes/meridian.png)

## base

The engine's defaults ([Theme tokens](../reference/theme-tokens.md)): a warm light page, Gelasio (a
web font with Georgia's metrics, fetched by every build), a blue accent, a light code window. A deck
lists it to wear that look (`Deck(:themes="['base']")`, or first in its list). Its file names it and sets only what its
page needs to read (its muted grey, `#607086`, its `success` and `warning`, darker, and its
table's head in its grey), so that a project's own `:root { --ar-accent-color: … }` still changes
what `base` wears (those four: `:root, [data-theme] { … }`).

| Headings | Text | Code | Background | Text | Accent |
|---|---|---|---|---|---|
| Gelasio | Gelasio | the system's monospace (`github-light`) | `#f6f3ec` | `#1b2a3a` | `#2a7de1` |

![The tour deck in base](../assets/themes/base.png)

## aurora

Vivid and dark: a deep indigo night lit by violet and pink glows, stronger on the cover; sections in
a violet-to-ember gradient; a hot pink accent, white titles. For a launch, a keynote, a talk that
wants some colour.

| Headings | Text | Code | Background | Text | Accent |
|---|---|---|---|---|---|
| Sora | DM Sans | Fira Code (`catppuccin-mocha`) | `#110d2b` | `#f5f2ff` | `#ff7ac8` |

![The tour deck in aurora](../assets/themes/aurora.png)

## carbon

A dark keynote: near-black, white type, and one signal colour, yellow, kept for what matters (the
cover's bar, the progress, highlighted code, table heads, the section slides). Titles stay white.

| Headings | Text | Code | Background | Text | Accent |
|---|---|---|---|---|---|
| Space Grotesk | Inter | JetBrains Mono (`github-dark-high-contrast`) | `#0e0f11` | `#f1f1f3` | `#ffd23f` |

![The tour deck in carbon](../assets/themes/carbon.png)

## folio

Editorial, on paper: a warm off-white page, ink-black text and titles, serif throughout as in print,
and one vermilion red for the details and the section openers; table heads on a light tint. Code
sits in a paper window, highlighted on a pale ochre, like a marker pen.

| Headings | Text | Code | Background | Text | Accent |
|---|---|---|---|---|---|
| Fraunces | Source Serif 4 | IBM Plex Mono (`github-light-high-contrast`) | `#faf7f0` | `#1f1b16` | `#a8321f` |

![The tour deck in folio](../assets/themes/folio.png)

## terminal

A phosphor screen: green on near-black, monospace throughout, square corners, a
faint glow in the middle of the screen; sections on a darker screen with the heading glowing; code
windows outlined in green, in Everforest's muted, greenish colours.

| Headings | Text | Code | Background | Text | Accent |
|---|---|---|---|---|---|
| Space Mono | JetBrains Mono | JetBrains Mono (`everforest-dark`) | `#0a0f0b` | `#d3f5d9` | `#4ef08a` |

![The tour deck in terminal](../assets/themes/terminal.png)

## Contrast

Every text of the tour deck was measured against the pixels drawn behind it (gradients, glows and
code highlights included), at each slide's last step. The lowest ratio of each kind, WCAG 2 (AA asks
4.5:1 for text, 3:1 for large text such as titles):

| | base | aurora | carbon | folio | meridian | terminal |
|---|---|---|---|---|---|---|
| body text and tables | 11.5 | 14.6 | 14.6 | 13.9 | 12.8 | 14.2 |
| muted text | 4.5 | 8.7 | 7.9 | 5.9 | 5.6 | 7.9 |
| headings | 3.6 (large) | 14.1 | 16.8 | 16.0 | 14.7 | 12.2 |
| table head | 4.5 | 6.4 | 13.1 | 14.2 | 12.6 | 11.7 |
| footer | **2.9** | 5.2 | 7.9 | 5.1 | 4.7 | 8.4 |
| cover | 4.5 | 9.3 | 7.9 | 5.9 | 5.6 | 8.0 |
| section | 4.1 (large) | 7.2 | 13.2 | 6.2 | 8.2 | 9.6 |
| code | 6.5 | 8.2 | 10.3 | 10.0 | 10.2 | 9.9 |
| highlighted code | 4.9 | 4.7 | 6.0 | 7.3 | 7.3 | 5.2 |
| line numbers | **3.0** | 6.1 | 7.3 | 5.5 | 5.0 | 6.3 |
| code window title | 8.3 | 10.8 | 10.4 | 7.9 | 7.5 | 7.9 |

The palette's colours as text, on the theme's background (`--ar-bg-color`), on their own tint (a soft
badge) and on a `Callout`'s fill (the colour at 18 % in the background), the lowest of the three,
rounded down. A badge's words and a `Callout`'s title are large text at the default sizes, bold
and 29 px or more, so 3:1 is their bar; in bold, below it. The status colours are the standard ones,
made for a light page and a dark one alike; where one falls short of 3:1 on a theme's page, the
theme sets its own, in the same hue (`important` has no tint: a `Callout`'s colour, a rule's or a
highlight's):

| | base | aurora | carbon | folio | meridian | terminal |
|---|---|---|---|---|---|---|
| neutral | 3.6 | 6.9 | 5.9 | 4.6 | 4.4 | 6.4 |
| accent | **2.9** | 5.9 | 8.8 | 4.7 | 4.2 | 8.8 |
| info | 3.6 | 3.1 | 3.2 | 3.7 | 3.7 | 3.2 |
| success | 3.0 | 4.6 | 4.6 | 3.0 | 3.0 | 4.6 |
| warning | 3.0 | 4.7 | 4.7 | 3.0 | 3.0 | 4.8 |
| danger | 3.3 | 3.4 | 3.4 | 3.4 | 3.4 | 3.5 |
| important | 3.9 | 3.0 | 3.0 | 4.0 | 4.1 | 3.0 |

Their own, over the standard ones: `base`, `meridian` and `folio` a darker `success` and
`warning` (`base`'s `#038e3d` and `#bc6604`, `meridian`'s `#00923f` and `#bf6804`, `folio`'s
`#05913f` and `#be6701`), `aurora`, `carbon` and `terminal` a lighter `important` (`#8141f4`,
`#7e3df0`, `#7d3cee`), each 3:1 at least as a `Callout`'s title on its fill. `base`'s accent, the
defaults' blue, which a theme keeps as it is, is 2.9:1 on its tint (3.0:1 on a `Callout`'s fill,
`tone="accent"`).

`base` is the defaults, with its own muted grey (`#607086`, 4.5:1 on its page: its table's head, a
cover's subtitle, its footer, lower where a code window's shadow reaches it), and its line
numbers fall short of 4.5:1, and its blue titles and sections pass as large text only.

What these numbers leave out:

- **Code colours the tour's code does not show**: every colour of each theme's code theme was
  checked against its code window and its highlight background too (`--ar-code-hl-tint`): the
  palest of all, code comments, keep 4.5:1 on a highlighted line or word in each of the five
  (not in `base`, whose `github-light` colours are below it even unhighlighted).
- **Dimmed lines** (the ones a highlight step leaves out) are faded on purpose, in every theme.
- **`SlideNumber` on a section slide** draws in the muted colour over the section's background, in
  every theme (`base` too): put the number in the deck's footer instead
  (`{{ number }} / {{ total }}`), which takes the section's text colour
  ([#68](https://github.com/rubasace/araojs/issues/68)).
- **What a deck draws itself** (pictures, its own colours) is the deck's.

## Your own on top

- **A look from one of them**: copy its file (`node_modules/araojs/themes/<name>.css`) into
  `src/themes/` and change what you like. Under another name the decks offer both; under the same
  name, yours replaces it.
- **The same name**: a project theme named like a built-in one (`[data-theme="folio"]` in
  `src/themes/`) replaces it. The built-in file is not loaded (nor its fonts), so yours looks
  exactly as it says, over the defaults, and keeps its place among the project's themes; Vite says
  so once. A project's own `meridian` is then what a deck that lists no theme wears. A project's
  own `base` replaces the built-in one, which sets only what its page needs to read: it refines
  the defaults while a deck wears it.
- **The defaults**: a project's `:root { --ar-accent-color: … }` changes `base` (and every token a
  theme leaves alone), not what a built-in theme sets, `meridian` included, which a deck that lists
  no theme wears; `:root, [data-theme] { … }` changes it in every theme
  ([Overriding tokens](themes.md#overriding-tokens)).
- **Only the project's themes**: `arao({ builtinThemes: false })` keeps the built-in ones out of the
  build, but for `meridian` and `base`; `Deck(:themes="['venue']")` keeps them all out of one
  deck's list (they stay in the build), and the deck opens in `venue`.
