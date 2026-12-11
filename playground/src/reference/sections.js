// The component reference's sections (playground only): for each component, its controls, the
// live slide they build (a tree, tree.js: drawn and written as Pug from the same nodes), and the
// API rows the panel shows (read from the library's sources, api.js).
// A control: { key, label, type: 'choice' | 'toggle', options, default, token?, hint?, when? }.
// An option is a value or { value, label }; '' is "not written" (the default: nothing in the Pug).
// A control with `token` sets that custom property (in the style of the element its section says).
import { n } from './tree.js'

const choice = (key, label, options, def = options[0]?.value ?? options[0], extra = {}) => ({ key, label, type: 'choice', options, default: def, ...extra })
const toggle = (key, label, def = false, extra = {}) => ({ key, label, type: 'toggle', default: def, ...extra })
const token = (name, label, values, extra = {}) => choice(name, label, [{ value: '', label: 'default' }, ...values], '', { token: name, ...extra })
const opt = (value, label) => ({ value, label: label ?? String(value) })

// the custom properties a section's token controls set, for an element's style
export function tokenStyle(section, s, only) {
  const out = {}
  for (const c of section.controls) {
    if (!c.token || !s[c.key]) continue
    if (only && !only.includes(c.key)) continue
    if (c.when && !c.when(s)) continue
    out[c.token] = s[c.key]
  }
  return out
}

const slide = (attrs, ...kids) => n('Slide', { attrs }, ...kids)
const range = (k) => Array.from({ length: k }, (_, i) => i + 1)

// ---- Tables -------------------------------------------------------------------------------------
const tables = {
  id: 'tables',
  title: 'Tables',
  summary: 'A plain table, styled by the theme: striped body, small-capitals header over a strong rule, bold tfoot, caption as a source line under it.',
  controls: [
    choice('content', 'Content', [opt('figures'), opt('features', 'features (marks)')]),
    toggle('compact', '.compact'),
    toggle('elevated', '.elevated'),
    toggle('num', '.num on the table', true, { when: (s) => s.content === 'figures' }),
    choice('col', 'Column highlight', [opt('', 'none'), opt('2', '.highlight-2'), opt('3', '.highlight-3'), opt('4', '.highlight-4')]),
    toggle('row', 'tr.highlight (row 2)'),
    toggle('caption', 'caption', true),
    toggle('tfoot', 'tfoot', true, { when: (s) => s.content === 'figures' }),
    token('--ar-table-head-case', 'Header case', [opt('none'), opt('capitalize')]),
    token('--ar-table-head-bg', 'Header fill', [opt('color-mix(in srgb, var(--ar-accent) 12%, transparent)', 'accent tint'), opt('none')]),
    token('--ar-table-stripe', 'Stripe', [opt('transparent', 'none')]),
    token('--ar-table-border', 'Row border', [opt('1px solid color-mix(in srgb, currentColor 18%, transparent)', 'hairline')]),
  ],
  build(s, self) {
    const figures = s.content === 'figures'
    const cls = [s.compact && 'compact', s.elevated && 'elevated', figures && s.num && 'num', s.col && `highlight-${s.col}`]
    const heads = figures ? ['Region', '2024', '2025', 'Change'] : ['Feature', 'Free', 'Pro', 'Enterprise']
    const rows = figures
      ? [['EMEA', '4.1', '5.3', '+29%'], ['Americas', '6.0', '7.2', '+20%'], ['APAC', '1.8', '2.9', '+61%']]
      : [
          ['Single sign-on', ['no', 'No'], ['yes', 'Yes'], ['yes', 'Yes']],
          ['Audit log', ['no', 'No'], ['partial', '30 days'], ['yes', '1 year']],
          ['Support', ['partial', 'Email'], ['yes', 'Office hours'], ['yes', '24/7']],
        ]
    const cell = (c) => (Array.isArray(c) ? n('td', { class: [c[0]] }, c[1]) : n('td', c))
    return slide({},
      n('h2', 'Tables'),
      n('table', { class: cls, style: tokenStyle(self, s) },
        s.caption && n('caption', figures ? 'Revenue, € million. Source: finance, unaudited' : 'Plans as of this quarter'),
        n('thead', n('tr', heads.map((h) => n('th', h)))),
        n('tbody', rows.map((r, i) => n('tr', { class: [s.row && i === 1 && 'highlight'] }, figures ? r.map(cell) : [n('th', r[0]), ...r.slice(1).map(cell)]))),
        figures && s.tfoot && n('tfoot', n('tr', n('th', 'Total'), n('td', '11.9'), n('td', '15.4'), n('td', '+29%'))),
      ),
    )
  },
  api: { classes: ['Tables'], tokens: ['--ar-table-'] },
}

