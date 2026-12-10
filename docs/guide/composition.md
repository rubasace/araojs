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
  Slide(layout="grid" cards="color-mix(in srgb, var(--ar-fg) 6%, var(--ar-bg))" icon-size="88px")
    h2 Five pillars
    div(v-for="(p, i) in pillars" :key="p.icon" v-step="i + 1")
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

`grid` balances its rows by the number of blocks: 5 are 3 + 2, the last row centred.

| The slide is | Its layout |
|---|---|
| two sides, side by side (text and code, pros and cons) | `split`; uneven: `columns="2fr 1fr"` |
| options to choose between, side by side (build or buy, A, B or C), one recommended; a before and an after | `compare`; the pick said in it (a `.card.accent` option, a `span.badge.accent` over its name), `marker="'vs'"` (`'→'` for before and after), `look="columns"`, `align="start"` |
| blocks in rows: features, pillars, a team, logos, cards | `grid`; `columns`, `rows`, `cards`, `icon-size`, `align`, `text-size` |
| columns of text | `Slide.top(layout="grid" align="start" text-size="1em")` |
| a picture beside the text | `image-left`, `image-right` |
| a picture and its caption | `caption` |
| text over a picture | `overlay` |
| a quote; one phrase or figure | `quote`; `statement` ([Key figures](#key-figures)) |
| one thing in the middle | `Slide.center`, or `statement` |

## Key figures

A figure a talk lives on ("98.6 % uptime", "−42 % p95 latency", "€1.2M saved") is a `Stat`: the
number set big, what it is under it, how it changed, in a colour that says better or worse, and
where it comes from.

<!-- example:stat -->

```vue
<template lang="pug">
Deck
  Slide.middle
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
| one figure or phrase, and a line under it | `statement`: the figure is the slide's title (`h2 90 %`), the line a `p` after it |
| one figure, with its label, its change or its source | `Slide.center` and one `Stat`; larger: `.text-lg` on it, and `--ar-stat-size` in its `style` for the figure alone |
| two to four figures side by side | a `Stat` each, in `.cols` or `.cols-3`: they share their rows, the figures on one line, the labels on another, then the deltas and the captions; `Slide.middle` when they are all the slide says |
| figures on cards | a `StatCard` each, in `.cols-3`: a `.card` with a `Stat` in it, its classes the card's (`StatCard.elevated.rule-left`) |
| figures beside the text that explains them | `split`, a `.stack` of `Stat`s as one side |
| figures as blocks, each with its icon | `grid`, a `div` per figure: its `Icon`, then its `Stat` |

- The delta's sign is its trend (`+12%` up, `−42 ms` down), and its colour follows from `good`,
  which way is better: up by default, `good="down"` for a latency, a cost, an error rate,
  `good="none"` for neither. A flat change is `trend="flat"`, in the muted colour.
- A Stat never draws a box: the figure on the slide, `.rule-top` (or another side) a line along
  that side in the accent; on a card, a `StatCard` (`outlined`, `accent`, `elevated`, `rule-top`
  on it are the card's). Where the delta goes is a class too: under the label by default,
  `delta-inline`, `delta-sup` or `delta-pill` beside the figure, on its line. One look for every
  figure of a slide.
- It is sized in `em`, as one piece: `Slide.fit` and the scales shrink it with the rest, and a
  `.text-*` class on it, or on the columns around several, makes it smaller or larger. Four
  `StatCard`s in a row: `.cols-4.text-sm`.
- A `StatCard`'s corners are a card's, the theme's large radius step; inside a card or a
  `Callout`, the corners left inside it, so that they run alike with the card's
  ([Corners](themes.md#corners)).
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
| Cards | `card`; on it, `flat` (the default), `outlined`, and `accent` with any of them ([Cards and badges](#cards-and-badges)) |
| Badges | `badge`; on it, a tone (`neutral`, the default, `accent`, `success`, `warning`, `danger`), a style (soft by default, `solid`, `outlined`), `dot`; `pin` (first in a card: on its edge), `pin-start`, `pin-center`, `pin-end`, `pin-top`, `pin-bottom` |
| Elevation and rules | `elevated` on a card, a table or a `Callout`; `rule-top`, `rule-right`, `rule-bottom`, `rule-left` on those and a `Stat`; with its own look ([Utility classes](../reference/components.md#utility-classes)) |
| Spacing | `gap-sm`, `gap`, `gap-lg` |
| Timelines | `timeline` on a list, `horizontal` on it; `current`, `done`, `upcoming` on an item ([Timelines and processes](#timelines-and-processes)) |
| Processes | `process` on an `ol`; on it, `circles` (the default), `chevrons`, `connected`; the same states on a step |
| Size | `grow`, `text-sm`, `text-lg`, `text-xl` |
| Colour and marks | `accent`, `muted`, `highlight`, `upper`, `visually-hidden` (read by a screen reader, not seen) |
| Tables | on a `table`: `lined`, `striped`, `boxed`, `minimal`, `compact`, `elevated`, `num`, `highlight-1` … `highlight-6`; on a row or a cell: `highlight`, `num`, `yes`, `no`, `partial` ([Tables](slides-and-layouts.md#tables)) |
| Pros and cons | `pros`, `cons` (on a `ul`: a check, a cross before each item; a heading or an `aria-label` says which) |
| Kicker | `kicker`, and on it `line`; a pill is a badge in it ([below](#a-kicker-above-the-title)) |

Each one, and the classes of a `Slide` itself (`top`, `middle`, `center`, `bottom`,
`no-footer`, `with-footer`): [Utility classes](../reference/components.md#utility-classes).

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
  (`--ar-accent`, `--ar-muted`,
  `--ar-text-small`/`-large`/`-xlarge`, `--ar-highlight`), not by overriding the classes.
- The names are short and common, and apply to any element inside a slide: a class of the same
  name from somewhere else (`.row` or `.stack` of Bootstrap or daisyUI, Tailwind's `text-*`,
  Pygments' `.highlight` around code pasted as HTML) gets their style there too. An accepted
  trade-off, for names an author can type and an agent can guess; outside the slides (the
  presenter view, the list of decks) nothing is touched. `.card` and `.badge` are Bootstrap's
  and daisyUI's names too, and collide harder: a card's box (its padding, edge, fill, corners and
  shadow) and a badge's size and fill are `!important`, so one of their components set inside a
  slide takes Arao's look over its own, and only a rule of the deck's that is `!important` and
  more specific gives it back.

## Cards and badges

<!-- example:cards -->

```vue
<template lang="pug">
Deck
  Slide
    h2 Plans #[span.badge Billed yearly]
    .cols-3
      .card(v-for="(p, i) in plans" :key="p.name" :class="p.look" v-step="i + 1")
        span.badge.accent(v-if="p.look === 'accent'") Recommended
        h3 {{ p.name }}
        p #[span.text-xl {{ p.price }}] #[br] #[span.text-sm.muted {{ p.per }}]
        ul.text-sm
          li(v-for="f in p.features" :key="f") {{ f }}
</template>

<script setup>
const plans = [
  { name: 'Starter', look: '', price: '$0', per: 'forever', features: ['One deck', 'PDF export'] },
  { name: 'Team', look: 'accent', price: '$12', per: 'a seat, a month', features: ['Every deck', 'A theme of your own'] },
  { name: 'Enterprise', look: 'outlined', price: 'Custom', per: 'a yearly contract', features: ['Single sign-on', 'Support'] },
]
</script>
```

<!-- /example -->

![The cards example, at its last step](../assets/shots/cards.png)

A **card** is a surface for one block: a feature, a plan, a person, a figure. Write it as a
`div.card` where a block goes: straight in columns (`.cols`, `.cols-3`, where the cards of a row
are as tall as each other), in a `.stack` or a `.row`, as a side of `split`, as a block of `grid`,
in a zone. Its content is a column (`.grow` on a child fills the rest, `.middle` or `.bottom` on
the card places it), and its first heading straight in it (after a badge or an icon) is the
card's own: bold, a size up from its text, in its text colour, whatever its tag. An `Icon` first
in it is in the accent (give it a `size`); an icon beside its text is a `.row` inside it, or the
card itself is one, `.card.row`, and then the card's heading is the first in the text beside the
icon. A heading further in (in columns inside the card, in a card inside it) keeps its own look.

| On a card | Its look |
|---|---|
| (none), `.flat` | a faint fill of its text colour, no edge: the default |
| `.outlined` | an edge, no fill |
| `.elevated` | with either, or alone: raised, a shadow under it, its fill, its edge and its corners as without it; in the theme's own colours (its text, its muted text, its accents) wherever it is |
| `.accent` | with any of them: the one that stands out (the recommended plan), an edge and its heading in the accent, and on a flat card a fill of it |
| `.rule-top` (or another side) | with any of them: a rule along that side in the card's accent, inside its rounded corners |

A **badge** is a label on a pill: a word or two (New, Beta, Recommended, a status) in
`span.badge`, inline in a heading, in text or in a table's cell, or straight in a card, above its
heading. It is set smaller than the text around it, and bold. First in a card, `.pin` sets it on
the card's edge, raised and opaque, the "Most popular" tab (below): the card keeps half the
badge's height of room at that edge.

| On a badge | Its look |
|---|---|
| (none), `.neutral` | its tone, its text colour: the default (with `.muted`, a quieter one) |
| `.accent`, `.success`, `.warning`, `.danger` | its tone: the accent, a status colour |
| (none) | its style, soft: its words in its tone on a tint of it |
| `.solid` | on its tone, its words the slide's background |
| `.outlined` | an edge and its words in its tone, no fill |
| `.dot` | a status dot before its words |
| `.pin` | first in a card: on its edge, where the theme says (the middle of its top edge by default) |
| `.pin-start`, `.pin-center`, `.pin-end`, `.pin-top`, `.pin-bottom` | on a pinned badge: at the start of the edge, its middle, its end; on the top edge, the bottom one |

```pug
//- a person: an icon beside the text, the card a row
.card.elevated.row
  Icon.accent(name="lucide:users" size="96")
  .grow
    h3 Ana Ruiz #[span.badge.outlined.accent Lead]
    p.muted Platform lead

//- a status in a table's cell
td: span.badge.success.dot Shipped

//- the plan to pick, its badge on the card's top edge
.card.accent
  span.badge.accent.pin Most popular
  h3 Team
```

- Every look is a token, `--ar-card-*` and `--ar-badge-*`
  ([Theme tokens](../reference/theme-tokens.md#cards-and-badges)), so each theme restyles them. A
  card's padding and a badge's sizes are in `em`: `Slide.fit` and the scales shrink them with the
  text. A card's edge, corners and shadow are the theme's lengths (px, as a table's rules are), and
  stay as they are when the text shrinks. `flat` and `neutral` name the default look, so that a
  deck can ask for it whatever the default becomes.
- Corners follow the theme's radius (`--ar-radius`): a card's are its large step, and a badge is
  round ([Corners](themes.md#corners)). What is rounded inside a card (a `StatCard`, a
  `Callout`, a boxed, striped or elevated table, another card) takes the corners left inside it,
  the card's less its padding, never less than half the card's, so that the inner corners run
  alike with the card's; a card inside a `Callout` or a compare panel does the same, and a badge
  stays round anywhere. Nothing to write for it: nest them.
- `.accent` on a card or a badge is not text in the accent, as it is on any other element: a card
  keeps its text's colour (its heading takes the accent), a badge's tone is the accent: its words in
  it on a tint of it, or, solid, on it in the colour that reads there (`--ar-badge-accent-color`).
- A card keeps its own box wherever it is: as a block of `grid`, its padding and its background are
  the card's, not grid's (whose `cards` parameter gives plain blocks a background); as a side of
  `split`, the `divider` gives way to it. Its heading there is still the layout's (a side's
  heading; in `grid`, the text too, which gets smaller as blocks grow in number). Its box wins
  (`!important`, as the classes' look does), so change it through its tokens:
  `.card(style="--ar-card-pad: .6em")`. An elevated card's shadow falls under it, so a box that
  clips its sides (a column, a side of `split`) cuts nothing of it.
- Reveal cards one at a time with `v-step` on each.
- On a `section` slide, whose background is the accent, what a card or a badge draws in the accent
  is drawn in the section's text colour instead: an accent card's heading, edge and fill, the
  `Icon` first in a card, an accent badge (a solid one's text then the section's background) and
  an outlined accent one. So the accent card still stands out there, by its edge
  (`--ar-card-accent`, `--ar-badge-accent`, `--ar-badge-accent-color`, which `section` sets; a
  theme tunes them for `.layout-section`).
- A flat or an outlined card is a tint of the slide's text colour, so it reads on a section and
  over an `overlay`'s picture too. An elevated card keeps the theme's own colours (`--ar-bg`,
  `--ar-fg`, `--ar-muted`, its accents for cards and badges, as the theme sets them on the deck),
  whatever the layout or the slide changes around it: on a section or over an overlay's picture it
  lies on a sheet of the theme's background, its text, its muted text and its badges the theme's,
  as on any slide. Set a token in its style to change one: `.card.elevated(style="--ar-muted: …")`.
  `--ar-elevation: off` (a theme, the project's `:root`, a slide) turns `.elevated` off wherever it
  is set, and lays a pinned badge flat.
- Both are text and boxes, nothing drawn: a screen reader reads a badge as written, the PDF's text
  has it, and in a heading it is part of the heading (so of the slide's name in the jump menu,
  `Release 2.0 New`).

## Callouts

The one message a slide lands, set apart from the rest of it ("Takeaway", "Watch out", "Decision")
is a `Callout`: a box in its type's colour, its icon beside its text, a title over it if you give
one.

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
      Callout(type="key" title="Takeaway") One starter, one version, one way to ship.
      Callout(type="warning" title="Watch out") The last three teams need a quarter to move.
</template>
```

<!-- /example -->

![The callout example](../assets/shots/callout.png)

| The slide says | Write |
|---|---|
| a point to remember after a list or a paragraph | `Callout(type="key" title="Takeaway")` after it, `v-step` to give it its moment |
| a risk, a pitfall, what breaks | `type="warning"`; `type="danger"` for what cannot be undone |
| a better way, an aside | `type="tip"`; `type="note"` (the default) |
| one message as the whole slide | `Slide.center` and one `Callout.filled`; larger: `.text-lg` on it |
| two or three side by side | `.cols-2` / `.cols-3`, one `Callout` each (one height in a row) |
| a remark beside code | `.cols.grow` with the `Snippet` and a `.stack` of callouts |

- Its type gives its colour, its icon and the word a screen reader says first; it shows no word of
  its own: a `title` says it in the deck's language. `icon` picks another `Icon`, `icon="none"`
  none.
- That word is in the engine's language, not the deck's: the language of the browser that shows
  the deck, or of the machine that runs `arao export` for the PDF's text
  ([Interface language](presenting.md#interface-language)). A deck in Spanish read in an English
  browser says "Warning:" before its title. A title that starts with the word in that language
  (`title="Warning"`) says it already, and the hidden word is left out.
- On a `section` slide it takes the section's text colour, with no tint and no fill: a rule
  (`rule-left`), the outlined look or the ring keeps a box there; a default or a `filled` one is
  its icon and its text.
- Its look is a class on it: none (a faint tint, the default), `filled`, `outlined`, `ring`;
  with any, `rule-left` for a rule down its side and `elevated` to raise it, a shadow under it.
  One look for a deck reads as a system; mixing them on one slide reads as noise.
- It is sized in `em`, as one piece: `Slide.fit` and the scales shrink it, and a `.text-*` class
  on it, or on the columns around several, makes it smaller or larger.
- Its corners are the theme's middle radius step. A card or a table inside it takes the corners
  left inside it, its corners less its padding; inside a card, it takes the card's
  ([Corners](themes.md#corners)).
- One per slide is a callout; three on every slide is a second body. A slide that is all warnings
  is a list.

Every prop, the types and their parts: [Callout](../reference/components.md#callout); its tokens:
[Callout](../reference/theme-tokens.md#callout).

## Timelines and processes

<!-- example:timeline -->

```vue
<template lang="pug">
Deck
  Slide
    h2 From idea to launch
    .stack.gap-lg
      ol.timeline.horizontal
        li.done #[strong Q1] Twelve customer interviews
        li.current #[strong Q2] A private beta
        li #[strong Q3] The public beta
        li #[strong Q4] General availability
      ol.process.chevrons(v-step="2")
        li #[strong Discover] Who needs it, and why
        li #[strong Define] One problem worth solving
        li #[strong Build] The smallest answer
        li #[strong Measure] Then decide
</template>
```

<!-- /example -->

![The timeline example, at its last step](../assets/shots/timeline.png)

A sequence is a plain list with a class: a roadmap, a migration plan, how a request flows, how we
got here, a method in four steps. Each `li` is an item, and the list draws the rest: the line, the
dots, the numbers, the chevrons. Write the item's label (a timeline's) or title (a process's) as
its **first element**, a `strong`, a date in a `time`, or a heading: it goes on a line of its
own, bold, at the list's size, and the rest of the item is its text, a size down. An item that
starts with plain text has no label (its text is all it shows), and so does one whose first
element is something else: a `strong` that is the first element in a sentence (`li The
#[strong beta] opens`) is taken for a label, so write such a sentence with its emphasis
elsewhere, or with a label first.

| On a list | What it draws |
|---|---|
| `ol.timeline` | milestones down the block: a dot beside each item's label, a line from dot to dot, the text from the start. In a centred block (`Slide.center`, a `.center` block) the list is centred, its text still from the start |
| `ol.timeline.horizontal` | milestones across the block: a column per item, the dots on one line, each label and text centred under its dot |
| `ol.process`, `ol.process.circles` | the steps across the block: a numbered circle per step on a line, its title and text centred under it; `circles` is the default look, named so that a deck can ask for it whatever the default becomes |
| `ol.process.chevrons` | a band of arrows across the block, the step's number in each (`01`, `02`), its title and text under it |
| `ol.process.connected` | a card per step (its number in a circle, its title, its text, from the start), as tall as each other, an arrow from each card to the next |

Mark where the story is with a state on an item, as the [`Agenda`](../reference/components.md#agenda)
does for the talk:

| On an item | Its look |
|---|---|
| `.current` | the item the story is at: its marker ringed (a connected card, its edge; a chevron, a pointer under it), its label in the accent. The items before it are done, those after it upcoming, unmarked |
| `.done` | done: its marker in the accent, and the line (an arrow) up to it; the look of an item before the current one |
| `.upcoming` | still to come: its marker hollow (a chevron, faint), its text muted; the look of an unmarked item after the last done or current one |
| (none, in a list with no state) | every marker in the accent, on a faint line |

An unmarked item looks done when a done or a current item comes after it, and upcoming when one
comes before it and none after: `li.done, li, li.done, li` draws the second item done and the
fourth upcoming. Mark one item current: with two, each is drawn current, and the unmarked items
between them done.

```pug
//- one current milestone, revealed one item per step
ol.timeline
  li.done
    strong Q1 · Discovery
    p Twelve customer interviews
  li.current(v-step="2" aria-current="step")
    strong Q2 · Private beta
    p Three design partners
  li(v-step="3")
    strong Q3 · General availability
    p SLA, SSO and audit logs

//- a method, its steps from a list in the script
ol.process.connected
  li(v-for="s in steps" :key="s.name")
    strong {{ s.name }}
    p {{ s.what }}
```

- **How many.** A vertical timeline takes 3 to 6 items with a label and a line of text under the
  title; 7 fit with `Slide.fit` (at about 90 %). Across the slide, a horizontal timeline or a
  process takes 3 to 6 items, 7 short ones at most (a column is then about 200 px wide: a label
  of a word or two, a text of a few words; a word longer than its column breaks). In a side of
  `split`, write a vertical timeline, or a process of 3 or 4 short steps. The columns are always
  of equal width; a text that wraps makes its column taller, never wider.
- **Steps.** Put `v-step` on each item to reveal one at a time: the line (a connected card's arrow)
  of the last item shown is drawn when one after it shows, so the line never runs to an empty
  place; revealed out of order (the third item before the second), the line to an item still
  hidden waits for it too. `v-step.collapse` on the items of a horizontal timeline or a process
  lays the shown ones out across the whole width, wider as they come, the line going from one
  shown item to the next, and the last chevron shown ending at the list's edge.
- **Direction.** A horizontal timeline and a process are drawn for text that runs left to right:
  their lines, chevrons and arrows point right, whatever the page's `dir` (Arao has no
  right-to-left mode).
- **Where.** In the body, a side of `split` (the list itself can be the side: its layout is its
  own, and split's divider still goes beside it), a block of `.cols`, a zone, a `section` slide.
  On a section, whose background is the accent, what they draw in the accent is drawn in its text
  colour, a process's numbers in its background.
- **Sizes.** Every size is in `em` of the list's text: `.text-sm` or `.text-lg` on the list make
  the whole of it smaller or larger, and `Slide.fit` and the scales shrink it with the rest of the
  body. The look is the theme's, `--ar-timeline-*` and `--ar-process-*`
  ([Theme tokens](../reference/theme-tokens.md#timelines-and-processes)); set them on the list to
  change one (`ol.timeline(style="--ar-timeline-dot-size: .8em")`).
- **What a screen reader reads.** The list, as an ordered one, and each item's words, as written.
  A process's numbers are the list's own count (`ol(start="4")` starts at 4, `reversed` counts
  down), and they are read before the step's title (a chevron's `01` is read as 1, where the
  browser supports alternative text for generated content). The dots, the lines, the chevrons and the
  arrows are drawn: nothing to read. A state is drawn too, not said: say it in the words
  (`Q2 · now`), or add `aria-current="step"` to the current item, which a screen reader announces.

### A kicker above the title

A kicker is a short line above a title that says where the talk is: a part, a category, a step.
Written right before the slide's title, a `p.kicker` is part of the header, and the title still
names the slide ([Kicker](slides-and-layouts.md#kicker)); anywhere else, above a block's or a side's
`h3`, it looks the same (a side of `split` still takes the `h3` after it as its heading).

<!-- example:kicker -->

```vue
<template lang="pug">
Deck
  Slide(layout="grid" align="start")
    p.kicker Part 2 · Architecture
    h2 Say where the talk is
    div
      p.kicker Plain
      h3 p.kicker
      p Small, in capitals, in the accent
    div
      p.kicker: span.badge Badge
      h3 p.kicker: span.badge
      p A pill: a badge in the kicker
    div
      p.kicker.line Line
      h3 p.kicker.line
      p A short rule before its words
</template>
```

<!-- /example -->

![The kicker example: one in the header, and the three looks in the blocks](../assets/shots/kicker.png)

| Class | Look |
|---|---|
| `kicker` | small, bold, spaced out, in capitals and in the accent; on a `section` or an `overlay`, in the slide's text colour |
| `kicker.line` | a short rule before its words, in its text's colour |
| `kicker` with a `badge` in it | a pill above a title (`p.kicker: span.badge Case study`): the badge drawn at the kicker's size, not a size smaller as in other text, in its own tone and style |

- Its size is in `em`, of the text around it (`.7em`: the slide's text in the header), so it
  shrinks with the body under `Slide.fit` and the scales, and stays whole in the header.
- In the header, its words are aligned as the title's: as the slide's text, or where a theme's
  `--ar-title-align` puts the titles (a `statement` places it as its statement).
- Its look is `!important`, as the other marks', but weighs less than them: `p.kicker.muted`,
  `.accent` and `.text-*` on it win, and its line follows its text's colour
  (`p.kicker.line.muted` is muted, rule and all). A theme changes it through its tokens
  (`--ar-kicker-*`: [Theme tokens](../reference/theme-tokens.md#kicker)): muted instead of the
  accent, its own case. A badge in it is round, the theme's pill radius step (square in
  `terminal`).
- Its contrast on the built-in themes: plain or with its line it is the accent on the page: 5.4:1
  and more, but 3.7:1 on `default`, which is enough only for large text. At its default size,
  29 px and bold with the slide's text around it (the header, a body at full size), it is large
  text; smaller (`Slide.fit`, the scales, a smaller text around it) it is not: there, use
  `.muted` (4.9:1) or a darker `--ar-kicker-color`. On a `section` it is the section's text
  colour on the accent: on `default` 4.1:1, as the title, large text at its default size only.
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
  46px at the bottom, under the footer. To fit it: Slide.fit (shrinks the body just enough), a
  .scale-90, .scale-80 or .scale-70 class on the slide or on a block, or fewer blocks.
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

In a production build (the site you host, `npm run build`) nothing is measured: only `Slide.fit`
works there, on the slides that have it.

The fix the warning gives follows where it overflows. Past the bottom or the right, the content is
too much for the slide: fit it, scale it, or cut. Past the top or the left alone, it was put there
(a negative margin, a transform): shrinking does not bring it back, and the warning says to mark it
(`position: absolute`, `data-ar-bleed`) if it is meant to reach out, or to move it back in.
(Centred content too wide spills on both sides: that is too much, like the bottom and the right.)

The fixes, from the least to the most:

- **`Slide.fit`**: the body shrinks just enough to fit, everything in it by the same factor: its
  text and what is in `em` (a list's gaps), the headings sized from the title's tokens (an `h2`
  in the body, a side of `split`'s heading), the gaps of the placement classes and of the layouts,
  an `Agenda`, a layout's own sizes (a `quote`'s, a `statement`'s, a `grid`'s pictures, a size
  given as a parameter too), an `Icon` given a size in px. The layout reflows, nothing is
  stretched. Down to 60% of its size: past that it stays at 60% and the warning says so (split the
  slide). It fits what spills at the bottom and on the right, and only as far as shrinking helps:
  a size you write in px yourself (a block `style="width: 2200px"`) or a transform does not
  shrink, so for it the body stays whole and the warning says that `fit` cannot shrink it. It is
  measured again whenever the content, the step, the theme or the window changes, and in the
  export before each page is taken. A slide without `fit` is never resized. With
  `v-step.collapse` each step is fitted as it shows, so the text gets smaller as steps add to it;
  `v-step` keeps the space of what is still to come, and the text the same size at every step.
- **`.scale-90`, `.scale-80`, `.scale-70`**: a fixed step down, on the slide (its body) or on one
  block (a side of `split`, a card), when you would rather choose the size. They shrink what
  `fit` shrinks, by their own factor (and with `fit` on the same slide, by both).
- **Fewer blocks**, less text, or two slides.

```pug
Slide.fit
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

## From Cols, Rows, Grid and Center

These four components are gone: a slide's columns are a layout, and what was inside a block is a
class.

| Before | Now |
|---|---|
| `Cols` of two sides, the whole slide | `Slide(layout="split")`, a `div` per side; `ratio="2 1"` → `columns="2fr 1fr"`; `gap` → `gap="…"` |
| `Cols` of three or more columns of text, the whole slide | `Slide.top(layout="grid" align="start" text-size="1em")`, a `div` per column: `.top` keeps them under the title (grid centres its rows otherwise), `text-size="1em"` keeps the slide's text size (a block's `p` is a small caption otherwise) |
| `Cols` of three or more blocks with an icon or a picture, the whole slide | `Slide(layout="grid")`, a `div` per block (an icon, an `h3`, a `p`) |
| `Grid(cols="3")` / `Grid(ratio="2:1")` of cards or icons, the whole slide | `Slide(layout="grid")` (rows balanced by count, last one centred); `columns="3"`; `cards="…"` for a background; an icon's `size` → `icon-size="140px"` |
| `Cols` inside a block | `.cols`; `ratio="2 1"` → `style="--ar-cols: 2fr 1fr"` (whole `fr`: shares were proportions, `fr` that add up to less than 1 fill only that part: `.3fr .2fr` fills half) |
| `Grid(cols="3")` inside a block | `.cols-3` (`cols-2`, `cols-4`) |
| `Rows(ratio="auto 1")` | `.stack` with `.grow` on what fills, or `.rows(style="--ar-rows: auto 1fr")` with a height (`.grow`) |
| `Center` | `.center.grow`: `Center` filled the space left, `.grow` does that (in a cell of `.cols` it fills anyway); around a picture with a size, `.stack.center.grow`; around a `Snippet`, nothing (it fills and centres its window) |
| `align="start"` / `"center"` / `"end"` | `.top` / `.middle` / `.bottom` on the columns (or on a side of `split`) |
| `gap="sm"` / `"md"` / `"lg"` | `.gap-sm` / `.gap` / `.gap-lg` (the classes' gap is `md`) |
| `.small` | `.text-sm` |
