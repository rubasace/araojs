// The QR board's options, shared by the board (QrBoard.vue) and the scan fixture (QrScan.vue),
// which scripts/qr-scan.mjs decodes: the looks Sidevoice's design system evaluated, each a block
// of tokens a theme or a deck pastes (not an API: Qr has no look prop and no preset classes); the
// logo plate's options; and the colour options for a dark theme. The board draws each on one code
// (its tokens in its style); a deck sets them once, for every code.

export interface QrVariant {
  key: string
  letter: string
  name: string
  /** the tokens, in order */
  tokens: [string, string][]
  /** where it comes from in Sidevoice, or what it is */
  from: string
  /** a modifier class on the code (elevated) */
  cls?: string
  /** the code inside a Card */
  card?: boolean
  /** drawn with each test logo (LOGOS) instead of the plain mark */
  logos?: boolean
}

const v = (key: string, letter: string, name: string, from: string, tokens: [string, string][] = [], more: Partial<QrVariant> = {}): QrVariant => ({ key, letter, name, tokens, from, ...more })

export const LOOKS: QrVariant[] = [
  v('default', 'R', 'Arao default', 'rounded modules, rounded eyes: the shapes every decoder read (T49)'),
  v('squircle', 'A', 'Sidevoice, shipped', 'its product QR (T55): squircle eyes round sound bars', [
    ['--ar-qr-module', 'rounded'], ['--ar-qr-eye-outer', 'squircle'], ['--ar-qr-eye-inner', 'sound'],
    ['--ar-qr-quiet-zone', '6'], ['--ar-qr-logo-gap', '2'],
  ]),
  v('pill', 'B', 'Sidevoice, pill', 'the close before it (T54): pill eyes', [
    ['--ar-qr-module', 'rounded'], ['--ar-qr-eye-outer', 'pill'], ['--ar-qr-eye-inner', 'sound'],
    ['--ar-qr-quiet-zone', '6'], ['--ar-qr-logo-gap', '2'],
  ]),
  v('gradient', 'C', 'Gradient', "the operator's base (T49): square modules, ink to accent", [
    ['--ar-qr-module', 'square'], ['--ar-qr-eye-outer', 'rounded'], ['--ar-qr-eye-inner', 'rounded'],
    ['--ar-qr-edge-color', 'color-mix(in oklab, currentColor, var(--ar-accent-color) 45%)'],
    ['--ar-qr-eye-outer-color', 'var(--ar-qr-edge-color)'],
    ['--ar-qr-quiet-zone', '8'], ['--ar-qr-logo-gap', '3'], ['--ar-qr-logo-radius', '.18'],
  ]),
  v('dots', 'D', 'Dots', 'the dots look (T43): a dot per module, round eyes', [
    ['--ar-qr-module', 'dots'], ['--ar-qr-eye-outer', 'circle'], ['--ar-qr-eye-inner', 'circle'],
  ]),
  v('classic', 'E', 'Classic', 'the standard\'s (T24, "ink"): all square', [
    ['--ar-qr-module', 'square'], ['--ar-qr-eye-outer', 'square'], ['--ar-qr-eye-inner', 'square'], ['--ar-qr-radius', '0'],
  ]),
  v('accent', 'F', 'Accent eyes', "the mustard eyes (T49), in the theme's accent", [
    ['--ar-qr-eye-inner-color', 'var(--ar-accent-color)'],
  ]),
]

/** The test logos: the kinds a deck brings (a transparent mark, an app icon, a wordmark, a photo;
 *  a dark logo in a dark theme is the mark, or the wordmark, in one). */
export interface QrLogo { file: string; name: string; key: string }
export const LOGOS: QrLogo[] = [
  { key: 'mark', file: 'qr/arao.svg', name: 'Transparent mark' },
  { key: 'icon', file: 'qr/app-icon.svg', name: 'Square app icon' },
  { key: 'wordmark', file: 'qr/wordmark.svg', name: 'Wide wordmark' },
  { key: 'photo', file: 'qr/avatar.jpg', name: 'Photo' },
]

