# Visual components

The library's visual components are one system: each does one job, has one look (the theme's),
and holds the others without drawing over them. Write the HTML and the classes below. Their look is the theme's
([theme-authoring.md](theme-authoring.md)): its tokens, set in a theme, on a slide or on one
element. Where no token reaches, a `Stat`'s and a `Callout`'s parts are classes for a deck's or a
theme's CSS (`ar-stat-value`, `ar-callout-title`…): their colour or type only, never their size,
place or room.

Where each is described in full (read those, not the library's source):
`npx arao layouts` (every class, each described), `docs/reference/components.md` (every
component: every prop), `docs/guide/composition.md` (the guide, with pictures),
`docs/reference/theme-tokens.md` (every token, with its default). Whole slides to copy:
[recipes.md](recipes.md).

## Contents

- Which one
- What they share
- Each one: syntax and defaults (table, `Card`, `Badge`, Stat and StatCard, Callout, timeline and
  process, Compare and pros/cons, Quote and Statement, Avatar, a captioned Img, Frame, kicker)
- The layout warnings they raise, and the picture warning

## Which one

| The slide has | Use | Not |
|---|---|---|
| figures across rows and columns: regions by quarter, plans by feature | a plain `table` (or `Table`) | a card per row |
| a few blocks of words, each its own thing: plans, features, people | `Card`s in `.cols-3` (or a `Card` per block of `grid`) | a table of one row |
| one to four figures the slide is about: "98.6 % uptime" | `Stat` in `.cols-3` (on a card: `StatCard`) | a table, a card with a big `p` |
| one figure and a line as the whole slide | `Slide(align="center")` and a `Statement(value="90 %")` | a `Stat` in it |
| two to four options to choose between; a before and an after | `Compare`, a `CompareOption` each, holding its own cards, `StatCard`s, lists or tables | `split` with hand-made "vs" |
| milestones in time: a roadmap, a history | `Timeline` of `TimelineItem`s (`direction="horizontal"` across) | a process |
| the numbered steps of a method | `Process` of `ProcessStep`s | a timeline |
| a quotation | `Quote(author="…")` (`Slide(align="center")` for a whole slide); its author with a picture, an `Avatar` in `template(#author)` | a `blockquote` of your own |
| a person or a company: a speaker, a team, partners, the people to ask | `Avatar(file="…" name="…" role="…")`, a block each (`grid`, a side of `split`); `logo` for a company, `inline` beside text | an `Img.rounded` and two `p`s, a `Card` per person |
| a picture and its caption | `Img(file="…" alt="…" caption="The caption")`; with markup, `template(#caption)` in it | an `Img` and a `p` |
| a screenshot of a site or an app, in its device; a command and its output | a `Frame` (a browser by default, `url="…"`; `kind="phone"`, `tablet`, `laptop`, `desktop`, `watch`, `window`) with the `Img` in it; `Frame(kind="terminal")` with a `pre` | an `Img` with a border or a shadow of your own; a `Snippet` for a command's output |
| the one message the slide lands: a takeaway, a warning, a decision | one `Callout` | a card, bold text |
| what speaks for and against something | `ul.pros`, `ul.cons` | ✓ and ✗ typed in the text |
| a word or two labelling a thing: a status, "Beta", "Recommended" | `Badge` | a kicker |
| a line above the slide's title saying where the talk is: a part, a category | `p.kicker` | a badge, a plain `p` |

- **Table, cards or Stat.** The same attributes for every row (figures you read across and down):
  a table. A few things, each said in its own words: cards. One number each, the slide's point:
  `Stat`s. A number per cell across two dimensions is a table, however few.
- **Badge or kicker.** A badge labels a thing (in a heading, in text, in a cell, on a card); a
  kicker labels the slide, in its header, above the title. A pill above the title is
  a badge in a plain kicker (`p.kicker.kicker-plain: Badge(tone="success") Shipped`), drawn at
  the kicker's size.
- **Compare or split.** Options to choose between, or a before and an after: `Compare` (it lines
  them up, with a marker between). Two sides that are not alternatives (text and code, a picture
  and its points): `split`.
- **Timeline or process.** Time (dates, quarters, versions): a timeline. Steps you follow in
  order (a method, a pipeline): a process.

## What they share

- **One look each, from the theme.** No class or prop picks another look but those listed below.
  A deck that wants another look for one talk wants a theme.
- **Surfaces, raised by default**: a `Card`, a `StatCard` (it is a card), a `Callout` and a
  `table` sit above the slide, a shadow under them, their colours and corners as they are (a table
  inside another surface lies flat). Any other block is flat unless `.elevated` (`div.elevated`:
  a surface, a shadow only, no edge, no corners added, no margin across, as a card, and none
  against its container's edge (top as its first child, bottom as its last, both as a cell of
  columns: a `figure.elevated` or a `ul.elevated` lines up with a card beside it, a list's indent
  kept; two stacked keep the space between them);
  `table.elevated` raises a table inside a card). On a `Stat` it warns. `--ar-elevation: none` on a block around them (a row, a slide, a
  theme) or on one of them (`Card(style="--ar-elevation: none")`) lays it flat; one kind alone:
  `--ar-card-elevation`, `--ar-callout-elevation`, `--ar-table-elevation` (a shadow, or `none`).
  A `Frame` (a `Snippet`'s window is one) is no surface but is raised too, its shadow drawn
  around its outline: `--ar-frame-shadow`, else `--ar-elevation`. `--ar-elevation: none` lays it
  flat only where `--ar-frame-shadow` is unset: every built-in theme but `base` sets one, so add
  `--ar-frame-shadow: none` there. A pinned badge keeps its own shadow (`--ar-badge-pin-shadow`;
  `none` lays it flat).
- **Rules**: `.rule` (a bar on the start, as `.rule-start`) or
  `.rule-start`, `.rule-end`, `.rule-top`, `.rule-bottom` (start is the left, end the right), on a
  surface only: a card, a `StatCard`, a `Callout`, a table (along its rows), an `.elevated` block.
  On a `Stat`, a `Frame`, a `Snippet`, a `CompareOption` or a plain block it draws nothing, and the lint
  warns (a modifier warning): a `Stat`'s goes on its `StatCard`. Drawn inside the box, the
  rounded corners kept; the side it is on has room enough that a thick rule never covers the
  text (a surface's padding grows to 3.2 times its width; an `.elevated` block gets that room on
  its ruled side on top of `--ar-elevated-pad-y` or `-x`, `0px`, and a plain list the indent
  for its markers too: pad that side through the token, as a `padding` in its `style` is its
  own and drops that room). A `Callout` has none unless you add it. Its colour: the card's tone
  (its accent with none), the `Callout`'s type, the accent;
  `--ar-rule-color` on the element or around it changes it, and a tone class with the rule wins
  over that: `.rule-accent`, `-neutral`, `-info`, `-success`, `-warning`, `-danger`,
  `-important` (`Card.rule-top.rule-success`; alone, a tone class draws nothing).
- **Corners** come from the theme's `--ar-radius` and its steps (`-sm`, `-md`, `-lg`, `-pill`);
  what is rounded inside a card (a table, a `Callout`, a card) takes the corners left inside it.
- **Colour never says it alone.** A status is in the words: a badge's words, a delta's sign, a
  `Callout`'s type (a word a screen reader says), `td.yes Yes`, a heading (`h3 Pros`) or an
  `aria-label` before `ul.pros`. A timeline's or a process's state is drawn (the current item also
  gets `aria-current="step"`): say it in the words when it matters.
- **They compose, they do not overlap.** `Compare` lays out options and draws no box or mark of
  its own; what is in an option keeps its own look. The option to pick is said by what is in it:
  a `Card(tone="accent")` with `Badge(tone="accent" pin) Recommended` on its edge, or a
  `Badge(tone="accent")` over its name, in the talk's language.
- **The same on every slide.** A component is drawn in the theme's palette (six tones: `neutral`,
  `accent`, `info`, `success`, `warning`, `danger`) on a section or over a `Background` too; its soft fills
  are translucent, and its muted colour is the theme's. A section recolours its own text (its
  title, a `.muted` line straight on it) and makes its accent the theme's second one inside it:
  its kicker, an accent badge or card, an Agenda's or a Process's current item stand out on its
  background with no prop. A neutral badge in the theme's grey may not read there: pick another
  tone, or give the slide a `layout-bg-color` of its own.
