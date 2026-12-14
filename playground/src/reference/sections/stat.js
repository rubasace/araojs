// Stat and StatCard: a key figure, its label, its delta (a Badge), its caption.
import { n } from '../tree.js'
import { TONES, choice, ex, opt, slide, toggle, token, tokenStyle } from '../kit.js'

const STATS = [
  { value: '98.6', unit: '%', label: 'Uptime', delta: '+0.4 pt', caption: 'Last 30 days' },
  { value: '120', unit: 'ms', label: 'p95 latency', delta: '−42 ms', good: 'down', caption: 'Checkout API' },
  { value: '€1.2M', label: 'Saved this year', delta: '+18%', caption: 'Finance, Q3' },
  { value: '4.7', label: 'Customer score', delta: '±0', caption: 'Survey, n = 412' },
]

export default {
  id: 'stat',
  title: 'Stat and StatCard',
  group: 'Components',
  summary: 'A key figure: value (and unit), label, a delta drawn as a Badge in the tone good or bad gives it, a caption. Stat never draws a box; StatCard is a Card with a Stat in it.',
  props: ['Stat', 'StatCard'],
  controls: [
    choice('comp', 'Component', [opt('Stat'), opt('StatCard')], 'StatCard'),
    choice('count', 'How many (in .cols-N)', [opt(1), opt(2), opt(3), opt(4)], 3),
    choice('delta', 'First: delta', [opt('+12%'), opt('−3.1%'), opt('±0'), opt(12, ':delta="12"'), opt('', 'none')], '+12%'),
    choice('trend', 'First: trend', [opt('', 'from the sign'), opt('up'), opt('down'), opt('flat'), opt('none')], '', { hint: 'a trend the sign does not say warns in development' }),
    choice('good', 'First: good', [opt('', 'up (default)'), opt('down'), opt('none')]),
    toggle('unit', 'First: unit', true),
    toggle('caption', 'Caption (its slot)'),
    choice('place', '--ar-stat-delta-place (on the row)', [opt('', 'below (default)'), opt('top-end'), opt('bottom-end')]),
    choice('tone', 'StatCard tone', [opt('', 'none'), ...TONES.map((t) => opt(t))], '', { when: (s) => s.comp === 'StatCard' }),
    choice('look', 'StatCard look', [opt('', 'soft (default)'), opt('outlined')], '', { when: (s) => s.comp === 'StatCard' }),
    choice('rule', 'StatCard rule', [opt('', 'none'), opt('rule'), opt('rule-top')], '', { when: (s) => s.comp === 'StatCard' }),
    token('--ar-stat-size', '--ar-stat-size', [opt('2em'), opt('3.4em')]),
    token('--ar-stat-delta-size', '--ar-stat-delta-size', [opt('.8'), opt('1.25')]),
    token('--ar-stat-value-color', '--ar-stat-value-color', [opt('var(--ar-accent-color)', 'accent'), opt('var(--ar-fg-color)', 'text')]),
    token('--ar-stat-label-color', '--ar-stat-label-color', [opt('var(--ar-fg-color)', 'text')]),
    token('--ar-stat-good-color', '--ar-stat-good-color', [opt('var(--ar-accent-color)', 'accent')]),
    token('--ar-stat-icon-up', '--ar-stat-icon-up', [opt('none')], { hint: 'a CSS image (any SVG), drawn in the delta\'s colour' }),
  ],
  build(s, self) {
    const list = STATS.slice(0, s.count).map((d, i) => {
      const first = i === 0
      const attrs = { value: d.value }
      if (d.unit && (!first || s.unit)) attrs.unit = d.unit
      attrs.label = d.label
      const delta = first ? s.delta : d.delta
      if (delta !== '') attrs.delta = delta
      if (first && s.trend) attrs.trend = s.trend
      const good = first ? s.good : d.good
      if (good) attrs.good = good
      const card = s.comp === 'StatCard'
      if (card && s.tone) attrs.tone = s.tone
      if (card && s.look) attrs.look = s.look
      return n(s.comp, { class: [card && s.rule], attrs }, s.caption && d.caption)
    })
    const style = { ...(s.place ? { '--ar-stat-delta-place': s.place } : {}), ...tokenStyle(self, s) }
    return slide({},
      n('h2', 'Stat and StatCard'),
      s.count === 1 ? n('div', { style }, list) : n(`.cols-${s.count}`, { style }, list),
    )
  },
  howto: [
    n('Stat', { attrs: { value: '98.6%', label: 'Uptime', delta: '+0.4 pt' } }),
    n('Stat', { attrs: { value: '120', unit: 'ms', label: 'p95 latency', delta: '−42 ms', good: 'down' } }),
    n('StatCard.rule-top', { attrs: { value: '€1.2M', label: 'Saved this year', tone: 'success' } }, 'Finance, Q3 report'),
  ],
  howtoClass: ['text-sm'],
  gallery: [
    slide({},
      n('h2', 'Stat and StatCard · good, bad, neutral'),
      n('.cols-4.text-sm',
        n('Stat', { attrs: { value: '12', unit: '%', label: 'Growth: up is good', delta: '+3 pt' } }),
        n('Stat', { attrs: { value: '120', unit: 'ms', label: 'Latency: down is good', delta: '−42 ms', good: 'down' } }),
        n('Stat', { attrs: { value: '162', unit: 'ms', label: 'Latency got worse', delta: '+42 ms', good: 'down' } }),
        n('Stat', { attrs: { value: '4.7', label: 'good="none": neutral', delta: '+0.2', good: 'none' } }),
        n('StatCard', { attrs: { value: '98.6', unit: '%', label: 'flat: ±', delta: '±0' } }),
        n('StatCard', { attrs: { value: '3', unit: '×', label: ':delta="12" (a number)', delta: 12 } }),
        n('StatCard', { attrs: { value: '-3', unit: '%', label: 'a hyphen: a minus', delta: '-1.2%' } }),
        n('StatCard', { attrs: { value: '0', label: 'trend="none": no mark', delta: 'n/a', trend: 'none' } }),
      ),
    ),
    slide({},
      n('h2', 'Stat and StatCard · where the delta is'),
      n('.stack.text-sm',
        ex('--ar-stat-delta-place: top-end (on the row)', n('.cols-3', { style: { '--ar-stat-delta-place': 'top-end' } }, STATS.slice(0, 3).map((d) => n('StatCard', { attrs: { value: d.value, unit: d.unit, label: d.label, delta: d.delta, good: d.good } })))),
        ex('--ar-stat-delta-place: bottom-end', n('.cols-3', { style: { '--ar-stat-delta-place': 'bottom-end' } }, STATS.slice(0, 3).map((d) => n('StatCard', { attrs: { value: d.value, unit: d.unit, label: d.label, delta: d.delta, good: d.good } }, d.caption)))),
      ),
    ),
    slide({},
      n('h2', 'Stat and StatCard · rows that share their lines'),
      n('.stack.text-sm',
        ex('captions of different lengths: figures, labels and deltas stay level',
          n('.cols-3',
            n('StatCard', { attrs: { value: '98.6', unit: '%', label: 'Uptime', delta: '+0.4 pt' } }, 'Last 30 days'),
            n('StatCard', { attrs: { value: '120', unit: 'ms', label: 'p95 latency of the checkout and the search APIs', delta: '−42 ms', good: 'down' } }),
            n('StatCard', { attrs: { value: '€1.2M', label: 'Saved', delta: '+18%' } }, 'Finance, Q3 report, unaudited figures from the quarterly close'),
          )),
        ex('StatCard takes a Card\'s tone and look, and its classes',
          n('.cols-4',
            n('StatCard', { attrs: { value: '64', unit: '%', label: 'tone="accent"', tone: 'accent' } }),
            n('StatCard', { attrs: { value: '64', unit: '%', label: 'look="outlined"', look: 'outlined' } }),
            n('StatCard.rule-start', { attrs: { value: '64', unit: '%', label: '.rule-start' } }),
            n('StatCard', { attrs: { value: '64', unit: '%', label: 'pinned badge' } }, n('Badge', { attrs: { tone: 'success', pin: 'top-end' } }, 'Target')),
          )),
      ),
    ),
    slide({ align: 'center' },
      n('h2', 'Stat and StatCard · one alone, centred'),
      n('Stat.text-lg', { attrs: { value: '98.6', unit: '%', label: 'Uptime, last 30 days', delta: '+0.4 pt' }, style: { '--ar-stat-size': '4.4em' } }, 'Source: status page'),
    ),
  ],
  api: { tokens: ['--ar-stat-'] },
}
