// Compare: options side by side (CompareOption), a marker and a divider between them. And the
// pros and cons lists it often holds (HTML classes).
import { n } from '../tree.js'
import { choice, ex, opt, slide, toggle, token, tokenStyle } from '../kit.js'

const OPTIONS = [
  { name: 'Build', text: 'Our own service, our own team', pros: ['Fits our process'], cons: ['Six months to a first release'], stat: { value: '6', unit: ' mo', label: 'To first release', delta: '+4 mo', good: 'down' } },
  { name: 'Buy', text: 'A vendor platform, configured', pros: ['Live next quarter'], cons: ['A licence per seat'], stat: { value: '2', unit: ' mo', label: 'To first release', delta: '−2 mo', good: 'down' } },
  { name: 'Partner', text: 'A shared build with an integrator', pros: ['Shared risk'], cons: ['Two roadmaps'], stat: { value: '4', unit: ' mo', label: 'To first release', delta: '±0' } },
  { name: 'Wait', text: 'Revisit after the next audit', pros: ['No spend now'], cons: ['The gap stays open'], stat: { value: '12', unit: ' mo', label: 'To first release', delta: '+10 mo', good: 'down' } },
]
const proscons = (o) => [n('ul.pros', { attrs: { 'aria-label': 'Pros' } }, o.pros.map((p) => n('li', p))), n('ul.cons', { attrs: { 'aria-label': 'Cons' } }, o.cons.map((c) => n('li', c)))]