/** The logo plate: its shape, its fill and its edge, each on and off (logos: drawn with each). */
const TINT = 'color-mix(in oklab, currentColor 9%, transparent)'
const EDGE = '2px solid color-mix(in oklab, currentColor 22%, transparent)'
export const PLATE_SHAPES: QrVariant[] = [
  v('plate-rounded', 'A', 'Rounded', 'the default: corners .22 of its side, as the modules', [], { logos: true }),
  v('plate-circle', 'B', 'Circle', 'a disc: the knock-out round it a circle too', [['--ar-qr-logo-shape', 'circle']], { logos: true }),
  v('plate-square', 'C', 'Square', 'sharp corners, the knock-out a square', [['--ar-qr-logo-shape', 'square']], { logos: true }),
]
export const PLATE_FILLS: QrVariant[] = [
  v('plate-rounded', 'A', 'No fill', 'the tile\'s colour: the plate shows only as its shape', [], { logos: true }),
  v('plate-fill', 'B', 'A tint', 'the ink at 9 %: a plate seen as one', [['--ar-qr-logo-background', TINT]], { logos: true }),
]
export const PLATE_EDGES: QrVariant[] = [
  v('plate-rounded', 'A', 'No edge', 'none: the knock-out is its edge', [], { logos: true }),
  v('plate-edge', 'B', 'An edge', '2px of the ink at 22 %', [['--ar-qr-logo-border', EDGE]], { logos: true }),
]
/** Each kind of logo with the plate it wants (the board's logo slide). */
export const KINDS: (QrVariant & { logo: string; theme?: string })[] = [
  { ...v('kind-mark', 'A', 'Transparent mark', 'nothing to set: the plate is the tile, the mark contained'), logo: 'qr/arao.svg' },
  { ...v('kind-icon', 'B', 'Square app icon', 'the icon is its own plate: no padding, its corners the plate\'s', [['--ar-qr-logo-padding', '0']]), logo: 'qr/app-icon.svg' },
  { ...v('kind-wordmark', 'C', 'Wide wordmark', 'contained, it is a strip: a tint makes the plate read as one', [['--ar-qr-logo-background', TINT], ['--ar-qr-logo-padding', '.08']]), logo: 'qr/wordmark.svg' },
  { ...v('kind-photo', 'D', 'Photo', 'a disc it fills: circle, no padding, cover', [['--ar-qr-logo-shape', 'circle'], ['--ar-qr-logo-padding', '0'], ['--ar-qr-logo-fit', 'cover']]), logo: 'qr/avatar.jpg' },
  { ...v('kind-dark', 'E', 'Dark logo, dark theme', 'the tile is light in a dark theme: a dark mark reads as on paper'), logo: 'qr/arao.svg', theme: 'dark' },
]
/** The photo's plate, scanned with every logo (it suits a photo; how it treats the rest). */
export const PHOTO = v('plate-photo', 'D', 'Photo plate', 'circle, no padding, cover', [['--ar-qr-logo-shape', 'circle'], ['--ar-qr-logo-padding', '0'], ['--ar-qr-logo-fit', 'cover']], { logos: true })
export const PLATES = [PLATE_SHAPES[0], PLATE_SHAPES[1], PLATE_SHAPES[2], PLATE_FILLS[1], PLATE_EDGES[1], PHOTO]

/** In a dark theme: the slide's own colours as they are (light on dark), swapped (the default),
 *  the tile raised and white (.elevated), or the code in a Card. */
export const COLOURS: QrVariant[] = [
  v('as-is', 'A', 'As the slide', 'its text on its background: light on dark in a dark theme', [
    ['--ar-qr-color', 'var(--ar-fg-color)'], ['--ar-qr-bg-color', 'var(--ar-bg-color)'],
  ]),
  v('swap', 'B', 'Swapped', 'the darker of the two the ink, the lighter the tile (the default)'),
  v('elevated', 'C', 'Raised, on white', 'Qr.elevated: the tile a surface, white in every theme', [['--ar-qr-bg-color', '#fff']], { cls: 'elevated' }),
  v('card', 'D', 'In a Card', 'Card holding the code (swapped) and its words', [], { card: true }),
]

export const ALL = [...LOOKS, ...COLOURS.filter((c) => c.key !== 'swap'), ...PLATES]

/** One code's style: the option's tokens. */
export const styleOf = (x: QrVariant) => x.tokens.map(([k, val]) => `${k}: ${val}`).join('; ')
/** The block a theme or a deck pastes: for every code (a theme writes [data-theme="…"] .ar-qr). */
export const cssOf = (x: QrVariant, selector = '.ar-qr') => (x.tokens.length ? `${selector} {\n${x.tokens.map(([k, val]) => `  ${k}: ${val};`).join('\n')}\n}` : '/* nothing: the defaults */')

/** What the codes say: a short address and a long one (a talk's page with its tracking). */
export const SHORT = 'https://rubasace.github.io/araojs/'
export const LONG = 'https://slides.example.com/2026/devfest/scaling-the-edge-without-a-rewrite?utm_source=qr&utm_medium=slides'

export const THEMES = ['base', 'meridian', 'aurora', 'carbon', 'terminal', 'dark', 'folio']

/** Each shape alone, over the default look: what the shape tokens name. */
export const OUTERS = ['rounded', 'square', 'circle', 'squircle', 'pill', 'leaf', 'drop', 'cut']
export const INNERS = ['rounded', 'square', 'circle', 'squircle', 'leaf', 'drop', 'cut', 'sound', 'bars']
export const MODULES = ['rounded', 'square', 'dots']
const shape = (token: string, kind: string) => (name: string): QrVariant => v(`${kind}:${name}`, kind, name, '', [[`--ar-qr-${token}`, name]])
export const SHAPES: QrVariant[] = [...OUTERS.map(shape('eye-outer', 'outer')), ...INNERS.map(shape('eye-inner', 'inner')), ...MODULES.map(shape('module', 'module'))]

/** The QR the lint is shown on: deliberately bad, low contrast and a logo past its budget. */
export const BAD = v('bad', '!', 'A bad QR', 'grey on white, a logo .42 of its side', [
  ['--ar-qr-color', '#a3adb8'], ['--ar-qr-logo-size', '.42'], ['--ar-qr-quiet-zone', '2'],
])
