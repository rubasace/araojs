// The design system the components share (the palette's tones), the Slide they sit on, and the
// lint that watches them: deliberate findings, to see what each says.
import { n } from '../tree.js'
import { TONES, choice, ex, opt, slide, toggle, token, tokenStyle } from '../kit.js'
import { tokenDeclared } from '../api.js'

// lane K's second accent: offered once the branch declares it
const altAccent = tokenDeclared('--ar-accent-alt-color')

const swatch = (tone, part) => n('span.ref-swatch', { style: { background: `var(--ar-${tone}-${part})` }, inline: true })
const palette = {
  id: 'palette',
  title: 'Tones',
  group: 'Foundation',
  summary: 'Six meanings, one palette: neutral, accent, info, success, warning, danger. Each a colour, a soft tint and a foreground (text on the colour). A theme sets it once; every component reads it.',
  props: [],
  pending: altAccent ? null : 'Lane K (not merged into this branch yet) sets the status colours to the library\'s standard ones (info #2563eb, success #16a34a, warning #d97706, danger #dc2626, neutral the muted grey, important violet #7c3aed) and adds a second accent (--ar-accent-alt-color) that a section uses wherever the accent is: the "On a section" setting below shows it once merged. The Success row of this panel tries other greens in every theme.',
  controls: [
    choice('where', 'On', [opt('slide', 'a slide'), opt('section', 'a section (layout="section")'), opt('bg', 'a Background')]),
    token('--ar-accent-color', '--ar-accent-color (on the slide)', [opt('#7c3aed', 'violet'), opt('#e11d48', 'rose')]),
    token('--ar-info-color', '--ar-info-color', [opt('#2563eb')]),
    token('--ar-warning-color', '--ar-warning-color', [opt('#d97706')]),
    token('--ar-danger-color', '--ar-danger-color', [opt('#dc2626')]),
    token('--ar-neutral-color', '--ar-neutral-color', [opt('#64748b')]),
  ],
  build(s, self) {
    const row = (t) => n('tr',
      n('th', t),
      n('td', swatch(t, 'color'), ' ', swatch(t, 'tint')),
      n('td', n('Badge', { attrs: { tone: t }, inline: true }, 'soft'), ' ', n('Badge', { attrs: { tone: t, look: 'solid' }, inline: true }, 'solid'), ' ', n('Badge', { attrs: { tone: t, look: 'outlined', dot: true }, inline: true }, 'dot')),
      n('td', n('span', { class: ['highlight', `highlight-${t}`], inline: true }, 'marked')),
    )
    const table = n('table.compact.text-sm', n('thead', n('tr', n('th', 'tone'), n('th', 'colour · tint'), n('th', 'Badge'), n('th', 'highlight'))), n('tbody', TONES.map(row)))
    const cards = n('.stack.gap-sm.text-sm', n('Card', { attrs: { tone: 'accent' } }, n('h3', 'Card, accent')), n('Stat', { attrs: { value: '12', unit: '%', label: 'Growth', delta: '+3 pt' } }), n('Callout', { attrs: { type: 'warning' } }, 'A warning'))
    const kids = [n('h2', 'Tones'), n('.cols', { style: { '--ar-cols': '2fr 1fr' } }, table, cards)]
    const style = tokenStyle(self, s)
    if (s.where === 'section') return n('Slide', { attrs: { layout: 'section', align: 'top-start' }, style }, ...kids)
    if (s.where === 'bg') return n('Slide', { attrs: {}, style }, n('Background', { attrs: { src: 'cies.svg', opacity: '0.5' } }), ...kids)
    return n('Slide', { attrs: {}, style }, ...kids)
  },
  howto: [
    n('Badge', { attrs: { tone: 'success' } }, 'Shipped'),
    n('Card', { attrs: { tone: 'warning' } }, n('h3', 'At risk')),
    n('p', n('span.highlight.highlight-info', { inline: true }, 'Note this')),
  ],
  howtoClass: ['text-sm'],
  gallery: [
    slide({},
      n('h2', 'Tones · everything at once'),
      n('.cols-3.text-sm',
        n('.stack.gap-sm',
          n('Card', { attrs: { tone: 'accent' } }, n('Badge', { attrs: { tone: 'accent', look: 'solid', pin: true } }, 'Recommended'), n('h3', 'Team'), n('p', 'Every deck, one theme')),
          n('p', n('Badge', { inline: true }, 'Neutral'), ' ', n('Badge', { attrs: { tone: 'accent', look: 'solid' }, inline: true }, 'Accent'), ' ', n('Badge', { attrs: { tone: 'success', dot: true }, inline: true }, 'Shipped'), ' ', n('Badge', { attrs: { tone: 'warning', look: 'outlined' }, inline: true }, 'Beta'))),
        n('.stack.gap-sm',
          n('StatCard.rule-top', { attrs: { value: '98.6', unit: '%', label: 'Uptime', delta: '+0.4 pt' } }),
          n('Callout', { attrs: { type: 'important', title: 'Decision' } }, 'Postgres in Q3.')),
        n('.stack.gap-sm',
          n('table.compact', n('thead', n('tr', n('th', 'Feature'), n('th', 'Pro'))), n('tbody', n('tr', n('td', 'SSO'), n('td.yes', 'Yes')), n('tr', n('td', 'Audit'), n('td.partial', '30 days')))),
          n('ul.pros', n('li', 'Fits our process')),
          n('ul.cons', n('li', 'Six months'))),
      ),
      n('Process.text-sm', { attrs: { current: '2' } }, n('ProcessStep', { attrs: { title: 'Plan' } }), n('ProcessStep', { attrs: { title: 'Build' } }), n('ProcessStep', { attrs: { title: 'Run' } })),
    ),
    n('Slide', { attrs: { layout: 'section', align: 'top-start' } },
      n('p.kicker', 'Tones · on a section'),
      n('h1', 'The same components on a section'),
      n('.cols-3.text-sm',
        n('Card', { attrs: { tone: 'accent' } }, n('h3', 'Card, accent'), n('p', n('Badge', { attrs: { tone: 'accent' }, inline: true }, 'accent'), ' ', n('Badge', { attrs: { tone: 'success', look: 'solid' }, inline: true }, 'success'))),
        n('Timeline', { attrs: { current: '2' } }, n('TimelineItem', { attrs: { label: 'Q1' } }, 'Done'), n('TimelineItem', { attrs: { label: 'Q2' } }, 'Now'), n('TimelineItem', { attrs: { label: 'Q3' } }, 'Next')),
        n('.stack.gap-sm', n('Stat', { attrs: { value: '120', unit: 'ms', label: 'Latency', delta: '−42 ms', good: 'down' } }), n('p', 'A ', n('span.highlight', { inline: true }, 'highlight'), ' on it'))),
    ),
  ],
  api: { tokens: ['--ar-neutral-', '--ar-accent-', '--ar-info-', '--ar-success-', '--ar-warning-', '--ar-danger-'] },
}

