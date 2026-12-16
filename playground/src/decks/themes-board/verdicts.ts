// One entry per candidate: what the board's summary and recommendation slides say. The contrast
// figures were measured on this board's thirteen talk slides (every text against the pixels behind
// it, at each slide's last step, WCAG 2), the lowest of each kind, rounded down; the colours proposed under
// "adjust" were worked out for the theme's page (the nearest colour in the same hue that keeps 3:1
// on the page, on its tint and on a Callout's fill, as the built-in themes' own are), not yet worn
// on the slides.
export const PICKS = ['keep', 'adjust', 'drop'] as const
export type Pick = typeof PICKS[number]

export interface Check { what: string, ratio: string, ok: boolean }
export interface Candidate {
  name: string
  line: string                     // the theme in a few words
  closest: string                  // the built-in theme it is compared with (side by side, and b)
  recommended: Pick
  decided?: Pick                   // the owner's pick, once made: a Decided badge on it
  summary: string                  // the at-a-glance line
  options: Record<Pick, string>    // what each pick means for this theme
  why: string[]
  checks: Check[]
}

// the six checks, in this order, for every candidate (the bar in brackets: 4.5:1 text, 3:1 large)
const checks = (text: string, titles: string, badges: string, callouts: string, code: string, numbers: string): Check[] =>
  ([['Text, muted, footer (4.5)', text], ['Titles and figures (3)', titles], ['Badges, soft and outlined (3)', badges],
    ['Callout titles (3)', callouts], ['Code, every colour (4.5)', code], ['Code line numbers, title (4.5)', numbers]] as const)
    .map(([what, r]) => ({ what, ratio: r, ok: parseFloat(r) >= (what.includes('(3)') ? 3 : 4.5) }))

const DROP = 'Not a built-in: it stays on the landing, or becomes a docs example ("a theme in a few lines").'

