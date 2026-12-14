// Quote, Statement and Caption: blocks with a design of their own, placed by any layout.
import { n } from '../tree.js'
import { choice, ex, opt, slide, toggle, token, tokenStyle } from '../kit.js'

const quote = {
  id: 'quote',
  title: 'Quote',
  group: 'Components',
  summary: 'A quotation, big, under a large mark, its author under it. Always centred inside its own box; the slide or the block only places the box.',
  props: ['Quote'],
  controls: [
    choice('align', 'Slide align', [opt('center'), opt('', 'not set (top)'), opt('start'), opt('end')], 'center'),
    choice('mark', 'mark', [opt('', '“ (default)'), opt('«'), opt('none')]),
    toggle('author', 'author', true),
    choice('length', 'Words', [opt('short'), opt('long')]),
    choice('where', 'Where', [opt('slide', 'the slide'), opt('split', 'a side of split')]),
    token('--ar-quote-size', '--ar-quote-size', [opt('.6em'), opt('1.4em')]),
    token('--ar-quote-mark-color', '--ar-quote-mark-color', [opt('var(--ar-muted-color)', 'muted')]),
    token('--ar-quote-author-color', '--ar-quote-author-color', [opt('var(--ar-accent-color)', 'accent')]),
  ],
  build(s, self) {
    const words = s.length === 'long' ? 'Programs must be written for people to read, and only incidentally for machines to execute.' : 'Simplicity is prerequisite for reliability.'
    const q = n('Quote', { attrs: { author: s.author ? (s.length === 'long' ? 'Harold Abelson' : 'Edsger W. Dijkstra') : undefined, mark: s.mark || undefined }, style: tokenStyle(self, s) }, words)
    if (s.where === 'split') return slide({ layout: 'split', align: s.align || undefined }, n('h2', 'Quote'), n('div', n('h3', 'Why we test'), n('p', 'A bug found in review costs a tenth of one found in production.')), q)
    return slide({ align: s.align || undefined }, n('h2', 'Quote'), q)
  },
  howto: [
    n('Quote', { attrs: { author: 'Edsger W. Dijkstra' } }, 'Simplicity is prerequisite for reliability.'),
    n('Quote', { attrs: { mark: '«', author: 'Antoine de Saint-Exupéry' } }, 'Perfection is achieved when there is nothing left to take away.'),
  ],
  // drawn beside its code: the first form only (two quotes do not fit beside it)
  howtoShow: [n('Quote', { attrs: { author: 'Edsger W. Dijkstra' } }, 'Simplicity is prerequisite for reliability.')],
  gallery: [
    slide({ layout: 'split' },
      n('h2', 'Quote · beside text, and without a mark'),
      n('Quote', { attrs: { author: 'Grace Hopper' } }, 'The most dangerous phrase is: we\'ve always done it this way.'),
      n('Quote', { attrs: { mark: 'none', author: 'Kent Beck' } }, 'Make it work, make it right, make it fast.'),
    ),
  ],
  api: { tokens: ['--ar-quote-'] },
}

const statement = {
  id: 'statement',
  title: 'Statement',
  group: 'Components',
  summary: 'One figure or phrase as the slide, huge, in the accent, and what it means under it. Always centred inside its box; give its slide an h2 for the jump menu.',
  props: ['Statement'],
  controls: [
    choice('align', 'Slide align', [opt('center'), opt('', 'not set (top)'), opt('start')], 'center'),
    choice('value', 'value', [opt('90 %'), opt('3×'), opt('Nothing ships without a test.', 'a phrase')]),
    toggle('text', 'its explanation (slot)', true),
    toggle('hidden', 'h2.visually-hidden'),
    token('--ar-statement-size', '--ar-statement-size', [opt('1em'), opt('2.6em')]),
    token('--ar-statement-value-color', '--ar-statement-value-color', [opt('var(--ar-fg-color)', 'text')]),
    token('--ar-statement-text-color', '--ar-statement-text-color', [opt('var(--ar-accent-color)', 'accent')]),
  ],
  build(s, self) {
    return slide({ align: s.align || undefined },
      n(s.hidden ? 'h2.visually-hidden' : 'h2', 'Statement'),
      n('Statement', { attrs: { value: s.value }, style: tokenStyle(self, s) }, s.text && 'of our releases ship on a Friday'),
    )
  },
  howto: [
    n('Statement', { attrs: { value: '90 %' } }, 'of our releases ship on a Friday'),
    n('Statement', { attrs: { value: 'Nothing ships without a test.' } }),
  ],
  howtoShow: [n('Statement', { attrs: { value: '90 %' } }, 'of our releases ship on a Friday')],
  gallery: [
    slide({ layout: 'split', align: 'center' },
      n('h2', 'Statement · two side by side'),
      n('Statement', { attrs: { value: '14 d' } }, 'lead time, before'),
      n('Statement', { attrs: { value: '5 d' } }, 'lead time, after'),
    ),
  ],
  api: { tokens: ['--ar-statement-'] },
}

const caption = {
  id: 'caption',
  title: 'Caption',
  group: 'Components',
  summary: 'A picture and its caption under it: the picture as big as the room allows, whole, the caption small and centred. Its props are an Img\'s.',
  props: ['Caption'],
  controls: [
    choice('file', 'file', [opt('cies.svg'), opt('shapes.svg')]),
    toggle('text', 'its caption (slot)', true),
    choice('fit', 'fit', [opt('', 'contain (default)'), opt('cover')]),
    choice('rounded', 'rounded', [opt('', 'no'), opt(true, 'rounded'), opt('48', 'rounded="48"')]),
    choice('opacity', 'opacity', [opt('', '1'), opt('0.5')]),
    choice('where', 'Where', [opt('slide', 'under the title'), opt('split', 'a side of split')]),
    token('--ar-caption-size', '--ar-caption-size', [opt('.5em'), opt('1em')]),
    token('--ar-caption-color', '--ar-caption-color', [opt('var(--ar-accent-color)', 'accent')]),
    token('--ar-caption-align', '--ar-caption-align', [opt('start')]),
  ],
  build(s, self) {
    const c = n('Caption', { attrs: { file: s.file, alt: 'The Cíes islands, drawn', fit: s.fit || undefined, rounded: s.rounded || undefined, opacity: s.opacity || undefined }, style: tokenStyle(self, s) }, s.text && 'The Cíes islands, from the boat')
    if (s.where === 'split') return slide({ layout: 'split' }, n('h2', 'Caption'), n('div', n('h3', 'Getting there'), n('p', 'A boat from Vigo, forty minutes.')), c)
    return slide({}, n('h2', 'Caption'), c)
  },
  howto: [
    n('Caption', { attrs: { file: 'cies.svg', alt: 'The Cíes islands, drawn' } }, 'The Cíes islands, from the boat'),
  ],
  gallery: [
    slide({},
      n('h2', 'Caption · in columns'),
      n('.cols-3.text-sm',
        ex('a Caption per column', n('Caption', { attrs: { file: 'cies.svg', alt: 'Islands' } }, 'Cíes')),
        ex('rounded', n('Caption', { attrs: { file: 'shapes.svg', alt: 'Shapes', rounded: true } }, 'Shapes')),
        ex('no caption: the picture alone', n('Caption', { attrs: { file: 'cies.svg', alt: 'Islands', opacity: '0.6' } })),
      ),
    ),
  ],
  api: { tokens: ['--ar-caption-'] },
}

export { quote, statement, caption }
