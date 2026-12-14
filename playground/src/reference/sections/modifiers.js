// The modifiers: classes on an element or a component (rule, elevated, highlight, kicker), each
// one file of styles/modifiers/, tuned by tokens.
import { n } from '../tree.js'
import { choice, ex, opt, slide, toggle, token, tokenStyle } from '../kit.js'

const RULE_TONES = ['accent', 'neutral', 'info', 'success', 'warning', 'danger', 'important']
const SIDES = ['rule', 'rule-start', 'rule-end', 'rule-top', 'rule-bottom']
const mini = (cls, style) => n('table.compact', { class: cls, style }, n('thead', n('tr', n('th', 'Plan'), n('th', 'Price'))), n('tbody', n('tr', n('td', 'Team'), n('td', '€29')), n('tr', n('td', 'Pro'), n('td', '€49'))))

const rule = {
  id: 'rule',
  title: 'Rule',
  group: 'Modifiers',
  summary: 'A bar along one side of a surface (a Card, a StatCard, a Callout, a table, an .elevated block): .rule (the start) or a side class, a tone class for its colour. On anything else it draws nothing, and the lint says so.',
  props: [],
  controls: [
    choice('side', 'side', SIDES.map((x) => opt(x)), 'rule-start'),
    choice('tone', 'tone class', [opt('', 'none (its surface\'s)'), ...RULE_TONES.map((t) => opt(`rule-${t}`))]),
    token('--ar-rule-look', '--ar-rule-look', [opt('band'), opt('capsule'), opt('short')]),
    token('--ar-rule-width', '--ar-rule-width', [opt('.1em'), opt('.45em'), opt('.8em')]),
    token('--ar-rule-color', '--ar-rule-color', [opt('var(--ar-success-color)', 'success'), opt('var(--ar-muted-color)', 'muted')]),
    toggle('row', 'tokens on the row (else on each)'),
  ],
  build(s, self) {
    const t = tokenStyle(self, s)
    const own = s.row ? {} : t
    const cls = [s.side, s.tone]
    return slide({},
      n('h2', 'Rule'),
      n('.cols-3.text-sm', { style: s.row ? t : {}, attrs: {} },
        n('Card', { class: cls, style: own }, n('h3', 'A Card'), n('p', 'Its accent, or its tone\'s')),
        n('Card', { class: cls, style: own, attrs: { tone: 'success' } }, n('h3', 'A toned Card'), n('p', 'tone="success"')),
        n('StatCard', { class: cls, style: own, attrs: { value: '64', unit: '%', label: 'A StatCard' } }),
        n('Callout', { class: cls, style: own, attrs: { type: 'warning', title: 'A Callout' } }, 'Its type\'s colour'),
        mini(cls, own),
        n('ul.elevated', { class: cls, style: own }, n('li', 'An .elevated list'), n('li', 'Room for its markers')),
      ),
    )
  },
  howto: [
    n('Card.rule', n('h3', 'Our pick')),
    n('StatCard.rule-top.rule-success', { attrs: { value: '€1.2M', label: 'Saved this year' } }),
    n('Callout.rule-start', { attrs: { type: 'warning', title: 'Watch out' } }, 'It cannot be undone.'),
  ],
  howtoClass: ['text-sm'],
  gallery: [
    slide({},
      n('h2', 'Rule · every side, every look'),
      n('.cols-4.text-sm',
        ['band', 'capsule', 'short'].flatMap((look) => ['rule-start', 'rule-end', 'rule-top', 'rule-bottom'].map((side) => n('Card', { class: [side], style: look === 'band' ? {} : { '--ar-rule-look': look } }, n('h3', side), n('p', look === 'band' ? 'band (default)' : look)))),
      ),
    ),
    slide({},
      n('h2', 'Rule · every tone class'),
      n('.cols-4.text-sm',
        RULE_TONES.map((t) => n('Card', { class: ['rule-top', `rule-${t}`] }, n('h3', `rule-${t}`))),
        n('Card', { class: ['rule-top'], style: { '--ar-rule-color': 'var(--ar-muted-color)' } }, n('h3', '--ar-rule-color')),
      ),
    ),
    slide({},
      n('h2', 'Rule · thick ones keep their room'),
      n('.cols-3.text-sm', { style: { '--ar-rule-width': '.8em' } },
        ex('Card.rule-start, --ar-rule-width: .8em', n('Card.rule-start', n('h3', 'Its text'), n('p', 'starts past the bar'))),
        ex('table.rule-start: its first column too', mini(['rule-start'])),
        ex('ul.elevated.rule-start: the markers too', n('ul.elevated.rule-start', n('li', 'One'), n('li', 'Two'))),
        ex('Callout.rule-top', n('Callout.rule-top', { attrs: { type: 'tip' } }, 'Under the bar')),
        ex('StatCard.rule-bottom.rule-danger', n('StatCard.rule-bottom.rule-danger', { attrs: { value: '3', label: 'Incidents', delta: '+2', good: 'down' } })),
        ex('.elevated.rule-end (a div)', n('.elevated.rule-end', n('p', 'A block of mine'))),
      ),
    ),
  ],
  api: { classes: ['Rules'], tokens: ['--ar-rule-'] },
}

