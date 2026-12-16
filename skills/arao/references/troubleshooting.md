# Troubleshooting and gotchas

## Contents

- Props and attributes
- Pictures and icons
- Layout surprises
- Titles, covers and the deck list
- Themes and fonts
- Warnings and what they mean

## Props and attributes

- **A plain attribute is a string; a `:`-bound one is JavaScript.** Numbers, booleans, arrays
  and objects need the colon: `Snippet(:size="36")`, `:line-numbers="false"`, `:themes="['base']"`,
  `:highlights='{ "2-3": 2 }'` (JSON in single quotes). Without it, `Snippet(size="36")` is the
  string `"36"` and `line-numbers="false"` the string `"false"`: Vue warns and the line numbers
  stay (an `Icon`'s `size` takes text, so `Icon(size="64")` is fine).
- Props that take text, or a number written as text, are plain: `layout-columns="2fr 1fr"`,
  `file="App.java"`, `Background(opacity="0.25")`, `Icon(size="64")`, `Slide(scale="80")`.
- A boolean prop is its name alone to say yes, bound to say no: `Slide(fit)`, `Slide(footer)`,
  `Slide(:footer="false")` (Pug drops `footer=false`: the layout decides then).

## Pictures and icons

- **`Img` has no size of its own.** It fills the box its container gives it (the space under the
  title, a side of `split`, a column of `.cols.grow`, a zone) and fits the picture inside; in a plain block it is
  as wide as the block. Fixed size: a class with both sizes,
  `.photo { flex: none; width: 320px; height: 320px; }`.
- Pictures are named, never imported: `Img(file="team.jpg")` and `Background(src="team.jpg")` read
  `src/images/` (subfolders ok, case-sensitive). A missing file warns `[arao]`.
- **Icon names must be written out in the source.** The build includes only the icons whose full
  name (`lucide:rocket`) appears in `src/`, in a template or in data (`{ icon: 'lucide:rocket' }`
  with `Icon(:name="it.icon")` is fine). A name put together at runtime (`` `lucide:${kind}` ``)
  is not: it shows a dashed box and warns. List such names in the source, or in
  `arao({ icons: [...] })` in `vite.config.js`.
- Lucide and Simple Icons come with the package; another set needs
  `npm install -D @iconify-json/<prefix>`. Names: icon-sets.iconify.design, lucide.dev,
  simpleicons.org. Don't put icon files in `src/images/` or paste SVG into a deck. More:
  `docs/guide/icons.md`.

## Layout surprises

- **What fills stays full height, whatever the body's placement.** `Img`, `Frame`, `Snippet`, an
  element with `flex: 1` or `.grow` fill the body; the rest, the utility classes too (`.cols`,
  `.stack`), is as tall as its content, so `Slide(align="center")` centres it.
- **A `Snippet` or a `Frame` in `.cols` shows as a sliver, or not at all**: the columns are as
  tall as their content, and a snippet or a frame has none of its own (it fits the box it gets).
  Put `.grow` on the columns: `.cols.grow`.
- **A `Frame` in `full` does not reach the edges**: it is an object on the slide, not a picture
  of it, and keeps the slide's padding (clear of the footer). A picture over the whole canvas is
  an `Img` straight in the body; a `Snippet` fills it, as before.
- **A phone `Frame` is small in a wide box**: a device keeps its own shape, as large as fits the
  box's height. Give it a narrow column (`.cols.grow(style="--ar-cols: 3fr 1fr")`) and the room
  to the rest.
- **A placement class on a layout's block does nothing**: `split`'s sides and `grid`'s blocks are
  laid out by the layout (a `div.row` written as a side stays a column). Put the class on an
  element inside the side. Gaps, sizes and colours do work on them, alignment on a side of
  `split`; a block of `grid` takes `.top` / `.middle` / `.bottom`, but across it follows grid's
  `layout-align` (`.center` on it centres top to bottom only).
- **A colour or size class beats an inline style on the same element**: `.accent`, `.muted`,
  `.text-*`, `.highlight` and `.upper` are `!important`. Drop the class, or change the theme's
  token (`--ar-accent-color`, `--ar-text-large`…).
- **A class of another framework's name changes look inside a slide**: `.row`, `.stack`,
  `.highlight`, `.text-sm`… are Arao's there (Bootstrap's `.row`, Pygments' `.highlight` around
  pasted code). Rename yours, or keep it outside the slides.
