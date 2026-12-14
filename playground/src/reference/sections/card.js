// Card: a surface for one block. Props tone and look; modifiers as classes (rule, elevated).
import { n } from '../tree.js'
import { TONES, choice, ex, opt, slide, toggle, token, tokenStyle } from '../kit.js'

const PLANS = [
  { icon: 'lucide:rocket', name: 'Starter', text: 'One deck, a PDF' },
  { icon: 'lucide:users', name: 'Team', text: 'Every deck, one theme' },
  { icon: 'lucide:building-2', name: 'Enterprise', text: 'Your own theme' },
]

export default {
  id: 'card',
  title: 'Card',
  group: 'Components',
  summary: 'A surface for one block: a plan, a feature, a person. Raised by default; a tone says what it means, a look how it is drawn.',
  props: ['Card'],
  controls: [
    choice('tone', 'tone (middle card)', [opt('', 'none'), ...TONES.map((t) => opt(t))], 'accent'),
    choice('toneAll', 'tone on', [opt('one', 'the middle card'), opt('all', 'every card')], 'one'),
    choice('look', 'look', [opt('', 'soft (default)'), opt('soft', 'soft (named)'), opt('outlined')]),
    toggle('icon', 'Icon first', true),
    toggle('row', 'Card.row (icon beside)'),
    choice('badge', 'Badge in the middle card', [opt('', 'none'), opt('inline', 'Badge (in the flow)'), opt('pin', 'Badge(pin)')], 'pin'),
    choice('rule', 'rule', [opt('', 'none'), opt('rule'), opt('rule-top'), opt('rule-end'), opt('rule-bottom')]),
    toggle('flat', '--ar-elevation: none (on the row)'),
    token('--ar-card-pad-y', '--ar-card-pad-y', [opt('.4em'), opt('1.6em')]),
    token('--ar-card-pad-x', '--ar-card-pad-x', [opt('.4em'), opt('1.6em')]),
    token('--ar-card-radius', '--ar-card-radius', [opt('0'), opt('var(--ar-radius-md)', 'md step')]),
    token('--ar-card-tint', '--ar-card-tint', [opt('transparent'), opt('color-mix(in srgb, var(--ar-accent-color) 18%, transparent)', 'accent 18%')]),
    token('--ar-card-accent-color', '--ar-card-accent-color', [opt('var(--ar-success-color)', 'success colour')]),
  ],
  build(s, self) {
    const row = { ...(s.flat ? { '--ar-elevation': 'none' } : {}), ...tokenStyle(self, s) }
    return slide({},
      n('h2', 'Card'),
      n('.cols-3', { style: row },
        PLANS.map((p, i) => {
          const toned = s.tone && (s.toneAll === 'all' || i === 1)
          return n('Card', { class: [s.row && 'row', s.rule], attrs: { tone: toned ? s.tone : undefined, look: s.look || undefined } },
            i === 1 && s.badge && n('Badge', { attrs: { tone: s.tone || 'accent', look: 'solid', pin: s.badge === 'pin' || undefined } }, 'Recommended'),
            s.icon && n('Icon', { attrs: { name: p.icon, size: '64' } }),
            s.row ? n('.grow', n('h3', p.name), n('p', p.text)) : [n('h3', p.name), n('p', p.text)],
          )
        }),
      ),
    )
  },
  howto: [
    n('Card', n('h3', 'Starter'), n('p', 'One deck, a PDF')),
    n('Card', { attrs: { tone: 'accent' } },
      n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: true } }, 'Recommended'),
      n('h3', 'Team'), n('p', 'Every deck, one theme')),
    n('Card.row.rule-start', { attrs: { look: 'outlined' } },
      n('Icon', { attrs: { name: 'lucide:users', size: '64' } }),
      n('.grow', n('h3', 'Ana Ruiz'), n('p', 'Design lead'))),
  ],
  gallery: [
    slide({},
      n('h2', 'Card · every tone, both looks'),
      n('.cols-4.text-sm',
        ...['', ...TONES].flatMap((t) => [
          n('Card', { attrs: { tone: t || undefined } }, n('h3', t ? `tone="${t}"` : 'no tone'), n('p', 'soft')),
        ]),
        n('Card', { attrs: { look: 'outlined' } }, n('h3', 'no tone'), n('p', 'outlined')),
      ),
    ),
    slide({},
      n('h2', 'Card · outlined, every tone'),
      n('.cols-4.text-sm',
        TONES.map((t) => n('Card', { attrs: { tone: t, look: 'outlined' } }, n('Icon', { attrs: { name: 'lucide:star', size: '48' } }), n('h3', t), n('p', 'outlined'))),
        n('Card.rule-top', { attrs: { look: 'outlined' } }, n('h3', 'rule-top'), n('p', 'outlined + rule')),
        n('Card', { attrs: { look: 'outlined' }, style: { '--ar-elevation': 'none' } }, n('h3', 'flat'), n('p', '--ar-elevation: none')),
      ),
    ),
    slide({},
      n('h2', 'Card · in context'),
      n('.stack', n('.cols-3.text-sm',
        ex('a Badge first, in the flow',
          n('Card', n('Badge', { attrs: { tone: 'success', dot: true } }, 'Shipped'), n('h3', 'Exporter'), n('p', 'A page per step'))),
        ex('a pinned Badge on the card\'s edge',
          n('Card', { attrs: { tone: 'accent' } }, n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: 'top-end' } }, 'New'), n('h3', 'Presenter'), n('p', 'Notes and a timer'))),
        ex('a table inside lies flat',
          n('Card', n('h3', 'Plans'),
            n('table.compact', n('thead', n('tr', n('th', 'Plan'), n('th', 'Price'))), n('tbody', n('tr', n('td', 'Team'), n('td', '€29')), n('tr', n('td', 'Pro'), n('td', '€49')))))),
      ),
      n('.stack.gap-sm.text-sm',
        n('p.ref-cap', 'straight in .cols-3: as tall as the tallest; Card.middle centres its content, Card.row puts an icon beside'),
        n('.cols-3',
          n('Card.middle', n('h3', 'Card.middle'), n('p', 'In the middle')),
          n('Card.row', n('Icon', { attrs: { name: 'lucide:user-round', size: '96' } }), n('.grow', n('h3', 'Ana Ruiz'), n('p', 'Design lead'))),
          n('Card', n('h3', 'A heading long enough to wrap onto two lines'), n('p', 'Sets the row\'s height')),
        ),
      )),
    ),
  ],
  api: { tokens: ['--ar-card-'] },
}