const elevation = {
  id: 'elevation',
  title: 'Elevation',
  group: 'Modifiers',
  summary: 'A shadow under a surface. Cards, StatCards, Callouts and tables are raised by default (a table inside another surface lies flat); .elevated raises any other block. --ar-elevation: none lays flat what is under it.',
  props: [],
  controls: [
    choice('off', '--ar-elevation: none on', [opt('', 'nowhere'), opt('row', 'the row'), opt('each', 'each element')]),
    toggle('elevated', '.elevated on the figure', true),
    choice('own', 'one kind\'s own token (on the row)', [opt('', 'none'), opt('--ar-card-elevation', '--ar-card-elevation: none'), opt('--ar-table-elevation', '--ar-table-elevation: none'), opt('--ar-callout-elevation', '--ar-callout-elevation: none')]),
    token('--ar-elevation', '--ar-elevation (on the row)', [opt('0 2px 4px rgb(0 0 0 / .15), 0 24px 30px -18px rgb(0 0 0 / .55)', 'stronger'), opt('0 0 0 2px var(--ar-accent-color)', 'a ring (no shadow)')]),
  ],
  build(s, self) {
    const each = s.off === 'each' ? { '--ar-elevation': 'none' } : {}
    const row = { ...(s.off === 'row' ? { '--ar-elevation': 'none' } : {}), ...(s.own ? { [s.own]: 'none' } : {}), ...tokenStyle(self, s) }
    return slide({},
      n('h2', 'Elevation'),
      n('.stack.text-sm', { style: row },
        n('.cols-3',
          n('Card', { style: each }, n('h3', 'Card'), n('p', 'Raised')),
          n('StatCard', { style: each, attrs: { value: '64', unit: '%', label: 'StatCard' } }),
          n('Callout', { style: each, attrs: { type: 'tip' } }, 'A Callout, raised'),
        ),
        n('.cols-3.top',
          mini([], each),
          n('figure', { class: [s.elevated && 'elevated'], style: { ...each, height: '240px' } }, n('Img', { attrs: { file: 'shapes.svg', fit: 'cover' } })),
          n('Card', { style: each }, n('h3', 'A table in a card'), mini([])),
        ),
      ),
    )
  },
  howto: [
    n('.cols-2', n('Card', n('h3', 'Raised')), n('figure.elevated', n('Img', { attrs: { file: 'shapes.svg' } }))),
    n('.cols-2', { style: { '--ar-elevation': 'none' } }, n('Card', n('h3', 'Flat')), n('Card', n('h3', 'Flat too'))),
    n('Card', n('table.compact.elevated', n('tbody', n('tr', n('td', 'Raised'), n('td', 'in a card'))))),
  ],
  howtoClass: ['text-sm'],
  gallery: [
    slide({},
      n('h2', 'Elevation · what is and is not a surface'),
      n('.cols-3.text-sm', { style: { height: '300px' } },
        ex('--ar-elevation: none, and a Snippet keeps its own shadow', n('Snippet', { style: { '--ar-elevation': 'none' }, attrs: { code: 'npm run dev', lang: 'sh' } })),
        ex('--ar-elevation: none: the Card lies flat, its pinned Badge keeps its own', n('Card', { style: { '--ar-elevation': 'none' } }, n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: true } }, 'Pinned'), n('h3', 'Card'))),
        ex('.elevated on a list item: a shadow, no block', n('ul', n('li', 'Plain'), n('li.elevated', 'Raised item'))),
      ),
    ),
  ],
  api: { classes: ['Elevation'], tokens: ['--ar-elevation', '--ar-elevated-', '--ar-card-elevation', '--ar-callout-elevation', '--ar-table-elevation'] },
}

