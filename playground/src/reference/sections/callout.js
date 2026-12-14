// Callout: the one message a slide lands. Types (GitHub's alerts), title, icon; lane K adds a
// tone prop and the --ar-callout-color token: the section offers them as soon as the branch has
// them (read from the component and from tokens.css), with no other change.
import { n } from '../tree.js'
import { choice, ex, opt, slide, toggle, token, tokenStyle } from '../kit.js'
import { hasProp, tokenDeclared } from '../api.js'

const TYPES = ['note', 'tip', 'important', 'warning', 'caution']
// K's tones (ns3-decisions.md, Callout: "prop tone = a palette name")
const CALLOUT_TONES = ['neutral', 'info', 'success', 'warning', 'danger', 'accent', 'important']
const TEXT = {
  note: ['Good to know', 'Every service logs to stdout.'],
  tip: ['A better way', 'Cache the build between runs.'],
  important: ['Decision', 'We move to Postgres in Q3.'],
  warning: ['Watch the quota', 'The free tier stops at 10k requests a day.'],
  caution: ['Cannot be undone', 'Dropping the table deletes every backup.'],
}
const toned = hasProp('Callout', 'tone')
const colourToken = tokenDeclared('--ar-callout-color')

export default {
  id: 'callout',
  title: 'Callout',
  group: 'Components',
  summary: 'The one message a slide lands: a takeaway, a warning, a decision. Five types (GitHub\'s alerts), each a colour, an icon and the word a screen reader says; an optional title.',
  props: ['Callout'],
  pending: toned && colourToken ? null
    : 'Lane K (not merged into this branch yet) brings the Callout\'s new look (an opaque fill of its tone, no bar), its type colours (note grey, tip blue, important violet), a tone prop (neutral, info, success, warning, danger, accent, important) and --ar-callout-color. The tone control, its gallery row and the colour control appear here on their own once the branch has them.',
  controls: [
    choice('type', 'type', [opt('', 'note (default)'), ...TYPES.slice(1).map((t) => opt(t))], 'warning'),
    ...(toned ? [choice('tone', 'tone', [opt('', 'the type\'s'), ...CALLOUT_TONES.map((t) => opt(t))])] : []),
    toggle('title', 'title', true),
    choice('icon', 'icon', [opt('', 'the type\'s'), opt('lucide:rocket'), opt('none')]),
    choice('content', 'Content', [opt('sentence'), opt('list'), opt('long', 'two sentences')]),
    choice('rule', 'rule', [opt('', 'none'), opt('rule-start'), opt('rule-top')]),
    choice('context', 'Where', [opt('after', 'after a list'), opt('cols', 'in .cols-2, beside a card'), opt('alone', 'alone, centred slide')]),
    token('--ar-callout-icon-align', '--ar-callout-icon-align', [opt('start'), opt('center')]),
    token('--ar-callout-pad-y', '--ar-callout-pad-y', [opt('.2em'), opt('1em')]),
    token('--ar-callout-pad-x', '--ar-callout-pad-x', [opt('.3em'), opt('1.4em')]),
    token('--ar-callout-radius', '--ar-callout-radius', [opt('0'), opt('var(--ar-radius-lg)', 'lg step')]),
    ...(colourToken ? [token('--ar-callout-color', '--ar-callout-color', [opt('#0d9488', 'teal'), opt('#db2777', 'pink')], { hint: 'a free colour: in a deck, a class of its own setting it' })] : []),
  ],
  build(s, self) {
    const type = s.type || 'note'
    const [title, text] = TEXT[type]
    const attrs = { type: s.type || undefined, tone: s.tone || undefined, title: s.title ? title : undefined, icon: s.icon || undefined }
    const body = s.content === 'list' ? [n('ul', n('li', text), n('li', 'Say it in the words, not only the colour.'))]
      : s.content === 'long' ? [`${text} Say it in the words too: the colour and the icon are not read.`] : [text]
    const box = n('Callout', { class: [s.rule], attrs, style: tokenStyle(self, s) }, body)
    const list = n('ul', n('li', 'One account per team'), n('li', 'Usage billed monthly'))
    if (s.context === 'alone') return slide({ align: 'center' }, n('h2', 'Callout'), box)
    return slide({},
      n('h2', 'Callout'),
      s.context === 'after' ? n('.stack', list, box) : n('.cols-2', n('Card', n('h3', 'Billing'), list), box),
    )
  },
  howto: [
    n('Callout', 'Every service logs to stdout.'),
    n('Callout', { attrs: { type: 'warning', title: 'Watch the quota' } }, 'The free tier stops at 10k requests a day.'),
    n('Callout.rule-start', { attrs: { type: 'important', title: 'Decision' } }, 'We move to Postgres in Q3.'),
    n('Callout', { attrs: { type: 'tip', icon: 'lucide:rocket' } }, 'Cache the build between runs.'),
  ],
  howtoClass: ['text-sm'],
  gallery: [
    slide({},
      n('h2', 'Callout · every type'),
      n('.cols-2.text-sm',
        TYPES.map((t) => n('Callout', { attrs: { type: t === 'note' ? undefined : t, title: `${t}${t === 'note' ? ' (default)' : ''}` } }, TEXT[t][1])),
        n('Callout', { attrs: { type: 'tip', icon: 'none' } }, 'icon="none", no title: just the words.'),
      ),
    ),
    ...(toned ? [slide({},
      n('h2', 'Callout · every tone'),
      n('.cols-4.text-sm', CALLOUT_TONES.map((t) => n('Callout', { attrs: { tone: t, title: `tone="${t}"` } }, 'Any type, this colour.'))),
    )] : []),
    slide({},
      n('h2', 'Callout · in context'),
      n('.stack.text-sm',
        ex('straight in .cols-3 beside cards: as tall as they are', n('.cols-3', n('Callout', { attrs: { type: 'important', title: 'Decision' } }, 'Postgres in Q3.'), n('Card', n('h3', 'Option A'), n('p', 'Keep MySQL, tune it')), n('Card', n('h3', 'Option B'), n('p', 'Move to Postgres, in two steps')))),
        n('.cols-3',
        ex('a rule on it: its type\'s colour', n('Callout.rule-start', { attrs: { type: 'caution', title: 'Cannot be undone' } }, 'Dropping the table deletes every backup.')),
        ex('a list in it, the icon on the first line', n('Callout', { attrs: { type: 'tip', title: 'Faster builds' }, style: { '--ar-callout-icon-align': 'start' } }, n('ul', n('li', 'Cache the build'), n('li', 'Run tests in parallel')))),
        ex('a pinned badge on its edge', n('Callout', { attrs: { type: 'note', title: 'Release' } }, 'Ships Friday ', n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: 'top-end' }, inline: true }, 'v2'))),
      )),
    ),
    slide({ kind: undefined, layout: 'section' },
      n('h1', 'Callout · on a section'),
      n('.cols-3.text-sm', TYPES.slice(0, 3).map((t) => n('Callout', { attrs: { type: t, title: t } }, TEXT[t][1]))),
    ),
  ],
  api: { tokens: ['--ar-callout-'] },
}
