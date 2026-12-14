// Table: a plain table, or the same rows in Table (its props the table's classes).
import { n } from '../tree.js'
import { choice, ex, opt, slide, toggle, token, tokenStyle } from '../kit.js'

const FIGURES = { heads: ['Region', '2024', '2025', 'Change'], rows: [['EMEA', '4.1', '5.3', '+29%'], ['Americas', '6.0', '7.2', '+20%'], ['APAC', '1.8', '2.9', '+61%']], foot: ['Total', '11.9', '15.4', '+29%'] }
const FEATURES = {
  heads: ['Feature', 'Free', 'Pro', 'Enterprise'],
  rows: [
    ['Single sign-on', ['no', 'No'], ['yes', 'Yes'], ['yes', 'Yes']],
    ['Audit log', ['no', 'No'], ['partial', '30 days'], ['yes', '1 year']],
    ['Support', ['partial', 'Email'], ['yes', 'Office hours'], ['yes', '24/7']],
  ],
}
const cell = (c, extra = []) => (Array.isArray(c) ? n('td', { class: [c[0], ...extra] }, c[1]) : n('td', { class: extra }, c))
const thead = (heads, hl) => n('thead', n('tr', heads.map((h, i) => n('th', { class: [hl === i && 'highlight'] }, h))))

