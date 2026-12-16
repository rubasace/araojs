# Icons

`Icon(name="lucide:rocket")` draws any [Iconify](https://icon-sets.iconify.design/) icon by
name, resolved when the project is built or served: nothing is fetched when presenting, and they
are vectors in the PDF. Use Lucide for UI icons and Simple Icons for technology logos; don't put
icon files in `src/images` or paste SVG into a deck. Every prop:
[Icon](../reference/components.md#icon).

<!-- example:icons -->

```vue
<template lang="pug">
Deck
  Slide(layout="grid" layout-icon-size="140px")
    h2 #[Icon(name="lucide:rocket")] Our stack
    div(v-for="(t, i) in tech" :key="t.icon" v-step="i + 1")
      Icon.accent(:name="t.icon" :label="t.label")
      h3 {{ t.label }}
</template>

<script setup>
// Logos are icons like any other, one ink for all of them (the accent, .accent), each at the
// grid's layout-icon-size.
const tech = [
  { icon: 'simple-icons:vuedotjs', label: 'Vue' },
  { icon: 'simple-icons:vite', label: 'Vite' },
  { icon: 'simple-icons:pug', label: 'Pug' },
  { icon: 'simple-icons:typescript', label: 'TypeScript' },
  { icon: 'simple-icons:kubernetes', label: 'Kubernetes' },
  { icon: 'simple-icons:docker', label: 'Docker' },
]
</script>
```

<!-- /example -->

![The icons example, at its last step](../assets/shots/icons.png)

```pug
h2 #[Icon(name="lucide:rocket")] Launch
p #[Icon.accent(name="lucide:flame")] The hot path
Icon(name="simple-icons:kubernetes" size="120" label="Kubernetes")
.cols-4
  Icon(v-for="it in items" :key="it.icon" :name="it.icon" size="96")
```

(`.accent` and `.cols-4` are [utility classes](../reference/components.md#utility-classes): the
accent colour, four columns; `items` lists the names in the deck's script:
`[{ icon: 'lucide:gauge' }, …]`. In the `grid` layout, a block's leading icon is drawn at the
layout's `layout-icon-size`, whatever its own `size`, in the text's colour like any icon:
`.accent` on it for the accent.)

## Sets

`lucide` (UI icons, [lucide.dev](https://lucide.dev)) and `simple-icons` (logos of
technologies and brands, [simpleicons.org](https://simpleicons.org)) come with the library. Any
other [Iconify](https://icon-sets.iconify.design/) set works too; nothing else is bundled, so a
project installs the ones it wants.

### Adding a set

1. Find the set and the icon on [icon-sets.iconify.design](https://icon-sets.iconify.design/):
   the prefix is the first part of the set's address (`…/icon-sets.iconify.design/tabler/` is
   `tabler`), and an icon's page shows its full name (`tabler:rocket`).
2. Install its package in the slides project, as a dev dependency:
   `npm install -D @iconify-json/<prefix>` (`npm install -D @iconify-json/tabler`).
3. Write the name: `Icon(name="tabler:rocket")`. A name built at runtime also goes in
   `arao({ icons: [...] })` (see [How icons get in](#how-icons-get-in)).

There is nothing to register: the Vite plugin looks for `@iconify-json/<prefix>` in the project
first and then in the library's own dependencies, so a set installed in the project wins over the
library's copy of the same set (a project can pin another version of Lucide that way). A set
installed while the dev server runs is found at the next save of a file that uses it.

**Size.** A set's package holds every icon of the set, as JSON, so it weighs on `node_modules`:
from under 1 MB (Heroicons, Lucide) to over 10 MB (Fluent, theSVG Color). The built deck does not
grow with it: only the icons the deck names are built in (a few hundred bytes each), whatever the
size of the sets installed.

### Well-known sets

Counts and licences as Iconify lists them in December 2026, rounded; sets grow with each release.
Monochrome icons take the text's colour; colour ones keep their own (see [Look](#look)).

| Set | Prefix | Style | Licence | Icons |
| --- | --- | --- | --- | --- |
| Lucide (bundled) | `lucide` | UI, outline | ISC | ~2,200 |
| Material Design Icons | `mdi` | UI, filled and outline | Apache 2.0 | ~7,400 |
| Material Symbols | `material-symbols` | UI, Google's, filled, outlined, rounded and sharp | Apache 2.0 | ~15,800 |
| Tabler Icons | `tabler` | UI, outline (some filled) | MIT | ~7,000 |
| Phosphor | `ph` | UI, six weights (thin to fill, duotone) | MIT | ~9,100 |
| Heroicons | `heroicons` | UI, outline and solid (Tailwind's) | MIT | ~1,300 |
| Remix Icon | `ri` | UI, line and fill | Apache 2.0 | ~3,200 |
| Carbon | `carbon` | UI, IBM's | Apache 2.0 | ~2,600 |
| Fluent UI System Icons | `fluent` | UI, Microsoft's, regular, filled and light, several sizes | MIT | ~20,300 |
| Font Awesome 7 | `fa7-solid`, `fa7-regular`, `fa7-brands` | UI, solid and regular; brand logos | CC BY 4.0 (attribution) | ~2,000, ~270, ~600 |
| Simple Icons (bundled) | `simple-icons` | brand logos, monochrome | CC0 (logos are trademarks) | ~3,500 |
| SVG Logos | `logos` | brand logos, colour | CC0 (logos are trademarks) | ~2,100 |
| theSVG | `thesvg` | brand logos, monochrome | MIT (logos are trademarks) | ~3,900 |
| theSVG Color | `thesvg-color` | brand logos, colour | MIT (logos are trademarks) | ~5,400 |

Font Awesome 6 (`fa6-solid`, `fa6-brands`, …) still installs and works, but Iconify lists it as
archived: prefer `fa7-*` for a new deck. Every Font Awesome set is CC BY 4.0, so a published talk
that uses one credits it (see [Licences](#licences)). The logo sets carry the brands' trademarks
whatever the licence of the drawings, as Simple Icons does.

## How icons get in

The Vite plugin reads the project's source (`src/` and the decks folder;
`.vue .pug .js .ts .jsx .tsx .mjs .cjs` files; not the snippets and images folders) for words of the
form `prefix:name` that are icons of an installed set, and builds only those into the app, through
the module `virtual:arao/icons`. A static `name="…"` is found, and so are names written in data
(`{ icon: 'lucide:rocket' }`) and bound with `:name`. During development, a name written in a
saved file shows at once, without a restart; a set installed while the dev server runs is found at
the next save of a file that uses it.
- **Limitation:** a name put together at runtime (`` :name="`lucide:${kind}`" ``, a value from a
  fetch) is not in the source, so it is not built in. Write the full names somewhere in the source
  (a list of them is enough), or force them with the plugin option
  `arao({ icons: ['lucide:sun', 'lucide:moon'] })` ([Vite plugin](../reference/vite-plugin.md)).
- A word that looks like a name but is no icon (`localhost:5173`, `a:hover`) is ignored; a real
  name in a comment or in text is built in too (it only costs its few hundred bytes).
- The icons the library's own components draw, a [`Callout`](../reference/components.md#callout)'s
  (one per type), are always built in: the library's source is not read for names. They come from
  the project's Lucide when it pins one: all of them are in every Lucide set but `key-round`
  (`@iconify-json/lucide` 1.1.97, June 2023, and later); with an older one, the `important` type
  draws a placeholder.

## Look

The colour is `currentColor`: the icon takes the colour of the text, and is styled like
text (`color: var(--ar-accent-color)`). Multicolour sets keep their own colours. It is `1em` tall by
default, so it follows the font size where it sits (in a heading it is as tall as the heading's
text; a class with `font-size` resizes it); `size` sets px, which `Slide(fit)` and the scales
shrink with the rest of what they shrink. It sits on the text's baseline like a glyph and never
shrinks in a flex row. Width and height are SVG attributes (and, with `size`, a CSS rule of no
specificity), so a CSS rule with `width`/`height` wins over them. Classes: `.ar-icon` (the
`svg`), `.ar-icon-missing`.

## Missing icon

A name that is not in the build (its set is not installed, a typo, a name built
at runtime) shows an empty dashed box of the same size, so nothing around it moves, and one warning
per name in development: `[arao] Icon "foo:bar" not found: …`, which says to install
`@iconify-json/foo` or to check the name.

## Licences

Icons are others' work, under their own licences: check a set's licence on
icon-sets.iconify.design before using it in a talk you publish.
- Lucide: ISC (free to use; nothing to show on the slides).
- Simple Icons: CC0 for the drawings, but the logos are trademarks of their owners. Use them to
  refer to the technology or the brand, not as decoration or to suggest endorsement. Some brands
  are left out at their owner's request (Java: `simple-icons:openjdk` is the closest).
- Some sets require attribution, such as Font Awesome Free (CC BY 4.0): credit them, on a closing
  slide for instance.
