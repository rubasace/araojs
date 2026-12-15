// Agenda, Snippet, Img, Icon, Background: the components that are no visual system piece of their
// own (a list, code, a picture, an icon, a backdrop), each with its props.
import { n, slot } from '../tree.js'
import { choice, ex, opt, slide, toggle, token, tokenStyle } from '../kit.js'
import HELLO from '../../snippets/Hello.java?raw'

const agenda = {
  id: 'agenda',
  title: 'Agenda',
  group: 'Components',
  summary: 'The talk\'s agenda: the titles of the deck\'s slides of kind section, in big numbered rows, each marked done, current or upcoming from where it is. In this deck: one section per component and modifier.',
  props: ['Agenda'],
  controls: [
    choice('current', 'current', [opt('', 'from where it is'), opt('2', 'current="2"'), opt('Callout', 'current="Callout" (a title)'), opt(false, ':current="false"')]),
    choice('highlight', 'highlight', [opt('', 'true (default)'), opt(false, ':highlight="false"')]),
    token('--ar-agenda-size', '--ar-agenda-size', [opt('.6em'), opt('1em')]),
    token('--ar-agenda-gap', '--ar-agenda-gap', [opt('0'), opt('.6em')]),
    token('--ar-agenda-current-color', '--ar-agenda-current-color', [opt('var(--ar-danger-color)', 'danger')]),
    token('--ar-agenda-upcoming-opacity', '--ar-agenda-upcoming-opacity', [opt('1'), opt('.25')]),
  ],
  build(s, self) {
    // this deck's 23 sections in three columns of eight (the list is a flex column: a grid lays it out)
    return slide({},
      n('h2', 'Agenda'),
      n('Agenda.text-sm', { attrs: { current: s.current === '' ? undefined : s.current, highlight: s.highlight === false ? false : undefined }, style: { display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', 'grid-template-rows': 'repeat(8, auto)', 'grid-auto-flow': 'column', 'column-gap': '64px', ...tokenStyle(self, s) } }),
    )
  },
  howto: [
    n('Agenda'),
    n('Agenda', { attrs: { current: '2' } }),
    n('ol.agenda', n('li', 'Why'), n('li', 'How'), n('li', 'What next')),
  ],
  howtoClass: ['text-sm'],
  howtoShow: [n('ol.agenda', n('li', 'Why'), n('li', 'How'), n('li', 'What next')), n('p.muted', 'An Agenda draws this deck\'s sections: the live slide shows it.')],
  gallery: [
    slide({},
      n('h2', 'Agenda · a hand-written one'),
      n('.cols-2',
        ex('ol.agenda: the same rows, no state', n('ol.agenda', n('li', 'Why we moved'), n('li', 'How it went'), n('li', 'What next'))),
        ex('', n('Callout', { attrs: { type: 'note' } }, 'An Agenda lists the slides of kind section, never a layout: Slide(kind="section").')),
      ),
    ),
  ],
  api: { tokens: ['--ar-agenda-'] },
}

// the inline source is the file's own text: one highlight rule fits both sources (line 4 the
// name, line 5 the println; line 2 is blank)
const JAVA = HELLO.replace(/\s+$/, '')
const HIGHLIGHTS = { 4: 2, '5:println': 3 }

const snippet = {
  id: 'snippet',
  title: 'Snippet',
  group: 'Components',
  summary: 'Code in a window: from a file of src/snippets or inline, its colours from Shiki, lines and words highlighted step by step. As large as fits, the same frame on every slide.',
  props: ['Snippet'],
  controls: [
    choice('source', 'Source', [opt('file', 'file="Hello.java"'), opt('code', 'code="…" lang="java"')]),
    choice('highlights', 'highlights', [opt('', 'none'), opt('a', '{"4": 2, "5:println": 3}'), opt('b', '{"3-6": 2}')], 'a'),
    choice('lineNumbers', 'line-numbers', [opt('', 'true (default)'), opt(false, ':line-numbers="false"')]),
    toggle('fit', 'fit (hugs the code)'),
    choice('name', 'name', [opt('', 'the file\'s'), opt('Main.java')]),
    choice('where', 'Where', [opt('slide', 'the slide'), opt('split', 'a side of split')]),
    token('--ar-code-size', '--ar-code-size', [opt('20px'), opt('40px')]),
    token('--ar-code-hl-tint', '--ar-code-hl-tint', [opt('color-mix(in srgb, var(--ar-success-color) 25%, transparent)', 'success')]),
  ],
  build(s, self) {
    const attrs = s.source === 'file' ? { file: 'Hello.java' } : { code: JAVA, lang: 'java' }
    if (s.highlights) attrs.highlights = s.highlights === 'a' ? HIGHLIGHTS : { '3-6': 2 }
    if (s.lineNumbers === false) attrs['line-numbers'] = false
    if (s.fit) attrs.fit = true
    if (s.name) attrs.name = s.name
    const sn = n('Snippet', { attrs, style: tokenStyle(self, s) })
    if (s.where === 'split') return slide({ layout: 'split' }, n('h2', 'Snippet'), n('div', n('h3', 'Hello'), n('ul', n('li', 'One class'), n('li', 'One method'))), sn)
    return slide({}, n('h2', 'Snippet'), sn)
  },
  howto: [
    n('Snippet', { attrs: { file: 'Hello.java', highlights: HIGHLIGHTS } }),
    n('Snippet', { attrs: { code: 'npm run export', lang: 'sh', fit: true } }),
  ],
  howtoClass: [],
  gallery: [
    slide({},
      n('h2', 'Snippet · small ones, fit'),
      n('.cols-2.grow',
        ex('fit: the window hugs its code', n('Snippet', { attrs: { code: 'npm create arao@latest', lang: 'sh', fit: true } })),
        ex('fit, no line numbers', n('Snippet', { attrs: { code: 'Slide(kind="cover")\n  h1 Hello', lang: 'pug', fit: true, 'line-numbers': false } })),
      ),
    ),
  ],
  api: { tokens: ['--ar-code-'] },
}

// an Img's caption, as the live slide's control gives it: its prop, its template (markup), both
// (the template wins), a blank template with the prop (the prop is the caption), a blank one alone
// (no caption: a plain Img)
const MARKUP = [n('strong', { inline: true }, 'Drawn in flat bands'), ', ', n('em', { inline: true }, 'for the examples')]
const CAPTIONS = {
  prop: { caption: 'Drawn in flat bands, for the examples' },
  slot: { kids: [slot('caption', MARKUP)] },
  both: { caption: 'The prop: not drawn', kids: [slot('caption', n('strong', { inline: true }, 'The template'), ', drawn: it wins')] },
  blank: { caption: 'The prop: the template is blank, so it is none', kids: [slot('caption')] },
  blankOnly: { kids: [slot('caption')] },
}
const captioned = (s) => ['prop', 'slot', 'both', 'blank'].includes(s.caption)

const img = {
  id: 'img',
  title: 'Img',
  group: 'Components',
  summary: 'A picture: a file of src/images or a URL. No size of its own: it fills the box its container gives it, whole (contain) or cropped (cover). With a caption (caption="…", or the caption template for markup, which wins; a blank one is none) it is a figure: its classes and style on the figure, fit, position, rounded, opacity and blur on the picture.',
  props: ['Img'],
  controls: [
    choice('file', 'file', [opt('cies.svg'), opt('shapes.svg'), opt('missing.png', 'missing.png (a dashed box)')]),
    choice('fit', 'fit', [opt('', 'contain (default)'), opt('cover')]),
    choice('position', 'position', [opt('', 'center'), opt('left top'), opt('center 80%')], '', { when: (s) => s.fit === 'cover' }),
    choice('opacity', 'opacity', [opt('', '1'), opt('0.4')]),
    choice('blur', 'blur', [opt('', '0'), opt('4')]),
    choice('rounded', 'rounded', [opt('', 'no'), opt(true, 'rounded'), opt('full'), opt('48')]),
    choice('caption', 'caption', [opt('', 'none'), opt('prop', 'caption="…"'), opt('slot', 'template(#caption)'), opt('both', 'both: the template wins'), opt('blank', 'a blank template, and the prop'), opt('blankOnly', 'a blank template alone (none)')]),
    choice('where', 'Where', [opt('cols', 'a column of .cols-2'), opt('slide', 'under the title'), opt('split', 'a side of split')]),
    token('--ar-caption-size', '--ar-caption-size', [opt('.5em'), opt('1em')], { when: captioned }),
    token('--ar-caption-color', '--ar-caption-color', [opt('var(--ar-accent-color)', 'accent')], { when: captioned }),
    token('--ar-caption-align', '--ar-caption-align', [opt('start'), opt('end')], { when: captioned }),
  ],
  build(s, self) {
    const c = CAPTIONS[s.caption] ?? {}
    const pic = n('Img', { attrs: { file: s.file, alt: 'A drawing', fit: s.fit || undefined, position: s.fit === 'cover' ? s.position || undefined : undefined, opacity: s.opacity || undefined, blur: s.blur || undefined, rounded: s.rounded || undefined, caption: c.caption }, style: tokenStyle(self, s) }, c.kids ?? [])
    if (s.where === 'slide') return slide({}, n('h2', 'Img'), pic)
    if (s.where === 'split') return slide({ layout: 'split' }, n('h2', 'Img'), n('div', n('h3', 'Getting there'), n('p', 'A boat from Vigo, forty minutes.')), pic)
    return slide({},
      n('h2', 'Img'),
      n('.cols-2.grow',
        pic,
        n('.stack', n('h3', 'In a column'), n('p', 'It takes the column\'s box and fits the picture in it; with a caption, the picture takes what the caption leaves.')),
      ),
    )
  },
  howto: [
    n('Img', { attrs: { file: 'cies.svg', alt: 'The Cíes islands' } }),
    n('Img', { attrs: { file: 'shapes.svg', fit: 'cover', position: 'left top', rounded: true } }),
    n('Img', { attrs: { file: 'cies.svg', alt: 'The Cíes islands', caption: 'From the boat, at dusk' } }),
    n('Img', { attrs: { file: 'shapes.svg', alt: 'Three shapes' } }, slot('caption', n('strong', { inline: true }, 'Three shapes'), ', drawn for the examples')),
  ],
  howtoClass: ['grow'],
  // drawn beside its code: its two captions, the prop and the template (four do not fit beside it;
  // a plain picture beside a figure, sized by its content, would be squeezed)
  howtoShow: [
    n('Img', { attrs: { file: 'cies.svg', alt: 'The Cíes islands', caption: 'From the boat, at dusk' } }),
    n('Img', { attrs: { file: 'shapes.svg', alt: 'Three shapes' } }, slot('caption', n('strong', { inline: true }, 'Three shapes'), ', drawn for the examples')),
  ],
  gallery: [
    slide({},
      n('h2', 'Img · fit and rounded'),
      n('.cols-4.grow',
        ex('contain (default)', n('Img.grow', { attrs: { file: 'shapes.svg' } })),
        ex('fit="cover"', n('Img.grow', { attrs: { file: 'shapes.svg', fit: 'cover' } })),
        ex('rounded="full"', n('Img.grow', { attrs: { file: 'shapes.svg', fit: 'cover', rounded: 'full' } })),
        ex('opacity and blur', n('Img.grow', { attrs: { file: 'shapes.svg', opacity: '0.5', blur: '3' } })),
      ),
    ),
    slide({},
      n('h2', 'Img · its caption: the prop or the template'),
      n('.cols-3.text-sm',
        ex('caption="…": plain text', n('Img', { attrs: { file: 'cies.svg', alt: 'The Cíes islands', caption: 'The Cíes islands, from the boat' } })),
        ex('template(#caption): markup', n('Img', { attrs: { file: 'shapes.svg', alt: 'Three shapes' } }, slot('caption', n('Icon', { attrs: { name: 'lucide:shapes' }, inline: true }), ' ', n('strong', { inline: true }, 'Three shapes'), ', drawn ', n('em', { inline: true }, 'for the examples')))),
        ex('both: the template wins', n('Img', { attrs: { file: 'cies.svg', alt: 'The Cíes islands', caption: 'The prop: not drawn' } }, slot('caption', n('strong', { inline: true }, 'The template'), ', drawn'))),
      ),
    ),
    slide({},
      n('h2', 'Img · a blank template, and what goes where'),
      n('.cols-3.text-sm',
        ex('a blank template and the prop: the prop', n('Img', { attrs: { file: 'cies.svg', alt: 'The Cíes islands', caption: 'The prop, drawn' } }, slot('caption'))),
        ex('a blank template alone: a plain Img', n('Img', { attrs: { file: 'cies.svg', alt: 'The Cíes islands' } }, slot('caption'))),
        ex('style on the figure, opacity on the picture', n('Img', { attrs: { file: 'shapes.svg', alt: 'Three shapes', caption: 'Its caption, at the start, unfaded', rounded: true, opacity: '0.5' }, style: { '--ar-caption-align': 'start', '--ar-caption-color': 'var(--ar-accent-color)' } })),
      ),
    ),
  ],
  api: { tokens: ['--ar-caption-'], slotHint: 'A caption template that writes nothing (blank text, a v-if that is off) is none: the caption prop is the caption then, or there is none. With a caption the Img is a figure: its classes and style go on the figure; fit, position, rounded, opacity and blur on the picture.' },
}

const icon = {
  id: 'icon',
  title: 'Icon',
  group: 'Components',
  summary: 'An icon of an Iconify set, by name: lucide for UI icons, simple-icons for logos. As tall as the text by default, in its colour; size in px.',
  props: ['Icon'],
  controls: [
    choice('name', 'name', [opt('lucide:rocket'), opt('lucide:triangle-alert'), opt('simple-icons:vuedotjs'), opt('simple-icons:github'), opt('lucide:no-such-icon', 'a typo (a dashed box)')]),
    choice('size', 'size', [opt('', '1em (the text\'s)'), opt('64'), opt('160')], '160'),
    toggle('label', 'label (it says something)'),
    toggle('accent', '.accent (its colour)'),
  ],
  build(s) {
    const i = n('Icon', { class: [s.accent && 'accent'], attrs: { name: s.name, size: s.size || undefined, label: s.label ? 'Rocket' : undefined }, inline: !s.size })
    return slide({}, n('h2', 'Icon'), s.size ? n('.row', i, n('p.grow', 'Beside its text: .row')) : n('p', 'Inline, as tall as its text: ', i, ' and on.'))
  },
  howto: [
    n('h3', n('Icon', { attrs: { name: 'lucide:rocket' }, inline: true }), ' Launch'),
    n('Icon', { attrs: { name: 'simple-icons:vuedotjs', size: '96' } }),
    n('Icon.accent', { attrs: { name: 'lucide:triangle-alert', label: 'Warning', size: '64' } }),
  ],
  howtoClass: [],
  gallery: [
    slide({},
      n('h2', 'Icon · in context'),
      n('.cols-3.text-sm',
        ex('first in a Card: its accent', n('Card', n('Icon', { attrs: { name: 'lucide:rocket', size: '64' } }), n('h3', 'Starter'))),
        ex('in a toned Card: its tone', n('Card', { attrs: { tone: 'success' } }, n('Icon', { attrs: { name: 'lucide:shield-check', size: '64' } }), n('h3', 'Secure'))),
        ex('a logo, beside text', n('.row', n('Icon', { attrs: { name: 'simple-icons:vuedotjs', size: '64' } }), n('p.grow', 'Vue 3'))),
      ),
    ),
  ],
  api: {},
}

const background = {
  id: 'background',
  title: 'Background',
  group: 'Components',
  summary: 'A picture (or anything) behind a slide, faded, blurred or tinted so the text reads. Text over a picture is any layout with a Background; it never recolours the text.',
  props: ['Background'],
  controls: [
    choice('src', 'src', [opt('cies.svg'), opt('shapes.svg'), opt('', 'none (a tint alone)')]),
    choice('opacity', 'opacity', [opt('', '1'), opt('0.3'), opt('0.6')], '0.6'),
    choice('blur', 'blur', [opt('', '0'), opt('4')]),
    choice('fit', 'fit', [opt('', 'cover (default)'), opt('contain')]),
    choice('tint', 'tint', [opt('', 'none'), opt(true, 'tint (the theme\'s)'), opt('bg'), opt('var(--ar-accent-color)', 'the accent')], 'bg'),
    choice('tintOpacity', 'tint-opacity', [opt('', '.5 (default)'), opt('.8'), opt('.95')], '', { when: (s) => s.tint !== '' }),
    choice('tintFrom', 'tint-from', [opt('', 'none (flat)'), opt('top'), opt('bottom'), opt('start'), opt('end'), opt('top-start'), opt('bottom-end')], 'start', { when: (s) => s.tint !== '' }),
    choice('tintReach', 'tint-reach', [opt('', '85 (default)'), opt('50'), opt('100')], '', { when: (s) => s.tint !== '' && s.tintFrom }),
    choice('tintSoft', 'tint-soft', [opt('', '.6 (default)'), opt('.1'), opt('1')], '', { when: (s) => s.tint !== '' && s.tintFrom }),
    choice('layout', 'Slide', [opt('', 'default'), opt('cover', 'kind="cover"-like: layout="cover"'), opt('split')]),
  ],
  build(s) {
    const attrs = { src: s.src || undefined, opacity: s.opacity || undefined, blur: s.blur || undefined, fit: s.fit || undefined, tint: s.tint === '' ? undefined : s.tint }
    if (s.tint !== '') Object.assign(attrs, { 'tint-opacity': s.tintOpacity || undefined, 'tint-from': s.tintFrom || undefined, 'tint-reach': s.tintFrom ? s.tintReach || undefined : undefined, 'tint-soft': s.tintFrom ? s.tintSoft || undefined : undefined })
    const bg = n('Background', { attrs })
    if (s.layout === 'cover') return slide({ layout: 'cover' }, bg, n('h1', 'Background'), n('p.muted', 'The text keeps the slide\'s colours'))
    if (s.layout === 'split') return slide({ layout: 'split' }, bg, n('h2', 'Background'), n('div', n('h3', 'Getting there'), n('p', 'A boat from Vigo')), n('Card', n('h3', 'A card'), n('p', 'Raised over it')))
    return slide({}, bg, n('h2', 'Background'), n('p', 'The text keeps the slide\'s colours: fade, blur or tint the picture so it reads.'), n('.cols-3', n('Card', n('h3', 'A card')), n('Callout', { attrs: { type: 'tip' } }, 'A Callout'), n('p', n('Badge', { attrs: { tone: 'accent' }, inline: true }, 'A badge'))))
  },
  howto: [
    n('Background', { attrs: { src: 'cies.svg', opacity: '0.3' } }),
    n('Background', { attrs: { src: 'cies.svg', tint: 'bg', 'tint-opacity': '.8', 'tint-from': 'start' } }),
    n('Background', { attrs: { tint: 'var(--ar-accent-color)', 'tint-opacity': '.3', 'tint-from': 'top-end' } }),
  ],
  howtoShow: [n('Background', { attrs: { src: 'cies.svg', tint: 'bg', 'tint-opacity': '.8', 'tint-from': 'start' } }), n('p', 'One per slide, anywhere in it. One written in the Deck, outside every slide, is drawn on every slide with none of its own: the deck /backgrounds shows it.')],
  gallery: [],
  api: { tokens: ['--ar-background-'] },
}

export { agenda, snippet, img, icon, background }