// ---- Cards --------------------------------------------------------------------------------------
const cards = {
  id: 'cards',
  title: 'Cards',
  summary: 'A surface for one block: padded, rounded (large step), raised by default; flat look unless a variant says.',
  controls: [
    choice('variant', 'Variant', [opt('', 'none (flat look)'), opt('flat', '.flat'), opt('outlined', '.outlined')]),
    choice('accent', '.accent on', [opt('none'), opt('middle'), opt('all')], 'middle'),
    toggle('icon', 'Icon first', true),
    choice('badge', 'Badge in the middle card', [opt('', 'none'), opt('inline', 'span.badge.accent'), opt('pin', 'span.badge.accent.pin')]),
    choice('rule', 'Rule', [opt('', 'none'), opt('rule'), opt('rule-top'), opt('rule-right'), opt('rule-bottom'), opt('rule-left')]),
    toggle('flat', '--ar-elevation: off (on the row)'),
    token('--ar-card-pad', '--ar-card-pad', [opt('.5em'), opt('1.3em')]),
    token('--ar-card-radius', '--ar-card-radius', [opt('var(--ar-radius-md)', 'md step'), opt('0')]),
    token('--ar-card-bg', '--ar-card-bg', [opt('color-mix(in srgb, currentColor 12%, transparent)', '12%'), opt('transparent')]),
  ],
  build(s, self) {
    const data = [
      { icon: 'lucide:rocket', name: 'Starter', text: 'One deck, a PDF' },
      { icon: 'lucide:users', name: 'Team', text: 'Every deck, one theme' },
      { icon: 'lucide:building-2', name: 'Enterprise', text: 'Your own theme' },
    ]
    return slide({},
      n('h2', 'Cards'),
      n('.cols-3', { style: s.flat ? { '--ar-elevation': 'off' } : {} },
        data.map((d, i) => {
          const accent = s.accent === 'all' || (s.accent === 'middle' && i === 1)
          return n('.card', { class: [s.variant, accent && 'accent', s.rule], style: tokenStyle(self, s) },
            i === 1 && s.badge && n('span.badge.accent', { class: [s.badge === 'pin' && 'pin'] }, 'Recommended'),
            s.icon && n('Icon', { attrs: { name: d.icon, size: '64' } }),
            n('h3', d.name),
            n('p', d.text),
          )
        }),
      ),
    )
  },
  api: { classes: ['Cards'], tokens: ['--ar-card-'] },
}

// ---- Badges -------------------------------------------------------------------------------------
const badges = {
  id: 'badges',
  title: 'Badges',
  summary: 'A small pill for a label: tone (colour) × style (fill), an optional status dot; flat, centred on cap height, one line (lint: NOWRAP).',
  controls: [
    choice('tone', 'Tone', [opt('', 'neutral (none)'), opt('neutral', '.neutral'), opt('accent', '.accent'), opt('success', '.success'), opt('warning', '.warning'), opt('danger', '.danger')], 'accent'),
    choice('style', 'Style', [opt('', 'soft (none)'), opt('soft', '.soft'), opt('solid', '.solid'), opt('outlined', '.outlined')]),
    toggle('dot', '.dot'),
    token('--ar-badge-size', '--ar-badge-size', [opt('.5em'), opt('.85em')]),
    token('--ar-badge-tint', '--ar-badge-tint', [opt('6%'), opt('28%')]),
    token('--ar-badge-pad', '--ar-badge-pad', [opt('.25em .5em'), opt('.6em 1em')]),
    token('--ar-badge-radius', '--ar-badge-radius', [opt('var(--ar-radius-sm)', 'sm step'), opt('0')]),
  ],
  build(s, self) {
    const b = (text) => n('span.badge', { class: [s.tone, s.style, s.dot && 'dot'], inline: true }, text)
    return slide({},
      n('h2', 'Badges'),
      n('.stack', { style: tokenStyle(self, s) },
        n('p.kicker', b('Case study')),
        n('h3', 'Release notes ', b('New')),
        n('p', 'The exporter ', b('Beta'), ' writes a page per step.'),
        n('table.compact',
          n('thead', n('tr', n('th', 'Service'), n('th', 'Status'))),
          n('tbody',
            n('tr', n('td', 'Exporter'), n('td', b('Shipped'))),
            n('tr', n('td', 'Presenter view'), n('td', b('In review'))),
          ),
        ),
      ),
    )
  },
  api: { classes: ['Badges'], tokens: ['--ar-badge-'], exclude: ['--ar-badge-pin'] },
}