export default {
  id: 'compare',
  title: 'Compare',
  group: 'Components',
  summary: 'Two to four options to choose between, or a before and an after: a CompareOption each, equal columns, a marker and a faint line between them. It draws no box: the pick is said by what an option holds.',
  props: ['Compare', 'CompareOption'],
  controls: [
    choice('count', 'Options', [opt(2), opt(3), opt(4)], 2),
    choice('content', 'Option content', [opt('pros', 'h3 + ul.pros + ul.cons'), opt('text', 'h3 + p'), opt('card', 'a Card'), opt('Stat'), opt('StatCard')], 'pros'),
    choice('marker', 'marker', [opt('', 'none'), opt('vs'), opt('or'), opt('→'), opt('←'), opt('↔'), opt('=>'), opt('↓')], 'vs'),
    choice('divider', 'divider', [opt('', 'true (default)'), opt(false, ':divider="false"')]),
    choice('pick', 'The pick (option 2)', [opt('', 'none'), opt('card', 'Card(tone="accent")'), opt('badge', 'Badge over its name'), opt('pin', 'Card(tone="accent") + Badge(pin)')], 'pin'),
    toggle('kicker', 'p.kicker over each name'),
    toggle('steps', 'v-step on options 2…'),
    token('--ar-compare-align', '--ar-compare-align', [opt('start')]),
    token('--ar-compare-gap', '--ar-compare-gap', [opt('1em'), opt('5em')]),
    token('--ar-compare-marker-bg-color', '--ar-compare-marker-bg-color', [opt('var(--ar-success-color)', 'success')]),
    token('--ar-compare-marker-fg-color', '--ar-compare-marker-fg-color', [opt('var(--ar-fg-color)', 'text')]),
    token('--ar-compare-marker-ring-color', '--ar-compare-marker-ring-color', [opt('var(--ar-accent-color)', 'accent')]),
    token('--ar-compare-divider', '--ar-compare-divider', [opt('2px dashed var(--ar-accent-color)', 'dashed accent')]),
  ],
  build(s, self) {
    const statty = s.content === 'Stat' || s.content === 'StatCard'
    const options = OPTIONS.slice(0, s.count).map((o, i) => {
      const picked = i === 1 && s.pick
      const step = s.steps && i > 0 ? i + 1 : null
      if (statty) return n('CompareOption', { step }, n(s.content, { attrs: { ...o.stat, tone: picked && s.content === 'StatCard' ? 'accent' : undefined } }, o.name))
      const inner = [
        picked && (s.pick === 'badge' || s.pick === 'pin') && n('Badge', { attrs: { tone: 'accent', look: s.pick === 'pin' ? 'solid' : undefined, pin: s.pick === 'pin' || undefined } }, 'Recommended'),
        s.kicker && n('p.kicker', `Option ${i + 1}`),
        n('h3', o.name),
        s.content === 'pros' ? proscons(o) : n('p', o.text),
      ]
      const card = s.content === 'card' || (picked && (s.pick === 'card' || s.pick === 'pin'))
      return n('CompareOption', { step }, card ? n('Card', { attrs: { tone: picked ? 'accent' : undefined } }, inner) : inner)
    })
    return slide({}, n('h2', 'Compare: build or buy'), n('Compare', { attrs: { marker: s.marker || undefined, divider: s.divider === false ? false : undefined }, style: tokenStyle(self, s) }, options))
  },
  howto: [
    n('Compare', { attrs: { marker: 'vs' } },
      n('CompareOption', n('h3', 'Build'), n('ul.pros', { attrs: { 'aria-label': 'Pros' } }, n('li', 'Fits our process'))),
      n('CompareOption', n('Card', { attrs: { tone: 'accent' } },
        n('Badge', { attrs: { tone: 'accent', pin: true } }, 'Recommended'),
        n('h3', 'Buy'), n('ul.pros', { attrs: { 'aria-label': 'Pros' } }, n('li', 'Live next quarter'))))),
    n('Compare', { attrs: { marker: '→' } },
      n('CompareOption', n('StatCard', { attrs: { value: '14 d', label: 'Lead time' } }, 'Before')),
      n('CompareOption', n('StatCard', { attrs: { value: '5 d', label: 'Lead time', delta: '−9 d', good: 'down' } }, 'After'))),
  ],
  gallery: [
    slide({},
      n('h2', 'Compare · every marker'),
      n('.cols-2.text-sm', { style: { 'row-gap': '56px' } },
        ['vs', 'or', '→', '↔', '=>', '↓'].map((m) => ex(`marker="${m}"`, n('Compare', { attrs: { marker: m } }, n('CompareOption', n('h3', 'Before'), n('p', 'By hand')), n('CompareOption', n('h3', 'After'), n('p', 'As code'))))),
      ),
    ),
    slide({},
      n('h2', 'Compare · before and after, StatCards share their rows'),
      n('Compare', { attrs: { marker: '→' } },
        n('CompareOption', n('StatCard', { attrs: { value: '14', unit: ' d', label: 'Lead time', delta: '+2 d', good: 'down' } }, 'Before: Q1')),
        n('CompareOption', n('StatCard', { attrs: { value: '5', unit: ' d', label: 'Lead time, from commit to production', delta: '−9 d', good: 'down' } }, 'After')),
        n('CompareOption', n('StatCard', { attrs: { value: '2', unit: ' d', label: 'Lead time', delta: '−3 d', good: 'down', tone: 'accent' } }, 'Next quarter, if we keep the pace')),
      ),
    ),
    slide({},
      n('h2', 'Compare · four options, no line, at the start'),
      n('Compare', { attrs: { divider: false }, style: { '--ar-compare-align': 'start' } },
        OPTIONS.map((o, i) => n('CompareOption', i === 1 && n('Badge', { attrs: { tone: 'accent' } }, 'Recommended'), n('p.kicker', `Option ${i + 1}`), n('h3', o.name), proscons(o))),
      ),
    ),
    slide({},
      n('h2', 'Pros and cons · anywhere, not only in a Compare'),
      n('.cols-3.text-sm',
        ex('ul.pros, a heading before it', n('.stack.gap-sm', n('h3', 'For'), n('ul.pros', n('li', 'Live next quarter'), n('li', 'No team to hire')))),
        ex('ul.cons, aria-label for the reader', n('ul.cons', { attrs: { 'aria-label': 'Against' } }, n('li', 'A licence per seat'), n('li', 'Their roadmap, not ours'))),
        ex('both in a Card', n('Card', n('h3', 'Buy'), n('ul.pros', { attrs: { 'aria-label': 'Pros' } }, n('li', 'Fast')), n('ul.cons', { attrs: { 'aria-label': 'Cons' } }, n('li', 'Costly')))),
      ),
    ),
  ],
  api: { classes: ['Pros and cons'], tokens: ['--ar-compare-', '--ar-pros-', '--ar-cons-'] },
}
