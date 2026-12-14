// Agenda, Snippet, Img, Icon, Background: the components that are no visual system piece of their
// own (a list, code, a picture, an icon, a backdrop), each with its props.
import { n } from '../tree.js'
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
    // this deck's 24 sections in three columns of eight (the list is a flex column: a grid lays it out)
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

const img = {
  id: 'img',
  title: 'Img',
  group: 'Components',
  summary: 'A picture: a file of src/images or a URL. No size of its own: it fills the box its container gives it, whole (contain) or cropped (cover).',
  props: ['Img'],
  controls: [
    choice('file', 'file', [opt('cies.svg'), opt('shapes.svg'), opt('missing.png', 'missing.png (a dashed box)')]),
    choice('fit', 'fit', [opt('', 'contain (default)'), opt('cover')]),
    choice('position', 'position', [opt('', 'center'), opt('left top'), opt('center 80%')], '', { when: (s) => s.fit === 'cover' }),
    choice('opacity', 'opacity', [opt('', '1'), opt('0.4')]),
    choice('blur', 'blur', [opt('', '0'), opt('4')]),
    choice('rounded', 'rounded', [opt('', 'no'), opt(true, 'rounded'), opt('full'), opt('48')]),
  ],
  build(s) {
    return slide({},
      n('h2', 'Img'),
      n('.cols-2.grow',
        n('Img', { attrs: { file: s.file, alt: 'A drawing', fit: s.fit || undefined, position: s.fit === 'cover' ? s.position || undefined : undefined, opacity: s.opacity || undefined, blur: s.blur || undefined, rounded: s.rounded || undefined } }),
        n('.stack', n('h3', 'In a column'), n('p', 'It takes the column\'s box and fits the picture in it.')),
      ),
    )
  },
  howto: [
    n('Img', { attrs: { file: 'cies.svg', alt: 'The Cíes islands' } }),
    n('Img', { attrs: { file: 'shapes.svg', fit: 'cover', position: 'left top', rounded: true } }),
  ],
  howtoClass: ['grow'],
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
  ],
  api: {},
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