// ---- Pinned badge -------------------------------------------------------------------------------
const pin = {
  id: 'pin',
  title: 'Pinned badge',
  summary: 'A badge first in a card, with .pin: on the card\'s edge, raised, taking no room. Placement by class (pin-*) or by token (--ar-badge-pin-*) on the card.',
  controls: [
    choice('x', 'Across', [opt('', 'default (theme)'), opt('pin-start', '.pin-start'), opt('pin-center', '.pin-center'), opt('pin-end', '.pin-end')]),
    choice('y', 'Edge', [opt('', 'default (theme)'), opt('pin-top', '.pin-top'), opt('pin-bottom', '.pin-bottom')]),
    choice('tone', 'Tone', [opt('accent', '.accent'), opt('', 'neutral'), opt('success', '.success')]),
    choice('style', 'Style', [opt('solid', '.solid'), opt('', 'soft'), opt('outlined', '.outlined')]),
    choice('card', 'Card', [opt('accent', '.accent'), opt('', 'plain'), opt('outlined', '.outlined')]),
    token('--ar-badge-pin-x', '--ar-badge-pin-x', [opt('0'), opt('.25'), opt('1')]),
    token('--ar-badge-pin-y', '--ar-badge-pin-y', [opt('1'), opt('.5')]),
    token('--ar-badge-pin-dx', '--ar-badge-pin-dx', [opt('-.6em'), opt('.6em')]),
    token('--ar-badge-pin-dy', '--ar-badge-pin-dy', [opt('-.3em'), opt('.4em')]),
    token('--ar-badge-pin-shadow', '--ar-badge-pin-shadow', [opt('none')]),
  ],
  build(s, self) {
    const plan = (name, text, pinned) => n('.card', { class: [pinned && s.card], style: pinned ? tokenStyle(self, s) : {} },
      pinned && n('span.badge.pin', { class: [s.tone, s.style, s.x, s.y] }, 'Most popular'),
      n('h3', name),
      n('p', text),
    )
    return slide({},
      n('h2', 'Pinned badge'),
      n('.cols-3', plan('Starter', 'One deck, a PDF'), plan('Team', 'Every deck, one theme', true), plan('Enterprise', 'Your own theme')),
    )
  },
  api: { classes: ['Badges'], classFilter: (c) => c.name.startsWith('pin'), tokens: ['--ar-badge-pin'] },
}

// ---- Rules --------------------------------------------------------------------------------------
const rules = {
  id: 'rules',
  title: 'Rules',
  summary: 'A bar along one side of a card, a Stat or a Callout: drawn inside its box, taking no room, its rounded corners kept.',
  controls: [
    choice('side', 'Class', [opt('rule', '.rule'), opt('rule-top', '.rule-top'), opt('rule-right', '.rule-right'), opt('rule-bottom', '.rule-bottom'), opt('rule-left', '.rule-left')], 'rule-left'),
    choice('where', 'Tokens written on', [opt('element', 'each element'), opt('row', 'the row')], 'element', { hint: '--ar-rule-side on a Stat is read on what it is in: compare the two' }),
    token('--ar-rule-look', '--ar-rule-look', [opt('band'), opt('capsule'), opt('short')]),
    token('--ar-rule-side', '--ar-rule-side', [opt('top'), opt('right'), opt('bottom'), opt('left')], { when: (s) => s.side === 'rule' }),
    token('--ar-rule-width', '--ar-rule-width', [opt('.1em'), opt('.45em')]),
    token('--ar-rule-color', '--ar-rule-color', [opt('var(--ar-success)', 'success'), opt('var(--ar-muted)', 'muted')]),
  ],
  build(s, self) {
    const t = tokenStyle(self, s)
    const own = s.where === 'element' ? t : {}
    return slide({},
      n('h2', 'Rules'),
      n('.cols-3', { style: s.where === 'row' ? t : {} },
        n('.card', { class: [s.side], style: own }, n('h3', 'Our pick'), n('p', 'A card with a rule')),
        n('Stat', { class: [s.side], style: own, attrs: { value: '64', unit: '%', label: 'Gross margin' } }),
        n('Callout', { class: [s.side], style: own, attrs: { type: 'key', title: 'Decision' } }, 'We move to Postgres in Q3.'),
      ),
    )
  },
  api: { classes: ['Rules'], tokens: ['--ar-rule-'] },
}

