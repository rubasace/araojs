# Composition

Two levels, and no CSS at either. A slide's **structure** is its layout: two sides, a grid of
blocks, a picture beside the text ([Slides and layouts](slides-and-layouts.md)). **Inside a block**
(the body, a side of `split`, a block of `grid`, a zone) a few utility classes arrange and mark
things: an icon beside its text, a code block beside a list, a word marked. They read the theme's
tokens, so a theme restyles them.

The rule: when columns or rows are the whole slide, that is a layout. The classes are for what
goes inside one block. `npx arao layouts` lists both: every layout, then every class, each
described.

## The slide's structure: a layout

<!-- example:grid -->

```vue
<template lang="pug">
Deck
  Slide(layout="grid" layout-icon-size="88px")
    h2 Five pillars
    Card(v-for="(p, i) in pillars" :key="p.icon" v-step="i + 1")
      Icon(:name="p.icon")
      h3 {{ p.name }}
</template>

<script setup>
const pillars = [
  { icon: 'lucide:scroll-text', name: 'Logging' },
  { icon: 'lucide:gauge', name: 'Metrics' },
  { icon: 'lucide:waypoints', name: 'Tracing' },
  { icon: 'lucide:plug', name: 'Clients' },
  { icon: 'lucide:shield-check', name: 'Security' },
]
</script>
```

<!-- /example -->

![The grid example, at its last step](../assets/shots/grid.png)

`grid` balances its rows by the number of blocks: 5 are 3 + 2, the last row centred. It draws
no box: each block here is a `Card`, whose leading `Icon` is in the card's accent.