const HL_TONES = ['accent', 'neutral', 'info', 'success', 'warning', 'danger', 'important']
const highlight = {
  id: 'highlight',
  title: 'Highlight',
  group: 'Modifiers',
  summary: 'In text, a marker behind the words; in a table, a tint behind a row, a cell, or a whole column (its header in the thead). A tone class gives its colour.',
  props: [],
  controls: [
    choice('text', 'in text', [opt('', 'none'), opt('highlight')], 'highlight'),
    choice('column', 'th.highlight (column)', [opt('', 'none'), opt('1', '2025'), opt('span', 'a header over two columns (colspan)')], '1'),
    toggle('row', 'tr.highlight (row 2)'),
    toggle('cell', 'td.highlight (a cell)'),
    choice('tone', 'tone class on them', [opt('', 'none (its colour)'), ...HL_TONES.map((t) => opt(`highlight-${t}`))]),
    choice('cellTone', 'the cell\'s own tone', [opt('', 'none'), opt('highlight-danger'), opt('highlight-info')], '', { when: (s) => s.cell }),
    token('--ar-highlight-color', '--ar-highlight-color', [opt('var(--ar-success-color)', 'success'), opt('#eab308', 'a yellow')]),
  ],
  build(s, self) {
    const tone = s.tone ? [s.tone] : []
    const span = s.column === 'span'
    const head = span
      ? [n('tr', n('th', { attrs: { rowspan: '2' } }, 'Region'), n('th', { attrs: { colspan: '2' }, class: ['highlight', ...tone] }, 'Revenue'), n('th', { attrs: { rowspan: '2' } }, 'Change')), n('tr', n('th', '2024'), n('th', '2025'))]
      : [n('tr', n('th', 'Region'), n('th', '2024'), n('th', { class: s.column === '1' ? ['highlight', ...tone] : [] }, '2025'), n('th', 'Change'))]
    const rows = [['EMEA', '4.1', '5.3', '+29%'], ['Americas', '6.0', '7.2', '+20%'], ['APAC', '1.8', '2.9', '+61%']]
    return slide({},
      n('h2', 'Highlight'),
      n('.stack', { style: tokenStyle(self, s) },
        n('p', 'Ship ', s.text ? n('span', { class: ['highlight', ...tone], inline: true }, 'on Fridays') : 'on Fridays', ', with one command.'),
        n('table.compact.text-sm',
          n('thead', head),
          n('tbody', rows.map((r, i) => n('tr', { class: s.row && i === 1 ? ['highlight', ...tone] : [] }, r.map((c, j) => n('td', { class: s.cell && i === 2 && j === 2 ? ['highlight', s.cellTone || null, ...(s.cellTone ? [] : tone)] : [] }, c))))),
          n('tfoot', n('tr', n('th', 'Total'), n('td', '11.9'), n('td', '15.4'), n('td', '+29%'))),
        ),
      ),
    )
  },
  howto: [
    n('p', 'Ship ', n('span.highlight', { inline: true }, 'on Fridays'), ', with one command.'),
    n('p', n('strong.highlight.highlight-success', { inline: true }, 'Green'), ' builds only.'),
    n('table.compact', n('thead', n('tr', n('th', 'Region'), n('th.highlight', '2025'))), n('tbody', n('tr', n('td', 'EMEA'), n('td', '5.3')), n('tr.highlight.highlight-info', n('td', 'APAC'), n('td', '2.9')))),
  ],
  howtoClass: ['text-sm'],
  gallery: [
    slide({},
      n('h2', 'Highlight · every tone, in text'),
      n('.cols-2.text-sm',
        HL_TONES.map((t) => n('p', 'A word ', n('span', { class: ['highlight', `highlight-${t}`], inline: true }, `highlight-${t}`), ' in a line.')),
        n('p', 'Across a line break: ', n('span.highlight', { inline: true }, 'a marker that runs long enough to break onto the next line with its words')),
      ),
    ),
    slide({},
      n('h2', 'Highlight · in a table, who wins'),
      n('.cols-2.text-sm',
        ex('a column (danger) crossed by a row (info): the column wins',
          n('table.compact', n('thead', n('tr', n('th', 'Region'), n('th', '2024'), n('th.highlight.highlight-danger', '2025'))), n('tbody', n('tr', n('td', 'EMEA'), n('td', '4.1'), n('td', '5.3')), n('tr.highlight.highlight-info', n('td', 'APAC'), n('td', '1.8'), n('td', '2.9')), n('tr', n('td', 'LATAM'), n('td', '0.9'), n('td', '1.2'))), n('tfoot', n('tr', n('th', 'Total'), n('td', '6.8'), n('td', '9.4'))))),
        ex('a cell\'s own tone wins over both',
          n('table.compact', n('thead', n('tr', n('th', 'Region'), n('th', '2024'), n('th.highlight.highlight-danger', '2025'))), n('tbody', n('tr', n('td', 'EMEA'), n('td', '4.1'), n('td', '5.3')), n('tr.highlight.highlight-info', n('td', 'APAC'), n('td', '1.8'), n('td.highlight.highlight-success', '2.9')), n('tr', n('td', 'LATAM'), n('td', '0.9'), n('td', '1.2'))))),
        ex('a header over two columns highlights both; a label across the total does not',
          n('table.compact', n('thead', n('tr', n('th', { attrs: { rowspan: '2' } }, 'Region'), n('th.highlight', { attrs: { colspan: '2' } }, 'Revenue'), n('th', { attrs: { rowspan: '2' } }, 'Δ')), n('tr', n('th', '2024'), n('th', '2025'))), n('tbody', n('tr', n('td', 'EMEA'), n('td', '4.1'), n('td', '5.3'), n('td', '+29%'))), n('tfoot', n('tr', n('th', { attrs: { colspan: '2' } }, 'Total'), n('td', '5.3'), n('td', '+29%'))))),
        ex('.accent and .muted on a row: text colour only',
          n('table.compact', n('tbody', n('tr.accent', n('td', 'Accent row'), n('td', '1')), n('tr.muted', n('td', 'Muted row'), n('td', '2'))))),
      ),
    ),
  ],
  api: { classes: ['Highlight'], tokens: ['--ar-highlight-'] },
}