// ---- Stat / StatCard ----------------------------------------------------------------------------
const STATS = [
  { value: '98.6', unit: '%', label: 'Uptime', delta: '+0.4 pt', caption: 'Last 30 days' },
  { value: '120', unit: 'ms', label: 'p95 latency', delta: '−42 ms', good: 'down', caption: 'Checkout API' },
  { value: '€1.2M', label: 'Saved this year', delta: '+18%', caption: 'Finance, Q3' },
  { value: '4.7', label: 'Customer score', delta: '±0', caption: 'Survey, n = 412' },
]
const stat = {
  id: 'stat',
  title: 'Stat and StatCard',
  summary: 'A key figure: value (+ unit), label, delta pill with trend mark and tone. Stat never boxes itself; StatCard is a real .card with a Stat in it.',
  controls: [
    choice('comp', 'Component', [opt('Stat'), opt('StatCard')], 'StatCard'),
    choice('count', 'How many (in .cols-N)', [opt(1), opt(2), opt(3), opt(4)], 3),
    choice('delta', 'First: delta', [opt('+12%'), opt('−3.1%'), opt('±0'), opt(12, ':delta="12"'), opt('', 'none')], '+12%'),
    choice('trend', 'First: trend', [opt('', 'from the sign'), opt('up'), opt('down'), opt('flat'), opt('none')]),
    choice('good', 'First: good', [opt('', 'up (default)'), opt('down'), opt('none')]),
    toggle('unit', 'First: unit', true),
    choice('place', 'place (all)', [opt('', 'not set (token: below)'), opt('below'), opt('top-end'), opt('bottom-end')]),
    toggle('caption', 'Caption (slot)', false),
    choice('rule', 'Rule (all)', [opt('', 'none'), opt('rule-left'), opt('rule-top')]),
    choice('variant', 'Card variant', [opt('', 'none'), opt('outlined', '.outlined'), opt('accent', '.accent')], '', { when: (s) => s.comp === 'StatCard' }),
    token('--ar-stat-size', '--ar-stat-size', [opt('2em'), opt('3.4em')]),
    token('--ar-stat-delta-size', '--ar-stat-delta-size', [opt('.8'), opt('1.25')]),
    token('--ar-stat-value-color', '--ar-stat-value-color', [opt('var(--ar-accent)', 'accent')]),
    token('--ar-stat-label-color', '--ar-stat-label-color', [opt('var(--ar-muted)', 'muted')]),
  ],
  build(s, self) {
    const list = STATS.slice(0, s.count).map((d, i) => {
      const first = i === 0
      const attrs = { value: first && s.unit ? '98.6' : d.value }
      if (first ? s.unit : d.unit) attrs.unit = d.unit ?? '%'
      attrs.label = d.label
      const delta = first ? s.delta : d.delta
      if (delta !== '') attrs.delta = delta
      if (first && s.trend) attrs.trend = s.trend
      const good = first ? s.good : d.good
      if (good) attrs.good = good
      if (s.place) attrs.place = s.place
      return n(s.comp, { class: [s.rule, s.comp === 'StatCard' && s.variant], attrs }, s.caption && d.caption)
    })
    const style = tokenStyle(self, s)
    return slide({},
      n('h2', 'Stat and StatCard'),
      s.count === 1 ? n('div', { style }, list) : n(`.cols-${s.count}`, { style }, list),
    )
  },
  api: { props: 'stat', tokens: ['--ar-stat-'] },
}

// ---- Callout ------------------------------------------------------------------------------------
const CALLOUT_TEXT = {
  note: ['Good to know', 'Every service logs to stdout.'],
  tip: ['A better way', 'Cache the build between runs.'],
  key: ['Decision', 'We move to Postgres in Q3.'],
  warning: ['Watch the quota', 'The free tier stops at 10k requests a day.'],
  danger: ['Cannot be undone', 'Dropping the table deletes every backup.'],
}
const callout = {
  id: 'callout',
  title: 'Callout',
  summary: 'A boxed note that stands out: five types (colour + icon + the word a screen reader says), optional title, one look (tint, raised).',
  controls: [
    choice('type', 'type', [opt('', 'note (default)'), opt('tip'), opt('key'), opt('warning'), opt('danger')], 'warning'),
    toggle('title', 'title', true),
    choice('icon', 'icon', [opt('', "the type's"), opt('lucide:rocket'), opt('none')]),
    choice('content', 'Content', [opt('sentence'), opt('list')]),
    choice('rule', 'Rule', [opt('', 'none'), opt('rule-left'), opt('rule-top')]),
    choice('context', 'Where', [opt('after', 'after a list'), opt('cols', 'in .cols-2'), opt('alone', 'alone')]),
    token('--ar-callout-icon-align', '--ar-callout-icon-align', [opt('start')]),
    token('--ar-callout-tint', '--ar-callout-tint', [opt('0%'), opt('15%')]),
    token('--ar-callout-pad', '--ar-callout-pad', [opt('1em')]),
    token('--ar-callout-radius', '--ar-callout-radius', [opt('var(--ar-radius-lg)', 'lg step'), opt('0')]),
  ],
  build(s, self) {
    const type = s.type || 'note'
    const [title, text] = CALLOUT_TEXT[type]
    const attrs = {}
    if (s.type) attrs.type = s.type
    if (s.title) attrs.title = title
    if (s.icon) attrs.icon = s.icon
    const body = s.content === 'list' ? [n('ul', n('li', text), n('li', 'Say it in the words, not only the colour.'))] : [text]
    const box = n('Callout', { class: [s.rule], attrs, style: tokenStyle(self, s) }, body)
    const list = n('ul', n('li', 'One account per team'), n('li', 'Usage billed monthly'))
    return slide({},
      n('h2', 'Callout'),
      s.context === 'after' ? [list, box] : s.context === 'cols' ? n('.cols-2', list, box) : box,
    )
  },
  api: { props: 'callout', tokens: ['--ar-callout-'] },
}