const ALIGNS = ['top-start', 'top', 'top-end', 'start', 'center', 'end', 'bottom-start', 'bottom', 'bottom-end']
const slideSection = {
  id: 'slide',
  title: 'Slide',
  group: 'Foundation',
  summary: 'What every component sits on. Its own props: kind (what it is: cover, section, end), layout (how it looks), align (nine points), footer, fit, scale; a layout\'s tokens are attributes named layout-….',
  props: ['Slide'],
  controls: [
    choice('layout', 'layout', [opt('', 'default'), opt('split'), opt('grid'), opt('cover'), opt('section'), opt('full')]),
    choice('align', 'align', [opt('', 'the layout\'s'), ...ALIGNS.map((a) => opt(a))]),
    choice('footer', 'footer', [opt('', 'the layout\'s'), opt(true, 'footer'), opt(false, ':footer="false"')]),
    choice('scale', 'scale', [opt('', '100'), opt('80'), opt('120')]),
    toggle('more', 'Too much to fit'),
    toggle('fit', 'fit (shrinks to fit)'),
  ],
  build(s) {
    const attrs = { layout: s.layout || undefined, align: s.align || undefined, footer: s.footer === '' ? undefined : s.footer, scale: s.scale || undefined, fit: s.fit || undefined }
    const card = (k) => n('Card', n('h3', `Block ${k}`), n('p', 'A card'))
    const extra = s.more ? [n('p', 'A paragraph that makes the slide too tall to fit, so that fit has something to shrink.'), n('ul', n('li', 'One more line'), n('li', 'And another'), n('li', 'And a third one'))] : []
    switch (s.layout) {
      case 'split': return slide(attrs, n('h2', 'Slide'), n('div', n('h3', 'One side'), n('p', 'Text on the start'), ...extra), card(2))
      case 'grid': return slide(attrs, n('h2', 'Slide'), [1, 2, 3, 4, 5, 6].map((k) => n('div', n('h3', `Block ${k}`), n('p', 'A block of grid'))))
      case 'cover': case 'section': return slide(attrs, n('h1', 'Slide'), n('p', `layout="${s.layout}" without its kind: only the look`), ...extra)
      case 'full': return slide(attrs, n('h2', 'Slide'), n('Img', { attrs: { file: 'cies.svg', fit: 'cover' } }))
      default: return slide(attrs, n('h2', 'Slide'), n('p', 'Its body starts under the title, unless align says.'), n('.cols-2', card(1), card(2)), ...extra)
    }
  },
  howto: [
    n('Slide', { attrs: { kind: 'section' } }, n('h1', 'Architecture')),
    n('Slide', { attrs: { layout: 'split', 'layout-columns': '2fr 1fr', align: 'center' } }, n('h2', 'Two sides'), n('div', n('p', 'Text')), n('div', n('p', 'More'))),
    n('Slide', { attrs: { fit: true } }, n('h2', 'A crowded slide')),
  ],
  howtoShow: [n('p.muted', 'The forms on the left are whole slides: the live slide of this section draws each of them.')],
  gallery: [],
  api: { tokens: ['--ar-title', '--ar-subtitle', '--ar-pad-', '--ar-gap-', '--ar-text-'] },
}