const kicker = {
  id: 'kicker',
  title: 'Kicker',
  group: 'Modifiers',
  summary: 'p.kicker right before the slide\'s title joins its header, above the title (which still names the slide). Two looks: a short line (line) or its words alone (plain); the theme picks the default.',
  props: [],
  controls: [
    choice('context', 'Where', [opt('header', 'the slide\'s header'), opt('section', 'a section slide'), opt('card', 'in a card'), opt('split', 'a side of split')]),
    choice('look', 'look', [opt('', 'the theme\'s (--ar-kicker-look)'), opt('kicker-line'), opt('kicker-plain')]),
    toggle('badge', 'a Badge in it'),
    token('--ar-kicker-look', '--ar-kicker-look (on the slide)', [opt('line'), opt('plain')]),
    token('--ar-kicker-case', '--ar-kicker-case', [opt('none'), opt('capitalize')]),
    token('--ar-kicker-tracking', '--ar-kicker-tracking', [opt('0'), opt('.25em')]),
    token('--ar-kicker-size', '--ar-kicker-size', [opt('.55em'), opt('.9em')]),
    token('--ar-kicker-color', '--ar-kicker-color', [opt('var(--ar-muted-color)', 'muted')]),
    token('--ar-kicker-line-width', '--ar-kicker-line-width', [opt('.8em'), opt('3em')]),
    token('--ar-kicker-line-color', '--ar-kicker-line-color', [opt('var(--ar-accent-color)', 'accent')]),
  ],
  build(s, self) {
    const style = tokenStyle(self, s)
    const lookToken = style['--ar-kicker-look']
    delete style['--ar-kicker-look']
    const k = (text) => n('p.kicker', { class: [s.look], style }, s.badge ? n('Badge', { attrs: { tone: 'accent' }, inline: true }, text) : text)
    const sl = (attrs, ...kids) => n('Slide', { attrs, style: lookToken ? { '--ar-kicker-look': lookToken } : {} }, ...kids)
    if (s.context === 'section') return sl({ layout: 'section' }, k('Part 2'), n('h1', 'Kicker on a section'))
    if (s.context === 'card') return sl({}, n('h2', 'Kicker in a card'), n('.cols-2', n('Card', k('Case study'), n('h3', 'Acme Corp'), n('p', 'Forty decks, one theme')), n('Card', n('h3', 'Globex'), n('p', 'No kicker here'))))
    if (s.context === 'split') return sl({ layout: 'split' }, n('h2', 'Kicker on a split side'), n('div', k('Before'), n('h3', 'Slides by hand'), n('p', 'A week per talk')), n('div', k('After'), n('h3', 'Slides as code'), n('p', 'An afternoon')))
    return sl({}, k('Part 2 · Architecture'), n('h2', 'Kicker in the header'), n('p', 'The title still names the slide in the jump menu; the kicker sits above it, in the header.'))
  },
  howto: [
    n('p.kicker', 'Part 2 · Architecture'),
    n('p.kicker.kicker-plain', 'Case study'),
    n('p.kicker.kicker-plain', n('Badge', { attrs: { tone: 'accent' }, inline: true }, 'Part 2')),
  ],
  howtoClass: [],
  gallery: [
    slide({},
      n('h2', 'Kicker · looks, and where'),
      n('.cols-3.text-sm',
        ex('p.kicker (the theme\'s look)', n('Card', n('p.kicker', 'Case study'), n('h3', 'Acme'))),
        ex('p.kicker.kicker-line', n('Card', n('p.kicker.kicker-line', 'Case study'), n('h3', 'Acme'))),
        ex('p.kicker.kicker-plain', n('Card', n('p.kicker.kicker-plain', 'Case study'), n('h3', 'Acme'))),
        ex('a Badge in a plain kicker: a pill above', n('Card', n('p.kicker.kicker-plain', n('Badge', { attrs: { tone: 'success' }, inline: true }, 'Shipped')), n('h3', 'Exporter'))),
        ex('a Badge in a kicker with its line', n('Card', n('p.kicker', n('Badge', { attrs: { tone: 'accent', look: 'solid' }, inline: true }, 'New')), n('h3', 'Presenter'))),
        ex('over a CompareOption\'s name', n('Compare', n('CompareOption', n('p.kicker', 'Option 1'), n('h3', 'Build')), n('CompareOption', n('p.kicker', 'Option 2'), n('h3', 'Buy')))),
      ),
    ),
    n('Slide', { attrs: { kind: undefined, layout: 'grid', 'layout-columns': '3' } },
      n('h2', 'Kicker · in grid blocks'),
      n('div', n('p.kicker', 'Part 1'), n('h3', 'Discover'), n('p', 'Interviews')),
      n('div', n('p.kicker', 'Part 2'), n('h3', 'Define'), n('p', 'One problem')),
      n('div', n('h3', 'No kicker'), n('p', 'For comparison')),
    ),
  ],
  api: { classes: ['Kicker'], tokens: ['--ar-kicker-'] },
}

export { rule, elevation, highlight, kicker }