// ---- Timeline -----------------------------------------------------------------------------------
const MILESTONES = [['Q1', 'Interviews with twelve customers'], ['Q2', 'A beta with three of them'], ['Q3', 'General availability'], ['Q4', 'Two more regions'], ['2027', 'A partner programme'], ['2028', 'Self-serve onboarding']]
const states = (s, i) => {
  const k = Number(s.current)
  if (!k) return []
  if (i + 1 === k) return ['current']
  if (!s.explicit) return []
  return [i + 1 < k ? 'done' : 'upcoming']
}
const timeline = {
  id: 'timeline',
  title: 'Timeline',
  summary: 'Milestones on a line (ol or ul): down the block, or .horizontal across it. current makes earlier items done and later ones upcoming.',
  controls: [
    toggle('horizontal', '.horizontal'),
    choice('list', 'List', [opt('ol'), opt('ul')]),
    choice('items', 'Items', [opt(3), opt(4), opt(5), opt(6)], 4),
    choice('current', 'li.current', [opt('', 'none'), ...range(6).map((i) => opt(String(i)))], '2'),
    toggle('explicit', 'Write .done / .upcoming too'),
    toggle('steps', 'v-step on each (from 2)'),
    token('--ar-timeline-dot-size', '--ar-timeline-dot-size', [opt('.35em'), opt('.8em')]),
    token('--ar-timeline-gap', '--ar-timeline-gap', [opt('.3em'), opt('1.4em')]),
    token('--ar-timeline-color', '--ar-timeline-color', [opt('var(--ar-success)', 'success')]),
  ],
  build(s, self) {
    return slide({},
      n('h2', 'Timeline'),
      n(`${s.list}.timeline`, { class: [s.horizontal && 'horizontal'], style: tokenStyle(self, s) },
        MILESTONES.slice(0, s.items).map(([when, what], i) => n('li', { class: states(s, i), step: s.steps && i > 0 ? i + 1 : null }, n('strong', when), n('p', what))),
      ),
    )
  },
  api: { classes: ['Timelines'], tokens: ['--ar-timeline-'] },
}

// ---- Process ------------------------------------------------------------------------------------
const STEPS = [['Discover', 'Interview the people who will use it'], ['Define', 'One problem worth solving'], ['Design', 'Sketch, test, choose'], ['Build', 'The smallest thing that answers it'], ['Measure', 'Ship to a few, then decide'], ['Scale', 'Roll it out to everyone']]
const process = {
  id: 'process',
  title: 'Process',
  summary: 'The steps of a process on an ol: one look, chevrons in the accent, numbered from the list; current puts a pointer under its arrow.',
  controls: [
    choice('items', 'Steps', [opt(3), opt(4), opt(5), opt(6)], 4),
    choice('current', 'li.current', [opt('', 'none'), ...range(6).map((i) => opt(String(i)))], ''),
    toggle('explicit', 'Write .done / .upcoming too'),
    choice('reveal', 'Reveal', [opt('', 'none'), opt('step', 'v-step'), opt('collapse', 'v-step.collapse')]),
    choice('form', 'Item markup', [opt('block', 'strong + p'), opt('inline', '#[strong] text')]),
    token('--ar-process-chevron-gap', '--ar-process-chevron-gap', [opt('0'), opt('.6')]),
    token('--ar-process-chevron-shade', '--ar-process-chevron-shade', [opt('none')]),
    token('--ar-process-size', '--ar-process-size', [opt('1.2em'), opt('2.2em')]),
    token('--ar-process-color', '--ar-process-color', [opt('var(--ar-fg)', 'text colour')]),
  ],
  build(s, self) {
    return slide({},
      n('h2', 'Process'),
      n('ol.process', { style: tokenStyle(self, s) },
        STEPS.slice(0, s.items).map(([name, what], i) => n('li', { class: states(s, i), step: s.reveal && i > 0 ? i + 1 : null, collapse: s.reveal === 'collapse' },
          s.form === 'inline' ? [n('strong', { inline: true }, name), ' ' + what] : [n('strong', name), n('p', what)],
        )),
      ),
    )
  },
  api: { classes: ['Processes'], tokens: ['--ar-process-'] },
}

