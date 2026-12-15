// Quote and Statement: blocks with a design of their own, placed by any layout. (A picture's
// caption is an Img's: media.js.)
import { n } from '../tree.js'
import { choice, opt, slide, toggle, token, tokenStyle } from '../kit.js'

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

export { quote, statement }
