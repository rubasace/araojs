// A TypeScript project using araojs: what its types must allow, and what they must reject. Each
// public export has an @ts-expect-error: if its type became `any`, the directive would be unused
// and the check would fail.
import Arao, {
  createDeckApp, useDeck, useSlide, step, stepFrom,
  Deck, Slide, Background, Img, Icon, Snippet, Notes, Agenda, Stat, StatCard, Callout, Qr, ProgressBar, SlideNumber,
  type QrEcc, type DeckFace, type DeckAppOptions, type DeckSlide, type SlideControls, type SlideLayouts, type ProjectLayouts, type Role, type Timer,
  type SlideLayoutZones, type ProjectLayoutZones, type SlideKind, type SlideAlign,
} from 'araojs'
import arao, { arao as namedArao, type AraoOptions } from 'araojs/vite'

// the Vite plugin, default and named
const options: AraoOptions = { decks: 'src/decks', themes: ['src/themes', 'arao-themes'], layouts: 'src/layouts' }
const plugins: import('vite').Plugin[] = [...arao(options), ...namedArao()]
void plugins
// @ts-expect-error decks is a path
arao({ decks: 42 })
// @ts-expect-error layouts is one folder's path
arao({ layouts: ['src/layouts'] })
// @ts-expect-error the named export is the same plugin
namedArao({ icons: 'lucide:rocket' })
// the layouts' declaration file: where it goes, or none
arao({ dts: 'types/arao-layouts.d.ts' })
arao({ dts: false })
// @ts-expect-error dts is a path or a boolean
arao({ dts: 42 })

// the layouts a Slide can name: the library's, and the project's (src/arao-layouts.d.ts, which the
// plugin wrote from src/layouts/callout.css before this check)
const layouts: (keyof SlideLayouts)[] = ['default', 'cover', 'section', 'split', 'image-left', 'image-right', 'grid', 'full', 'callout']
void layouts
// @ts-expect-error no layout of that name
const unknownLayout: keyof SlideLayouts = 'nope'
// @ts-expect-error a layout's name is case-sensitive
const casedLayout: keyof SlideLayouts = 'Cover'
// @ts-expect-error the start of a layout's name is none
const partLayout: keyof SlideLayouts = 'image'
void [unknownLayout, casedLayout, partLayout]
// and the parameters each takes, as attributes prefixed layout- (layoutThing in camelCase): the
// library's (from its layouts/), the project's (from its CSS: a token not in kebab-case,
// callout.css's --ar-layout-callout-titleSize, is none), a project layout replacing the library's
// of its name (section.css) with its own
const own: (keyof ProjectLayouts)[] = ['callout', 'section']
const cover: SlideLayouts['cover'] = { layoutTitleSize: '120px', layoutBarColor: 'gold' }
const callout: SlideLayouts['callout'] = { layoutSize: '80px', layoutMarkColor: 'red', layoutAlign: 'center' }
const section: SlideLayouts['section'] = { layoutTone: 'navy' }
const grid: SlideLayouts['grid'] = { layoutColumns: '4', layoutRows: '2', layoutMaxColumns: '3', layoutGap: '24px', layoutAlign: 'start', layoutIconSize: '64px', layoutTextSize: '1em' }
const split: SlideLayouts['split'] = { layoutColumns: '2fr 1fr', layoutGap: '96px', layoutDivider: '2px solid red' }
const imageRight: SlideLayouts['image-right'] = { layoutColumns: '2fr 1fr', layoutInset: '0px', layoutFooterBg: 'black' }
const full: SlideLayouts['full'] = {}
void [own, cover, callout, section, grid, split, imageRight, full]
// @ts-expect-error a token not in kebab-case is no parameter
const titled: SlideLayouts['callout'] = { layoutTitleSize: 'x' }
// @ts-expect-error a parameter is its attribute, prefixed: columns alone is none
const bare: SlideLayouts['split'] = { columns: '2fr 1fr' }
// @ts-expect-error a parameter grid does not have
const unknownParam: SlideLayouts['grid'] = { layoutNope: 'none' }
// @ts-expect-error full takes no parameter
const fullColumns: SlideLayouts['full'] = { layoutColumns: '2fr 1fr' }
// @ts-expect-error the project's section has none of the library's parameters
const libSection: SlideLayouts['section'] = { layoutBgColor: 'navy' }
// @ts-expect-error a parameter's value is a string
const sized: SlideLayouts['cover'] = { layoutTitleSize: 120 }
// a parameter whose doc block lists its values ({a|b}) takes those alone (callout's align)
// @ts-expect-error callout's align is start or center
const aligned: SlideLayouts['callout'] = { layoutAlign: 'end' }
// a range of numbers ({0..1|none}) takes a number written as a string, or its words
const weighted: SlideLayouts['callout'][] = [{ layoutWeight: '0' }, { layoutWeight: '.75' }, { layoutWeight: 'none' }]
// @ts-expect-error weight is a number from 0 to 1, or none
const unweighted: SlideLayouts['callout'] = { layoutWeight: 'lots' }
// a CSS string ({<string>|none}) is written with its quotes, or none
const marked: SlideLayouts['callout'][] = [{ layoutMark: "'«'" }, { layoutMark: 'none' }]
// @ts-expect-error mark is a CSS string, its quotes written, or none
const unmarked: SlideLayouts['callout'] = { layoutMark: '«' }
// a {string} in a doc block (a JSDoc type) lists no values: callout's size takes any string
const anySize: SlideLayouts['callout'] = { layoutSize: '2em' }
void [titled, bare, unknownParam, fullColumns, libSection, sized, aligned, weighted, unweighted, marked, unmarked, anySize]