- **They shrink with the slide.** Their sizes are in `em`: `Slide(fit)`, `Slide(scale="80")`,
  `.scale-*` and `.text-sm` on them or around them size them whole.

## Each one: syntax and defaults

### Table

Plain `table` / `thead` / `tbody`, or the same rows in a `Table` (its props the table's classes:
`Table(compact)` is `table.compact`; `num`, `text` too; no data or columns prop) (a total in `tfoot`, the source in `caption`, under it; a `th`
first in a body row is its header). Default: full width, every other body row on a band, rounded
corners, a small-capitals header over a strong rule, and a column of figures right-aligned with
digits of one width, header and total included: found on its own when every non-blank body cell
is a figure (`€29`, `29 €`, `$1,299.00`, `EUR 40`, `12.5%`, `1.2M`, `-3`, `0.5 BTC` when the
whole column is in BTC; never `12345678Z`, `AB-123`, `v1.2`, `Q2`, a date). `num` and `text`
say it instead: on a column's header cell (`thead th.num`, `th.text`) or its `col`, the whole
column (`th.num` for `120 ms`, `th.text` for ports, codes, years as labels); on a cell, that cell;
on the table, `num` every column but the first, `text` none. On the table: `compact` (more rows);
`elevated` raises it inside a card or a `Callout` (it is raised already on the slide). A column
highlighted: `th.highlight` on its header in the `thead` (its header in the accent, its total
included). On a row or a cell: `highlight`, `accent`, `muted`; a highlight in a tone:
`highlight-success` (or `-accent`, `-neutral`, `-info`, `-warning`, `-danger`,
`-important`) with `highlight`, on text, a row, a cell or a column's header; the marks `yes`, `no`, `partial` (green, red, amber: the success, danger and
warning tones), drawn before the cell's words, which are
what is read (`td.yes Yes`; the mark alone: `td.yes: span.visually-hidden Yes`). Too many rows:
`table.compact`, then `Slide(fit)`, then two slides.