export default {
  id: 'table',
  title: 'Table',
  group: 'Components',
  summary: 'Figures across rows and columns: a plain table (or Table, the same rows by name, its props the table\'s classes). Striped, its header a label, figures aligned on their own, a surface raised by default.',
  props: ['Table'],
  controls: [
    choice('as', 'Written as', [opt('table', 'table (HTML)'), opt('Table', 'Table (component)')]),
    choice('content', 'Content', [opt('figures'), opt('features', 'features (marks)')]),
    toggle('compact', 'compact'),
    choice('num', 'figures', [opt('', 'found on their own'), opt('num', 'num (every column but the first)'), opt('text', 'text (none)')]),
    choice('col', 'th.highlight (a column)', [opt('', 'none'), opt(1, 'column 2'), opt(2, 'column 3'), opt(3, 'column 4')]),
    toggle('row', 'tr.highlight (row 2)'),
    choice('tone', 'its tone class', [opt('', 'none'), opt('highlight-success'), opt('highlight-danger'), opt('highlight-info')], '', { when: (s) => s.col !== '' || s.row }),
    toggle('caption', 'caption', true),
    toggle('tfoot', 'tfoot (a total)', true, { when: (s) => s.content === 'figures' }),
    choice('rule', 'rule', [opt('', 'none'), opt('rule-start'), opt('rule-top')]),
    toggle('inCard', 'In a Card (lies flat)'),
    token('--ar-table-head-case', '--ar-table-head-case', [opt('none'), opt('capitalize')]),
    token('--ar-table-head-bg-color', '--ar-table-head-bg-color', [opt('color-mix(in srgb, var(--ar-accent-color) 12%, transparent)', 'accent tint')]),
    token('--ar-table-stripe-tint', '--ar-table-stripe-tint', [opt('transparent', 'none')]),
    token('--ar-table-border', '--ar-table-border', [opt('1px solid color-mix(in srgb, currentColor 18%, transparent)', 'hairline')]),
    token('--ar-table-radius', '--ar-table-radius', [opt('0')]),
    token('--ar-table-elevation', '--ar-table-elevation', [opt('none')]),
  ],
  build(s, self) {
    const figures = s.content === 'figures'
    const d = figures ? FIGURES : FEATURES
    const tone = s.tone ? [s.tone] : []
    const asTable = s.as === 'Table'
    const cls = [!asTable && s.compact && 'compact', !asTable && s.num, s.rule]
    const attrs = asTable ? { compact: s.compact || undefined, num: s.num === 'num' || undefined, text: s.num === 'text' || undefined } : {}
    const head = n('thead', n('tr', d.heads.map((h, i) => n('th', { class: s.col === i ? ['highlight', ...tone] : [] }, h))))
    const rows = n('tbody', d.rows.map((r, i) => n('tr', { class: s.row && i === 1 ? ['highlight', ...tone] : [] }, figures ? r.map((c) => cell(c)) : [n('th', r[0]), ...r.slice(1).map((c) => cell(c))])))
    const t = n(asTable ? 'Table' : 'table', { class: cls, attrs, style: tokenStyle(self, s) },
      s.caption && n('caption', figures ? 'Revenue, € million. Source: finance, unaudited' : 'Plans as of this quarter'),
      head, rows,
      figures && s.tfoot && n('tfoot', n('tr', n('th', d.foot[0]), ...d.foot.slice(1).map((c) => n('td', c)))),
    )
    return slide({}, n('h2', 'Table'), s.inCard ? n('Card', n('h3', 'Quarterly revenue'), t) : t)
  },
  howto: [
    n('table',
      n('caption', 'Source: finance, unaudited'),
      n('thead', n('tr', n('th', 'Region'), n('th', '2024'), n('th.highlight', '2025'))),
      n('tbody', n('tr', n('td', 'EMEA'), n('td', '4.1'), n('td', '5.3')), n('tr', n('td', 'APAC'), n('td', '1.8'), n('td', '2.9'))),
      n('tfoot', n('tr', n('th', 'Total'), n('td', '5.9'), n('td', '8.2')))),
    n('Table', { attrs: { compact: true } },
      n('tbody', n('tr', n('th', 'SSO'), n('td.yes', 'Yes'), n('td.partial', 'Add-on')))),
  ],
  howtoClass: ['text-sm'],
  gallery: [
    slide({},
      n('h2', 'Table · figures found on their own'),
      n('.cols-3.text-sm',
        ex('currencies, %, k/M: aligned at the end', n('table.compact', thead(['Plan', 'Price', 'Share']), n('tbody', n('tr', n('td', 'Starter'), n('td', '€9/mo'), n('td', '12.5%')), n('tr', n('td', 'Team'), n('td', '$1,299.00'), n('td', '1.2M')), n('tr', n('td', 'Pro'), n('td', '29 €'), n('td', '-3'))))),
        ex('names with digits are no figures: Q2, v1.2, AB-123', n('table.compact', thead(['Release', 'When', 'Ticket']), n('tbody', n('tr', n('td', 'v1.2'), n('td', 'Q2'), n('td', 'AB-123')), n('tr', n('td', 'v1.3'), n('td', 'Q3'), n('td', 'AB-140'))))),
        ex('th.num / th.text on a column\'s header say it', n('table.compact', n('thead', n('tr', n('th', 'Service'), n('th.text', 'Port'), n('th.num', 'p95'))), n('tbody', n('tr', n('td', 'API'), n('td', '8080'), n('td', '120 ms')), n('tr', n('td', 'Search'), n('td', '9200'), n('td', '84 ms'))))),
      ),
      n('.cols-2.text-sm',
        ex('blanks and dashes do not count against a column', n('table.compact', thead(['Region', 'Q1', 'Q2']), n('tbody', n('tr', n('td', 'EMEA'), n('td', '4.1'), n('td', '—')), n('tr', n('td', 'APAC'), n('td', ''), n('td', '2.9'))))),
        ex('a th first in a body row is its header', n('table.compact', thead(['', 'Free', 'Pro']), n('tbody', n('tr', n('th', 'Seats'), n('td', '1'), n('td', '10')), n('tr', n('th', 'Decks'), n('td', '3'), n('td', 'Unlimited'))))),
      ),
    ),
    slide({},
      n('h2', 'Table · marks: yes, no, partial'),
      n('.cols-2.text-sm',
        ex('td.yes Yes · td.no No · td.partial 30 days', n('table.compact', thead(FEATURES.heads), n('tbody', FEATURES.rows.map((r) => n('tr', n('th', r[0]), ...r.slice(1).map((c) => cell(c))))))),
        ex('the mark alone: its words visually hidden', n('table.compact', thead(['Feature', 'Free', 'Pro']), n('tbody',
          n('tr', n('th', 'SSO'), n('td.no', n('span.visually-hidden', { inline: true }, 'No')), n('td.yes', n('span.visually-hidden', { inline: true }, 'Yes'))),
          n('tr', n('th', 'Audit log'), n('td.partial', n('span.visually-hidden', { inline: true }, 'Partly')), n('td.yes', n('span.visually-hidden', { inline: true }, 'Yes')))))),
      ),
    ),
    slide({},
      n('h2', 'Table · raised, flat, ruled'),
      n('.cols-3.text-sm',
        ex('on the slide: raised', n('table.compact', thead(['Plan', 'Price']), n('tbody', n('tr', n('td', 'Team'), n('td', '€29')), n('tr', n('td', 'Pro'), n('td', '€49'))))),
        ex('in a Card: flat', n('Card', n('table.compact', thead(['Plan', 'Price']), n('tbody', n('tr', n('td', 'Team'), n('td', '€29')), n('tr', n('td', 'Pro'), n('td', '€49')))))),
        ex('in a Card, table.elevated: raised', n('Card', n('table.compact.elevated', thead(['Plan', 'Price']), n('tbody', n('tr', n('td', 'Team'), n('td', '€29')), n('tr', n('td', 'Pro'), n('td', '€49')))))),
        ex('rule-start: along its rows, caption out of it', n('table.compact.rule-start', n('caption', 'Source: finance'), thead(['Plan', 'Price']), n('tbody', n('tr', n('td', 'Team'), n('td', '€29')), n('tr', n('td', 'Pro'), n('td', '€49'))))),
        ex('rule-top: over the header', n('table.compact.rule-top.rule-success', thead(['Plan', 'Price']), n('tbody', n('tr', n('td', 'Team'), n('td', '€29')), n('tr', n('td', 'Pro'), n('td', '€49'))))),
        ex('--ar-elevation: none: flat on the slide', n('table.compact', { style: { '--ar-elevation': 'none' } }, thead(['Plan', 'Price']), n('tbody', n('tr', n('td', 'Team'), n('td', '€29')), n('tr', n('td', 'Pro'), n('td', '€49'))))),
      ),
    ),
  ],
  api: { classes: ['Tables'], tokens: ['--ar-table-'] },
}