const lint = {
  id: 'lint',
  title: 'Lint',
  group: 'Foundation',
  summary: 'What fits but goes wrong, said in development, by the export and by check-deck: a layout warning (wraps, nearly wraps, misaligned, a pin with no surface) or a modifier warning (a class that draws nothing where it is). This section makes them on purpose.',
  props: [],
  controls: [
    choice('case', 'Case', [opt('badge', 'a Badge that wraps'), opt('kicker', 'a kicker that wraps'), opt('stat', 'a Stat\'s figure that wraps'), opt('pin', 'a pin in no surface'), opt('rule', 'a rule on a Stat'), opt('tone', 'a tone class alone'), opt('level', 'cards not level'), opt('title', 'a title on 3 lines')]),
    toggle('ok', 'data-ar-wrap-ok on it (layout ones only)'),
  ],
  build(s) {
    const ok = s.ok ? { 'data-ar-wrap-ok': true } : {}
    const demo = {
      badge: n('Card', { attrs: ok }, n('h3', 'Plan'), n('p', n('Badge', { attrs: { tone: 'accent' }, inline: true }, 'Recommended for most of the teams we work with'))),
      kicker: n('Card', { attrs: ok }, n('p.kicker', 'Part 2 · Architecture and the operations around it'), n('h3', 'Pillars')),
      stat: n('div', { attrs: ok }, n('Stat', { attrs: { value: '€1,234,567', label: 'Revenue' } })),
      pin: n('div', { attrs: ok }, n('Badge', { attrs: { tone: 'accent', pin: true } }, 'Pinned'), n('p', 'A plain block: no surface')),
      rule: n('Stat.rule-start', { attrs: { value: '64', unit: '%', label: 'A Stat has no box' } }),
      tone: n('Card.rule-success', n('h3', 'rule-success alone'), n('p', 'No rule: it colours nothing')),
      level: n('Card', { style: { 'margin-bottom': '40px' }, attrs: ok }, n('h3', 'A margin'), n('p', 'Ends higher')),
      title: null,
    }[s.case]
    const title = s.case === 'title' ? 'A title that runs on for far too long to stay on the two lines a slide title is allowed by the lint' : 'Lint'
    return slide(s.case === 'title' ? ok : {},
      n('h2', title),
      n('.cols-3', demo ?? n('Card', n('p', 'The title above')), n('Card', n('h3', 'Beside'), n('p', 'One third')), n('Card', n('h3', 'And beside'), n('p', 'The panel lists what it finds'))),
    )
  },
  howto: [
    n('Badge', { attrs: { 'data-ar-lines': '2' } }, 'Two lines allowed'),
    n('p', { attrs: { 'data-ar-nowrap': true } }, 'Never wraps, or the lint says so'),
    n('Card', { attrs: { 'data-ar-wrap-ok': true } }, n('p', 'A wrap here is meant')),
  ],
  howtoClass: ['text-sm'],
  gallery: [],
  api: {},
}

export { palette, slideSection as slide, lint }
