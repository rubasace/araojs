---
name: arao
description: Write, edit and check slide decks built with Arao (the araojs package), a Vue 3 + Vite slide library with Pug or HTML templates, steps, code snippets, themes and a presenter view. Use when a project depends on araojs or has src/decks/*.vue, or when asked to create, change, theme, present or export Arao slides or to set up a new Arao slides project.
---

# Arao

Arao turns a Vue single-file component into a slide deck: `Deck` → `Slide` → content. You write
*what* each slide says; the theme decides *how it looks*. This skill is how to write decks the
Arao way and how to check them.

**Version:** this skill describes the araojs of the repository it ships from: it needs an araojs
newer than 0.5.0.

The full manual ships with the package: in a slides project it is under
`node_modules/araojs/docs/` (guides in `guide/`, every prop and token in `reference/`), and online
at https://github.com/rubasace/araojs/tree/main/docs. Paths below like
`docs/reference/components.md` are relative to that folder.

## When you start

- **No project yet** (no `araojs` in `package.json`): set one up first with
  [references/project-setup.md](references/project-setup.md).
- **New deck**: one file `src/decks/<Name>.vue`, opened at `/<name>`. Start from the skeleton
  and recipes in [references/recipes.md](references/recipes.md).
- **Editing a deck**: read the whole file first; keep its syntax (Pug or HTML) and its theme.
- **Layouts**: run `npx arao layouts` (`--json` to parse it) in the project to learn the layouts it
  has, the library's and its own: what each is for, an example, its zones (named templates) and its
  parameters (attributes), each described. Don't read layout CSS or the library's source for that.
- **Always finish** by checking the deck: [references/verify.md](references/verify.md).

## Mental model

- A deck is one file, `src/decks/<Name>.vue`, opened at `/<name>` (case-insensitive). How it
  shows is the query (`?presenter`, `?theme=acme`, `?export`), where it stands is the hash
  (`#/5/2` = slide 5, step 2). `/` lists the project's decks, each with its cover drawn in a card
  (its first `Slide(kind="cover")`, else its first slide).
- **Templates are Pug or HTML.** `<template lang="pug">` is recommended (shorter; every recipe
  uses it). Plain HTML works the same, with the same components, props, slots and directives.
  Translate tag by tag: `Slide(kind="cover")` → `<Slide kind="cover">…</Slide>`,
  `p.muted Text` → `<p class="muted">Text</p>`, `Slide(fit :footer="false")` →
  `<Slide fit :footer="false">`, `template(#image)` → `<template #image>`.
- Structure: `Deck` → `Slide` → content. Addons (`ProgressBar`, `SlideNumber`) sit inside `Deck`,
  outside slides. Slide order = template order.
- **Fixed canvas**, 1920x1080 px by default (`Deck(:width :height)`), scaled as a whole. Every
  size you write is canvas px; it renders the same on any screen and in the PDF.
- **Steps are absolute numbers per slide.** `v-step="3"` means "from step 3 of this slide", not
  "after the previous element". Step 1 is what shows when the slide arrives. A slide counts its
  own steps (the largest `v-step` or Snippet highlight step): never declare a count.
- **A content slide has three zones**: the header (the `h1`/`h2` it starts with, its title, an
  `h3` right after it, its subtitle, and a `p.kicker` right before it, a line above it), the
  body (everything else, from the top, right under the header) and the deck's footer (`Deck`'s
  `#footer`). The title looks the same whatever its tag. Convention: `h1` on a cover or a
  section, `h2` a slide's title, `h3` a subtitle or a heading inside (a side of `split`, a
  block of `grid`).
- **A layout is a CSS file.** `Slide(layout="x")` gives the slide the class `layout-x`; the
  library's layouts (`npx arao layouts` lists them) and the project's `src/layouts/<name>.css`
  style it. A layout only places things: what is drawn is the components' and the theme's.
  **Kind says what the slide is, layout says how it looks.** `Slide(kind="cover")` is the deck's
  cover, `Slide(kind="section")` starts a section (an `Agenda` lists those), `Slide(kind="end")`
  closes the deck; each kind draws with its layout (cover and end the `cover` layout, section the
  `section` one) unless the slide names another: `Slide(kind="section" layout="full")` still
  starts a section, and a `Slide(layout="section")` with no kind is only the look.
  `Slide`'s own props are `kind`, `layout`, `align` (where its content sits), `footer`, `fit` and
  `scale`; the layout's tokens (`--ar-layout-<name>-<thing>`) are attributes of its slides, prefixed
  `layout-` (`layout-columns`, `layout-bar-color`); its zones are the named templates it places; the
  rest is classes, tokens and `Background`. Each file starts with a doc block saying all that,
  the HTML it reads (its semantic form, and the plain one it tolerates), which `npx arao layouts`
  prints: read it before using a layout.
- Look comes from the theme (`--ar-*` tokens). Every token has a default; a theme changes some.
  A deck that lists no theme wears `meridian`; `base` is the defaults alone.
  To override one in every theme from the project's CSS: `:root, [data-theme] { … }` (a plain
  `:root` reaches only `base`, not `meridian`: [themes-and-fonts.md](references/themes-and-fonts.md#overriding-tokens)).
- **Props for components, classes for modifiers and HTML, tokens for themes.** A prop is a
  component's own choice (`Callout(type="tip")`, `Card(tone="success")`); a class styles HTML or
  puts a modifier on any element (`p.muted`, `Card.rule.rule-success`, `span.highlight`); a token
  (`--ar-…`) is how everything looks. Every default has a name you can write
  (`Card(look="soft")`, `p.kicker.kicker-line`, `--ar-rule-look: band`). Token names: a colour
  ends in `-color`, what is drawn on it in `-foreground`, a soft fill in `-tint`, a padding is
  `-pad-y` and `-pad-x`, a side `start`/`end`/`top`/`bottom`. The `ar-…` classes of a
  component's parts are internal: CSS (a theme's, a layout's) may hook on them, a deck's markup
  never writes them.
- **Two levels of layout, no CSS at either.** A slide's structure is its layout; inside one block
  (the body, a side of `split`, a block of `grid`, a zone) utility classes arrange and mark
  things: `.cols`, `.cols-3`, `.row`, `.stack`, `.middle`, `.gap-sm`, `.grow`, `.text-lg`,
  `.accent`, `.highlight`… When columns or rows are the whole slide, that is a layout. `npx arao
  layouts` prints the layouts, then every class, each described. One class it does not print,
  being `Agenda`'s: `ol.agenda`, a hand-written agenda in `Agenda`'s big numbered rows, with
  no state.
- Global in templates: `Deck Slide Background Img Icon Snippet Notes Agenda Card Badge Table Stat StatCard Callout
  Process ProcessStep Timeline TimelineItem Compare CompareOption Quote Statement Avatar Qr`, `v-step`,
  `v-step-from`. Addons (`ProgressBar`, `SlideNumber`) and composables (`useDeck`, `useSlide`)
  are imported from `'araojs'` in `<script setup>`.

## Rules

Do:
- Say what a slide is with its `kind`: the opening slide `Slide(kind="cover")`, each section's
  divider `Slide(kind="section")`, the closing slide `Slide(kind="end")`; every other slide has
  none. A `layout` changes only how it looks. The kinds are how the deck is navigated: the jump
  menu (`g`) and the bookmarks of the PDF `arao export` writes nest each section's slides under
  it (up to the next section, cover or end) and put the others at the top, so a talk in parts
  should mark each part's first slide `kind="section"`.
- Arrange the slide with a `layout` (the library's: `cover`, `section`, `split`, `grid`,
  `image-left`, `image-right`, `full`; each's HTML and parameters: `npx arao layouts`): two
  sides are `split`, blocks in rows (features, pillars, logos) are `grid`, columns of text
  `Slide(layout="grid" align="top-start" layout-align="start" layout-text-size="1em")`, one
  picture, video or page of your own over the whole canvas `full` (no padding, no footer; its
  heading names the slide and is not drawn). Options to choose between, a quote, a statement, a
  captioned picture and a person or a company with its picture are components in any layout
  (`Compare`, `Quote`, `Statement`, an `Img` with its `caption`, `Avatar`);
  text over a picture is any layout with a `Background`. Tune a layout on one slide with its
  parameters, attributes named `layout-` and its token's `<thing>`:
  `Slide(layout="image-right" layout-columns="3fr 2fr")`,
  `Slide(layout="split" layout-columns="2fr 1fr")`, `Slide(layout="grid" layout-columns="4")`,
  `Slide(kind="cover" layout-bar-color="gold")` (each layout's: `npx arao layouts`). Another layout's
  attribute does nothing (and fails `vue-tsc` with `strictTemplates`).
- Arrange inside a block with the utility classes, on an element of yours (a layout lays out its
  own blocks): `.row` for an icon or a picture beside its text (`.grow` on the text), `.cols` /
  `.cols-2…4` for columns (uneven: `.cols(style="--ar-cols: 2fr 1fr")`), `.stack` for a column with
  a gap, `.top` / `.middle` / `.bottom` / `.center` to place content, `.gap-sm` / `.gap-lg`,
  `.text-sm` / `.text-lg` / `.text-xl`, `.accent`, `.muted`, `.highlight`. A `Snippet` (or an `Img`
  that should fill) inside columns needs `.grow` on them: they are as tall as their content.
- Say figures, options, steps, labels and takeaways with the library's components (a `table`,
  `Card`, `Stat`, `Compare`, `Timeline` / `Process`, `Callout`, `Badge`, `p.kicker`:
  [Visual components](#visual-components) below), never with boxes of your own.
- Give a slide only its layout's zones as named templates (`template(#image)` on `image-*`;
  `#title` on any): another name is not placed, and fails `vue-tsc`. The other layouts read the
  body's children: `split`'s two sides, `grid`'s blocks, each a `div`.
- The talk's agenda: a `Slide` (no layout) with `h2` and `Agenda`, which lists the titles of the
  slides of kind `section` (never by layout) in big numbered rows, marked done / current / upcoming from where it is: current
  is the last section slide at or before it, so on the opening slides none is (all upcoming), and
  after section 2 it reads done, current, upcoming (its look is its own, tuned by
  `--ar-agenda-*` tokens). `Agenda(:current="2")` or `Agenda(current="<title>")` forces the
  current one (announcing the next part); `Agenda(:current="false")` keeps the seen ones marked but highlights none as current; `Agenda(:highlight="false")` marks none (bound: Pug
  drops `highlight=false`). A hand-written one: `ol.agenda`, the same rows with no state.
- Start every slide with its heading (`h2`): the first heading names the slide in the jump
  menu, presenter view and notes pages, and there is no other way to name it. A kicker (a short
  line above the title: a part, a category, a step) is a `p.kicker` right before it, in the
  header with it, the title still naming the slide (a short rule before its words; `.kicker-plain`
  leaves them alone; a pill above the title is a `Badge` in a plain kicker); one line, words in normal case,
  the capitals are its style. Anything else before
  the heading (a plain `p`, two kickers) makes it all body: use `template(#title)` for a richer
  header.
- Let the body start at the top (the default, the same height on every slide) or place the
  slide's content with `align`, one of nine points: `top-start`, `top`, `top-end`, `start`,
  `center`, `end`, `bottom-start`, `bottom`, `bottom-end`. Its first word is top to bottom (`top`,
  `bottom`; none: the middle), its last across (`start`, `end`; none: the centre):
  `Slide(align="center")` is the middle both ways, its text centred; `align="start"` the middle
  top to bottom, at the start; `align="bottom-start"` the bottom. Across, it aligns the slide's
  text, its title's too, and moves what a layout places as one group (`cover`, `section`) or in
  rows (`grid`); a block keeps its width. Without it, the layout's placement (a cover's and a
  section's content are already in the middle). Inside a block, the classes `.top` / `.middle` /
  `.bottom` / `.center` place its content.
- Put what goes on every slide (event, company, slide number) in `Deck`'s `template(#footer)`.
  Covers, sections and `full` hide it; `Slide(:footer="false")` hides it on one slide,
  `Slide(footer)` shows it, whatever the layout says.
- A picture behind a slide: `Background(src="city.jpg" opacity="0.3")` inside it (`position`,
  `blur`, `fit` too; or content instead of `src`: a video, a veil). Text over a picture is that,
  in any layout: the text keeps the slide's colours, so fade (`opacity`), soften (`blur`) or tint
  the picture to help the text stand out, and check that it reads: `tint="bg"` (the slide's
  colour over it; a colour works too) with `tint-opacity` (.5; how strong is yours to pick), flat
  or from a side (`tint-from="top|bottom|start|end|top-start|…"`,
  `tint-reach` 85, `tint-soft` .6); the tint is never blurred. A `Background` in the `Deck`,
  outside every slide, is drawn on every slide with none of its own (an empty `Background` opts
  a slide out). A plain colour or gradient is CSS on the slide:
  `Slide(style="background: #1d2b4a")`.
- A look one talk repeats that no library layout gives is a layout: `src/layouts/<name>.css`,
  tokens named `--ar-layout-<name>-<thing>`, each one an attribute of its slides,
  `layout-<thing>` (a `<thing>` in lower-case kebab-case: another is no attribute, and Vite says
  so). It must start with its doc block: a line saying what it is for, `@example` (a slide of it, in
  Pug), `@zone <name> <description>` per named template it places, `@param <thing> <description>`
  per token (`@param <thing> {a|b|c} <description>` for one that takes only those words,
  `{0..1}` for a range of numbers). Its colours and sizes are tokens, never literals: colours
  `var(--ar-…)`, `currentColor`, `transparent`; lengths a token or relative to one
  (`calc(var(--ar-title) * .45)`, `em`, `%`, `fr`), no `px` but `0`, no `#fff` or `rgb()`; then
  `npx arao layouts` shows it with no problems
  ([recipes.md](references/recipes.md), `docs/guide/slides-and-layouts.md#its-doc-block`).
- One idea per slide. Reveal with steps instead of cramming.
- Make every slide fit. Arao measures what each slide shows: `npm run export` lists, at the end
  of its run, every slide whose content does not fit (cut off at the bottom, under the footer,
  wider than its box), with what overflows, by how many px and the fix; the dev server says the
  same as a console warning (`[arao] overflow: …`), which `check-deck.mjs` reports. **Read those
  lines after every export and fix each slide** before calling the deck done: fewer blocks or
  less text first (one idea per slide), else `Slide(fit)` (its body shrinks just enough, down to
  60%: the text and everything inside, headings, gaps, an `Agenda`, a layout's sizes, icons), a
  fixed size for its body, `Slide(scale="80")` (any percentage; `120` enlarges a sparse one; a
  scale is no fit: what does not fit at it still warns), or `.scale-90` / `.scale-80` /
  `.scale-70` on one block. A warning that `Slide(fit)` stayed at 60% means split the slide. Not
  done until the export
  says nothing about overflow (`--strict` makes it fail instead). A decoration meant to reach
  past its box: `position: absolute`, or `data-ar-bleed` on it.
- Read the layout warnings too (`[arao] layout: …` in dev and in `check-deck.mjs`, "slides have
  layout warnings" at the end of the export): what fits but wraps or misaligns without being
  meant to. A title on 3+ lines; an element marked `data-ar-nowrap` (or `data-ar-lines="N"`) on
  more lines (a `Badge`, a `.kicker` and a `Stat`'s figure are marked already); a line that fits by a few px ("fragile": another font or browser wraps it); cards
  stretched side by side that do not line up. They fail nothing unless `--strict-layout` says
  so: **read each one and either fix the slide** (shorter text, more room, a smaller size, the
  same margin on every card) **or mark the wrap as meant** with `data-ar-wrap-ok` on the element
  (or the slide). Mark your own must-not-wrap pieces `data-ar-nowrap`.
- Read the modifier warnings (`[arao] modifier: …`, "slides have modifier warnings"): a class
  that draws nothing where it is, a rule on what is no surface, a rule's or a highlight's tone
  class with no rule or highlight, a keyword token set to a word it does not take
  (`--ar-quote-mark-place: middle`). **Move the class to a surface, add what it colours (`rule`
  or a side class, `highlight`), write a word the token takes, or drop it.** `data-ar-wrap-ok` does not silence them, and
  `--strict-layout` fails on them as on the layout warnings. The same for the picture warnings
  (`[arao] picture: …`, "slides have picture warnings"): an `Avatar` that names no one; give it
  `alt="…"`, or `alt=""` where it is decoration.
- Read the QR warnings (`[arao] qr: …`, "slides have QR warnings"): a `Qr` a camera may not read
  (too little contrast, a quiet zone under 4 modules, modules too small, a logo plate larger than
  the error correction pays for, drawn smaller, a tile a picture shows through, a value too long). **Change the token each names, or shorten the value** (a
  short link). `--strict-layout` fails on them too. Before calling a deck done, run `check-deck.mjs`:
  it walks every theme the deck offers (`--themes a,b` for some), and WebKit too with `--webkit`,
  and decodes every QR code as drawn ([verify.md](references/verify.md)).
- Name files, never import them: `Snippet(file="App.java")` from `src/snippets/`,
  `Img(file="team.jpg")` / `Background(src="team.jpg")` from `src/images/` (subfolders ok,
  case-sensitive).
- Use `Icon` for icons and logos, by name: `lucide:…` for UI icons, `simple-icons:…` for
  technology logos. Colour it like text. Logos name the technology; they are not decoration.
- Write sizes, if any, in canvas px (`layout-gap="96px"` on `split`, `Icon(size="64")`, `width: 320px`).
- Put speaker notes in one `Notes` inside the slide. `v-step` works inside `Notes`: a note with
  `v-step="2"` shows from step 2, following the slide's steps (it adds no steps of its own).
- Put components only one talk uses under `src/decks/<talk>/`, shared ones under `src/slides/`;
  the deck imports them in `<script setup>`.

Don't:
- Don't write ad-hoc layout CSS (flex/grid wrappers, margins to position things) when a layout,
  a utility class or a parameter does it: no `display: flex` wrapper for an icon and its text
  (`.row`), no `margin: auto` or `.ar-slide > …` selectors to centre a body
  (`Slide(align="center")` does it), no footer drawn in a background image (`#footer` does it). A look that needs real CSS and
  repeats is a layout file, not deck CSS.
- Don't build columns out of wrapper components: whole-slide columns are `split` or `grid`;
  inside a block, `.cols`, `.cols-3`, `.stack`, `.center.grow`.
- Don't start a section with `Slide(layout="section")` alone: that is only its look. A slide
  that starts a section is `Slide(kind="section")`, or no `Agenda` lists it (`check-deck.mjs`
  hints it).
- Don't hard-code colours or fonts in a deck: use tokens (`color: var(--ar-accent-color)`,
  `color-mix(in srgb, var(--ar-fg-color) 8%, var(--ar-bg-color))`). A venue's look is a new theme.
- Don't use `vw`, `vh`, `%` font sizes or media queries inside slides: the canvas keeps its size.
- Don't put a Snippet highlight at step 1 (`{ "4": 1 }`): step 1 always shows the code plain; and
  don't expect highlights to accumulate: each step shows only its own rules.
- Don't use `v-step` outside a `Slide` (warns). Inside `Notes` it follows the slide's steps but
  adds none.
- Don't edit `node_modules/araojs` to make one deck look right.

## Visual components

One system: each does one job, has one look (the theme's), and holds the others without drawing
over them. Their look is the theme's tokens (a part's `ar-stat-*` class takes a colour or type
where no token reaches, never a size or a place): another look is a theme
([theme-authoring.md](references/theme-authoring.md)). Syntax, defaults and when to use which:
[references/components.md](references/components.md); whole slides: [recipes.md](references/recipes.md).

| The slide has | Use |
|---|---|
| figures across rows and columns | `table` or `Table` (plain HTML rows; columns of figures right-aligned on their own, `th.num`/`th.text` on a column's header to say otherwise; on it `.compact`, `Table(compact)`; `th.highlight` on a column's header highlights the column; cells `td.yes Yes`) |
| a few blocks of words: plans, features, people | `Card` in `.cols-3` (`look="outlined"`, `tone="accent"` for the pick, `Card.rule-start`) |
| one to four key figures | `Stat(value="120" unit="ms" label="p95" delta="−42 ms" good="down")` in `.cols-3`; on a card `StatCard` |
| options to choose between; a before and an after | `Compare(marker="vs")`, a `CompareOption` per option (`marker="→"` for before and after) |
| milestones; the steps of a method | `Timeline` of `TimelineItem(label="Q1")` (`direction="horizontal"`); `Process` of `ProcessStep(title="Build")` (chevrons); `advance` (all shown, the current one a step further at each step), `current="2"`, or `v-step` on the items (the last shown is current) |
| a quote; one figure or phrase as the slide; a picture and its caption | `Slide(align="center")` + `Quote(author="…")`; `Slide(align="center")` + `Statement(value="90 %")`; `Img(file="…" alt="…" caption="Its caption")` (markup: `template(#caption)`) |
| a speaker; a team, partners, a contact; a quote's author | `Avatar(file="…" name="…" role="…")` (the slot: a handle, an email), a block of `grid` or a side of `split`; `logo` for a company, `inline` beside text; a picture alone `Avatar(file="…" alt="…")`; in a `Quote`, `template(#author)` |
| the one message the slide lands | `Callout(type="important" title="Takeaway")`: `note`, `tip`, `important`, `warning`, `caution` (GitHub's alerts); `tone="success"` another palette colour |
| for and against | `ul.pros`, `ul.cons` |
| a label on a thing | `Badge`: `tone="neutral"` / `accent` / `info` / `success` / `warning` / `danger`, `look="solid"` / `outlined`, `dot`; `pin` (or `pin="top-end"`…) on the edge of the surface it is in |
| where the talk is, above the title | `p.kicker Part 2` right before the `h2` |
| a link to scan: the slides, a survey, a repository | `Qr(value="https://…")` (`logo="logo.svg"` for a logo in it); on a closing slide `Slide(layout="split" layout-columns="1fr auto")`, the words in the first side and the code in the second; `Qr.elevated(style="--ar-qr-bg-color: #fff")` over a picture |

- `Card`s, `StatCard`s, `Callout`s and tables are surfaces, raised (a shadow) by default (a table
  inside another surface lies flat); another block only with `.elevated` (a shadow, no margin across
  and none against its container's edge, so a `figure` or a list lines up with a card beside it
  in columns, and two stacked keep the space between them; nothing else). `style="--ar-elevation: none"` on a block around them, or on one of them, lays them flat.
  A rule (`.rule`, `.rule-start`, `.rule-top`…) is drawn on a surface only.
- Badge (soft, neutral by default) labels a thing; kicker labels the slide. A `Stat` never draws
  a box (`StatCard` does); its delta is a `Badge` under the label: write its sign; it takes no rule
  (`StatCard.rule-start` does). A `Callout` has no rule unless `.rule-start`. `Compare` draws plain columns and no "recommended": say the pick
  with a `Card(tone="accent")` and a `Badge(tone="accent" pin) Recommended` in it. A pinned
  badge sits on its nearest surface's edge wherever it is written in it (a `StatCard`'s caption
  too); outside a surface it is not pinned, and the layout lint says so.
- Status is never colour alone: the badge's words, the delta's sign, the Callout's type, `td.yes
  Yes`, a heading before `ul.pros`.

## Gotchas that bite most

- **A plain attribute is a string; a `:`-bound one is JavaScript.** Numbers, booleans, arrays and
  objects need the colon: `Snippet(:size="36")`, `:line-numbers="false"`, `:themes="['base']"`,
  `:highlights='{ "2-3": 2 }'` (JSON in single quotes). Text props stay plain:
  `layout-columns="2fr 1fr"`, `opacity="0.25"`, `file="App.java"`, `Icon(size="64")` (an `Icon`'s
  `size` takes text too).
- **Slides start at the top.** The body sits right under the title, never centred unless asked
  (`Slide(align="center")`). A short slide that looks empty: centre it, or give it more to say.
- **`Img` has no size of its own**: it fills the box its container gives it. Fixed size: a class
  with both sizes (`.photo { flex: none; width: 320px; height: 320px; }`). With a `caption`, it
  is a figure in that box, the picture taking what the caption leaves.
- **Icon names must be written out in the source** (`lucide:rocket` in a template or in data).
  A name built at runtime shows a dashed box and warns.

More, with the fix for each: [references/troubleshooting.md](references/troubleshooting.md).

## References

| File | Read it when |
|---|---|
| [project-setup.md](references/project-setup.md) | creating a slides project, its folders and files |
| [components.md](references/components.md) | choosing and writing a table, cards, badges, `Stat`, `Callout`, a `Timeline` or `Process`, `Compare`, `Quote`, `Statement`, `Avatar`, a QR code (`Qr`), a captioned `Img`, a kicker |
| [recipes.md](references/recipes.md) | writing slides: skeleton, covers, steps, code, columns, images, backgrounds, text over a picture, a full-canvas slide, icons, notes, placing the content (`align`), footer, a crowded slide (`fit`, `scale`), tables, a layout of your own |
| [themes-and-fonts.md](references/themes-and-fonts.md) | changing the look: a theme, theme sources and packages, web fonts, layout tokens |
| [theme-authoring.md](references/theme-authoring.md) | making a theme (a brand, a venue): which tokens first, contrast, what a theme may not change, checking it |
| [shortcuts.md](references/shortcuts.md) | keys while presenting, or a clicker/headset that needs its own key |
| [verify.md](references/verify.md) | checking a deck before calling it done |
| [troubleshooting.md](references/troubleshooting.md) | a warning, a blank or odd slide, layout surprises |

## In the manual (`docs/`)

- Every prop and slot: `reference/components.md`; `v-step`: `reference/directives.md`;
  `useDeck`/`useSlide`: `reference/composables.md`; plugin options: `reference/vite-plugin.md`;
  `arao export`, `arao layouts`: `reference/cli.md`; URLs: `reference/urls.md`; tokens: `reference/theme-tokens.md`.
- Start here: `getting-started.md` (from an empty folder to a deck and a PDF); the project's
  files and `createDeckApp`: `guide/project.md`.
- Guides: `guide/concepts.md`, `guide/slides-and-layouts.md`, `guide/steps.md`, `guide/code.md`,
  `guide/composition.md`, `guide/images-and-backgrounds.md`, `guide/icons.md`, `guide/themes.md`,
  `guide/making-a-theme.md`,
  `guide/presenting.md`, `guide/export.md`, `guide/hosting.md`, `guide/extending.md`.
- Working examples: `examples/` (small one-slide decks), the project's own decks, and
  `playground/` in the Arao repository.
- How the engine is built (only to change Arao itself): `architecture.md`; the rules its API
  follows: `contributing/design-model.md`.