// ---- Compare ------------------------------------------------------------------------------------
const OPTIONS = [
  { name: 'Build', text: 'Our own service, our own team', pros: ['Fits our process'], cons: ['Six months to a first release'], stat: { value: '6', unit: ' mo', label: 'To first release', delta: '+4 mo', good: 'down' } },
  { name: 'Buy', text: 'A vendor platform, configured', pros: ['Live next quarter'], cons: ['A licence per seat'], stat: { value: '2', unit: ' mo', label: 'To first release', delta: '−2 mo', good: 'down' } },
  { name: 'Partner', text: 'A shared build with an integrator', pros: ['Shared risk'], cons: ['Two roadmaps'], stat: { value: '4', unit: ' mo', label: 'To first release', delta: '±0' } },
  { name: 'Wait', text: 'Revisit after the next audit', pros: ['No spend now'], cons: ['The gap stays open'], stat: { value: '12', unit: ' mo', label: 'To first release', delta: '+10 mo', good: 'down' } },
]
const compare = {
  id: 'compare',
  title: 'Compare',
  summary: 'Slide(layout="compare"): two to four options side by side, each headed by its h3. No box or recommended mark of its own: say the pick with a card or a badge.',
  controls: [
    choice('count', 'Options', [opt(2), opt(3), opt(4)], 2),
    choice('content', 'Option content', [opt('text'), opt('pros', 'ul.pros + ul.cons'), opt('card', '.card'), opt('Stat'), opt('StatCard')], 'pros'),
    choice('marker', 'marker', [opt('', 'none'), opt("'vs'", "'vs'"), opt("'→'", "'→' (arrow)")], "'vs'"),
    choice('look', 'look', [opt('', 'columns (default)'), opt('panels')]),
    choice('align', 'align', [opt('', 'center (default)'), opt('start')]),
    choice('divider', 'divider', [opt('', 'hairline (default)'), opt('none')]),
    choice('pick', 'The pick (option 2)', [opt('', 'none'), opt('card', '.card.accent'), opt('badge', 'span.badge.accent'), opt('pin', '.card.accent + badge.pin')], 'pin'),
    toggle('kicker', 'p.kicker over each name'),
    toggle('steps', 'v-step on options 2…'),
  ],
  build(s) {
    const attrs = { layout: 'compare' }
    if (s.marker) attrs.marker = s.marker
    if (s.look) attrs.look = s.look
    if (s.align) attrs.align = s.align
    if (s.divider) attrs.divider = s.divider
    const statty = s.content === 'Stat' || s.content === 'StatCard'
    const options = OPTIONS.slice(0, s.count).map((o, i) => {
      const picked = i === 1 && s.pick
      const step = s.steps && i > 0 ? i + 1 : null
      if (statty) {
        const st = { ...o.stat }
        return n(s.content, { class: [picked && s.content === 'StatCard' && 'accent'], attrs: st, step }, o.name)
      }
      const inner = [
        picked && (s.pick === 'badge' || s.pick === 'pin') && n('span.badge.accent', { class: [s.pick === 'pin' && 'pin'] }, 'Recommended'),
        s.kicker && n('p.kicker', `Option ${i + 1}`),
        n('h3', o.name),
        s.content === 'pros'
          ? [n('ul.pros', { attrs: { 'aria-label': 'Pros' } }, o.pros.map((p) => n('li', p))), n('ul.cons', { attrs: { 'aria-label': 'Cons' } }, o.cons.map((c) => n('li', c)))]
          : n('p', o.text),
      ]
      const card = s.content === 'card' || (picked && (s.pick === 'card' || s.pick === 'pin'))
      return n(card ? '.card' : 'div', { class: [card && picked && (s.pick === 'card' || s.pick === 'pin') && 'accent'], step }, inner)
    })
    return slide(attrs, n('h2', 'Compare: build or buy'), options)
  },
  api: { params: 'compare', classes: ['Pros and cons'], tokens: ['--ar-pros-', '--ar-cons-'] },
}