// what a slide is, its kind, and where its content sits: their values, and no other
const kinds: SlideKind[] = ['cover', 'section', 'end']
const points: SlideAlign[] = ['top-start', 'top', 'top-end', 'start', 'center', 'end', 'bottom-start', 'bottom', 'bottom-end']
void [kinds, points]
// @ts-expect-error a kind is cover, section or end
const hero: SlideKind = 'hero'
// @ts-expect-error align is one of nine points: middle is none
const middle: SlideAlign = 'middle'
void [hero, middle]

// the zones each layout places: the library's (generated from its doc blocks and CSS), the
// project's (src/arao-layouts.d.ts: callout's @zone author and the source its CSS styles), a
// project layout replacing the library's of its name with its own (section: none), and a zone the
// project declares on a library layout (src/arao-zones.d.ts: image-right's caption)
const imageRightZones: (keyof SlideLayoutZones['image-right'])[] = ['image', 'caption']
const calloutZones: (keyof ProjectLayoutZones['callout'])[] = ['author', 'source']
const imageZones: (keyof SlideLayoutZones['image-left'])[] = ['image']
void [imageRightZones, calloutZones, imageZones]
// @ts-expect-error split has no zone: its sides are its body's children
const noLeft: keyof SlideLayoutZones['split'] = 'left'
// @ts-expect-error image-left has no caption (the project declared it on image-right only)
const noImage: keyof SlideLayoutZones['image-left'] = 'caption'
// @ts-expect-error the default layout has no zone
const noZone: keyof SlideLayoutZones['default'] = 'left'
// @ts-expect-error the project's section has no zone
const noSectionZone: keyof SlideLayoutZones['section'] = 'author'
void [noLeft, noImage, noZone, noSectionZone]

// the app and the Vue plugin
const appOptions: DeckAppOptions = { deckList: 'always' }
const app = createDeckApp(appOptions)
app.use(Arao)
// @ts-expect-error deckList is 'auto' | 'always'…, not a number
createDeckApp({ deckList: 42 })
// @ts-expect-error the plugin installs into an app
Arao.install()

// the directives
// @ts-expect-error step is a directive object, not a function
step(1)
// @ts-expect-error stepFrom is a directive object, not a function
stepFrom(1)

export function inComponent(): void {
  const deck: DeckFace = useDeck()
  const n: number = deck.index.value
  const role: Role = deck.role
  const timer: Timer = deck.timer.value
  void role
  void timer
  deck.next()
  // every slide of the deck, its place, its title, its layout and its kind (null: none), read-only
  // all the way down
  const slides: readonly DeckSlide[] = deck.slides.value
  const sections: number[] = slides.filter((s) => s.kind === 'section').map((s) => s.index)
  const what: SlideKind | null = slides[0].kind
  void what
  const named: string = slides[0].title
  void [sections, named]
  // @ts-expect-error a slide of the list is read-only
  slides[0].layout = 'cover'
  // @ts-expect-error its kind is read-only too
  slides[0].kind = 'end'
  // @ts-expect-error the list is read-only
  deck.slides.value = []
  // @ts-expect-error the deck's refs are read-only
  deck.index.value = n + 1
  // @ts-expect-error useDeck() is not a number
  const wrong: number = useDeck
  void wrong

  const slide: SlideControls = useSlide()
  slide.requireSteps(3)
  // @ts-expect-error requireSteps takes a number, ref or getter
  slide.requireSteps({ steps: 3 })
  // @ts-expect-error the slide's step is read-only
  slide.step.value = 2
}

// Slide, typed generic in its layout and its kind, is still a component
const slideComponent: import('vue').Component = Slide
void slideComponent

// the components are components (not any)
// @ts-expect-error a component is not a number
const components: number[] = [Deck, Slide, Background, Img, Icon, Snippet, Notes, Agenda, Stat, StatCard, Callout, Qr, ProgressBar, SlideNumber]
void components

// the named Qr (an async component, typed as Qr.vue: src/index.ts) on its own: were it `any`,
// the array above would still fail on the others, so it has its own directive
// @ts-expect-error Qr is a component, not a number
const qrAlone: number = Qr
void qrAlone
// its props, through the named export: value a string, ecc one of four levels, the shapes theirs
type QrProps = InstanceType<typeof Qr>['$props']
const qrProps: QrProps = { value: 'https://example.com/talk', ecc: 'H', module: 'dots', eyeOuter: 'leaf' }
void qrProps
// @ts-expect-error value is a string
const qrNumberValue: QrProps = { value: 42 }
void qrNumberValue
// @ts-expect-error ecc is L, M, Q or H
const qrLevel: QrProps = { value: 'https://example.com/talk', ecc: 'X' }
void qrLevel
// @ts-expect-error module is rounded, square or dots
const qrModule: QrProps = { value: 'https://example.com/talk', module: 'hearts' }
void qrModule

// a QR code's error correction: its four levels, and no other
const levels: QrEcc[] = ['L', 'M', 'Q', 'H']
void levels
// @ts-expect-error a level is L, M, Q or H
const level: QrEcc = 'X'
void level