### Card

`Card` straight in `.cols-3` (a row of cards as tall as each other), as a side of `split`, or a
`Card` per block of `grid`. Its first heading is the card's; an `Icon` first in it is in its
accent (or its tone); `Card.row` for an icon beside the text. Default: a faint fill, raised.
Props: `tone` (none by default; `neutral`, `accent`, `info`, `success`, `warning`, `danger`:
what it means, `accent` the one that stands out; an edge and its heading in the tone, soft a
fill of its tint), `look` (`soft`, the default, or `outlined`: an edge, no fill). Modifiers are
classes on it: `Card.rule-top` (a bar on a side), `Card.elevated`. An unknown tone or look
warns in development.

### Badge

`Badge Beta`: in a heading, in text, in a cell, or straight in a card above its heading. Two
choices, apart. Its `tone`, what it means: `neutral` by default, `accent`, `info`, `success`,
`warning`, `danger` (the theme's palette). Its `look`, how loud: `soft` by default (a tint),
`solid`, `outlined`. `dot` before the words for a status (`td: Badge(tone="success" dot)
Shipped`). One line, a word or two, small and bold, its words as written (`.upper` on it for
capitals; it never wraps: the layout lint says where it would), in its middle: the `Badge`
measures its words and centres them from their baseline to the top of their tallest letter (`new`
on its x-height; `New`, `Beta`, `neutral`, `v2.4` on their capitals' or tall letters' height;
`NEW`, `.upper` on the capitals'), a descender hanging below (`Shipped`); nothing to set for it.
Only its text counts (not an icon), measured on the font's default glyphs (`font-variant-numeric`
and `font-feature-settings` are not). One pill height whatever its words, so badges side by side
line up, while `--ar-badge-pad-y` stays at `.15em` or more (`.4em` by default).

`pin` puts it on the edge of its nearest surface (a `Card`, a `StatCard`, a `Callout`, a
table, a block `.elevated`), wherever it is written in it: straight in a card, in a
`StatCard`'s caption (`StatCard(value="98.6%" label="Uptime"): Badge(pin) SLA met`), in a
`Callout`'s text, in a table's header cell, in a list item, a `Timeline`'s item or a
`Process`'s step. Out of the flow, it takes no room; its surface's overflow is visible (what spills
out of it shows). `pin` alone:
where the theme says (the middle of the top edge); `pin="top-start"`, `top`, `top-end`,
`bottom-start`, `bottom`, `bottom-end`: there. `--ar-badge-pin-dx` / `-dy` nudge it. The
layout lint warns when it is in no surface (drawn where written), when a box between it and its
surface takes it (one transformed, filtered or contained, a `Snippet`: write it outside that box),
when its surface's own overflow (a class of the deck's that clips or scrolls) cuts it, and on a
table's caption side (a table's box holds its caption: pin it to the other edge).