// ---- Kicker -------------------------------------------------------------------------------------
const kicker = {
  id: 'kicker',
  title: 'Kicker',
  summary: 'p.kicker right before the slide\'s first h1/h2 joins the header, above the title (the title still names the slide). Anywhere else it looks the same.',
  controls: [
    choice('context', 'Where', [opt('header', 'slide header'), opt('section', 'section slide'), opt('card', 'in a card'), opt('split', 'split side')]),
    toggle('line', '.line', true),
    toggle('badge', 'span.badge in it'),
    token('--ar-kicker-case', '--ar-kicker-case', [opt('none'), opt('capitalize')]),
    token('--ar-kicker-tracking', '--ar-kicker-tracking', [opt('0'), opt('.25em')]),
    token('--ar-kicker-size', '--ar-kicker-size', [opt('.55em'), opt('.9em')]),
    token('--ar-kicker-color', '--ar-kicker-color', [opt('var(--ar-muted)', 'muted')]),
    token('--ar-kicker-line-width', '--ar-kicker-line-width', [opt('.8em'), opt('3em')], { when: (s) => s.line }),
  ],
  build(s, self) {
    const k = (text) => n('p.kicker', { class: [s.line && 'line'], style: tokenStyle(self, s) }, s.badge ? n('span.badge', { inline: true }, text) : text)
    if (s.context === 'section') return slide({ layout: 'section' }, k('Part 2'), n('h1', 'Kicker on a section'))
    if (s.context === 'card') return slide({}, n('h2', 'Kicker in a card'), n('.cols-2', n('.card', k('Case study'), n('h3', 'Acme Corp'), n('p', 'Forty decks, one theme')), n('.card', n('h3', 'Globex'), n('p', 'No kicker here'))))
    if (s.context === 'split') return slide({ layout: 'split' }, n('h2', 'Kicker on a split side'), n('div', k('Before'), n('h3', 'Slides by hand'), n('p', 'A week per talk')), n('div', k('After'), n('h3', 'Slides as code'), n('p', 'An afternoon')))
    return slide({}, k('Part 2 · Architecture'), n('h2', 'Kicker in the header'), n('p', 'The title still names the slide in the jump menu; the kicker sits above it, in the header.'))
  },
  api: { classes: ['Kicker'], tokens: ['--ar-kicker-'] },
}

// ---- Elevation ----------------------------------------------------------------------------------
const elevation = {
  id: 'elevation',
  title: 'Elevation',
  summary: 'Cards, StatCards and Callouts are raised by default; a table opts in with .elevated. --ar-elevation: off lays them flat — read on the parent.',
  controls: [
    choice('off', '--ar-elevation: off on', [opt('', 'nowhere (on)'), opt('row', 'the row'), opt('each', 'each element (no effect)')]),
    toggle('table', 'table.elevated', true),
    choice('layout', 'Slide', [opt('', 'default'), opt('section', 'layout="section"')]),
    token('--ar-elevated-shadow', '--ar-elevated-shadow', [opt('none'), opt('0 2px 4px rgba(0, 0, 0, .15), 0 24px 30px -18px rgba(0, 0, 0, .55)', 'stronger')]),
  ],
  build(s, self) {
    const each = s.off === 'each' ? { '--ar-elevation': 'off' } : {}
    const rowStyle = { ...(s.off === 'row' ? { '--ar-elevation': 'off' } : {}), ...tokenStyle(self, s) }
    return slide(s.layout ? { layout: s.layout } : {},
      s.layout === 'section' ? n('h1', 'Elevation on a section') : n('h2', 'Elevation'),
      n('.cols-4', { style: rowStyle },
        n('.card', { style: each }, n('h3', 'Card'), n('p', 'Raised')),
        n('StatCard', { style: each, attrs: { value: '64', unit: '%', label: 'StatCard' } }),
        n('Callout', { style: each, attrs: { type: 'tip' } }, 'A Callout'),
        n('table.compact', { class: [s.table && 'elevated'], style: each },
          n('thead', n('tr', n('th', 'Plan'), n('th', 'Price'))),
          n('tbody', n('tr', n('td', 'Starter'), n('td', '€9')), n('tr', n('td', 'Team'), n('td', '€29'))),
        ),
      ),
    )
  },
  api: { classes: ['Elevation'], tokens: ['--ar-elevation', '--ar-elevated-'] },
}

