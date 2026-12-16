# The design model

The rules Arao's API is built on. Read them before adding a component, a prop, a class or a
token, or before changing one. Each rule comes with why it holds and a short example; every
example is in the code today. How the engine is built is in [Architecture](../architecture.md);
how to develop, test and release, in [CONTRIBUTING.md](../../CONTRIBUTING.md).

## The four kinds of thing

- **Layouts only place things.** A layout (`layouts/<name>.css`) is a grid: where the header,
  the body and the sides go. It never draws boxes, fills, shadows or content styling.
  *Why:* any content goes in any layout, and a theme or a component never has to undo a layout.
  *Example:* `Slide(layout="split")` puts two sides next to each other; a box on one side is a
  `Card` the author writes there.
- **Components are visual pieces.** A Vue component draws one thing: `Card`, `Badge`, `Callout`,
  `Stat`, `Process`, `Compare`, `Quote`…
  *Why:* something that draws needs props, a slot and checks; a layout or a class cannot give it
  those.
  *Example:* a quote is `Quote`, which any layout places, not a quote layout.
- **Modifiers are classes that work on any element.** One CSS file each, in
  `src/styles/modifiers/`: `rule`, `elevated`, `highlight`, `kicker`. A modifier owns where it
  applies; on an element it can't draw on, it draws nothing and the lint says so.
  *Why:* the same extra is written the same way everywhere, instead of one prop per component.
  *Example:* `Card.rule-top`, `StatCard.rule-start`, `table.rule`, `div.elevated`.
- **Every look is a token.** Every colour, font, size, radius, shadow and spacing a component
  draws with is a `--ar-*` token. A component's token defaults to a design-system token, and a
  theme normally sets only the system tokens.
  *Why:* a theme changes a few tokens and every component follows; a component token is there
  for a specific tweak.
  *Example:* `--ar-kicker-*` default to `--ar-label-*`; a theme that sets `--ar-label-case: none`
  changes the kicker, a table's head and a badge at once.

## Prop, class or token

Ask three questions, in this order:

1. **Does it make sense on any element?** Then it is a **class** (a modifier).
   `Card.rule-top.rule-success`, not `Card(rule="top")`.
2. **Is it a closed option of one component?** Then it is a **prop**: typed, validated (a wrong
   value warns in the browser), and turned into tokens inside the component.
   `Card(tone="success" look="outlined")`, `Badge(pin="top-end")`, `Callout(type="warning")`.
3. **Is it a continuous value?** Then it is a **token**.
   `Card(style="--ar-card-pad-y: 1em")`, `--ar-badge-size`, `--ar-rule-width`.

A one-off look is the author's own class setting tokens, never a new prop:

```css
.brand { --ar-callout-color: #0b7285; }   /* Callout.brand(title="Ours") */
```

*Why:* props stay few and checkable, classes stay reusable, and every value a theme or an author
may want is reachable without a new API.

## Precedence

- **A look prop is a default; a token wins.** Inside the component the prop only fills the
  token's fallback: `var(--ar-<token>, <what the prop gives>)`.
  *Why:* a theme, a slide or a class can restyle every instance without touching the templates.
  *Example:* a `Callout`'s `type` or `tone` gives its colour, but `--ar-callout-color`, set
  anywhere around it or on it, wins (`var(--ar-callout-color, var(--_ar-callout-tone))` in
  `Callout.vue`); the same for a `Card`'s tint (`--ar-card-tint`).
- **A placement or content prop wins.** What the author wrote on the element beats the theme.
  *Why:* it is about this slide's content, which a theme cannot know.
  *Example:* `Slide(align="center")` beats the theme's `--ar-title-align`.

## Naming

- **Colour tokens are `--ar-<name>-color`**, and what is drawn on that colour is
  `--ar-<name>-foreground`: `--ar-accent-color`, `--ar-accent-foreground`,
  `--ar-success-foreground`.
- **One stem, public and private.** A token's resolved, private copy is `--_ar-<same stem>`:
  `--ar-callout-color` → `--_ar-callout-color`. Authors and themes set the public one;
  components read the private one.
- **Sides are logical:** `start` and `end` (with `top` and `bottom`), never left and right:
  `rule-start`, `Badge(pin="top-end")`.
- **Component classes are internal.** `ar-card`, `ar-badge`, `ar-callout`… may change at any
  time; a component exists only as its component, and is changed through its props and tokens.
- **No aliases and no legacy.** A renamed or removed API is simply gone: no alias, no
  deprecation shim, no warning about the old form.
  *Why:* every alias is one more name to document, test and theme, forever.

## Components stand alone

A component does not depend on another, and has no slot for another unless that one is its own
child (`ProcessStep` in `Process`, `CompareOption` in `Compare`). The exceptions are deliberate
and named in the component: `StatCard` is a `Card` around a `Stat`, a `Stat`'s delta is a
`Badge`, a `Callout`'s icon is an `Icon`, a `Background`'s picture is an `Img`, a `Snippet`'s
window is a `Frame`'s.
*Why:* each component can change without breaking another, and pieces combine in the template
(a `Badge` pins itself to the surface it is written in) rather than through slots.

## Core, addon or recipe

A component goes into the **core** only when it is all three:

1. **common**: it appears in many decks (a table, a comparison, a process);
2. **hard to do well by hand**: alignment, contrast in every theme, fitting the slide;
3. **tied to the engine**: steps (`v-step`, `advance`), fit and overflow measurement, export
   readiness, the lint, or the theme tokens.

Only the first → a **recipe** in the docs and the skill. A heavy dependency or a large API of its
own → an opt-in **addon**: a separate entry point, its library an optional peer dependency.
Everything else is the author's. A proposal for a new component states its tier and, for the
core, how it meets the three conditions.

- **An addon names the capability, not the implementation.** Arao provides the theme bridge
  (tokens → the library's palette and type) and the step and export integration; a concrete
  library is the replaceable default behind one adapter, its options passed through. Swapping
  the library changes the adapter only.
- **No re-theming of third-party component libraries** (shadcn, Vuetify…): they are built for
  applications, and a mapping from their tokens to Arao's costs more, forever, than the few
  components a deck needs.

## Motion

**Nothing moves unless asked.** A deck with no settings moves exactly as it does today. A deck
may pick a default mode for its slides; a slide or any element opts in through a class or an
attribute that works on any element, not a prop per component. The export, thumbnails and jumps
never animate.
*Why:* motion is a choice of the talk, not of the library, and a PDF has none.

## Export and lint are part of a component

- **A component that arrives late says so.** While it loads it carries `data-ar-busy`, and the
  export waits for it.
  *Example:* `Img` until its picture has loaded, `Snippet` until its file and colours are in.
- **A component that can be misused checks it.** In development it reports its findings through
  the lint, which shows them on the slide, at the end of the export and in the skill's
  `check-deck`; `arao export --strict-layout` makes them fail.
  *Example:* a `rule` on a `Stat` draws nothing and is reported; `elevated` on a `Stat` warns.
*Why:* nobody checks every slide by eye; a deck that exports must be a deck that looks right.

## Accessibility defaults

- **Contrast is checked in every built-in theme.** A colour a component draws text in is
  measured against what is behind it, in each theme, against WCAG 2 (4.5:1, 3:1 for large text);
  a theme that falls short adjusts the colour in the same hue. See
  [Built-in themes](../guide/built-in-themes.md#contrast).
- **A picture is decorative or named, never ambiguous.** Without a name it is decorative and
  hidden from screen readers; with one it is an image with that name.
  *Example:* `Img` without `alt` is decorative (`alt=""`); `Icon` is `aria-hidden` unless it has
  a `label`.
