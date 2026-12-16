// The board's open decisions, in order, each with its options (A, B, C…), one recommended. A
// decision's `scenes` are the slides drawn in every option's card (Sample.vue); an option's `cls`
// is the class on the Quotes of its scenes (looks.css), its `variant` what else changes in them
// (D4: who draws the card). `decided` turns the pinned badge from Recommended (accent) to Decided
// (success), the boards' convention: flip it when the owner picks.
export type SceneKind = 'short' | 'long' | 'avatar' | 'plain' | 'wall' | 'wall-bare'

export interface Option {
  id: string
  letter: string
  name: string
  cls?: string
  variant?: string
  scenes?: SceneKind[] // instead of the decision's
  why: string
  watch?: string
  seen?: string
  code?: string
  recommended?: boolean
  decided?: boolean
}

export interface Decision {
  id: string
  title: string
  question: string
  note?: string
  scenes: SceneKind[]
  options: Option[]
}

export const DECISIONS: Decision[] = [
  {
    id: 'd1',
    title: 'D1 · The look: how a quote shows it is a quote',
    question: 'What a bare Quote draws by default. Every look keeps today’s author line (that is D3) and its figure, blockquote and figcaption; every proposal draws a strong in the accent (today: bold only).',
    scenes: ['short', 'long', 'avatar'],
    options: [
      {
        id: 'd1-today', letter: '0', name: 'Today (the control)',
        why: 'A large accent mark centred above the words, which are centred, in the heading font.',
        watch: 'A long quote centres every line: both edges ragged, the eye hunts for each line’s start.',
        seen: 'Arao’s Quote on main.',
      },
      {
        id: 'd1-a', letter: 'A', name: 'Hanging mark', cls: 'qs-hang', recommended: true,
        why: 'Today’s large accent mark, the quote’s cue, hung outside the first line, so every line starts on one straight edge. A one-line quote’s box is as wide as its line, so it still sits centred; only quotes that wrap look different.',
        watch: 'The hang is drawn by position (CSS hanging-punctuation is not in every browser) and reserved as the box’s start padding: the mark stays inside the Quote’s box, so a quote at the start of a slide never pushes it into the slide’s edge.',
        seen: 'The magazine pull quote; hanging punctuation in book typography.',
      },
      {
        id: 'd1-b', letter: 'B', name: 'Keynote', cls: 'qs-keynote',
        why: 'No ornament: big, bold, balanced words with their curly marks set inline as text. The most words per glance from the back of a room.',
        watch: 'The only cue is two text-sized marks; heavy when the quote is long. Needs a closing mark that pairs with mark (« → »).',
        seen: 'Product-launch stage slides; centred testimonial sections.',
      },
      {
        id: 'd1-c', letter: 'C', name: 'Watermark', cls: 'qs-watermark',
        why: 'One giant mark behind the first line, at 18 % of the accent: the strongest cue, a poster’s graphic, the words semibold over it.',
        watch: 'A decorative layer under the words: it muddies over a Background picture, and the words’ contrast is measured on it, not on the slide.',
        seen: 'Quote-card and social-graphic templates.',
      },
      {
        id: 'd1-d', letter: 'D', name: 'Accent bar', cls: 'qs-bar',
        why: 'No glyph: a bar in the accent down the start of the quote, the words in the text font. The document convention, and the same bar as Arao’s rule-start.',
        watch: 'Reads as quoted material in a document more than as a quote on a stage: the weakest cue from a distance. Overlaps Card.rule-start.',
        seen: 'GitHub’s Markdown blockquote; GOV.UK’s inset text.',
      },
      {
        id: 'd1-e', letter: 'E', name: 'Rules', cls: 'qs-rules',
        why: 'No glyph: a rule above and below, the words centred between them. The print pull quote: calm, formal.',
        watch: 'Alone on a slide the rules read as dividers; nothing but the layout says “quote”.',
        seen: 'Newspaper and magazine pull quotes.',
      },
      {
        id: 'd1-f', letter: 'F', name: 'Framed', cls: 'qs-framed',
        why: 'Both marks in the accent: the opening one at the top start, the closing one at the bottom end, framing the words.',
        watch: 'Two ornaments to place: the closing one lands far from a short last line. Needs a closing mark that pairs with mark.',
        seen: 'Quote-card templates.',
      },
      {
        id: 'd1-g', letter: 'G', name: 'Small mark', cls: 'qs-small',
        why: 'A small accent mark over the start of the first line, the lines at the start: quiet and compact, a quote that sits beside other content.',
        watch: 'Little presence when the quote is the whole slide: a step down from today.',
        seen: 'Red Hat’s blockquote (its quote icon small, and required).',
      },
    ],
  },
  {
    id: 'd2',
    title: 'D2 · A long quote in a centred look',
    question: 'When the look picked centres its lines (today, B, C, E, F): does a quote that wraps keep every line centred? Drawn in today’s look, so only the alignment changes.',
    note: 'With D1 A, D or G this is already B: those looks start their lines.',
    scenes: ['short', 'long'],
    options: [
      {
        id: 'd2-a', letter: 'A', name: 'Every line centred (today)',
        why: 'Symmetric on a centred slide; nothing changes.',
        watch: 'Both edges ragged. “Whole text blocks should not be centered” (Butterick); “Don’t center-align long quote text” (Red Hat).',
      },
      {
        id: 'd2-b', letter: 'B', name: 'Lines at the start of a centred box', cls: 'qs-start', recommended: true,
        why: 'The box stays centred on the slide; inside it, the lines start on one edge, and the mark and the author with them. A one-line quote’s box is its line, so it looks exactly as today: only quotes that wrap change.',
        watch: 'A two-line quote shows its ragged end on the right.',
      },
    ],
  },
  {
    id: 'd3',
    title: 'D3 · The author line',
    question: 'How author="…" is written under the quote. Next to it, the same quote with an Avatar as its author (PR #145): the Avatar draws its own name, bold, no dash. Drawn in today’s look.',
    scenes: ['plain', 'avatar'],
    options: [
      {
        id: 'd3-a', letter: 'A', name: 'A dash, small, muted (today)',
        why: 'The print convention; quiet under the words.',
        watch: 'Beside an Avatar author a deck names people two ways: a dash and grey here, a bold name there.',
      },
      {
        id: 'd3-b', letter: 'B', name: 'The name, bold, no dash', cls: 'qs-name', recommended: true,
        why: 'The line an Avatar draws for its name (bold, the heading font, the text’s colour), so author="Grace Hopper" and an Avatar without a picture read the same; the dash already goes with an Avatar.',
        watch: 'Bolder: the name pulls a little more from the words.',
      },
      {
        id: 'd3-c', letter: 'C', name: 'A label', cls: 'qs-label',
        why: 'Capitals, spaced, small, muted: Arao’s label tokens, as a kicker or a table head. Editorial.',
        watch: 'Capitals read slower for a long name, and differ from the Avatar’s name too.',
      },
    ],
  },
  {
    id: 'd4',
    title: 'D4 · Quotes side by side: testimonials',
    question: 'Three quotes in a row, each on a card. Who draws the card, and how does the quote get smaller than a slide’s quote? Drawn in today’s look.',
    scenes: ['wall'],
    options: [
      {
        id: 'd4-a', letter: 'A', name: 'A Card around each Quote', variant: 'card', recommended: true,
        scenes: ['wall', 'wall-bare'],
        why: 'No new API: the card is a Card (its tone, look, elevation and rule all work) and one token on the row sizes the quotes. “A box on one side is a Card the author writes there” (the design model).',
        watch: 'The author must know --ar-quote-size. Without it (second slide) each Quote keeps the title’s size: in a card its words come out bigger than the slide’s own title (65 px against 58 px here) and fit has to shrink the row (to 84 % here). See the open point under this decision.',
        code: 'Slide(layout="grid" style="--ar-quote-size: var(--ar-text-large)")\n  h2 What teams say\n  Card\n    Quote We rebuilt the all-hands deck in an afternoon.\n      template(#author)\n        Avatar(inline name="Ana García" role="Staff engineer · Acme")',
      },
      {
        id: 'd4-b', letter: 'B', name: 'The Quote draws its own card', variant: 'own', cls: 'qs-card',
        why: 'One element per testimonial, and the quote can size itself for the card it draws.',
        watch: 'Two owners of one surface: Card’s fill, edge, corners and elevation copied into Quote, so a theme that changes one misses the other. A new prop, forever.',
        code: 'Slide(layout="grid")\n  h2 What teams say\n  Quote(look="card") We rebuilt the all-hands deck in an afternoon.\n    template(#author)\n      Avatar(inline name="Ana García" role="Staff engineer · Acme")',
      },
    ],
    note: 'Open point either way: a Quote takes its size from the title (0.8×) wherever it is. Whether it should follow a narrow place by itself (a card, a column) is a sizing question for the component, not a look; until then the token is the answer.',
  },
  {
    id: 'd5',
    title: 'D5 · How the other looks ship',
    question: 'Once D1 has a winner: is it the one look, or can a deck pick another?',
    scenes: [],
    options: [
      {
        id: 'd5-a', letter: 'A', name: 'One look, no prop', recommended: true,
        why: 'The smallest API. The mark prop already covers what authors vary most (another mark, or none), and the winner’s numbers become --ar-quote-* tokens a theme or a deck sets. Under “no aliases” a prop is forever: adding a look later breaks nothing, removing one does.',
        watch: 'A deck that wants a bar or rules writes its own class setting tokens (the design model’s one-off look).',
        code: 'Quote(author="Grace Hopper") Humans are allergic to change.\n/* a theme, a deck, a slide */\n.ar-slide { --ar-quote-mark-color: var(--ar-info-color); }',
      },
      {
        id: 'd5-b', letter: 'B', name: 'A look prop, like Card’s',
        why: 'Typed and checked: a runner-up from D1 is one word away, and tokens still win over it (look props are defaults).',
        watch: 'Invites mixing looks in one deck; every look in every theme to test, forever; each look’s closed choices (where the mark sits, a bar, rules) are more CSS inside Quote.',
        code: 'Quote(look="bar" author="Grace Hopper") Humans are allergic to change.',
      },
      {
        id: 'd5-c', letter: 'C', name: 'The theme picks it',
        why: 'Every quote in a deck the same, and a theme gives its character (folio an editorial hang, terminal a bar) without touching a template.',
        watch: 'A keyword token (--ar-quote-look) needs CSS style queries or JS that reads it: an implementation cost, and browser support to check.',
        code: '[data-theme="terminal"] { --ar-quote-look: bar; }',
      },
    ],
  },
]

// The themes every scene can be drawn in: the library's six (themes/) and the playground's dark.
export const THEMES = ['base', 'meridian', 'folio', 'aurora', 'carbon', 'terminal', 'dark'] as const
export const BUILT_IN = ['base', 'meridian', 'folio', 'aurora', 'carbon', 'terminal']