export const candidates: Candidate[] = [
  {
    name: 'chalk', line: 'a classroom board', closest: 'carbon', recommended: 'adjust',
    summary: 'The only handwritten theme, for a lesson; needs a dark code window.',
    options: {
      keep: 'As the landing has it: four of the six checks fail (the built-in themes pass them).',
      adjust: 'A dark code window on the board (a dark high-contrast code theme, the yellow highlight on it), info, danger and important lighter in their hue (#498bff, #f7463e, #a66eff).',
      drop: DROP,
    },
    why: [
      'Nothing in the built-in themes is handwritten: a lesson, a workshop, a kids\' talk, for a library meant for any talk.',
      'Carbon\'s idea (a dark page, one yellow signal) on a green board: the fonts make it, and they are what to check on a projector at small sizes (labels, badges, the footer).',
      'Written over the defaults: the light code window sits on the dark board, its yellow highlight 1.4:1 on white.',
    ],
    checks: checks('5.8', '6.4', '1.9 info', '2.0 important', '3.3 orange, lit', '1.4 lit line'),
  },
  {
    name: 'dusk', line: "meridian's dark twin", closest: 'meridian', recommended: 'adjust',
    summary: 'Meridian\'s missing dark twin; small fixes.',
    options: {
      keep: 'As the landing has it: four of the six checks fail, the code window\'s title unreadable (1.4:1).',
      adjust: 'The code title in its grey (#9fb0c3, 6.8:1), github-dark-high-contrast for the code (as carbon), info and important lighter (#2c6af3, #8749fb); meridian\'s cover light and section gradient, so that it reads as its pair.',
      drop: DROP,
    },
    why: [
      'Meridian, what a deck wears when it lists no theme, has no dark version: dusk is it, the same fonts and teal, for a dark room.',
      'A calm, corporate dark: aurora, carbon and terminal, the dark built-ins, are all loud.',
      'Short where the defaults show: a flat teal section where meridian has a gradient, no cover light, the code title lost on its bar.',
    ],
    checks: checks('6.8', '7.2', '2.7 info', '2.6 important', '2.9 comments, lit', '1.4 title'),
  },
  {
    name: 'harbor', line: "a bike shop's brand", closest: 'folio', recommended: 'drop',
    summary: 'A third warm, light theme, nearly paper\'s palette; a docs example.',
    options: {
      keep: 'As the landing has it: five of the six checks fail, its footer and grey text too.',
      adjust: 'Its own grey (#4f6680, 5.6:1), success and warning darker (#00933a, #c56500), github-light-high-contrast and darker line numbers (#66707b), as meridian.',
      drop: DROP,
    },
    why: [
      'Nearly paper\'s palette (cream, navy ink, burnt orange) and close to folio (warm paper, a red): a third warm, light theme.',
      'Nine lines over the defaults: no code window, cover or section of its own, and the defaults\' grey is short on its cream.',
      'That shortness is what makes it a good docs example: a page, an ink, an accent, two fonts.',
    ],
    checks: checks('3.8 footer', '3.9', '2.4 warning', '2.5 warning', '2.8 orange, lit', '3.0 numbers'),
  },
  {
    name: 'night', line: "the landing's dark", closest: 'carbon', recommended: 'drop',
    summary: 'Carbon again; a built-in only as paper\'s dark pair.',
    options: {
      keep: 'As the landing has it: four of the six checks fail, code quotes at 2.2:1.',
      adjust: 'Only as paper\'s pair: info and important lighter (#2866ef, #8446f8), a code theme with no translucent punctuation (github-dark-high-contrast), line numbers #858d99.',
      drop: DROP,
    },
    why: [
      'Side by side it is carbon: near-black, white type, one warm signal colour, a faint warm light in a corner; the playground\'s dark too.',
      'Its case is the pair: paper and night are the landing\'s light and dark, and only ship together if the pair matters.',
      'Vitesse\'s colours are translucent: quotes and punctuation in code at 2.2:1.',
    ],
    checks: checks('5.9', '6.4', '2.8 info', '2.7 important', '2.2 quotes', '3.2 numbers'),
  },
  {
    name: 'orchard', line: 'plum on cream', closest: 'folio', recommended: 'drop',
    summary: 'Folio\'s territory; a docs example.',
    options: {
      keep: 'As the landing has it: four of the six checks fail.',
      adjust: 'Success and warning darker (#009138, #c36300), github-light-high-contrast and line numbers #66707b, as folio does.',
      drop: DROP,
    },
    why: [
      'Folio\'s territory: a cream page, serif headings, one deep accent; its sans text and the plum set it apart, not far.',
      'Over the defaults: status colours, code and line numbers short of the bar on its cream.',
      'A good docs example too: a palette and three fonts make a theme.',
    ],
    checks: checks('4.8', '6.0', '2.4 warning', '2.4 warning', '2.8 orange, lit', '3.0 numbers'),
  },
  {
    name: 'paper', line: "the landing's light", closest: 'meridian', recommended: 'adjust',
    summary: 'The landing\'s look, the most finished; another name (folio).',
    options: {
      keep: 'As the landing has it: four of the six checks fail, code punctuation at 1.6:1.',
      adjust: 'Success and warning darker (#00933b, #c66600), a code theme with no translucent punctuation (github-light-high-contrast), line numbers #6b7178 (4.9:1); a name apart from folio ("on paper").',
      drop: DROP,
    },
    why: [
      'The look of Arao\'s own landing: the theme a deck wears to look like the site.',
      'The most finished: its own code window, cover light and an orange darkened for text (5.3:1).',
      'Vitesse\'s translucent punctuation (1.6:1) and the defaults\' green and amber, as on every light page; and folio already says "on paper".',
    ],
    checks: checks('4.6', '4.4', '2.4 success', '2.5 warning', '1.6 punctuation', '3.1 numbers'),
  },
]

export const decisions: string[] = [
  'Per candidate: keep, adjust or drop. Recommended: adjust chalk, dusk and paper; drop harbor, night and orchard.',
  'Adjust means the fixes on each candidate\'s slide, in the PR that adds it: then measured again, and the built-in themes\' page (contrast table, sheets: npm run theme-sheets) updated.',
  'For a dropped one: a docs example ("a theme in a few lines": harbor is the shortest that reads well), or only the landing.',
  'Night ships only with paper, as the landing\'s light and dark pair; otherwise it is a second carbon.',
  'Paper, if kept: another name? Folio is already the theme "on paper".',
  'Seen on the built-in themes, measured the same way, outside this board\'s scope: a Stat\'s delta (a soft badge) on a card is 2.9:1 in meridian, folio and base, and terminal\'s info badge 2.8:1.',
]
