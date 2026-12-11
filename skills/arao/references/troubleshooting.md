# Troubleshooting and gotchas

## Contents

- Props and attributes
- Decks written for an older Arao
- Pictures and icons
- Layout surprises
- Titles, covers and the deck list
- Themes and fonts
- Warnings and what they mean

## Props and attributes

- **A plain attribute is a string; a `:`-bound one is JavaScript.** Numbers, booleans, arrays
  and objects need the colon: `:size="36"`, `:line-numbers="false"`, `:themes="['base']"`,
  `:highlights='{ "2-3": 2 }'` (JSON in single quotes). Without it, `size="36"` is the string
  `"36"` and `line-numbers="false"` the string `"false"`: Vue warns and the line numbers stay.
- Props that take text, or a number written as text, are plain: `layout-columns="2fr 1fr"`,
  `file="App.java"`, `Background(opacity="0.25")`, `Icon(size="64")`, `Slide(scale="80")`.
- A boolean prop is its name alone to say yes, bound to say no: `Slide(fit)`, `Slide(footer)`,
  `Slide(:footer="false")` (Pug drops `footer=false`: the layout decides then).

## Decks written for an older Arao

### `Slide` after araojs 0.5: props, `layout-` parameters, roles, five layouts gone

`Slide`'s placement, footer, fit and scale are props now, not classes; a layout's parameters are
attributes prefixed `layout-` (the tokens keep their names); what a slide is in the deck, its
cover, a section's start, its end, is its `role` (its layout is only how it looks); the
`compare`, `quote`, `statement`, `caption` and `overlay` layouts are gone, and `full` is new.
What is left of the old forms does nothing, silently: a class with no rule, an attribute on the
section, a layout name with no CSS (the default layout). `check-deck.mjs` fails each as "removed
Slide API", with its replacement ([verify.md](verify.md#2-headless-check)). Old → new:

| Old | New |
|---|---|
| `Slide.top` | `Slide(align="top-start")`, or nothing: the body starts there unless a theme or the layout moves it |
| `Slide.middle` | `Slide(align="start")` (the middle top to bottom, at the start) |
| `Slide.center` | `Slide(align="center")` (the middle both ways, the text centred) |
| `Slide.bottom` | `Slide(align="bottom-start")` |
| `Slide.fit` | `Slide(fit)` |
| `Slide.scale-90` / `.scale-80` / `.scale-70` | `Slide(scale="90")` / `"80"` / `"70"`, any percentage (`120` enlarges); on a block the classes stay |
| `Slide.no-footer` / `Slide.with-footer` | `Slide(:footer="false")` / `Slide(footer)` |
| a layout parameter: `columns="2fr 1fr"`, `gap`, `divider`, `bar`, `bg`, `fg`, `title-size`, `rows`, `icon-size`, `text-size`, `inset`, `footer-bg`… | `layout-columns="2fr 1fr"`, `layout-gap`, `layout-divider`, `layout-bar`, `layout-bg`, … (`npx arao layouts` names each layout's) |
| `footer="flex"` / `footer="none"` on a `cover`, a `section`, an `image-*` (its token) | `Slide(footer)` / `Slide(:footer="false")`, or `layout-footer="flex"` (`footer` is a boolean prop now: a word there warns `Invalid prop`, and shows the footer) |
| grid's `align="start"` (its blocks' text) | `layout-align="start"` (`align="start"` is the slide's now: the middle, at the start; no warning) |
| `Slide.top(layout="grid" align="start" text-size="1em")` (columns of text) | `Slide(layout="grid" align="top-start" layout-align="start" layout-text-size="1em")` |
| grid's `cards="…"` (a background per block) | a `div.card` as each block; grid colours nothing now: its icons and `p` are in the text's colour (`Icon.accent`, `p.muted` to colour them) |
| `Slide(layout="compare")`, its options as the body's children | `Compare(marker="vs")` in any layout, a `CompareOption` per option (`look="panels"`: a `.card` in each option) |
| `Slide(layout="quote")` | `Slide(align="center")` + `Quote(author="…") …` |
| `Slide(layout="statement")` | `Slide(align="center")` + `h2.visually-hidden …` + `Statement(value="…") …` |
| `Slide(layout="caption")` | `Slide` + `h2 …` + `Caption(file="…" alt="…") Its caption` |
| `Slide(layout="overlay")` + `Background(src="…")` | any layout + `Background(src="…" opacity="0.3" blur="2")`: the text keeps the slide's colours, so fade the picture until it reads |
| overlay's `position="…"` | the slide's `align`: `top-left` → `top-start`, `top` → `top`, `top-right` → `top-end`, `left` → `start`, `center` → `center`, `right` → `end`, `bottom-left` (its default) → `bottom-start`, `bottom` → `bottom`, `bottom-right` → `bottom-end` |
| overlay's `scrim`; a theme's `--ar-on-image`, `--ar-scrim` | nothing: no scrim, no recolouring; `Background`'s `opacity` and `blur` (or a `.veil` in a layered `Background`: [recipes.md](recipes.md#background-image-with-opacity)) |
| `Slide(layout="cover")` as the deck's cover | `Slide(role="cover")` |
| `Slide(layout="cover")` as its closing slide | `Slide(role="end")` |
| `Slide(layout="section")` used as a section divider | `Slide(role="section")`: an `Agenda` lists the slides of role `section`, never by layout; a `layout="section"` with no role is only a look |
| a full-canvas picture or video by hand (negative margins, `.ar-slide > …` CSS) | `Slide(layout="full")`, its `h2` naming the slide, not drawn |
| a project layout's `<thing>` kept off a slide's own attributes (`title-size`, not `title`) | any lower-case kebab-case `<thing>` is an attribute now, `layout-<thing>`: `--ar-layout-x-title` is `layout-title` |

### Everything else: themes, components, araojs 0.4 and older

A deck for araojs 0.5 or older that lists no theme looks different: it wears `meridian` now (a
cool white page, navy titles, a teal accent, Manrope and Source Sans 3), where it wore `default`
(a warm light page, Gelasio, a blue accent). That look is the `base` theme now, and no theme is
named `default`: to keep it, list `base`, `Deck(:themes="['base']")` (first, if it lists
others). A deck that lists `'default'`, or a `?theme=default` link, gets an `[arao]` warning
(`Deck themes: no theme "default"`, `?theme=default: no theme "default"`) and wears the first
of its themes: replace `default` with `base`. A project theme file declaring
`[data-theme="default"]` to refine the defaults is now just a theme of its own named `default`:
rename its selector to `base`. A plain `:root { --ar-… }` rule of the project's no longer
reaches a deck that wears meridian where meridian sets the token: write
`:root, [data-theme] { … }`, or list `base`.

A `Callout`'s types are GitHub's alerts now: `type="key"` is `type="important"`, and
`type="danger"` is `type="caution"` (the old names warn and draw a note). A theme's
`--ar-success`, `--ar-warning`, `--ar-danger` are `--ar-success-color`, `--ar-warning-color`,
`--ar-danger-color`. A `Callout`'s colour tokens take `-color`, and the two renamed types their
new names: `--ar-callout-note` is `--ar-callout-note-color`, `--ar-callout-tip` is
`--ar-callout-tip-color`, `--ar-callout-warning` is `--ar-callout-warning-color`,
`--ar-callout-key` is `--ar-callout-important-color` and `--ar-callout-danger` is
`--ar-callout-caution-color` (`--ar-callout-key-color` and `--ar-callout-danger-color` do
nothing). A `section` no longer recolours the cards, badges, Callouts, Stats, tables,
timelines, pros and cons and agendas on it, nor a kicker or a `.muted` line in a card: they are
drawn in the theme's palette and muted colour, as on any slide; it dims only its own text.

The modifiers of araojs 0.5 and older, renamed or gone, none of them warning on its own (only
`check-deck.mjs` says, without failing, where a removed class is left): `rule-left` and
`rule-right` are `rule-start` and `rule-end`, and `--ar-rule-side` takes `start`, `end`, `top`,
`bottom` (`left` and `right` draw at the start). A rule is drawn on a surface only (a card, a
`StatCard`, a `Callout`, a table, a block `.elevated`): on a `Stat` it draws nothing and the layout
lint says so, put it on its `StatCard`; `--ar-stat-rule-color` does nothing. `table.highlight-3`
is `th.highlight` on that column's header, in the thead. A kicker is a line by default:
`p.kicker.line` is `p.kicker` (`.line` does nothing; `kicker-plain` for none). `.card.flat` is a
card with no variant. `--ar-elevation` is the shadow itself now: `off` is `none`, and a theme's
`--ar-elevated-shadow` is its `--ar-elevation` (`on` is no value: drop it). Tables are raised now,
as cards are: `--ar-table-elevation: none` lays them flat.

What a deck for araojs 0.4 or older wrote on `Slide` (its props now: `role`, `layout`, `align`,
`footer`, `fit`, `scale`):
- **A removed prop is silently an HTML attribute on the slide**, no warning: `title`, `ratio`,
  `bg`, `bg-opacity`, `bg-position`, `bg-blur`, `bg-fit` do nothing (a `title` even shows as a
  tooltip). `check-deck.mjs` reports them as "removed Slide API". Fix:
  - `title="…"` → drop it; the slide's first heading names it.
  - `ratio="3 2"` → `layout-columns="3fr 2fr"`, the layout's parameter (`image-left`,
    `image-right`, `split`: `--ar-layout-<layout>-columns`).
  - `bg="city.jpg" bg-opacity="0.4"` → `Background(src="city.jpg" opacity="0.4")` inside the
    slide (`position`, `blur`, `fit` likewise); `bg="#1d2b4a"` or a gradient →
    `style="background: …"` on the slide.