| The slide is | Its layout |
|---|---|
| two sides, side by side (text and code, pros and cons) | `split`; uneven: `layout-columns="2fr 1fr"` |
| options to choose between, side by side (build or buy, A, B or C); a before and an after | the default layout and a `Compare` ([Options side by side](#options-side-by-side)); the pick said in it (a `Card(tone="accent")` in an option, a `Badge(tone="accent")` over its name or pinned on the card), `marker="vs"` (`→` for before and after) |
| blocks in rows: features, pillars, a team, logos, cards | `grid`; `layout-columns`, `layout-rows`, `layout-icon-size`, `layout-align`, `layout-text-size`; a box around each, a `Card` per block |
| columns of text | `Slide(layout="grid" align="top-start" layout-align="start" layout-text-size="1em")` |
| a picture beside the text | `image-left`, `image-right` |
| one picture, a video or a chart on the whole canvas | `full` |
| a picture and its caption | the default layout and an `Img` with its `caption` ([A quote, a statement, a picture](#a-quote-a-statement-a-picture)) |
| text over a picture | any layout and a `Background` under it, faint, soft or tinted (`opacity`, `blur`, `tint`), the text where the slide's `align` puts it ([Text over a picture](slides-and-layouts.md#text-over-a-picture)) |
| a speaker; a team, partners, the people to ask | an `Avatar` each, a picture, a name and a line: a side of `split`; a block of `grid` (`logo` for a company); a `.row` of `Avatar(inline)` in a centred slide ([People and companies](#people-and-companies)) |
| a quote; one phrase or figure | `Slide(align="center")` and a `Quote`; `Slide(align="center")` and a `Statement` ([A quote, a statement, a picture](#a-quote-a-statement-a-picture)) |
| one thing in the middle | `Slide(align="center")` |
| the same picture behind every slide | a `Background` in the `Deck`, outside every slide ([The deck's background](images-and-backgrounds.md#the-deck-s-background)) |

## Key figures

A figure a talk lives on ("98.6 % uptime", "−42 % p95 latency", "€1.2M saved") is a `Stat`: the
number set big, what it is under it, how it changed, in a colour that says better or worse, and
where it comes from.

<!-- example:stat -->

```vue
<template lang="pug">
Deck
  Slide(align="start")
    h2 Q3 in numbers
    .cols-3
      Stat(value="120" unit="ms" label="p95 latency, checkout" delta="−42 ms" good="down") vs Q2, at the edge
      Stat(value="€1.2M" label="Revenue" delta="+12%") Finance, Q3 report
      Stat(value="98.6%" label="Uptime" delta="0.0 pt" trend="flat") Status page, last 90 days
</template>
```

<!-- /example -->

![The stat example](../assets/shots/stat.png)

| The slide says | Write |
|---|---|
| one figure or phrase, and a line under it | `Slide(align="center")` and a `Statement`: `Statement(value="90 %") of our releases ship on a Friday` ([A quote, a statement, a picture](#a-quote-a-statement-a-picture)) |
| one figure, with its label, its change or its source | `Slide(align="center")` and one `Stat`; larger: `.text-lg` on it, and `--ar-stat-size` in its `style` for the figure alone |
| two to four figures side by side | a `Stat` each, in `.cols` or `.cols-3`: they share their rows, the figures on one line, the labels on another, then the deltas and the captions; `Slide(align="start")` when they are all the slide says |
| figures on cards | a `StatCard` each, in `.cols-3`: a `Card` with a `Stat` in it, raised as every card, its classes the card's (`StatCard.rule-start`) |
| figures beside the text that explains them | `split`, a `.stack` of `Stat`s as one side |
| figures as blocks, each with its icon | `grid`, a `div` per figure: its `Icon`, then its `Stat` |

- The delta's sign is its trend (`+12%` up, `−42 ms` down), and its colour follows from `good`,
  which way is better: up by default, `good="down"` for a latency, a cost, an error rate,
  `good="none"` for neither. A flat change is `trend="flat"`, in the muted colour.
- The delta is a pill of its colour under the label, at the label's size, in a row of its own:
  Stats side by side keep it level, and one without a delta leaves the row empty, so their
  figures and labels still line up. `--ar-stat-delta-place` moves it to another fixed place,
  `top-end` (above the figure, at its end) or `bottom-end` (at the foot, at its end), for every
  Stat where it is set (a theme, a slide, the columns around them, or one Stat's `style`). Stats of one row may each have their own: their figures, labels and
  captions still line up, each delta where its place says. `--ar-stat-delta-size` makes it larger
  or smaller than the label (`1.2`).
- A Stat never draws a box, nor a rule: the figure on the slide; on a card, a `StatCard`
  (`look="outlined"`, `tone="accent"`, `rule-start` on it are the card's, and it is raised as every card is).
  A rule class on a `Stat` draws nothing, and gets a layout warning: put it on its `StatCard`.
- It is sized in `em`, as one piece: `Slide(fit)` and the scales shrink it with the rest, and a
  `.text-*` class on it, or on the columns around several, makes it smaller or larger. Four
  `StatCard`s in a row: `.cols-4.text-sm`. A figure stays on one line: the overflow warning says
  when one is wider than its column, the layout lint when one would wrap.
- A `StatCard`'s corners are a card's, the theme's large radius step; inside a card, the corners
  left inside it, so that they run alike with the card's ([Corners](themes.md#corners)).
- No count-up: a figure is there or not. `v-step` reveals one at a time.

Every prop, its parts and their classes: [Stat](../reference/components.md#stat) and
[StatCard](../reference/components.md#statcard); its tokens:
[Stat](../reference/theme-tokens.md#stat).

## Inside a block: utility classes

<!-- example:utilities -->

```vue
<template lang="pug">
Deck
  Slide(layout="split")
    h2 Inside a block
    div
      h3 A row, a stack
      .stack
        .row
          Icon.accent(name="lucide:ruler" size="120")
          .stack.gap-sm.grow
            p.text-lg An icon or a picture beside its text
            p.text-sm.muted .row around them, .grow on the text
        p Mark a #[span.highlight word], or say it in #[span.accent the accent].
    div(v-step="2")
      h3 Code beside a list
      .cols.grow.middle(style="--ar-cols: 3fr 2fr")
        Snippet(code="npm install\nnpm run dev" lang="bash" name="terminal" fit :line-numbers="false")
        ul.text-sm
          li Each in its column
          li.muted Centred top to bottom
</template>
```

<!-- /example -->

![The utilities example, at its last step](../assets/shots/utilities.png)

| Group | Classes |
|---|---|
| Placement | `cols` (one column per child; uneven: `style="--ar-cols: 2fr 1fr"`), `cols-2`, `cols-3`, `cols-4` (filled row by row), `rows` (`--ar-rows`), `stack`, `row` |
| Alignment | `top`, `middle`, `bottom`, `center` (both ways, its text too) |
| Spacing | `gap-sm`, `gap`, `gap-lg` |
| Size | `grow`, `text-sm`, `text-lg`, `text-xl` |
| Colour and marks | `accent`, `muted`, `upper`, `visually-hidden` (read by a screen reader, not seen) |
| Tables | on a `table` (or a `Table`): `compact`, `elevated`, `num`, `text`; on a row or a cell: `highlight`, `num`, `text`, `yes`, `no`, `partial` ([Tables](slides-and-layouts.md#tables)) |
| Pros and cons | `pros`, `cons` (on a `ul`: a check, a cross before each item; a heading or an `aria-label` says which) |
| Elevation | `elevated` on any block (a card, a `StatCard`, a `Callout` and a table are raised without it): a surface, a shadow under it, no margin across and none against its container's edge (its top as the first child, its bottom as the last, both as a cell of columns: it lines up with a card beside it; two stacked keep the space between them), its look as it is, no edge and no corners added (`--ar-elevation: none` lays flat what is there) |
| Highlight | `highlight`: in text, a marker behind the words; on a table's row or cell, a tint behind it; on a header cell of its `thead`, its whole column; with it, a tone, `highlight-accent`, `highlight-neutral`, `highlight-info`, `highlight-success`, `highlight-warning`, `highlight-danger`, `highlight-important` |
| Kicker | `kicker` (a line above a title, a short rule before its words by default), and on it its looks, `kicker-line`, `kicker-plain` ([below](#a-kicker-above-the-title)) |
| Rules | `rule` (the start, as `rule-start`), `rule-start`, `rule-end`, `rule-top`, `rule-bottom`: a bar along one side of a surface (a card, a `StatCard`, a `Callout`, a table, an `elevated` block); with it, a tone, `rule-accent`, `rule-neutral`, `rule-info`, `rule-success`, `rule-warning`, `rule-danger`, `rule-important` |

The last four are the modifiers, visual extras written on a surface or on any element; a surface
is what content sits on, a `Card` (a `StatCard` too), a `Callout`, a table, or a block `elevated`
makes one. Cards and badges are components, `Card` and `Badge` ([Cards and badges](#cards-and-badges)).
Each modifier: [Utility classes](../reference/components.md#utility-classes). A `Slide` itself
takes props, not classes: `align`, `footer`, `fit`, `scale`
([Slide](../reference/components.md#slide)).

- A placement class is as tall as its content; `grow` makes it fill the rest of its container. A
  `Snippet`, or an `Img` that should fill, needs that box: `.cols.grow` around them.
- Put the placement classes on an element of yours inside the block: a layout lays out its own
  blocks (a `.row` written on a side of `split` stays a column). Gaps, sizes and colours work on a
  layout's blocks too, and so does alignment on a side of `split` or a zone (`div.middle` as a
  side). A block of `grid` takes `.top`, `.middle` and `.bottom` (top to bottom), but across it
  follows grid's `align` parameter: `.center` there centres top to bottom only.
- In columns and rows a child is never wider than its track: what is wider is clipped at its edge,
  never painted over its neighbour. A child collapsed by `v-step.collapse` frees its track.
- `--ar-cols` and `--ar-rows` are CSS grid tracks, taken as written: write whole `fr`
  (`3fr 2fr`); `fr` that add up to less than 1 fill only that part (`.3fr .2fr` fills half).
- The sizes, colours, the marker and `.upper` are `!important`: they win over what a layout or a
  theme sets on the same element (`p.accent` in a block of `grid` is the accent, though the
  block's text is muted), and over an inline `style="color: …"` on the same element. They reach
  the children only by inheritance, so a child's own colour still shows (`Agenda.muted`: each
  item keeps its state's colour, set on the item). A theme changes them through their tokens
  (`--ar-accent-color`, `--ar-muted-color`,
  `--ar-text-small`/`-large`/`-xlarge`, `--ar-highlight-color`), not by overriding the classes.
- The names are short and common, and apply to any element inside a slide: a class of the same
  name from somewhere else (`.row` or `.stack` of Bootstrap or daisyUI, Tailwind's `text-*`,
  Pygments' `.highlight` around code pasted as HTML) gets their style there too. An accepted
  trade-off, for names an author can type and an agent can guess; outside the slides (the
  presenter view, the list of decks) nothing is touched. A card and a badge are
  components, `Card` and `Badge`, never a class written by hand.

## Cards and badges

<!-- example:cards -->

```vue
<template lang="pug">
Deck
  Slide
    h2 Plans #[Badge Billed yearly]
    .cols-3
      Card(v-for="(p, i) in plans" :key="p.name" :tone="p.tone" :look="p.look" v-step="i + 1")
        Badge(v-if="p.tone" :tone="p.tone" look="solid" pin) Recommended
        h3 {{ p.name }}
        p #[span.text-xl {{ p.price }}] #[br] #[span.text-sm.muted {{ p.per }}]
        ul.text-sm
          li(v-for="f in p.features" :key="f") {{ f }}
</template>

<script setup>
const plans = [
  { name: 'Starter', price: '$0', per: 'forever', features: ['One deck', 'PDF export'] },
  { name: 'Team', tone: 'accent', price: '$12', per: 'a seat, a month', features: ['Every deck', 'A theme of your own'] },
  { name: 'Enterprise', look: 'outlined', price: 'Custom', per: 'a yearly contract', features: ['Single sign-on', 'Support'] },
]
</script>
```

<!-- /example -->

![The cards example, at its last step](../assets/shots/cards.png)

A **card** is a surface for one block: a feature, a plan, a person, a figure. Write it as a
`Card` where a block goes: straight in columns (`.cols`, `.cols-3`, where the cards of a row
are as tall as each other), in a `.stack` or a `.row`, as a side of `split`, as a block of `grid`,
in a zone. Its content is a column (`.grow` on a child fills the rest, `.middle` or `.bottom` on
the card places it), and its first heading straight in it (after a badge or an icon) is the
card's own: bold, a size up from its text, in its text colour, whatever its tag. An `Icon` first
in it is in its accent (give it a `size`); an icon beside its text is a `.row` inside it, or the
card itself is one, `Card.row`, and then the card's heading is the first in the text beside the
icon. A heading further in (in columns inside the card, in a card inside it) keeps its own look.
A card is a surface, raised above the slide: a shadow under it, nothing else (its fill, its edge
and its corners as they are). It has a tone, what it means, or none, and a look, one of two:

| On a card | Its look |
|---|---|
| (none), `look="soft"` | a faint fill of its text colour, no edge: the default |
| `look="outlined"` | an edge, no fill |
| `tone="accent"` (or `neutral`, `info`, `success`, `warning`, `danger`) | with either look: what it means, the one that stands out (the recommended plan) in the accent: an edge, its heading and its icon in the tone, and, soft, a fill of its tint |
| `.rule` (the start), `.rule-top` (or another side) | with any of them: a rule along that side in the card's tone, its accent with none (a tone class, `.rule-success`…, or `--ar-rule-color` on the card or around it, changes it), inside its rounded corners |

A **badge** is a label on a pill: a word or two (New, Beta, Recommended, a status) in a `Badge`,
inline in a heading, in text or in a table's cell, or straight in a card, above its heading. It is
set smaller than the text around it, bold and flat, its words in its middle whatever the theme's
font. It has a tone, what it means, and a look, how loud it is: one of each. `pin` sets it on the
edge of its surface (a card, a `StatCard`, a `Callout`, a table), wherever it is written in it,
raised and opaque, the "Most popular" tab: on one line, as wide as its words, it takes no room in
the surface, whose text stays where it is without it.

| On a badge | Its look |
|---|---|
| (none), `tone="neutral"` | its tone, the neutral one, the muted text colour: the default |
| `tone="accent"`, `"info"`, `"success"`, `"warning"`, `"danger"` | its tone: the accent, a status colour |
| (none), `look="soft"` | its look, soft: its words in its tone on a tint of it |
| `look="solid"` | on its tone, its words black or white, whichever reads better on it (the tone's foreground) |
| `look="outlined"` | an edge and its words in its tone, no fill |
| `dot` | a status dot before its words |
| `pin` | on its surface's edge, where the theme says (the middle of its top edge by default) |
| `pin="top-start"`, `"top"`, `"top-end"`, `"bottom-start"`, `"bottom"`, `"bottom-end"` | on that edge: at its start, its middle, its end |

```pug
//- a person: an icon beside the text, the card a row
Card.row
  Icon.accent(name="lucide:users" size="96")
  .grow
    h3 Ana Ruiz #[Badge(tone="accent" look="outlined") Lead]
    p.muted Platform lead

//- a status in a table's cell
td: Badge(tone="success" dot) Shipped

//- the plan to pick, its badge on the card's top edge
Card(tone="accent")
  Badge(tone="accent" look="solid" pin) Most popular
  h3 Team

//- a key figure, a badge on its card's corner: written in its caption, pinned to the card
StatCard(value="98.6%" label="Uptime")
  Badge(tone="success" pin="top-end") SLA met
```

- Every look is a token, `--ar-card-*` and `--ar-badge-*`
  ([Theme tokens](../reference/theme-tokens.md#cards-and-badges)), so each theme restyles them. A
  card's padding and a badge's sizes are in `em`: `Slide(fit)` and the scales shrink them with the
  text. A card's edge, corners and shadow are the theme's lengths (px, as a table's rules are), and
  stay as they are when the text shrinks. `neutral` and `soft` name a badge's default look, and
  `soft` a card's, so that a deck can ask for it whatever the default becomes.
- Corners follow the theme's radius (`--ar-radius`): a card's are its large step, and a badge is
  round ([Corners](themes.md#corners)). What is rounded inside a card (a table, another card) takes
  the corners left inside it, the card's less its padding, never less than half the card's, so
  that the inner corners run alike with the card's; a badge stays round anywhere. Nothing to write
  for it: nest them.
- A card's or a badge's tone is not text in that colour, as `.accent` is on any other element: a
  card keeps its text's colour (its heading takes the tone), a badge's words are in its tone on a
  tint of it, or, solid, on it in black or white, whichever reads better on it.
- A badge's tone and its dot are colour: its words say what it is (Shipped, At risk).
- A badge is a word or two on one line: one that wraps (too long for its cell or its card) gets a
  layout warning, as an element marked `data-ar-nowrap` does ([When it fits, but wraps or
  misaligns](#when-it-fits-but-wraps-or-misaligns)).
- A card keeps its own box wherever it is: as a block of `grid`, its padding and its background are
  the card's (grid draws no box of its own); as a side of
  `split`, the `divider` gives way to it. Its heading there is still the layout's (a side's
  heading; in `grid`, the text too, which gets smaller as blocks grow in number). Its box wins
  (`!important`, as the classes' look does), so change it through its tokens:
  `Card(style="--ar-card-pad-y: .6em")`. Its shadow falls under it, so a box that clips its sides
  (a column, a side of `split`) cuts nothing of it.
- Reveal cards one at a time with `v-step` on each.
- A card and a badge are drawn the same on every slide, a `section` or a picture included: their
  tones are the theme's palette and its muted colour, a solid badge's words black or white by its
  fill, their soft fills translucent, a tint of what is under them. On a section the accent is its
  second one ([The second accent](../reference/theme-tokens.md#the-second-accent)), so an accent
  card or badge stands out from it; a neutral badge, in the theme's grey, may not read: set its
  colour for `.layout-section`, or give the slide a `layout-bg-color` of its own.
- `--ar-elevation: none` (a theme, the project's `:root`, a slide, a block around the cards, a
  card itself) lays them flat: no shadow (a pinned badge keeps its own, `--ar-badge-pin-shadow`). Write it on the row or the
  column the cards are in (`.cols-3(style="--ar-elevation: none")`), or on one card
  (`Card(style="--ar-elevation: none")`). `--ar-card-elevation` is the cards' own (a shadow, or
  `none`), over `--ar-elevation`: a theme that sets it keeps its cards raised where
  `--ar-elevation: none` is set, so set the card's token there too.
- A pinned badge is placed against its surface, whatever is positioned between them (a ruled
  table's rows, a `.pros` list's items, a `Timeline`'s or a `Process`'s, a `position` of the
  deck's); a box between them that is transformed, filtered or contained (a `Snippet`) takes it
  instead, a badge pinned outside any surface is drawn where it is written, a surface's own
  overflow of the deck's (a class that clips or scrolls) cuts it, and a table's caption is part of
  its box (a pin on the caption's side sits on the caption); the layout lint says each
  ([Badge](../reference/components.md#badge)). A pin makes its surface's overflow visible: what
  spills out of that surface shows.
- Both are text and boxes, nothing drawn: a screen reader reads a badge as written, the PDF's text
  has it, and in a heading it is part of the heading (so of the slide's name in the jump menu,
  `Release 2.0 New`).

## Callouts

The one message a slide lands, set apart from the rest of it ("Takeaway", "Watch out", "Decision")
is a `Callout`: a box filled with its colour, raised above the slide as a card is, its icon on its
first line, a title over it in its colour if you give one.

<!-- example:callout -->

```vue
<template lang="pug">
Deck
  Slide
    h2 Why one platform
    ul
      li Twelve teams, twelve ways to deploy
      li Every incident started with “which version?”
      li Onboarding took three weeks
    .cols-2.gap-sm
      Callout(type="important" title="Takeaway") One starter, one version, one way to ship.
      Callout(type="warning" title="Watch out") The last three teams need a quarter to move.
</template>
```

<!-- /example -->

![The callout example](../assets/shots/callout.png)

| The slide says | Write |
|---|---|
| a point to remember after a list or a paragraph | `Callout(type="important" title="Takeaway")` after it, `v-step` to give it its moment |
| a risk, a pitfall, what breaks | `type="warning"`; `type="caution"` for what cannot be undone |
| a better way, an aside | `type="tip"`; `type="note"` (the default) |
| one message as the whole slide | `Slide(align="center")` and one `Callout`; larger: `.text-lg` on it |
| two or three side by side | `.cols-2` / `.cols-3`, one `Callout` each (one height in a row, beside cards too) |
| a remark beside code | `.cols.grow` with the `Snippet` and a `.stack` of callouts |

- Its type gives its colour, its icon and the word a screen reader says first; it shows no word of
  its own: a `title` says it in the deck's language. `icon` picks another `Icon`, `icon="none"`
  none; `tone` another colour of the palette, by name (`Callout(type="tip" tone="success")`); a
  colour of the deck's own is a class setting `--ar-callout-color` (`.brand { --ar-callout-color:
  #0b7285 }`, `Callout.brand`).
- That word is in the engine's language, not the deck's: the language of the browser that shows
  the deck, or of the machine that runs `arao export` for the PDF's text
  ([Interface language](presenting.md#interface-language)). A deck in Spanish read in an English
  browser says "Warning:" before its title. A title that starts with the word in that language
  (`title="Warning"`) says it already, and the hidden word is left out.
- It has one look, the same on every slide: an opaque fill, its colour at 18 % in the theme's
  background, its text the theme's, raised, a surface (`--ar-elevation: none`
  or `--ar-callout-elevation: none`, on it or around it, lays it flat). A rule is opt-in:
  `rule-start` (or `rule`, or another side) draws one down its side in its colour
  (a tone class, `.rule-danger`…, or `--ar-rule-color`, where set), inside its rounded corners.
- Its five types are GitHub's alerts (`note`, `tip`, `important`, `warning`, `caution`), their
  colours the palette's ([Palette](../reference/theme-tokens.md#palette)): `note` neutral, `tip`
  info, `important` a violet, `warning` warning, `caution` danger. It is drawn the same on a
  `section` slide, its fill opaque.
- It is sized in `em`, as one piece: `Slide(fit)` and the scales shrink it, and a `.text-*` class
  on it, or on the columns around several, makes it smaller or larger.
- Its corners are the theme's middle radius step. A card or a table inside it takes the corners
  left inside it, its corners less its padding; inside a card, it takes the card's
  ([Corners](themes.md#corners)).
- One per slide is a callout; three on every slide is a second body. A slide that is all warnings
  is a list.

Every prop, the types and their parts: [Callout](../reference/components.md#callout); its tokens:
[Callout](../reference/theme-tokens.md#callout).

## Options side by side

<!-- example:compare -->

```vue
<template lang="pug">
Deck
  Slide
    h2 Build or buy
    Compare(marker="vs")
      CompareOption
        Card
          h3 Build
          p.muted In-house, on our own stack
          ul.pros(aria-label="Pros")
            li Fits our process exactly
          ul.cons(aria-label="Cons")
            li Six months to a first release
            li A team to keep it running
      CompareOption(v-step="2")
        Card(tone="accent")
          Badge(tone="accent" pin) Recommended
          h3 Buy
          p.muted A product, configured for us
          ul.pros(aria-label="Pros")
            li Live next quarter
            li Upgrades are the vendor's
          ul.cons(aria-label="Cons")
            li A licence per seat
</template>
```

<!-- /example -->

![The compare example, at its last step](../assets/shots/compare.png)

Options to choose between, side by side: a `Compare`, a `CompareOption` for each, in any slide.
An option is what it is, as anywhere: its name the `h3` it starts with, then a `p`, a list
(`ul.pros` and `ul.cons`, a check or a cross before each item:
[Pros and cons](../reference/components.md#utility-classes)), a card, a `StatCard`, a `Callout`, a
table. Two to four, one column each, as tall as the tallest, from the top, a faint line between
two; with three or more their text is a step smaller. An option's content is centred across (a
list a block in the middle, its items at their start; a table or a card in its own alignment);
`--ar-compare-align: start` puts it at its start, for lists and tables, on the `Compare` or on one
option.

Compare draws no box and no mark of its own: an option that wants a box holds a card, and the
card is as tall as the option, so the boxes of a row are as tall as each other. The option to
pick is said by what is in it: a `Card(tone="accent")`, a
[`Badge(tone="accent")`](#cards-and-badges) over its name (in its flow, aligned as its content),
a `Badge(pin)` on a card's edge. The words are the deck's, in the talk's language. A
[`.kicker`](#a-kicker-above-the-title) before its name is a line over it; an `h4` in it a small
heading of its own, a label (`h4 Pros` before its `ul.pros`).

`marker` draws a sign between two options, in a disc of one size, centred on the gap and on the
row of options whatever their heights: short words, on one line (`vs`, `or`); with three options,
between each two. A before and an after is two options and an arrow, `marker="→"`, drawn in CSS as an
icon, not a character of the theme's font; so is every arrow (`←`, `↔`, `↑`, `↓`, `↕`, the
diagonals, their double and long forms `⇒`, `⟶`, and `->`, `=>`, `<->` typed): one icon per
direction:

```pug
Compare(marker="→")
  CompareOption
    Badge Today
    h3 One monolith
    ul
      li One deploy a week, all of it
      li Forty minutes to build
  CompareOption(v-step="2")
    Badge(tone="accent") Next year
    h3 Twelve services
    ul
      li Each team ships on its own
      li Five minutes to build
```

| To | Write |
|---|---|
| no line between them | `Compare(:divider="false")` |
| another line | `--ar-compare-divider: 2px dashed var(--ar-accent-color)` in its `style` |
| more room between them | `--ar-compare-gap: 3em` (a length, not a percentage) |
| the marker in other colours | `--ar-compare-marker-bg-color`, `--ar-compare-marker-fg-color` |
| a box for each | a `Card` (a `StatCard`, a `Callout`) as all an option holds |

- `v-step` on an option reveals it, the marker and the line before it with it. They stand between
  two options shown: while the option before one waits for its step, they wait too. An option
  with `v-step.collapse` takes no column until it shows. How many options make the text smaller
  counts every option written, shown or not: the size stays the same from step to step.
- Options that are `Stat`s or `StatCard`s (or hold one alone) share their rows: their figures on
  one line, their labels on the next, then their deltas and captions
  ([Key figures](#key-figures)).
- A screen reader and the PDF's text read the options in order; a screen reader reads the
  marker's sign too, before the option it stands beside ("vs"; the drawn arrow has no text).
- `Slide(fit)` and the scales shrink it whole, the gap and the marker with the text;
  `Slide(align="start")` centres it in the space under the title. It is drawn left to right.

Every prop and token: [Compare](../reference/components.md#compare),
[Compare tokens](../reference/theme-tokens.md#compare).

## A quote, a statement, a picture

A quotation, a figure or phrase that is the slide, a picture with its caption: a `Quote`, a
`Statement` and an `Img` with its `caption`, placed by the slide like any block. A quote or a
statement that is the whole slide is in a centred slide (`Slide(align="center")`); a picture
under the title fills the rest of the slide.

<!-- example:quote -->

```vue
<template lang="pug">
Deck
  Slide(align="center")
    Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.
</template>
```

<!-- /example -->

![The quote example](../assets/shots/quote.png)

<!-- example:statement -->

```vue
<template lang="pug">
Deck
  Slide(align="center")
    //- the slide's name in the jump menu, unseen: a Statement names no slide
    h2.visually-hidden Releases
    Statement(value="90 %") of our releases ship on a Friday
</template>
```

<!-- /example -->

![The statement example](../assets/shots/statement.png)

<!-- example:img-caption -->

```vue
<template lang="pug">
Deck
  Slide
    h2 The islands at dusk
    Img(file="cies.svg" alt="The Cíes islands at dusk" caption="Drawn in flat bands, for the examples")
</template>
```

<!-- /example -->

![The captioned picture example](../assets/shots/img-caption.png)

| Component | What it draws | Its props |
|---|---|---|
| [`Quote`](../reference/components.md#quote) | the quote's words, big, bold and centred between its marks in the accent; its author under it, small and muted, after a dash | `author`, or the `#author` template (an `Avatar`: its picture, name and role); `mark` (`“` by default, the closing one its pair; `none` for none) |
| [`Statement`](../reference/components.md#statement) | a figure or a phrase, huge, in the accent; what explains it (its default slot) under it, small and muted | `value` (required) |
| [`Img`](../reference/components.md#its-caption) with its caption | a picture as big as the room allows, whole; its caption small and centred under it | `caption` (plain text), or the `#caption` template (markup: bold, a link, an icon), with the picture's: `file` or `src`, `alt`, `fit`… |

- Each is aligned as the block it is in: centred in `Slide(align="center")`, at the start in the body of a
  plain slide or a side of `split` (a quote beside a photo of its author).
- A quote's look is tokens, a keynote's by default (best for a line or two). A longer quote
  reads better hanging, every line from one edge, its mark outside the first: paste the set for
  every quote at the project's `:root`, or in one `Quote`'s `style`. Each token is one axis (where
  the lines and the author align, where the marks sit, one or both, their size and colour, the
  weight), so the looks mix ([Quote](../reference/components.md#quote)).

  ```css
  :root {
    --ar-quote-mark-place: hang;
    --ar-quote-marks: open;
    --ar-quote-align: start;
    --ar-quote-author-align: start;
    --ar-quote-weight: 400;
  }
  ```

- A `Statement` is no heading: its slide's name in the jump menu is its first heading. Give a
  slide that is one statement an `h2` over it, or a visually hidden one
  (`h2.visually-hidden Releases`): a header of hidden headings takes no room, so the statement
  stays in the middle of the slide.
- An `Img` with its caption fills the room its container gives it: under the title, the rest of
  the slide; in a side of `split`, that side. Its picture is whole (`contain`); `fit="cover"`
  fills the room, cropped.
- A quote's and a statement's sizes come from the title's token, so `Slide(fit)` and the scales
  shrink them as they shrink the title; a caption is small text. Their tokens:
  [Quote, Statement](../reference/theme-tokens.md#quote-statement), [Img](../reference/theme-tokens.md#img).

## People and companies

A speaker, a team, the partners, the people to ask: an `Avatar` each, a picture, a name and a
line under it, placed by the slide like any block (a block of `grid`, a side of `split`, a `.row`
of them in a centred slide). A company or an organisation is an `Avatar(logo)`.

<!-- example:avatar -->

```vue
<template lang="pug">
Deck
  Slide(layout="grid" layout-columns="4")
    h2 Thanks to
    Avatar(name="Ana García" role="Organiser") @anagarcia
    Avatar(name="Luis Pardo" role="Speakers' host" tone="info")
    Avatar(logo name="Northwind Traders" role="Gold sponsor")
    Avatar(logo file="cies.svg" name="Cíes Sailing Club" role="Venue partner")
</template>
```

<!-- /example -->

![The avatar example: two people drawn as their initials, one neutral and one in the info tone, a company's initials and a club's logo, each in a tile](../assets/shots/avatar.png)

- Every part is optional. No picture, or one that does not load: its initials, the first letter
  of the name's first and last words, neutral, or in a `tone`; `initials="A"` where the name
  does not give them (`Acme Inc.`).
- `logo`: the picture whole, never cropped, in a tile half as wide again as it is tall; with no
  picture, its initials in that tile.
- Stacked by default, the picture over the text; `inline`, the text beside it: a contact, a
  speaker beside the talk's text, a quote's author (an `Avatar` in a `Quote`'s `#author`
  template, which then has no dash).
- Who the picture is, for a screen reader: its `name`, read once, as text. A picture alone (a
  row of faces) is named by its `alt`, or is decoration with `alt=""`; with neither, the
  picture lint warns, `[arao] picture: …` (below).
- Its sizes are `em` of the text around it; one Avatar of another size is `--ar-avatar-size` in
  its `style` (`Avatar(style="--ar-avatar-size: 6em")`).

Every prop and token: [Avatar](../reference/components.md#avatar),
[Avatar tokens](../reference/theme-tokens.md#avatar).

## A QR code

A link to scan, for the slides, a survey or a repository: a `Qr`, its `value` what it says. It
is a block like any other, and the slide's layout places it: on a closing slide, beside the words,
`split` with the code in its second side, as wide as it is (`layout-columns="1fr auto"`).

<!-- example:qr -->

```vue
<template lang="pug">
Deck
  Slide(layout="split" layout-columns="1fr auto")
    .middle
      h1 Thank you
      p Scan for the slides, the code and the links
      p.muted rubasace.github.io/araojs
    .middle
      Qr(value="https://rubasace.github.io/araojs/" style="--ar-qr-size: 15em")
</template>
```

<!-- /example -->

![The QR code example](../assets/shots/qr.png)

- **Dark on light, on whatever is behind it.** Its colours follow what is painted behind it, not
  only the theme: on a light slide or section it has no tile, the code sits on it in its text
  colour. On anything darker (a dark theme, a dark section's colour or gradient) or anything no
  single colour describes (a picture), it draws a light tile, the lighter of the theme's two
  colours, and the darker as its ink: a camera reads dark on light. `Qr.elevated` puts it on a
  card's surface, raised.
- **Over a picture, raise it on a tile of its own.** On a `Background` picture it draws its light
  tile; for a raised white one, `Qr.elevated(style="--ar-qr-bg-color: #fff")`, dark on light in
  every theme. A tile of your own that lets the picture through (none, or a see-through colour)
  cannot be measured, and the QR lint says so.
- **A logo** in its middle: `logo="logo.svg"` (a file of the images folder, or a URL), or a
  `#logo` template (an `Icon`). It sits on a plate, every module near it left out whole, and the
  error correction goes up to pay for it.
- **Its look is tokens**: its size (`--ar-qr-size`, `9em` of the text around it), its colours,
  its quiet zone, the shapes of its modules and eyes, its logo's plate. A theme or the deck's CSS
  sets them for every code, a `style` for one. `module`, `eye-outer` and `eye-inner` are props
  too, but only defaults: a token set anywhere wins. A look is a block of tokens to paste, not a
  class: [Looks to paste](../reference/theme-tokens.md#looks-to-paste).
- **It is checked.** A code a camera may not read (too little contrast, measured as painted on
  what is behind it, a quiet zone under 4 modules, modules too small on the canvas, a logo plate
  larger than the error correction pays for, which it draws smaller, a value too long) is a QR
  warning: `[arao] qr: …` in the console in development, again whenever it or a token round it
  changes, listed at the end of `arao export`, which `--strict-layout` makes fail; the skill's
  `check-deck` decodes every code as drawn, at every step where it looks different.
- **A deck without one never fetches its code**: the encoder and the drawing are a chunk of their
  own, fetched when a deck that has a QR starts, and the export waits for it.

Every prop: [Qr](../reference/components.md#qr); every token: [Qr tokens](../reference/theme-tokens.md#qr).

## Timelines and processes

<!-- example:timeline -->

```vue
<template lang="pug">
Deck
  Slide
    h2 From idea to launch
    .stack.gap-lg
      Timeline(direction="horizontal" current="2")
        TimelineItem(label="Q1") Twelve customer interviews
        TimelineItem(label="Q2") A private beta
        TimelineItem(label="Q3") The public beta
        TimelineItem(label="Q4") General availability
      Process(v-step="2" current="2")
        ProcessStep(title="Discover") Who needs it
        ProcessStep(title="Define") One problem worth solving
        ProcessStep(title="Build") The smallest fix
        ProcessStep(title="Measure") Then decide
</template>
```

<!-- /example -->

![The timeline example, at its last step](../assets/shots/timeline.png)

A sequence is a list of steps: a roadmap, a migration plan, how a request flows, how we got here,
a method in four steps. A `Timeline` holds a `TimelineItem` per milestone, a `Process` a
`ProcessStep` per step, and draws the rest: the line and the dots of a timeline, the chevrons of a
process and the numbers in them.

| Write | What it draws |
|---|---|
| `Timeline` | milestones down the block: a dot beside each item's label, a line from dot to dot, the text from the start. In a centred block (`Slide(align="center")`, a `.center` block) the list is centred, its text still from the start |
| `Timeline(direction="horizontal")` | milestones across the block: a column per item, the dots on one line, each label and text centred under its dot |
| `Process` | the steps across the block: a band of chevrons, the step's number in each (`01`, `02`), a little darker at its start and lighter at its point, a narrow gap between two; its title and text centred under it |

A `TimelineItem`'s label is its `label` prop (a date, a quarter), bold on a line of its own; its
text is its default slot, a size down. A `ProcessStep`'s title is its `title` prop (a word or
two), the same way. A process has one look, the chevrons; a theme or a deck tunes it through its tokens (its colour, the shade along each
chevron, the gap between two).

Each item is `done`, `current` or `upcoming`, or has no state. Where the list stands is its
`current`, in one of four ways:

| `current` | Write | The current item |
|---|---|---|
| automatic | `v-step` on the items, no `current` | the last item revealed; those before it done |
| advancing | `advance` on the list | one further at each step of the slide, every item shown from the start; those before it done, those after it upcoming. The list takes a step per item, after the steps of what comes before it |
| fixed | `current="2"` | the second, at every step; those before it done, those after it upcoming |
| bound | `Slide(v-slot="{ step }")`, then `:current="…"`, an expression of `step` | the place the expression gives, at each step of the slide |

`:current="false"` draws none current and what shows done. An item's own `state`
(`TimelineItem(state="done")`) wins over the list's `advance` and `current`, which win over the
automatic one.

| State | Its look |
|---|---|
| `current` | the item the story is at: a timeline's dot ringed, a pointer under a process's chevron; its label in the accent |
| `done` | done: its marker in the accent (a timeline's line up to it too) |
| `upcoming` | still to come: a timeline's dot hollow, a process's chevron faint, its text muted |
| (none, in a list with no state) | every marker in the accent (a timeline's on a faint line) |

```pug
//- one milestone current, revealed one item per step: automatic
Timeline
  TimelineItem(label="Q1 · Discovery") Twelve customer interviews
  TimelineItem(label="Q2 · Private beta" v-step="2") Three design partners
  TimelineItem(label="Q3 · General availability" v-step="3") SLA, SSO and audit logs

//- a method, every step on the slide, the current one a step further at each step
//- of the slide (four steps, one per ProcessStep: nothing before it has one); the
//- line under it is step 5
Slide
  h2 Where we are
  .stack
    Process(advance)
      ProcessStep(v-for="s in steps" :key="s.name" :title="s.name")
        p {{ s.what }}
    p(v-step="5") Then we start again
```

- **Automatic or advancing.** In automatic mode the items still to come are hidden by their
  `v-step`, so the upcoming look never shows: what shows is done, and the last of it current. To
  show the whole sequence from the start with the steps still to come faint, write `advance` on
  the list and leave the items without `v-step`. Either way it is worked out in each drawing of
  the slide: the audience's, the presenter view's slide and its preview, every page of the export
  (a page per step).
- **An advancing list takes the next steps.** One per item, in the order the slide is written, as
  a run of [`v-step`](steps.md)s goes on: what comes before it takes its steps first (a
  `v-step`, a `Snippet`'s highlights, another advancing list), then the list, from the step after
  the highest of them. After a `p(v-step="2")`, a list's first item is current at step 3; two
  advancing lists on a slide play one after the other. What comes after it keeps the step its
  `v-step` says: a `p(v-step="5")` after a list of four that starts the slide is its fifth step,
  every item done by then. A `v-step` on the list, or on a block around it, shows the list at
  that step without moving its items' steps. To pin where it starts, whatever comes before it,
  put it in a [`v-step-from`](steps.md#reusable-steps-v-step-from) block, or write it on the
  list:

  ```pug
  Slide
    h2 This year
    p One release a quarter
    //- step 1: the line above, no quarter current yet; Q1 current at step 2, Q4 at step 5
    Timeline(direction="horizontal" advance v-step-from="2")
      TimelineItem(label="Q1") Interviews
      TimelineItem(label="Q2") A private beta
      TimelineItem(label="Q3") The public beta
      TimelineItem(label="Q4") General availability
  ```
- **Bound.** `current` bound to the slide's `step` follows it as the expression says, for what
  `advance` does not do (`:current="step - 1"`: none current at the slide's first step). It adds
  no step to the slide: the slide's steps come from what else is on it (with nothing else,
  `step` stays at 1 and the next key goes to the next slide). The slot's `step` is the slide's
  own: inside a `v-step-from="n"` block, the block's step is `step - n + 1`. With both `advance`
  and `current` on one list, `advance` wins, and a warning says so in development.
- **Steps.** A timeline's line to the last item shown is drawn when one after it shows, so the
  line never runs to an empty place; revealed out of order, the line to an item still hidden
  waits for it too. A process's chevron comes with its step: with a plain `v-step` the hidden steps
  keep their columns, and the band grows into them; with `v-step.collapse` the shown steps take
  the middle of the block, wider as they come.
- **How many.** A vertical timeline takes 3 to 6 items with a label and a line of text under the
  title; 7 fit with `Slide(fit)` (at about 90 %). Across the slide, a horizontal timeline or a
  process takes 3 to 6 items, 7 short ones at most (a column is then about 200 px wide: a label
  of a word or two, a text of a few words; a word longer than its column breaks). In a side of
  `split`, write a vertical timeline, or a process of 3 or 4 short steps. The columns are always
  of equal width, at most 8 `em` of the list's text: two or three steps sit together in the
  middle of the block rather than spread across it. A text that wraps makes its column taller,
  never wider.
- **Direction.** A horizontal timeline and a process run left to right: their columns, lines and
  arrows, whatever the page's `dir` (Arao has no right-to-left mode).
- **Where.** In the body, a side of `split` (the list itself can be the side: its layout is its
  own, and split's divider still goes beside it), a block of `.cols`, a card, a zone, a
  `section` slide, drawn there as on any slide, the accent there the section's second one
  ([The second accent](../reference/theme-tokens.md#the-second-accent)): where their muted colour
  does not read on its background, set their colours for `.layout-section` (or give the slide a
  `layout-bg-color`). They are not raised: a
  sequence is a line or a band on the slide, not a surface; put it in a card to raise it.
- **Sizes and look.** Every size is in `em` of the list's text: `.text-sm` or `.text-lg` on the
  list make the whole of it smaller or larger, and `Slide(fit)` and the scales shrink it with the
  rest of the body. The look is the theme's, `--ar-timeline-*` and `--ar-process-*`, a colour, an
  opacity and a weight per state among them
  ([Theme tokens](../reference/theme-tokens.md#timelines-and-processes)); set them on the list or
  on one item to change it (`Timeline(style="--ar-timeline-dot-size: .8em")`,
  `Process(style="--ar-process-chevron-shade: none")` for flat chevrons,
  `Process(style="--ar-process-done-opacity: .6")` to dim the steps done).
- **Corners.** None to set: a timeline's dots are round (the pill step, as a badge's dot; square
  in `terminal`), a process's chevrons are their points.
- **Under it.** The list has no margin of its own: in a `.stack` the stack's gap sets it apart
  from the next block; straight in the body, give the block after it room (`.stack` around both,
  or a margin).
- **What a screen reader reads.** The list, as an ordered one, and each item's words, as written.
  A process's numbers are the list's own count (`Process(start="4")` starts at 4, `reversed`
  counts down), and they are read before the step's title (a chevron's `01` is read as 1, where
  the browser supports alternative text for generated content). The dots, the lines, the chevrons
  and the pointer are drawn: nothing to read. The current item has `aria-current="step"`, which a
  screen reader announces; the other states are drawn, not said: say them in the words when they
  matter (`Q2 · now`).

Every prop: [Timeline](../reference/components.md#timeline),
[Process](../reference/components.md#process); the tokens:
[Timelines and processes](../reference/theme-tokens.md#timelines-and-processes).

### A kicker above the title

A kicker is a short line above a title that says where the talk is: a part, a category, a step.
Written right before the slide's title, a `p.kicker` is part of the header, and the title
still names the slide ([Kicker](slides-and-layouts.md#kicker)); anywhere else, above a block's,
a side's or an option's `h3`, it looks the same (a side of `split` and a `CompareOption` still
take the `h3` after it as their heading).

<!-- example:kicker -->

```vue
<template lang="pug">
Deck
  Slide(layout="grid" layout-align="start")
    p.kicker Part 2 · Architecture
    h2 Say where the talk is
    div
      p.kicker.kicker-plain: Badge(tone="accent") Step 1
      h3 Ingest
      p Every event lands in one queue
    div
      p.kicker.kicker-plain: Badge(tone="accent") Step 2
      h3 Enrich
      p Each event gets its customer
    div
      p.kicker.kicker-plain: Badge(tone="accent") Step 3
      h3 Serve
      p One API answers them all
</template>
```

<!-- /example -->

![The kicker example: one in the header, above the title, a line before its words, and one above each block's heading, a badge in a plain kicker](../assets/shots/kicker.png)

| Class | Look |
|---|---|
| `kicker` | a label: small, bold, spaced out, in capitals and in the accent (on a `section`, its second one: [The second accent](../reference/theme-tokens.md#the-second-accent)). A short rule before its words, in its text's colour, unless the theme (`--ar-kicker-look`) or a class says another look |
| `kicker-line` | on a kicker: the line look, a short rule before its words, whatever the theme says |
| `kicker-plain` | on a kicker: its words alone, no line |

- A badge in a kicker (`p.kicker.kicker-plain: Badge(tone="success") Shipped`: a pill above a
  title is a badge in a plain kicker) is drawn at the kicker's size, not a size smaller as in other text, in its own tone and
  style.
- Its size is in `em`, of the text around it (`.72em`: the slide's text in the header), so it
  shrinks with the body under `Slide(fit)` and the scales, and stays whole in the header.
- In the header, its words are aligned as the title's: where the slide's `align` puts them, else
  where a theme's `--ar-title-align` puts the titles, else as the slide's text.
- Its look is `!important`, as the other marks', but weighs less than them: `p.kicker.muted`,
  `.accent` and `.text-*` on it win, and its line follows its text's colour
  (`p.kicker.muted` is muted, rule and all). A theme changes it through its tokens
  (`--ar-kicker-*`: [Theme tokens](../reference/theme-tokens.md#kicker); its size, case, tracking
  and weight from `--ar-label-*`, which a table's header and a `CompareOption`'s `h4` read too): muted
  instead of the accent, its own case, the other look for every kicker (`--ar-kicker-look: plain`).
- It is one line: one that wraps gets a layout warning, as a badge does
  ([When it fits, but wraps or misaligns](#when-it-fits-but-wraps-or-misaligns)).
- Its contrast: it is the accent on the page (on a `section`, the second accent on the section's
  background). At its default size, 30 px and bold with the slide's text around it (the
  header, a body at full size), it is large text, for which 3:1 is enough; smaller (`Slide(fit)`,
  the scales, a smaller text around it) it needs 4.5:1: where the theme's accent is lighter than
  that, use `.muted` or a darker `--ar-kicker-color`.
- Write its words in their normal case: the capitals are its style's, and a screen reader reads
  the words. The line is drawn and says nothing; a badge's words are text.
- In a `.stack` or a `.row`, their gap stands instead of the kicker's own.

## When it does not fit

The canvas has a fixed size, so too much on a slide does not scroll: it is cut off at the bottom,
hidden under the footer, or pushed past the side. Arao measures what each slide shows, on the
1920x1080 canvas (whatever the size of the window), and says what overflows:

- **In development** (`npm run dev`), a console warning for the slide on screen, a moment after it
  settles, at each step you show: the deck, the slide's number and title, its step, what overflows
  and by how many px, and how to fix it.

  ```
  [arao] overflow: deck "mytalk", slide 7 "Twelve pillars", step 3 of 4: the body overflows by
  46px at the bottom, under the footer. To fit it: Slide(fit) (shrinks the body just enough),
  Slide(scale="80") (any percentage), a .scale-90, .scale-80 or .scale-70 class on a block, or
  fewer blocks.
  ```

  Once per slide and step: the same overflow is not said again; a different one (after an edit)
  is.
- **In `arao export`**, every page (every step, or with `--per-slide` each slide at its last
  step) is measured as it is printed, and the slides that overflow are listed at the end of the
  run, with the same words. A warning: the PDF is written and the exit code stays 0, unless
  `--strict` ([CLI](../reference/cli.md#arao-export)).
- The Arao skill's headless check (its `check-deck` script) walks every step and reports the same
  warnings. It reads them from the dev server's page: run it against `npm run dev`, not against a
  production build, which says nothing (below).

What is measured: the slide's header, body and zones against the space they have (the body, under
the title, above the footer's band), each block of a layout (a side of `split`, a block of `grid`,
a paragraph too wide) against its own box, and whatever clips (the columns of `.cols`) against its
own. What is meant to reach past its box is not: a `Background`, an element positioned absolutely
(a decoration placed by hand), the inside of an `Img`, a `Snippet` or an `Icon`, a step not shown
yet, and anything marked `data-ar-bleed` (a picture you pull out to the slide's edge with negative
margins):

```pug
Img(file="skyline.jpg" data-ar-bleed style="margin: 0 calc(-1 * var(--ar-pad-x))")
```

A component's ornament, drawn out of its lines by design (a `Quote`'s hanging mark, its
watermark), counts only where it is cut off: past the slide's edge, or past a box around it that
clips, one finding for each component cut. Its warning says to give it room (move the component
in from the edge) or make it smaller; it is overflow, so `--strict` fails on it.

Text counts as tall as its lines, not as its font's box, and so does what a word in it paints (a
`span.highlight`'s marker, an inline `code`'s fill): in a font whose box is taller than its line
(meridian's), a word marked on the body's first line reaches a little above the body, and that is
no overflow. Its own padding and border count. Inside something drawn turned, scaled or moved (a
`transform`, `rotate`, `scale` or `translate` of the deck's) or zoomed, between it and the body,
text counts by its box instead: a word turned on its side is as tall as it is long.

In a production build (the site you host, `npm run build`) nothing is measured: only `Slide(fit)`
works there, on the slides that have it.

The fix the warning gives follows where it overflows. Past the bottom or the right, the content is
too much for the slide: fit it, scale it, or cut. Past the top or the left alone, it was put there
(a negative margin, a transform): shrinking does not bring it back, and the warning says to mark it
(`position: absolute`, `data-ar-bleed`) if it is meant to reach out, or to move it back in.
(Centred content too wide spills on both sides: that is too much, like the bottom and the right.)

The fixes, from the least to the most:

- **`Slide(fit)`**: the body shrinks just enough to fit, everything in it by the same factor: its
  text and what is in `em` (a list's gaps), the headings sized from the title's tokens (an `h2`
  in the body, a side of `split`'s heading), the gaps of the placement classes and of the layouts,
  an `Agenda`, a `Quote`, a `Statement`, a layout's own sizes (a `grid`'s pictures, a size given
  as a parameter too), an `Icon` given a size in px. The layout reflows, nothing is
  stretched. Down to 60% of its size: past that it stays at 60% and the warning says so (split the
  slide). It fits what spills at the bottom and on the right, and only as far as shrinking helps:
  a size you write in px yourself (a block `style="width: 2200px"`) or a transform does not
  shrink, so for it the body stays whole and the warning says that `fit` cannot shrink it. It is
  measured again whenever the content, the step, the theme or the window changes, and in the
  export before each page is taken. A slide without `fit` is never resized. With
  `v-step.collapse` each step is fitted as it shows, so the text gets smaller as steps add to it;
  `v-step` keeps the space of what is still to come, and the text the same size at every step.
- **`Slide(scale="80")`**: the body at a percentage of its size, any you choose (`scale="120"`
  enlarges it), when you would rather choose the size. It sizes what `fit` shrinks, by its own
  factor; a scale is no fit, so what still does not fit at it is still a warning, and with `fit`
  on the same slide the scaled body shrinks further when it must. On one block (a side of
  `split`, a card), a fixed step down: `.scale-90`, `.scale-80`, `.scale-70`.
- **Fewer blocks**, less text, or two slides.

```pug
Slide(fit)
  h2 Everything we shipped this year
  ul
    li(v-for="item in shipped") {{ item }}

Slide(layout="split")
  h2 Before and after
  div.scale-80
    ul
      li …
  div
    p …
```

How the rest follows the text: inside what they shrink, `fit` and the scales declare the theme's
size tokens again at their factor (`--ar-title`, `--ar-gap-sm`, `-md`, `-lg`, `--ar-text-base`),
so whatever reads them there shrinks too, the CSS of your own layouts and components included; the
library's layouts and components draw their other sizes (a size worked out on the slide, an
`Icon`'s px) at the same factor. What does not follow is a size in px written by hand, in a style
or in your own CSS (write it in `em`, or from those tokens, and it does), a token you set on the
very block that has the scale (taken as you gave it), and a `Snippet`, which fits itself to the
room it is given. A layout of your own that works a size out from the tokens on the slide
(`.layout-x { --x-size: calc(var(--ar-title) * .8) }`) has it at full size, as the slide has
them: work it out on the body instead (`.layout-x > .ar-body { … }`), and it follows. A scale
inside another shrinks everything by both (the text by every scale around it, the rest by two
levels of them). Sizes in `em` given to a layout or to those tokens are worked out on the slide,
in the slide's text ([Theme tokens](../reference/theme-tokens.md#spacing-and-shape)). A scale
set on an element that a layout or a component sizes itself (a block of `grid`'s `p`, an
`Agenda`) sets its size from the one it inherits: put it on a block around it, or on the slide.
On a slide, `fit` and the scales set the body's font-size from the slide's: a font-size a layout
of your own sets on `.ar-body` gives way to them. A layout that wants another text size sets it on
the slide (`.layout-x { font-size: 1.1em }`): the body inherits it, and `fit` and the scales start
from it.
A `grid` makes its blocks smaller by itself as they grow in number (pictures, padding, gap and
text step down from 9, 11, 12 and 16 blocks), so that up to 20 fit with a title and a one-line
description each.

## When it fits, but wraps or misaligns

Some layout goes wrong while everything still fits: a title that breaks onto a third line, a
badge that drops a word onto a second, a line that fits by two pixels in Chromium and wraps in
Safari, cards side by side where one ends higher than the others. Next to the overflow check,
Arao lints the layout of what each slide shows and warns about these, in the same places: a
console warning in development, `[arao] layout: …`, once per slide and step; a list at the end
of `arao export`; the skill's `check-deck` script. They are warnings to read, not errors: look
at the slide, then fix it or mark what is meant. A modifier written where it draws nothing (a
rule on what is no surface), or a keyword token set to a word it does not take, is said on a
channel of its own, `[arao] modifier: …` (below), and
so is a picture that says nothing about who it is, `[arao] picture: …` (below).

```
[arao] layout: deck "mytalk", slide 4 "Why we moved our whole platform to one runtime", the title
wraps onto 3 lines (2 allowed: a title; data-ar-title-lines changes it). Fix the slide (shorter
text, more room, a smaller size), or, if it is meant, mark it data-ar-wrap-ok.
```

What it finds:

| Finding | What it means | The usual fix |
|---|---|---|
| `wraps onto N lines (M allowed: data-ar-nowrap)` | an element marked to stay on one line (`data-ar-nowrap`) or on at most N (`data-ar-lines="N"`) takes more | shorter text, more room for it |
| `the title wraps onto N lines (2 allowed: …)` | the slide's title (its `h1` or `h2`) takes more than two lines | a shorter title, a subtitle (`h3`) for the rest |
| `fills its line to within Npx of its box: … (fragile)` | the last line of a text has less than 4px (or 1% of its box's width) left: another font, another browser, or one more letter puts a word on a new line | a little more room, or a few letters less |
| `stretches its children to one height, but child N … ends Npx above the row's bottom` (or starts below its top) | blocks side by side that the layout stretches to one height (`.cols-*`, `.cols`, a grid, a flex row with its default `align-items`) and that show their box (a background, a border, a shadow: cards) do not line up: one ends higher or starts lower than the row, usually by a margin of its own (or a transform) | remove the margin, or give the same one to all of them |

Mark what must not wrap, or what may:

| Attribute | On | Effect |
|---|---|---|
| `data-ar-nowrap` | any element | it must stay on one line: a warning when it takes more |
| `data-ar-lines="N"` | any element, a heading | it may take N lines, no more (on the title: its own limit; on a badge or a kicker, kept on one line otherwise, N) |
| `data-ar-title-lines="N"` | a slide, a wrapper, the deck | the titles inside may take N lines (default 2) |
| `data-ar-wrap-ok` | an element, a slide, the deck | what wraps, nearly wraps or misaligns in it is meant: no layout warning for it |

A `Badge` and a kicker (`.kicker`) are checked as if marked `data-ar-nowrap`: a label or a
kicker on two lines is a warning. `data-ar-lines="N"` on one of them wins: a kicker meant for two
lines says so, `p.kicker(data-ar-lines="2")`.

```pug
span.tag(data-ar-nowrap) In production
Slide(data-ar-title-lines="3")
  h2 A question long enough to take three lines, on purpose
p.lede(data-ar-wrap-ok) A sentence that may end tightly, wherever it ends
```

A modifier's class where it draws nothing, or a keyword token set to a word it does not take,
is a warning of its own, `[arao] modifier: …`, in the same places (`modifier warnings` at the
end of the export), each finding with what to do.
`data-ar-wrap-ok` does not silence it (it is about wrapping), and it is looked for everywhere a
class can be written, a `Snippet` or a picture included:

| Finding | What it means | The usual fix |
|---|---|---|
| `has rule-top, a rule, which is drawn on a surface only (…): here nothing is drawn` | a rule class (`rule`, `rule-start`, `rule-end`, `rule-top`, `rule-bottom`) on what is no surface (a `Stat`, a paragraph, a plain `div`, a kicker, a list item, a cell, a badge, a `Snippet`, a `CompareOption`, `.elevated` or not): a rule is drawn on a card, a `StatCard`, a `Callout`, a table or an `.elevated` block only | put it on the surface around it (a `Stat`'s on its `StatCard`), or drop it |
| `has rule-info, the colour of a rule, but no rule` (or `highlight-info`, … of a highlight) | a modifier's tone class alone: it names a colour, and draws nothing | add the modifier (`.rule` or a side; `.highlight`), or drop the colour |
| `has --ar-quote-mark-place: middle, none of the words it takes (inline, hang, above, behind): it is drawn inline, its default` | a keyword token (a `Quote`'s look) set to a word it does not take, wherever it is set (a theme, `:root`, a slide, the element) and whenever (a class added later): its component draws its default | write one of the words it lists, or drop it |

`arao export --strict-layout` fails on these as on the layout warnings.

A picture that says nothing about who it is, an `Avatar` with no `name` and no `alt` (or an
`alt` of blanks alone), is a warning of its own too, `[arao] picture: …`, in the same places
(`picture warnings` at the end of the export), once per slide with how many there are: a screen
reader passes it by, as decoration. Give it `alt="…"`, who it is, or `alt=""` where it is
decoration. `data-ar-wrap-ok` does not silence it, and `--strict-layout` fails on it.

A QR code a camera may not read is a warning of its own too, `[arao] qr: …` (`QR warnings` at the
end of the export), each finding naming the token to change: too little contrast on its tile (as
painted, on what is behind it), drawn light on dark, a tile a picture shows through (its contrast
cannot be measured), a quiet zone under 4 modules, modules under 4px on the canvas, dots under
6px a module, bar-shaped eyes, a logo plate asked for larger than the error correction pays for
(drawn smaller), a value too long ([A QR code](#a-qr-code)). `data-ar-wrap-ok` does not silence it, and `--strict-layout` fails on it.

What is not linted: text that cannot wrap (`white-space: nowrap`, `pre`: it overflows instead,
and the overflow check says so), the inside of a `Snippet` or an `Img`, a table's cells (a table
shares its width out among its columns by what they hold), a single line exactly as wide as its
box (a box sized to its text, not a text that nearly fills its box), blocks that show no box of
their own (side by side, their heights are invisible), and what is not shown (a step not reached
yet, hidden elements). The tight-fit finding depends on the fonts and the browser: the skill's
`check-deck` script can repeat its walk in every theme of the deck and in WebKit (Safari's engine)
to see what differs.