- `.collapse` steps in a slide placed in the middle (`Slide(align="center")`, `"start"`,
  `"end"`) or at the bottom re-place the body as they come and go: use plain `v-step` (keeps its
  space) when the rest must not move.
- **The footer sits in the bottom margin.** Where it shows, that margin is at least the band's
  height, so the content never runs under it. `cover`, `section` and `full` hide it;
  `Slide(:footer="false")` hides it on one slide, `Slide(footer)` shows it. In
  `image-left`/`image-right` it shows over the picture, and in `full`, which has no padding at
  all, over whatever covers the canvas. With a footer, prefer `{{ number }} / {{ total }}` inside it to `SlideNumber`.
- Content overflows the slide: split it (one idea per slide) or reveal with steps. Don't shrink
  fonts with `%`, `vw` or media queries.
- **A `layout` with no CSS is the default layout**, silently: a typo (`layout="covr"`, `"Cover"`: names are case-sensitive)
  or a project layout whose file is not `src/layouts/<name>.css`. Vite warns about a layout file
  that names no `.layout-<name>`. In a TypeScript project, `vue-tsc` turns such a name down (in
  Pug templates only with `@vue/language-plugin-pug` in the `tsconfig`'s
  `vueCompilerOptions.plugins`); a project layout it does not know means a stale or missing
  `src/arao-layouts.d.ts`: run `npm run dev` or `npm run build` once to write it.
- **A named template that shows in the wrong place** (under the body, or in a grid cell): it is
  not one of the layout's zones, which only its CSS places (`npx arao layouts` lists each
  layout's zones); in a TypeScript project `vue-tsc` turns it down, and `check-deck.mjs` warns.
  When a theme or the deck's CSS places it on purpose (`.layout-split > .ar-zone-caption`), declare
  it for the type check (the warnings table, below).
- **A layout parameter that does nothing**: it is another layout's (`layout-columns` on a
  `cover`), so it lands on the slide as a plain HTML attribute; or the value is no valid CSS for
  its token. A slide's own `style` setting the same token loses to the attribute.
- **`align` on a `grid` slide moves the whole body**: `align` is the slide's (the nine points);
  the alignment of the blocks' text is grid's `layout-align`.
- Snippet highlights don't accumulate: each step shows only its own rules; step 1 is always plain.

## Titles, covers and the deck list

- **The slide's name (jump menu, presenter, notes pages) is its first heading**, never one inside a
  `Background` or the footer. A slide with no heading has no name: give it one.
- **The title's look is the tokens' and the layout's, never the tag's** (`h1` on a cover or a
  section, `h2` elsewhere): an `h1` on a content slide looks like an `h2`. A bigger title on
  one slide: `style="--ar-title-size: 80px"`.
- **An `h3` right after the title is its subtitle, not a heading of the body**, even when the
  slide's later `h3` are body headings: in `h2 Pillars` / `h3 Logging` / `p …` / `h3 Metrics`,
  "Logging" is drawn under the title, muted and smaller, and "Metrics" as a heading. To make the
  first one a body heading too, put something before it (a `p`, a lead line), or write the header
  in `template(#title)` (then the whole default slot is the body). `scripts/check-deck.mjs` warns
  about a slide with an `h3` subtitle and more `h3` in its body.
- A content slide with something before its heading has no header: a line above the title is a
  `p.kicker` (one, right before the heading, and no heading itself: an `h3.kicker` stays
  body); anything more, `template(#title)`.