- **`align` and `footer` are props again, with other values** (no warning, nothing reports them):
  `align="start"` (0.4: the top) → drop it, since `start` is the middle at the start now;
  `align="center"` stays (the middle both ways, the text centred); `align="end"` (0.4: the
  bottom) → `align="bottom-start"`, since `end` is the middle at the end now. `:footer="false"`
  and `:footer="true"` stay as they are.
- **A leftover `template(#background)` renders as a zone** (`.ar-zone-background`, in the flow,
  under the body) instead of behind the slide: put its content in a `Background`.
- **Slides start at the top now.** The body sits right under the title on every slide (it used to
  be centred): `Slide(align="center")` centres one, or a theme sets `--ar-body-align: center`.
- `layout="two-cols"` is gone: use `layout="split"`.
- **`Cols`, `Rows`, `Grid` and `Center` are gone** (BREAKING): written in a deck, Vue warns
  "Failed to resolve component" and renders an element of that name that lays nothing out (its
  content one block under another); `check-deck.mjs` reports `Cols`, `Rows` and `Grid` as
  "removed components", with the replacement, and warns about a `center` element (it may be
  HTML's old `<center>`). A slide's
  columns are its layout; inside one block, utility classes:
  - `Cols` of two sides, the whole slide → `Slide(layout="split")`, a `div` per side;
    `ratio="2 1"` → `layout-columns="2fr 1fr"`; `gap="lg"` is split's default
    (`layout-gap="96px"` for another).
  - `Cols` of three or more columns of text, the whole slide →
    `Slide(layout="grid" align="top-start" layout-align="start" layout-text-size="1em")`, a
    `div` per column: `align="top-start"` keeps them under the title, at the start (grid centres
    its rows), `layout-text-size="1em"` keeps the slide's text size (a block's `p` is a caption's
    size by default).
  - `Cols` of three or more blocks with an icon, or `Grid` of cards or logos, the whole slide →
    `Slide(layout="grid")`, a `div` per block (an icon, an `h3`, a `p`). It balances the rows by
    count, the last one centred, as `Grid(ratio="2:1")` did; `Grid(cols="4")` →
    `layout-columns="4"`; a card per block → a `div.card` as the block; an `Icon(size)` in a
    block → `layout-icon-size="140px"` (the layout sizes a block's leading icon).
  - `Cols` inside a block → `.cols`; `ratio="2 1"` → `.cols(style="--ar-cols: 2fr 1fr")`, whole
    `fr` (`fr` adding up to less than 1 fill only that part: `.3fr .2fr` is half the width).
    `Grid(cols="3")` inside a block → `.cols-3` (`.cols-2`, `.cols-4`).
  - `Rows(ratio="auto 1")` → `.stack` with `.grow` on what fills (or `.rows` with
    `style="--ar-rows: auto 1fr"` and a height, `.grow`).
  - `Center` → `.center.grow` (`Center` filled the space left; in a cell of `.cols` it fills
    anyway); around a picture with a size, `.stack.center.grow`; around a `Snippet`, drop it (a
    snippet fills and centres its window).
  - `align="start"` / `"center"` / `"end"` → `.top` / `.middle` / `.bottom` on the columns (or on a
    side of `split`); `gap="sm"` / `"md"` / `"lg"` → `.gap-sm` / `.gap` / `.gap-lg`.
  - The classes are as tall as their content, as the pieces were not: a `Snippet` (or an `Img`
    that should fill) inside `.cols` needs `.grow` on them.
- **`Agenda`'s current section is the one the talk is in** (BREAKING): the last section slide at
  or before the `Agenda`'s slide, not the first one at or after it. An agenda on the opening
  slides marks none current, every part upcoming (it used to mark the first current); one on a
  slide after section 2 marks 1 done, 2 current, 3 upcoming (it used to mark 1 and 2 done, 3
  current); one on a section slide is unchanged. An agenda that announces the part coming next
  ("Coming up", on a slide before its section) forces it: `Agenda(:current="3")` or
  `Agenda(current="<its title>")`. One that should mark nothing: `Agenda(:highlight="false")`
  (bound, in Pug too).
- **The `agenda` layout is gone** (BREAKING): `Agenda` has its own look now, in any slide.
  `Slide(layout="agenda")` → `Slide`, with its `h2` and `Agenda` as before (an `agenda` left
  there is a layout with no CSS, the default one: the `Agenda` still looks right, but the
  layout's parameters do nothing, and `vue-tsc` turns the name down; `check-deck.mjs` reports
  it as "removed Slide API", or only warns when a stylesheet styles `.layout-agenda`: a name
  kept on purpose, as a hook for a theme's rules, is fine). Its parameters are `--ar-agenda-*` tokens, set in a theme or in the
  slide's `style`: `done-opacity="1"` → `style="--ar-agenda-done-opacity: 1"`, and so on for
  `size`, `gap`, `number-color` and each state's `-color`, `-number-color`, `-opacity` and
  `-weight` (a theme's `--ar-layout-agenda-<thing>` is `--ar-agenda-<thing>`). A hand-written
  `ol` on an `agenda` slide → `ol.agenda`, the same rows with no state.
- **`ol.timeline` and `ol.process` are components now** (BREAKING, after 0.5): the classes draw
  nothing, on an `ol` or a `ul`; `check-deck.mjs` warns about both ("maybe removed").
  `ol.timeline` (or `ul.timeline`) → `Timeline`, each `li` a `TimelineItem` whose leading
  `strong` is its `label` (`TimelineItem(label="Q1") Twelve interviews`), `.horizontal` →
  `direction="horizontal"`; `ol.process` (or `ul.process`) → `Process`, each `li` a
  `ProcessStep` whose leading `strong` is its `title` (`ProcessStep(title="Build") The smallest
  fix`). `li.current` → the list's `current="n"` (or `v-step` on the items: the last shown is
  current); `li.done` / `li.upcoming` → an item's `state`. A theme's `--ar-process-chevron-gap`
  is a length now: `.3` → `.3em`.
- **`compare`, `quote`, `statement` and `caption` are components now**: `Compare` /
  `CompareOption`, `Quote(author)`, `Statement(value)`, `Caption(file alt)` in any layout (a whole
  slide: `Slide(align="center")`); the layouts are gone (the table above).
- **`.small` is `.text-sm` now** (BREAKING): `.small` does nothing. With it come `.text-lg` and
  `.text-xl`, and `.middle` on a block (centred top to bottom, the text as it is).
- **`split` has no `#left`/`#right` now** (they render below the body, and fail `vue-tsc`): its
  sides are the body's two children, a `div` each, each starting with its `h3` if it has one. A
  lead line under the title is its subtitle: an `h3` right after the `h2`.
- **An `h1` title looks like an `h2` one now**: the title's look is the tokens' and the layout's,
  never the tag's (`h1` on a cover or a section, `h2` elsewhere). A bigger title on one slide:
  `style="--ar-title-size: 80px"`.
- **An `h3` right after the title is its subtitle, not a heading of the body**, even when the
  slide's later `h3` are body headings: in `h2 Pillars` / `h3 Logging` / `p …` / `h3 Metrics`,
  "Logging" is drawn under the title, muted and smaller, and "Metrics" as a heading. To make the
  first one a body heading too, put something before it (a `p`, a lead line), or write the header
  in `template(#title)` (then the whole default slot is the body). `scripts/check-deck.mjs` warns
  about a slide with an `h3` subtitle and more `h3` in its body.
- A theme's `--ar-layout-cover-title` / `--ar-layout-section-title` does nothing now: they are
  `--ar-layout-cover-title-size` / `--ar-layout-section-title-size` (`layout-title-size` on the
  slide).
- A hand-written `declare module 'araojs' { interface SlideLayouts { wide: true } }` fails the type
  check now: it is `interface ProjectLayouts { wide: {} }`. A generated `src/arao-layouts.d.ts`
  of an older Arao is rewritten the next time Vite starts.
- A theme's `--ar-image-inset` does nothing now: it is `--ar-layout-image-left-inset` and
  `--ar-layout-image-right-inset`, one per layout.
- A theme's `--ar-pad` does nothing now: it is two tokens, `--ar-pad-y` (top and bottom) and
  `--ar-pad-x` (both sides). The bottom padding is always at least `--ar-footer-height`.
- `.center` on a block used to set `text-align: center` only; it now also centres the block's
  content vertically when the block is taller than it (`align-content`); on a `Slide` it does
  nothing now (`Slide(align="center")`). For the old effect alone, `style="text-align: center"`.

## Pictures and icons

- **`Img` has no size of its own.** It fills the box its container gives it (the space under the
  title, a side of `split`, a column of `.cols.grow`, a zone) and fits the picture inside; in a plain block it is
  as wide as the block. Fixed size: a class with both sizes,
  `.avatar { flex: none; width: 320px; height: 320px; }`.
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

- **What fills stays full height, whatever the body's placement.** `Img`, `Snippet`, an element
  with `flex: 1` or `.grow` fill the body; the rest, the utility classes too (`.cols`, `.stack`),
  is as tall as its content, so `Slide(align="center")` centres it.
- **A `Snippet` in `.cols` shows as a sliver, or not at all**: the columns are as tall as their
  content, and a snippet has none of its own (it fits the box it gets). Put `.grow` on the
  columns: `.cols.grow`.
- **A placement class on a layout's block does nothing**: `split`'s sides and `grid`'s blocks are
  laid out by the layout (a `div.row` written as a side stays a column). Put the class on an
  element inside the side. Gaps, sizes and colours do work on them, alignment on a side of
  `split`; a block of `grid` takes `.top` / `.middle` / `.bottom`, but across it follows grid's
  `layout-align` (`.center` on it centres top to bottom only).
- **A colour or size class beats an inline style on the same element**: `.accent`, `.muted`,
  `.text-*`, `.highlight` and `.upper` are `!important`. Drop the class, or change the theme's
  token (`--ar-accent`, `--ar-text-large`…).
- **A class of another framework's name changes look inside a slide**: `.row`, `.stack`,
  `.highlight`, `.text-sm`… are Arao's there (Bootstrap's `.row`, Pygments' `.highlight` around
  pasted code). Rename yours, or keep it outside the slides.
- `.collapse` steps in a slide placed in the middle (`Slide(align="center")`, `"start"`,
  `"end"`) or at the bottom re-place the body as they come and go: use plain `v-step` (keeps its
  space) when the rest must not move.
- **The footer sits in the bottom margin.** Where it shows, that margin is at least the band's
  height, so the content never runs under it. `cover`, `section` and `full` hide it (their
  layout's token); `Slide(:footer="false")` hides it on one slide, `Slide(footer)` shows it. In
  `image-left`/`image-right` it shows over the picture. With a footer, prefer `{{ number }} / {{ total }}` inside it to `SlideNumber`.
- Content overflows the slide: split it (one idea per slide) or reveal with steps. Don't shrink
  fonts with `%`, `vw` or media queries.
- **A `layout` with no CSS is the default layout**, silently: a typo (`layout="covr"`, `"Cover"`: names are case-sensitive)
  or a project layout whose file is not `src/layouts/<name>.css`, or a layout that is gone
  (`compare`, `quote`, `statement`, `caption`, `overlay`: `check-deck.mjs` fails those, with
  the replacement: [the table](#decks-written-for-an-older-arao)). Vite warns about a layout file
  that names no `.layout-<name>`. In a TypeScript project, `vue-tsc` turns such a name down (in
  Pug templates only with `@vue/language-plugin-pug` in the `tsconfig`'s
  `vueCompilerOptions.plugins`); a project layout it does not know means a stale or missing
  `src/arao-layouts.d.ts`: run `npm run dev` or `npm run build` once to write it.
- **A named template that shows in the wrong place** (under the body, or in a grid cell): it is
  not one of the layout's zones, which only its CSS places (`npx arao layouts` lists each
  layout's zones); in a TypeScript project `vue-tsc` turns it down, and `check-deck.mjs` warns.
  When a theme or the deck's CSS places it on purpose (`.layout-split > .ar-zone-caption`), declare
  it for the type check (the warnings table, below).
- **A layout parameter that does nothing**: it is written without its `layout-` (`columns="2fr
  1fr"`: a plain HTML attribute; `check-deck.mjs` fails it), or it is another layout's
  (`layout-columns` on a `cover`: a plain attribute too), or the value is no valid CSS for its
  token. A slide's own `style` setting the same token loses to the attribute.
- **A grid's `align` that moved the whole slide**: `align` is the slide's (the nine points); the
  blocks' text is `layout-align`. An older grid's `align="start"` now puts its rows in the middle,
  at the start, with no warning.
- Snippet highlights don't accumulate: each step shows only its own rules; step 1 is always plain.

## Titles, covers and the deck list

- **The slide's name (jump menu, presenter, notes pages) is its first heading**, never one inside a
  `Background` or the footer. A slide with no heading has no name: give it one.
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
- Theme CSS imported by hand is not a theme a deck can wear. See [themes-and-fonts.md](themes-and-fonts.md).
- A web font not showing: the first build needs the network; a font no provider has needs its own
  `@font-face`; `--ar-ui-font` is never fetched.

## Warnings and what they mean

| Message | Cause | Fix |
|---|---|---|
| `[Vue warn]: Invalid prop: type check failed …` | a number/boolean/array written without `:`; on a `Slide`, `footer="flex"` / `footer="none"`, a layout's token written as araojs 0.5 did (`footer` is a boolean prop now: a word there shows the footer) | `:size="36"`, `:line-numbers="false"`; `Slide(footer)` / `Slide(:footer="false")` (or `layout-footer="…"`) |
| `[Vue warn]: Invalid prop: custom validator check failed …` | a value the prop doesn't take (`fit="fill"`) | see the prop in `docs/reference/components.md` |
| `[Vue warn]: Failed to resolve component: Cols` (`Rows`, `Grid`, `Center`) | a component Arao no longer has | a layout (`split`, `grid`) or a utility class (`.cols`, `.cols-3`, `.stack`, `.center`): [Decks written for an older Arao](#decks-written-for-an-older-arao) |
| `[arao] … not found` (image, snippet) | wrong file name or folder, or case | names are relative to `src/images/` / `src/snippets/`, case-sensitive |
| `[arao]` icon warning, dashed box | icon name not written out, or set not installed | write the full name in the source; install `@iconify-json/<prefix>` |
| `[arao] v-step outside a Slide` / `Notes outside a Slide` | directive or notes outside any `Slide` | move it inside the slide |
| `[arao] Agenda lists the deck's section slides, Slide(role="section"), and the deck has none: it is empty` | no slide has `role="section"` (a `layout="section"` alone is only a look) | `Slide(role="section")` on each slide that starts a section |
| `[arao] Agenda's current="…" names no section …` | `current` is no section's place (1 to their count) nor any section's title | a place in range, or the title as the jump menu (`g`) shows it |
| `[arao] Stat "…": its delta "…" has no sign, and its trend is up …` (or `… says up and its trend down …`, `… says up and its trend flat …`) | `trend` given, and the delta does not say the same: its mark alone (decorative, no text) would show it, or contradict it | write the sign in `delta` (`+12 pts`, `−3`; none, or `±`, for `flat`), or drop `trend` (the sign is the trend) |
| `[arao] Stat "…": trend="…" is none of up, down, flat, none` (or `good="…" is none of up, down, none`, `place="…" is none of below, top-end, bottom-end`) | a value the prop does not take | `trend`: `up`, `down`, `flat`, `none`; `good`: `up`, `down`, `none`; `place`: `below`, `top-end`, `bottom-end` |
| `[arao] Stat "…": .card on a Stat …` (or `.elevated on a Stat raises nothing …`) | a box asked of a Stat, which draws none | `StatCard(…)` (a card with the Stat in it, raised as every card), or `.card` around the Stat |
| `[arao] Callout type="…" is none of note, tip, important, warning, caution` | a type the component does not know (`info`, or `key` and `danger`, the names of araojs 0.5 and older): it draws a note | `note`, `tip`, `important` (was `key`), `warning` or `caution` (was `danger`) |
| `[arao] layout: …` | it fits, but wraps or misaligns: a title on 3+ lines, an element marked `data-ar-nowrap` on more lines, a line that fits by a few px (fragile), cards side by side that do not line up; or a rule class on what is no surface (`Stat.rule-top`, a plain `div.rule`), which draws nothing | fix the slide, or mark what is meant `data-ar-wrap-ok`: [verify.md](verify.md#layout-warnings) |
| `[arao] Deck themes: no theme …` | theme name no source gives | fix the name or add its source |
| `[arao] … duration …` | `Deck(duration)` not a length | `duration="30m"`, `"1h30"`, `"45:00"` |
| `[arao] src/layouts/x.css: --ar-layout-x-titleSize is no attribute of Slide(layout="x"): "titleSize" is not written in lower case, kebab-case …` | a layout token whose `<thing>` is not lower-case kebab-case | rename it (`--ar-layout-x-title-size`, the attribute `layout-title-size`); until then it works in `style` and themes only |
| `[arao] Slide(layout="x") layout-y="…": it takes …` | a parameter given a value its doc block does not take (`{a\|b}`, `{0..1}`) | one of the values it names (`npx arao layouts`) |
| `[arao] Slide align="…": it takes one of top-start, top, …` | a point that is none of the nine (`middle`, `left`, `top-left`) | `top-start`, `top`, `top-end`, `start`, `center`, `end`, `bottom-start`, `bottom`, `bottom-end` |
| `[arao] Slide scale="…": it takes a percentage, a number above 0 …` | `scale="80%"` (a `%`), a word, `0` or less | `scale="80"`: a percentage, a number alone (`0.8` is 0.8 %, not 80 %) |
| `[arao] Slide role="…": it takes cover, section, end` | a role it does not know (`title`, `divider`): the slide has none | `cover`, `section` or `end`; a look alone is a `layout` |
| `[arao] src/layouts/x.css: line 12, color: #fff is a literal colour; …` (or `… 6px is a fixed length; …`) | a project layout writes a colour or a length as a literal, not as a theme token | a token (`var(--ar-fg)`, `var(--ar-accent)`, `color-mix()` of them) or a length relative to one (`calc(var(--ar-gap-sm) * .5)`, `em`, `%`); a colour the theme lacks is a token of the theme's |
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