// ---- Radius -------------------------------------------------------------------------------------
const radius = {
  id: 'radius',
  title: 'Radius steps',
  summary: 'One theme radius (--ar-radius) makes the steps every component reads: sm (½×), md (1×), lg (2×), and pill for what is always round.',
  controls: [
    token('--ar-radius', '--ar-radius', [opt('0px'), opt('4px'), opt('10px'), opt('20px')]),
    token('--ar-radius-sm', '--ar-radius-sm', [opt('0px')]),
    token('--ar-radius-md', '--ar-radius-md', [opt('0px'), opt('var(--ar-radius-lg)', '= lg')]),
    token('--ar-radius-lg', '--ar-radius-lg', [opt('var(--ar-radius)', '= md'), opt('32px')]),
    token('--ar-radius-pill', '--ar-radius-pill', [opt('0px')]),
  ],
  build(s, self) {
    return slide({},
      n('h2', 'Radius steps'),
      n('.cols-3', { style: tokenStyle(self, s) },
        n('.card',
          n('span.badge.accent.pin', 'pill: badge'),
          n('h3', 'lg: card'),
          n('p', 'sm: ', n('span.highlight', { inline: true }, 'highlight'), ' marker'),
        ),
        n('.stack',
          n('Callout', { attrs: { type: 'key', title: 'md: Callout' } }, 'Inner corners follow'),
          n('StatCard', { attrs: { value: '64', unit: '%', label: 'lg: StatCard', delta: '+3 pt' } }),
        ),
        n('.stack',
          n('table.compact', n('thead', n('tr', n('th', 'lg'), n('th', 'table'))), n('tbody', n('tr', n('td', 'A'), n('td', '1')), n('tr', n('td', 'B'), n('td', '2')))),
          n('ol.timeline.horizontal', n('li', n('strong', 'pill')), n('li.current', n('strong', 'dots'))),
        ),
      ),
    )
  },
  api: { tokens: ['--ar-radius'] },
}

// ---- Layout lint --------------------------------------------------------------------------------
const lint = {
  id: 'lint',
  title: 'Layout lint',
  summary: 'What fits but wraps or misaligns without being meant to: marked with data-ar-nowrap (one line), data-ar-lines="N", data-ar-title-lines="N"; data-ar-wrap-ok silences. The panel runs the lint live.',
  controls: [
    choice('case', 'Demo', [opt('nowrap', 'data-ar-nowrap'), opt('lines', 'data-ar-lines="2"'), opt('badge', '.badge (NOWRAP)'), opt('kicker', '.kicker (NOWRAP)'), opt('stat', 'Stat value'), opt('title', 'long title')]),
    toggle('long', 'Text long enough to wrap', true),
    toggle('ok', 'data-ar-wrap-ok on the column'),
    choice('titleLines', 'data-ar-title-lines on Slide', [opt('', 'not set (2)'), opt('3')], '', { when: (s) => s.case === 'title' }),
  ],
  build(s) {
    const L = s.long
    const demo = {
      nowrap: n('p', { attrs: { 'data-ar-nowrap': true } }, L ? 'Quarterly revenue by region and product' : 'Revenue by region'),
      lines: n('p', { attrs: { 'data-ar-lines': '2' } }, L ? 'Three short lines at most is what this paragraph promises, and it breaks that promise on a narrow column.' : 'Two lines at most, kept.'),
      badge: n('p', n('span.badge.accent', { inline: true }, L ? 'Recommended for most teams' : 'Recommended')),
      kicker: n('p.kicker.line', L ? 'Part 2 · Architecture and operations' : 'Part 2'),
      stat: n('Stat', { attrs: { value: L ? '€1,234,567' : '€1.2M', label: 'Revenue' } }),
      title: n('p', 'The title is checked: more than two lines (or data-ar-title-lines) is reported.'),
    }[s.case]
    const attrs = {}
    if (s.case === 'title' && s.titleLines) attrs['data-ar-title-lines'] = s.titleLines
    const title = s.case === 'title' && L ? 'Layout lint: a title that runs on for far too long to stay on two lines of this slide' : 'Layout lint'
    return slide(attrs,
      n('h2', title),
      n('.cols-3',
        n('.card', { attrs: s.ok ? { 'data-ar-wrap-ok': true } : {} }, demo),
        n('.card', n('p.muted', 'A narrow column: one third of the body.')),
        n('.card', n('p.muted', 'The panel lists what the lint finds on this slide.')),
      ),
    )
  },
  api: { lint: true },
}

export const sections = [tables, cards, badges, pin, rules, stat, callout, timeline, process, compare, kicker, elevation, radius, lint]

export function defaultsOf(section) {
  return Object.fromEntries(section.controls.map((c) => [c.key, c.default ?? (c.type === 'toggle' ? false : '')]))
}
