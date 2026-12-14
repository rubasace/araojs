// Badge(pin): a badge on the edge of its nearest surface, wherever it is written in it.
import { n } from '../tree.js'
import { TONES, choice, ex, opt, slide, token, tokenStyle } from '../kit.js'

const PLACES = ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end']

export default {
  id: 'pin',
  title: 'Pinned badge',
  group: 'Components',
  summary: 'Badge(pin): on the edge of its nearest surface (a Card, a StatCard, a Callout, a table, an .elevated block), wherever it is written in it. Out of the flow, one line, raised a little.',
  props: ['Badge'],
  controls: [
    choice('place', 'pin', [opt(true, 'pin (theme\'s place)'), ...PLACES.map((p) => opt(p))], true),
    choice('where', 'Written in', [opt('card', 'a Card, first'), opt('heading', 'the Card\'s heading'), opt('statcard', 'a StatCard\'s caption'), opt('callout', 'a Callout\'s text'), opt('table', 'a table\'s header cell'), opt('elevated', 'an .elevated list\'s item')], 'card'),
    choice('tone', 'tone', TONES.map((t) => opt(t)), 'accent'),
    choice('look', 'look', [opt('solid'), opt('', 'soft (default)'), opt('outlined')], 'solid'),
    token('--ar-badge-pin-x', '--ar-badge-pin-x', [opt('0'), opt('.25'), opt('1')], { hint: 'pin alone: across its surface, 0 the start, 1 the end' }),
    token('--ar-badge-pin-y', '--ar-badge-pin-y', [opt('1'), opt('.5')], { hint: 'pin alone: 0 the top edge, 1 the bottom one' }),
    token('--ar-badge-pin-dx', '--ar-badge-pin-dx', [opt('-.6em'), opt('.6em')]),
    token('--ar-badge-pin-dy', '--ar-badge-pin-dy', [opt('-.3em'), opt('.4em')]),
    token('--ar-badge-pin-shadow', '--ar-badge-pin-shadow', [opt('none')]),
  ],
  build(s, self) {
    const badge = n('Badge', { attrs: { tone: s.tone, look: s.look || undefined, pin: s.place }, inline: true, style: tokenStyle(self, s) }, 'Most popular')
    const plain = (name, text) => n('Card', n('h3', name), n('p', text))
    let middle
    switch (s.where) {
      case 'heading': middle = n('Card', { attrs: { tone: 'accent' } }, n('h3', 'Team ', badge), n('p', 'Every deck, one theme')); break
      case 'statcard': middle = n('StatCard', { attrs: { value: '98.6', unit: '%', label: 'Uptime', delta: '+0.4 pt' } }, badge); break
      case 'callout': middle = n('Callout', { attrs: { type: 'tip', title: 'Team' } }, 'Every deck, one theme ', badge); break
      case 'table': middle = n('table.compact', n('thead', n('tr', n('th', 'Plan ', badge), n('th', 'Price'))), n('tbody', n('tr', n('td', 'Team'), n('td', '€29')), n('tr', n('td', 'Pro'), n('td', '€49')))); break
      case 'elevated': middle = n('ul.elevated', n('li', 'One deck'), n('li', 'Every theme ', badge), n('li', 'A PDF')); break
      default: middle = n('Card', { attrs: { tone: 'accent' } }, badge, n('h3', 'Team'), n('p', 'Every deck, one theme'))
    }
    return slide({},
      n('h2', 'Pinned badge'),
      n('.cols-3', plain('Starter', 'One deck, a PDF'), middle, plain('Enterprise', 'Your own theme')),
    )
  },
  howto: [
    n('Card', { attrs: { tone: 'accent' } },
      n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: true } }, 'Most popular'),
      n('h3', 'Team')),
    n('StatCard', { attrs: { value: '98.6%', label: 'Uptime' } },
      n('Badge', { attrs: { tone: 'success', pin: 'top-end' } }, 'SLA met')),
    n('Card', { style: { '--ar-badge-pin-x': '.25' } },
      n('Badge', { attrs: { pin: true } }, 'A quarter in'),
      n('h3', 'By token')),
  ],
  gallery: [
    slide({},
      n('h2', 'Pinned badge · every place'),
      n('.cols-3.text-sm', { style: { 'row-gap': '96px' } },
        PLACES.map((p) => n('Card', n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: p } }, p), n('h3', `pin="${p}"`), n('p', 'On its card\'s edge'))),
      ),
    ),
    slide({},
      n('h2', 'Pinned badge · its surface, wherever it is written'),
      n('.cols-3.text-sm', { style: { 'row-gap': '80px' } },
        ex('in a StatCard\'s caption', n('StatCard', { attrs: { value: '98.6', unit: '%', label: 'Uptime', delta: '+0.4 pt' } }, n('Badge', { attrs: { tone: 'success', pin: 'top-end' } }, 'SLA met'))),
        ex('in a Callout\'s text', n('Callout', { attrs: { type: 'important', title: 'Decision' } }, 'Postgres in Q3 ', n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: true }, inline: true }, 'Final'))),
        ex('in a table\'s header cell', n('table.compact', n('thead', n('tr', n('th', 'Plan'), n('th', 'Team ', n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: true }, inline: true }, 'Pick')))), n('tbody', n('tr', n('td', 'Price'), n('td', '€29'))))),
        ex('in a heading inside a card', n('Card', n('h3', 'Exporter ', n('Badge', { attrs: { tone: 'warning', pin: 'top-start' }, inline: true }, 'Beta')), n('p', 'A page per step'))),
        ex('in an .elevated block\'s list', n('ul.elevated', n('li', 'One deck'), n('li', 'Every theme ', n('Badge', { attrs: { tone: 'info', pin: 'bottom-end' }, inline: true }, 'v2')))),
        ex('in a Process step (its Process is no surface: on the card)', n('Card', n('Process.text-sm', n('ProcessStep', { attrs: { title: 'Plan' } }), n('ProcessStep', { attrs: { title: 'Build' } }, n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: true }, inline: true }, 'Now')), n('ProcessStep', { attrs: { title: 'Run' } })))),
      ),
    ),
  ],
  api: { tokens: ['--ar-badge-pin'] },
}