### Stat and StatCard

`Stat(value="120" unit="ms" label="p95 latency" delta="−42 ms" good="down") vs Q2`: the figure
big, the label under it, the delta under the label as a `Badge` (its tone from good or bad) at the label's size, the text after
it a caption (its source). Props: `value` (required), `unit`, `label`, `delta` (write its sign:
it is the trend), `trend` (`up`, `down`, `flat`, `none`: only to say what the sign does not),
`good` (`up` by default; `down` where lower is better, `none` for neither). Where the delta is:
`--ar-stat-delta-place` (`below` by default, `top-end`, `bottom-end`), a token, for a theme, a
slide, the columns or one Stat's `style`. Its trend's mark: `--ar-stat-icon-up`, `-down`, `-flat`
(a CSS image, its shape drawn in the delta's colour). Larger delta: `--ar-stat-delta-size: 1.2`
(a ratio of the label). Two to four in `.cols` / `.cols-3` share their rows (figures, labels,
deltas, captions level, wherever each one's delta is); four cards: `.cols-4.text-sm`; one alone: `Slide(align="center")`, `.text-lg`,
`style="--ar-stat-size: 4.4em"`. A `Stat` never draws a box, nor a rule: on a card it is a `StatCard`, same
props and caption, a real `Card` (raised; `tone` and `look` the card's, its classes the card's:
`StatCard.rule-top`). It has no slot of its own: a `Badge(pin)` in its caption sits on the
card's edge. Not `Stat.elevated` (it warns), not `Stat.rule-top` (it draws nothing: the layout
lint warns).

### Callout

`Callout(type="important" title="Takeaway") One starter, one way to ship.` Types, GitHub's
alerts: `note` (default), `tip`, `important`, `warning`, `caution` (its colour, its icon and the
word a screen reader says; colours: note neutral grey, tip info blue, important violet, warning
amber, caution danger red). No
title unless `title="…"`, in the deck's language. `icon="lucide:…"` another icon, `icon="none"`
none. `tone="success"` another colour by its palette name (`neutral`, `accent`, `info`,
`success`, `warning`, `danger`, `important`), never a raw colour: a colour of the deck's own is a
class setting `--ar-callout-color` (`.brand { --ar-callout-color: #0b7285 }`, `Callout.brand`).
One look: an opaque fill of its colour (18 % in the page's background), its title and icon in
its colour, its text the slide's, no border, the icon on the first line, raised. Its classes
(`ar-callout…`) are internal: never style them. A rule is opt-in: `Callout.rule-start`. One per slide, after the list it
concludes (`v-step` to reveal it); two or three side by side in `.cols-2` / `.cols-3`, as tall as
cards beside them; one alone, `Slide(align="center")`.

### Timeline and process

`Timeline` holds `TimelineItem`s: `TimelineItem(label="Q1") Twelve interviews`, the label bold over
the text. Down the block by default, `Timeline(direction="horizontal")` across (3 to 6 items).
`Process` holds `ProcessStep`s: the numbered steps of a method, a band of chevrons (the number in
each, from the list's own count), one look; a step's title is its `title` prop, as an item's
`label`: `ProcessStep(title="Build") The smallest fix`. Where it stands, four ways:

- automatic: `v-step` on each item (`v-step="i + 1"` in a `v-for`), no `current`: the last item
  shown is current, those before it done (the ones to come are hidden, so never drawn upcoming);
- advancing: `Process(advance)` / `Timeline(advance)`, the items without `v-step`: every item
  shown from the start, the current one a step further at each step of the slide. The list takes
  a step per item, the next ones in the order the slide is written: after the steps of what
  comes before it (a `v-step`, a Snippet's highlights, another advancing list), so two advancing
  lists play one after the other and, after a `p(v-step="2")`, item 1 is current at step 3.
  Number what comes after it yourself: `p(v-step="5")` after four items that start the slide is
  step 5, all done there. A `v-step` on the list only shows it at that step. To pin its start:
  `v-step-from="n"` on the list or a block around it (none current before step `n`);
- fixed: `current="2"` (before it done, after it upcoming, all shown);
- bound, for what `advance` does not do: `Slide(v-slot="{ step }")` and
  `Process(:current="step - 1")`. A bound `current` adds no step to its slide (the slide's steps
  come from what else is on it); inside `v-step-from="n"`, `step` is still the slide's.

`:current="false"`: none current, what shows done. `state="done|current|upcoming"` on one item
wins over all of it; `advance` wins over `current` (both on one list warn). In a side of `split`:
a vertical timeline, or a process of 3 or 4 short steps. Nothing under it gets a margin from it:
put it and the next block in a `.stack`.

### Compare, pros and cons

`Compare` holds two to four `CompareOption`s, each what it is: its first `h3` (after a badge or a
kicker) its name, then its text, lists, a card, a `StatCard`. Plain columns, equal height, a faint
line between them, content centred. Props: `marker="vs"` (short words, one line) or
`marker="→"` (a drawn arrow, for a before and an after; every arrow, `←`, `↔`, `↓`, `=>`…, is
drawn as an icon), `:divider="false"` (no line). The rest
are tokens in its `style` (its options are always as wide as each other): `--ar-compare-gap` (a length),
`--ar-compare-align: start` (lists and tables; on one option too), `--ar-compare-marker-*-color`.
A box per option: a `Card` as all the option holds (it is as tall as the option); the pick, a
`Card(tone="accent")` with `Badge(tone="accent" pin) Recommended`. Options that are `StatCard`s share their
rows. `ul.pros` / `ul.cons`: a check / a cross before each item, in the status green and red;
anywhere, not only in a Compare.

### Quote, Statement

`Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.`: a big quote under a
mark in the accent (`mark="«"`, `mark="none"`), its author under it. `Statement(value="90 %") of
our releases ship on a Friday`: the value huge in the accent, the slot small and muted under it;
no heading, so give its slide an `h2` (or `h2.visually-hidden`) for the jump menu. As the whole
slide, either goes in a `Slide(align="center")`. Both are always centred inside their box (no
`align` prop): the slide or the block only places the box. A quote's author with its picture is
an `Avatar` in its `#author` template (it wins over the prop; no dash before it):
```pug
Quote Simplicity is prerequisite for reliability.
  template(#author)
    Avatar(inline file="people/edsger.jpg" name="Edsger W. Dijkstra" role="Computer scientist")
```

### Avatar

`Avatar(file="team/ana.jpg" name="Ana García" role="Staff engineer") @anagarcia`: a picture, a name
and a line, for a person, a company or an organisation; the slot is anything more under the role
(a handle, an email, a link). A block: a layout places it (a block of `grid`, a side of `split`),
`.row` puts several side by side.

- Stacked (the picture over the text, centred) by default; `inline`, the text beside the picture:
  a contact, a quote's author, a speaker beside the talk's text.
- No picture (or one that does not load, or until it has): the initials of `name` (first and
  last word), neutral; `tone="info"` (the palette's six) colours them; `initials="A"` where the
  name does not give them (`Acme Inc.`). `--ar-avatar-color` and `--ar-avatar-tint` (a class of
  the deck's around them) win over the tone.
- `logo`: a company's or an organisation's logo, whole (never cropped) in a 3:2 rounded tile; with
  no picture, its initials in that tile. A dark logo on a dark theme is yours to avoid.
- Its picture's accessible name: with `name` the picture is decoration (the name is read once, as
  text). A picture alone (no `name`) needs `alt="Ana García"`, or `alt=""` when it is decoration;
  with neither (or `alt=" "`), `[arao] picture: …` warns (below).
- One bigger or smaller: `Avatar(style="--ar-avatar-size: 6em")` (3.5em of the text around it by
  default). Its tokens: `--ar-avatar-size`, `-radius`, `-logo-radius`, `-gap`, `-name-size`,
  `-name-weight`, `-role-size`, `-role-color`, `-color`, `-tint`.

```pug
Slide(layout="grid" layout-columns="4")
  h2 Thanks to
  Avatar(file="team/ana.jpg" name="Ana García" role="Organiser")
  Avatar(name="Luis Pardo" role="Speakers' host")
  Avatar(logo file="logos/acme.svg" name="Acme" role="Venue partner")
  Avatar(logo name="Northwind Traders" role="Gold sponsor")
Slide(align="center")
  h2 Thank you
  .row
    Avatar(file="team/ana.jpg" alt="Ana García")
    Avatar(file="team/ben.jpg" alt="Ben Okafor")
```

### A captioned Img

`Img(file="city.jpg" alt="The city at night, from the hill" caption="Taken from the hill, 2026")`:
the picture as big as the room it is in allows (under the title, the rest of the slide; a side of
`split`, that side), whole, its caption under it, small and centred. `caption` is plain text; for
markup (bold, a link, an icon) write the `#caption` template, which wins when both are given (a
template that writes nothing, only a `v-if` that is off, is none: the prop then, or no caption):
```pug
Img(file="city.jpg" alt="The city at night, from the hill")
  template(#caption) Taken from #[strong the hill], #[a(href="https://example.com") 2026]
```
With a caption the `Img` is a `figure` (the picture, then a `figcaption`): its classes and its
`style` go on the figure, the picture taking what the caption leaves; `fit="cover"` fills that
room, cropped. Its tokens: `--ar-caption-size`, `--ar-caption-color`, `--ar-caption-align`.

### Frame

A window or a device drawn around what is in it, its content (the default slot) on its screen:
```pug
Frame(url="https://example.com/islands/")          //- a browser, the default kind
  Img(file="site.png" alt="The site's home page")
Frame(kind="phone" chrome="dark")
  Img(file="app.png" alt="The app's home screen" position="center 40%")
Frame(kind="terminal" name="zsh")
  pre npm create arao@latest
```
`kind`: the windows `browser` (default), `window`, `terminal`; the devices `phone`, `tablet`,
`laptop`, `desktop`, `watch` (another warns and draws a browser). `url` a browser's address,
shown without `https://` and a trailing `/` (`template(#url)` for markup: `example.com/#[strong
docs]`); `name` a window's or a terminal's title; `fit` a window hugs its content (a device keeps
its shape); `caption` as an `Img`'s (`template(#caption)` wins); `chrome="light"` / `"dark"` a
fixed palette for its bar or body, none: the theme's; a default only: a colour token wins (the
built-in themes but `base` set the bar's, so there it changes a device's body and a terminal's
screen; a dark bar on one frame: `--ar-frame-bar-color` and `-foreground` on it). No picture
prop: an `Img` in it is the
screenshot, alone on the screen it fills it edge to edge from its top (its own `position` shows a
lower part, `fit="contain"` keeps it whole); text or blocks sit padded on the slide's colours; a
terminal is the code's colours and size, its lines never wrapped; a `Deck` in it is drawn as its
first slide.

No size of its own, like a `Snippet`: it fills its box (under the title, a side of `split`, a
block of `grid`, `.cols.grow`), centred. A window is the slide's shape (`--ar-frame-aspect`, 16:9)
as large as fits up to `--ar-frame-width` (1520px), the same on every slide; a device keeps its
own shape. In `full` it keeps the slide's padding. What is on its screen shrinks to fit (never
grows; its text first, then all of it, px and all) down to `--ar-frame-min-scale` (.6; `0`, no
floor); past that it is cut (at the screen's edge, or at a box in it that clips), and the layout
lint says "clips its content". Its look is the `--ar-frame-*` tokens (a window's corners the theme's large
step, a device's its own; its shadow `--ar-frame-shadow`, else `--ar-elevation`). The chrome is
decoration (`aria-hidden`); give the `Img` its `alt`. A `Snippet`'s window is a `Frame`'s: the
same sizing, `fit`, floor and tokens.

### Kicker

`p.kicker Part 2 · Architecture` right before the slide's `h1`/`h2`: in the header, above the
title, which still names the slide. Small tracked capitals in the accent (in a section's
header, the slide's text colour), a short rule before
them. `.kicker-plain`: the words alone (a pill: a `Badge` in it); a theme sets the default
(`--ar-kicker-look: line | plain`). One line, its words in normal case (the capitals are its
style). One kicker, and nothing else before the title (else it all becomes body:
`template(#title)` for a richer header). Above an `h3` (a side, a card, a `CompareOption`) it looks
the same and the `h3` stays the heading.

## The layout warnings they raise

The layout lint (`[arao] layout: …`, in dev, in `check-deck.mjs`, at the end of the export) knows
these components:

- a `Badge` or a `.kicker` that wraps: the library keeps them on one line ("1 allowed: the
  library keeps it on one line"). Shorten the words, or give it room;
- a `Stat`'s figure (marked `data-ar-nowrap`) that wraps: fewer columns, `.text-sm`, or a unit
  (`€1.2M`, not `€1,200,000`);
- cards, `StatCard`s or `Callout`s side by side that do not end level: a margin on one of them.
  Give them all the same, or none;
- a `Frame` or a `Snippet` that "clips its content: …px at the bottom cut off, even shrunk to
  60%": what it holds, shrunk as far as `--ar-frame-min-scale` (.6) lets it, is still cut at its
  screen's edge. Put less in it (fewer lines, two slides), give it more room (a wider column, the
  whole body, `fit` on a window or a `Snippet`), or a lower `size` on a `Snippet`.

Mark your own pieces the same way (`data-ar-nowrap`, `data-ar-lines="2"`) and a wrap you mean
`data-ar-wrap-ok`; how to read every warning: [verify.md](verify.md#layout-warnings).

An `Avatar` with no `name` and no `alt` (or an `alt` of blanks alone) is the picture lint's,
once per slide: `[arao] picture: … a picture in the body (div.ar-avatar) has no name and no alt: a
screen reader passes it by, as decoration …`, in dev, in `check-deck.mjs` ("picture warnings")
and at the end of the export. Give it `alt="…"`, who it is, or `alt=""` where it is decoration.
Like the layout warnings, `--strict-layout` (of the export, of `check-deck.mjs`) fails on it.
