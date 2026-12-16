// What the QR board shows (QrBoard.vue) and the scan fixture decodes (QrScan.vue, read by
// scripts/qr-scan.mjs): the default look (R) and the presets, Sidevoice's looks as blocks of tokens
// a theme or a deck pastes (not an API: Qr has no preset classes); the white tile, Qr.elevated; a
// logo of each kind on the plate it wants; and each shape alone. The board draws each on one code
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
  /** its own logo (a kind of logo), instead of the mark */
  logo?: string
  /** drawn in a theme of its own (a box with data-theme), whatever the deck wears */
  theme?: string
}

const v = (key: string, letter: string, name: string, from: string, tokens: [string, string][] = [], more: Partial<QrVariant> = {}): QrVariant => ({ key, letter, name, tokens, from, ...more })

export const LOOKS: QrVariant[] = [
  v('default', 'R', 'Arao default', 'rounded modules, rounded eyes: the shapes every decoder read (T49)'),
  v('squircle', 'A', 'Sidevoice, shipped', 'its product QR (T55): squircle eyes round sound bars', [
    ['--ar-qr-module', 'rounded'], ['--ar-qr-eye-outer', 'squircle'], ['--ar-qr-eye-inner', 'sound'],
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
  v('accent', 'F', 'Accent eyes', "the mustard eyes (T49), in the theme's accent: a light theme's only (in a dark one the accent is light on the tile)", [
    ['--ar-qr-eye-inner-color', 'var(--ar-accent-color)'],
  ]),
]

const TINT = 'color-mix(in oklab, currentColor 9%, transparent)'
/** Each kind of logo with the plate it wants (the board's logo slide). */
export const KINDS: QrVariant[] = [
  v('kind-mark', 'A', 'Transparent mark', 'nothing to set: the plate unfilled (the slide or the tile through it), the mark contained', [], { logo: 'qr/arao.svg' }),
  v('kind-icon', 'B', 'Square app icon', 'the icon is its own plate: no padding, its corners the plate\'s', [['--ar-qr-logo-padding', '0']], { logo: 'qr/app-icon.svg' }),
  v('kind-wordmark', 'C', 'Wide wordmark', 'contained, it is a strip: a tint makes the plate read as one', [['--ar-qr-logo-background', TINT], ['--ar-qr-logo-padding', '.08']], { logo: 'qr/wordmark.svg' }),
  v('kind-photo', 'D', 'Photo', 'a disc it fills: circle, no padding, cover', [['--ar-qr-logo-shape', 'circle'], ['--ar-qr-logo-padding', '0'], ['--ar-qr-logo-fit', 'cover']], { logo: 'qr/avatar.jpg' }),
  v('kind-dark', 'E', 'Dark logo, dark theme', 'the tile is light in a dark theme: a dark mark reads as on paper', [], { logo: 'qr/arao.svg', theme: 'dark' }),
]

/** The white tile: Qr.elevated, the tile a surface, raised, its colour a token. */
export const ELEVATED = v('elevated', 'C', 'Qr.elevated, white', 'the tile a surface, raised, white in every theme', [['--ar-qr-bg-color', '#fff']], { cls: 'elevated' })

/** Every option the scan fixture reads in every theme. */
export const ALL = [...LOOKS, ELEVATED, ...KINDS]

/** The themes a preset of the theme's accent is for: the light ones. */
export const LIGHT_THEMES = ['base', 'meridian', 'folio']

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