- **The list of decks (`/`) draws each deck's cover.** Its card is titled by the file name in
  words (`my-talk.vue` → "My talk"), with the cover's `h1` under it. A deck's code that runs when
  it mounts runs there too: anything that plays or fetches checks `useDeck().role`
  (`'thumbnail'` in the list; `onMounted(() => deck.role === 'audience' && video.value.play())`).

## Themes and fonts

- A theme name in `Deck(:themes)` that no source gives is skipped with an `[arao]` warning: check
  the selector `[data-theme="<name>"]` and that its folder or package is in `arao({ themes })`.
  A list left with no theme wears `meridian`, as a deck with no list does.
- **A plain `:root { --ar-… }` rule of the project's does not reach a deck whose theme sets that
  token** (a theme's rule is `[data-theme="<name>"]`, nearer the slide): write
  `:root, [data-theme] { … }`, or make it a theme of the project's.
- Theme CSS imported by hand is not a theme a deck can wear. See [themes-and-fonts.md](themes-and-fonts.md).
- A web font not showing: the first build needs the network; a font no provider has needs its own
  `@font-face`; `--ar-ui-font` is never fetched.

## Warnings and what they mean

| Message | Cause | Fix |
|---|---|---|
| `[Vue warn]: Invalid prop: type check failed …` | a number/boolean/array written without `:` (a word in `Slide`'s `footer`, a boolean) | `Snippet(:size="36")`, `:line-numbers="false"`, `Slide(footer)` / `Slide(:footer="false")` |
| `[Vue warn]: Invalid prop: custom validator check failed …` | a value the prop doesn't take (`fit="fill"`) | see the prop in `docs/reference/components.md` |
| `[Vue warn]: Failed to resolve component: …` | a name that is no component of Arao's or the project's (a typo, a case: `card` for `Card`) | the components: `docs/reference/components.md`; columns are a layout (`split`, `grid`) or a utility class (`.cols`, `.stack`) |
| `[arao] … not found` (image, snippet) | wrong file name or folder, or case | names are relative to `src/images/` / `src/snippets/`, case-sensitive |
| `[arao] Snippet "…" highlights "…": line N has no "…" (it reads: …): this rule lights nothing on it` (or `… lights it nowhere`) | a word rule that lights nothing there: the line numbers are off (a line added to or removed from the file), or the word is not as in the code (a word matches whole, at ASCII word boundaries, JavaScript's `\b`: `print` is not lit inside `println`) | count the lines in the file as it is now, and write the word as the code has it |
| `[arao]` icon warning, dashed box | icon name not written out, or set not installed | write the full name in the source; install `@iconify-json/<prefix>` |
| `[arao] v-step used outside a <Slide>` / `[arao] Notes used outside a <Slide>: they show nowhere` | directive or notes outside any `Slide` | move it inside the slide |
| `[arao] Agenda lists the deck's section slides, Slide(kind="section"), and the deck has none: it is empty` | no slide has `kind="section"` (a `layout="section"` alone is only a look) | `Slide(kind="section")` on each slide that starts a section |
| `[arao] Agenda's current="…" names no section …` | `current` is no section's place (1 to their count) nor any section's title | a place in range, or the title as the jump menu (`g`) shows it |
| `[arao] Stat "…": its delta "…" has no sign, and its trend is up …` (or `… says up and its trend down …`, `… says up and its trend flat …`) | `trend` given, and the delta does not say the same: its mark alone (decorative, no text) would show it, or contradict it | write the sign in `delta` (`+12 pts`, `−3`; none, or `±`, for `flat`), or drop `trend` (the sign is the trend) |
| `[arao] Stat "…": trend="…" is none of up, down, flat, none` (or `good="…" is none of up, down, none`) | a value the prop does not take | `trend`: `up`, `down`, `flat`, `none`; `good`: `up`, `down`, `none` |
| `[arao] Stat "…": .elevated on a Stat raises nothing …` | a box asked of a Stat, which draws none | `StatCard(…)` (a card with the Stat in it, raised as every card), or a `Card` around the Stat |
| `[arao] Card tone="…" is none of …` (or `look="…"`; `Badge tone="…"`, `look="…"`, `pin="…"`; `Avatar tone="…"`) | a value the prop does not take | `tone`: `neutral`, `accent`, `info`, `success`, `warning`, `danger`; a card's `look`: `soft`, `outlined`; a badge's: `soft`, `solid`, `outlined`; `pin`: alone, or `top-start`, `top`, `top-end`, `bottom-start`, `bottom`, `bottom-end` |
| `[arao] Callout type="…" is none of note, tip, important, warning, caution` | a type the component does not know (`info`, a tone's name: `danger`): it draws a note | `note`, `tip`, `important`, `warning` or `caution` |
| `[arao] Callout tone="…" is none of neutral, accent, info, success, warning, danger, important` | a tone the component does not know (`red`, a type's name: `caution`): it is drawn in its type's colour | `neutral`, `accent`, `info`, `success`, `warning`, `danger` or `important`; a colour of the deck's own is a class setting `--ar-callout-color` |
| `[arao] layout: …` | it fits, but wraps or misaligns: a title on 3+ lines, an element marked `data-ar-nowrap` on more lines, a line that fits by a few px (fragile), cards side by side that do not line up | fix the slide, or mark what is meant `data-ar-wrap-ok`: [verify.md](verify.md#layout-warnings) |
| `[arao] layout: … a terminal Frame in the body clips its content: 96px at the bottom cut off, even shrunk to 60%, its least (--ar-frame-min-scale: 0.6) …` (or `a Snippet in the body …`) | what is on a `Frame`'s screen, or a `Snippet`'s code, shrank as far as `--ar-frame-min-scale` (.6) lets it and is still cut, at its edge or at a box in it that clips; `shrinking does not help` when what it holds is sized or placed in `%` of the screen | less in it (fewer lines, two slides); more room (a wider column, the whole body, `fit` on a window or a `Snippet`); a lower `size` on a `Snippet` (its floor is 60% of it); or lower `--ar-frame-min-scale` |
| `[arao] Frame kind="…" is none of browser, window, terminal, phone, tablet, laptop, desktop, watch: it is drawn as a browser` (or `Frame chrome="…" is neither light nor dark …`) | a value the prop does not take | a kind it names; `chrome="light"` or `"dark"`, or none (the theme's) |
| `[arao] Frame url="…": only a browser shows an address` (or `Frame kind="…" fit: a device keeps its own shape …`) | `url` on another kind; `fit` on a device | drop it, or make it a browser (`url`) or a window (`fit`); the title of a window or a terminal is `name` |
| `[arao] modifier: …` | a modifier's class where it draws nothing: a rule on what is no surface (`Stat.rule-top`, a plain `div.rule`, a `Frame`, a `Snippet`, a `CompareOption`), a tone class with no rule or highlight (`Card.rule-info` alone) | what the finding says: the rule on the surface around it, the tone with its modifier, or drop it: [verify.md](verify.md#layout-warnings) |
| `[arao] picture: … a picture in the body (div.ar-avatar) has no name and no alt …` ("slides have picture warnings" at the end of the export) | an `Avatar` with no `name` and no `alt` (or `alt=" "`): a screen reader passes its picture by, as decoration | `alt="…"`, who it is (a row of faces), `name` to draw it, or `alt=""` where it is decoration: [components.md](components.md#avatar) |
| `[arao] Deck themes: no theme …` | theme name no source gives | fix the name or add its source |
| `[arao] … duration …` | `Deck(duration)` not a length | `duration="30m"`, `"1h30"`, `"45:00"` |
| `[arao] src/layouts/x.css: --ar-layout-x-titleSize is no attribute of Slide(layout="x"): "titleSize" is not written in lower case, kebab-case …` | a layout token whose `<thing>` is not lower-case kebab-case | rename it (`--ar-layout-x-title-size`, the attribute `layout-title-size`); until then it works in `style` and themes only |
| `[arao] Slide(layout="x") layout-y="…": it takes …` | a parameter given a value its doc block does not take (`{a\|b}`, `{0..1}`) | one of the values it names (`npx arao layouts`) |
| `[arao] Slide align="…": it takes one of top-start, top, …` | a point that is none of the nine (`middle`, `left`, `top-left`) | `top-start`, `top`, `top-end`, `start`, `center`, `end`, `bottom-start`, `bottom`, `bottom-end` |
| `[arao] Slide scale="…": it takes a percentage, a number above 0 …` | `scale="80%"` (a `%`), a word, `0` or less | `scale="80"`: a percentage, a number alone (`0.8` is 0.8 %, not 80 %) |
| `[arao] Slide kind="…": it takes cover, section, end` | a kind it does not know (`title`, `divider`): the slide has none | `cover`, `section` or `end`; a look alone is a `layout` |
| `[arao] src/layouts/x.css: line 12, color: #fff is a literal colour; …` (or `… 6px is a fixed length; …`) | a project layout writes a colour or a length as a literal, not as a theme token | a token (`var(--ar-fg-color)`, `var(--ar-accent-color)`, `color-mix()` of them) or a length relative to one (`calc(var(--ar-gap-sm) * .5)`, `em`, `%`); a colour the theme lacks is a token of the theme's |
| `[arao] src/layouts/x.css: @param y names no token …` (or another doc block problem) | the layout's doc block describes a token its CSS does not read, has an unknown tag, a zone twice, or no first line | fix the doc block (or the token's name); `npx arao layouts` lists each layout's problems |
| `Property 'image' does not exist on type '{ default?: SlideSlot …` (`vue-tsc`, the editor) | a named template that is not a zone of the slide's layout | use the layout's zones (`npx arao layouts`); in a project layout, declare it in its doc block (`@zone image …`); a zone a theme or the deck's CSS places on a library layout: declare it in a `.d.ts` of the project, the layout's own zones restated: `declare module 'araojs' { interface ProjectLayoutZones { split: { left: true; right: true; caption: true } } }` |
| `[arao] src/shortcuts.ts: …` (Vite stops) | reserved key, unknown command or duplicate key | see [shortcuts.md](shortcuts.md) |
| `[arao] overflow: deck "x", slide 7 "…", step 3 of 4: the body overflows by 46px at the bottom, under the footer…` (also listed at the end of `npm run export`) | the slide holds more than it has room for: cut off at the bottom, under the footer, or a block (a side of `split`, a block of `grid`, a column) wider than its box | fewer blocks or less text (two slides); else `Slide(fit)`, `Slide(scale="80")`, or `.scale-90` / `.scale-80` / `.scale-70` on the block ([verify.md](verify.md#3-export)) |
| `… Slide(fit) shrank its body to 60%, its floor, and it still does not fit` | far too much for one slide | split it in two, or cut |
| `… Slide(fit) cannot shrink it (it is sized in px by hand, or transformed)` | what overflows does not shrink with the rest: a width or a height written in px by hand (in a style, in your CSS), a transform; what the theme sizes (headings, gaps, an `Agenda`, a layout's sizes, an `Icon` size) does shrink | make it smaller (in em, or a smaller px size), or fewer blocks |
| `… overflows by …px at the top` (or `at the left`) `… past the top or the left it is placed, not pushed` | content pulled there by a negative margin or a transform | a decoration meant to reach out: `position: absolute` or `data-ar-bleed` on it; else remove the margin or the transform |
| an overflow warning for a decoration meant to reach past its box | an in-flow element pulled past the edge (negative margins) | `data-ar-bleed` on it (or `position: absolute`): not measured |

Don't edit `node_modules/araojs` to make a deck look right: an engine change belongs in Arao's
own repository.
