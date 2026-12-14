<!-- A slide. Its props:
       kind     what it is in the deck: cover, section or end (below); none, a slide
       layout   how it looks, a name: the slide's section carries the class layout-<name> (its
                kind's without it, else layout-default), and CSS does the rest
       align    where its content sits: one of nine points (below)
       footer   whether the deck's footer shows on it, whatever its layout says (below)
       fit      its body shrunk just enough to fit (below)
       scale    its body drawn at a percentage of its size, 80 or 120 (below)
     The engine renders every slide the same way, whatever its layout, and has no code for any of
     them: a layout is one CSS file, named as the layout, in the library's layouts/ folder (cover,
     section, split, grid, image-left, image-right, full: each file starts with a doc block saying
     what it is for, how to use it, its zones and its parameters: vite/layout-docs.js reads it) or
     the project's src/layouts (the Vite plugin loads both, the project's after; one of the same
     name replaces the library's). A name with no CSS is the default layout, below. A layout only
     places things: what is drawn is the components' and the theme's.
     Kind: what the slide is in the deck's structure, which no layout says: cover, the deck's
     cover; section, the start of a section, what an Agenda lists (Agenda.vue); end, its last
     slide. Each gives the slide a layout when it names none: cover and end the cover layout,
     section the section layout; a layout named changes only how it looks:
     Slide(kind="section" layout="full") starts a section all the same, and a
     Slide(layout="section") is no section, a slide that looks like one. useDeck().slides gives
     each slide's kind (null: none) with its layout; the section carries it as data-ar-kind.
     A value it does not take warns in development, once, and the slide has none.
     A layout's parameters are attributes prefixed layout-: each token of its own its CSS reads,
     --ar-layout-<layout>-<thing>, is an attribute layout-<thing> of a slide of that layout (or
     layoutThing, in camelCase), whose value is set as that token in the section's style,
     verbatim, instead of an attribute: Slide(layout="image-right" layout-columns="2fr 1fr") sets
     --ar-layout-image-right-columns: 2fr 1fr on that slide (params(), below). The prefix keeps
     them apart from the props above, whatever a layout names its tokens. Which tokens a layout
     has comes from the Vite plugin (virtual:arao/layout-tokens; what is one, and its attribute:
     vite/layout-params.js): there is no code here for any layout. Any other attribute goes on the
     section as it is.
     What a slide renders, in this order:
       the background layer     .ar-slide-bg, behind everything, edge to edge (below)
       the header               .ar-header: the title the default slot starts with, and its
                                subtitle (below)
       the body                 .ar-body: the rest of the default slot
       a zone per named slot    .ar-zone-<name>: template(#image), a project layout's… each in a box
                                of its own, in the order written; a layout's CSS places them
                                (#title is the header's, below). Any name renders; the types take
                                the layout's zones only (its @zone, the .ar-zone-<name> it styles)
       the footer               .ar-footer: the Deck's #footer slot
     The default layout lays them out in a column, inside the slide's padding (--ar-pad-y, --ar-pad-x): the
     header, then the body filling the rest.
       Slide
         h2 Three pillars          ← header
         ul …                      ← body
     Header: when the default slot starts with a heading (h1 or h2), that is the slide's title and
     goes into the header, with the headings right after it: those of its tag are titles too (one
     title per step with v-step.only), any other is its subtitle (h2 then h3, the convention: h1 on
     a cover or a section, h2 a slide's title, h3 a subtitle or a heading inside). Notes and
     Background before it do not count. One element right before that heading goes with it, above
     the title, when it has the class kicker and is no heading (p.kicker Part 2: a kicker, styled
     in styles/modifiers/kicker.css); anything else before the heading, a second kicker included, makes
     the whole slot the body, as it always has. A #title slot, when given, is the header instead
     (complex headers) and the whole default slot is the body. With neither, the body takes the
     whole slide. The title carries .ar-title and looks the same whatever its tag (h1 or h2): the
     --ar-title-* tokens (below), which a layout may set for its slides; a subtitle .ar-subtitle,
     its own --ar-subtitle-* tokens. --ar-header-height makes the header a band (read from the
     slide's computed style). A header whose headings are all visually hidden (h2.visually-hidden:
     the slide named, in the jump menu and for a screen reader, and no title shown) takes no room:
     no gap under it, no band.
     Body: a column, its content from the top, right under the header, on every slide alike. The
     token --ar-body-align places it top to bottom (start, the default; center; end), so a theme
     or a layout can change it. What fills the body (Img, Snippet, an element with flex: 1, .grow)
     still fills it.
     Align: the prop places the slide's content, whatever the theme and the layout say, at one of
     nine points, the vocabulary of a Badge's pin: top-start, top, top-end, start, center, end,
     bottom-start, bottom, bottom-end. Its first word is top to bottom (top, bottom; none: the
     middle), its last across (start, end; none: the centre): center is the middle both ways, top
     the top, centred across, start the middle, at the start. Top to bottom it sets
     --ar-body-align (the body under the header; in cover and section, which place their header
     and body as one group, the group; in split, each side's content). Across it aligns the
     slide's text and its title's (--ar-title-align on the slide: it wins over a theme's, which
     aligns the titles of the slides that give no align), and moves what a layout places as one
     group (cover, section) or in rows (grid); a block keeps its width, its text aligned, as a
     centred block's. The section carries it as data-ar-align-y
     (start, center, end) and data-ar-align-x (the same), what the CSS below and the layouts read;
     without the prop, neither: the layout's and the theme's own placement.
       Slide(align="center")
         h2 One thing to remember
         p Nothing ships without a test.
     Footer: the Deck's #footer slot, drawn on every slide (a band --ar-footer-height tall over the
     bottom of the slide, in its padding); whether it shows is CSS: the default layout shows it, a
     layout can hide it (cover, section and full do), and the slide's footer prop
     overrides both: Slide(footer) shows it, Slide(:footer="false") hides it (data-ar-footer, on
     or off, on the section; without the prop, the layout says). The slide's bottom padding is
     always at least the band (max(--ar-pad-y, --ar-footer-height)), footer or not, so the content
     never sits under it and every slide's body ends at the same place (full, which has no
     padding, aside). Its slot props are { number, total }: this slide's number (1-based) and the
     deck's slide count.
     Background: a layer under the content, as big as the slide, never in the pointer's way. It
     shows the theme's default background (--ar-slide-bg-* tokens, below), unless the slide holds
     a Background (Background.vue), which draws itself there instead; a slide that holds none
     shows the deck's, if it has one (a Background written in the Deck, outside every slide),
     which draws itself there the same way. A plain colour or a gradient is CSS on the slide,
     which the theme's default background (if any) covers like any other:
       Slide(style="background: #1d2b4a; --ar-slide-bg-image: none")
     Classes and styles on a Slide go on its section, as a layout's own do (a parameter's token
     is set after the slide's style, so it wins over the same token there).
     What does not fit: the slide on screen is measured (composables/useOverflow.ts,
     core/overflow.ts). With fit, its body (its text, and all inside with it: what is in em, the
     headings, the gaps, a layout's own sizes, an Icon given a size) shrinks just enough to fit
     (down to 60%), in every drawing, measured again when its content, its step, the theme or the
     window change; in development, what overflows is a console warning (the export measures
     every page itself). A slide without fit is never resized, but by its scale: scale="80" draws
     its body, all of it as fit would, at 80% of its size, scale="120" at 120% (any percentage
     above 0; 100, the default, as it is). A scale is no fit: what does not fit at it is still a
     warning. With both, fit shrinks the scaled body further when it must. Neither touches the
     header nor the slide's padding. The section carries data-ar-fit, and data-ar-scale with the
     factor in its style (--_ar-slide-scale); the CSS that resizes what is inside by them is
     styles/utilities.css's (Size), with the scale classes of a block.
       Slide(fit)
         h2 Everything we shipped
         ul
           li(v-for="item in shipped") {{ item }}
     The slide's name in the jump menu, the presenter view and the notes pages is the text of its
     first heading outside the background and the footer (state/stage.ts).
     Speaker notes: Notes anywhere inside the slide (notes.ts); only the presenter view shows them. -->
<template>
  <Transition name="ar-slide" :css="!still">
    <!-- export mode switches slides at once (no CSS transition): the book copies the slide on screen -->
    <section
      class="ar-slide"
      ref="el"
      v-show="active"
      :data-ar-slide="id"
      :class="'layout-' + layoutName"
      v-bind="{ ...params(), ...placed() }"
    >
      <!-- in a thumbnail only the cover draws its content -->
      <template v-if="drawn">
        <div class="ar-slide-bg" ref="layer" aria-hidden="true">
          <div class="ar-slide-bg-theme"></div>
        </div>
        <VNodes :nodes="zoned()" />
        <div v-for="name in zoneNames()" :key="name" :class="['ar-zone', 'ar-zone-' + name]">
          <slot :name="name" :step="step" />
        </div>
        <footer class="ar-footer" v-if="footerSlot()">
          <VNodes :nodes="footerSlot()({ number: index + 1, total })" />
        </footer>
      </template>
      <!-- the others draw their title alone, hidden, so the deck knows every slide's title there
           too (an Agenda on the cover lists the sections') -->
      <VNodes v-else :nodes="titleOnly()" />
    </section>
  </Transition>
</template>

<script lang="ts">
import type { ComponentPublicInstance, PublicProps } from 'vue'
import type { LibraryLayoutZones, LibraryLayouts } from './library-layouts'
import type { SlideKind } from '../state/stage'

/**
 * The project's layouts, and the attributes a slide of each takes: added by module augmentation,
 * which the Vite plugin writes for src/layouts (src/arao-layouts.d.ts), with what each file's doc
 * block says of it (vite/layout-docs.js): layout, its name, documented, and one optional string
 * per token the layout's CSS reads, under its attribute, layout-<thing>, in camelCase:
 *   declare module 'araojs' { interface ProjectLayouts { epigraph: { layoutSize?: string } } }
 * A layout named like a library one replaces it here too, its parameters with it.
 */
export interface ProjectLayouts {}

/**
 * The zones of the project's layouts, the named templates each places (besides #title): added the
 * same way, one member per zone (what it is does not matter: Slide's slots make each a slot), its
 * description as its doc:
 *   declare module 'araojs' { interface ProjectLayoutZones { epigraph: { source: true } } }
 * A project layout with no entry here (a name declared by hand in ProjectLayouts) has none.
 */
export interface ProjectLayoutZones {}

/**
 * Every layout a Slide can name, and its attributes: the library's (layouts/, plus default:
 * library-layouts.ts, generated from that folder by scripts/layout-types.mjs), with the project's
 * over them (ProjectLayouts). keyof SlideLayouts is the names, what the layout prop accepts in a
 * template checked by Volar / vue-tsc; SlideLayouts[name] the attributes a slide of that layout
 * takes (its parameters, and layout, documented with what the layout says of itself, which an
 * editor shows on hovering layout="…"). Types only: at runtime the prop is any string (one with no
 * CSS is the default layout).
 */
export type SlideLayouts = {
  [K in keyof LibraryLayouts | keyof ProjectLayouts]: K extends keyof ProjectLayouts ? ProjectLayouts[K]
    : K extends keyof LibraryLayouts ? LibraryLayouts[K] : never
}

/**
 * Every layout's zones, the named templates a slide of it takes besides #title: the library's
 * (LibraryLayoutZones), with the project's over them (ProjectLayoutZones; a project layout that
 * has no entry there has none, not the library's of its name).
 */
export type SlideLayoutZones = {
  [K in keyof SlideLayouts]: K extends keyof ProjectLayoutZones ? ProjectLayoutZones[K]
    : K extends keyof ProjectLayouts ? {}
    : K extends keyof LibraryLayoutZones ? LibraryLayoutZones[K] : {}
}

/**
 * Where a slide's content sits (its align prop): one of nine points, as a Badge's pin names them.
 * The first word is top to bottom (top, bottom; none: the middle), the last across (start, end;
 * none: the centre).
 */
export type SlideAlign = 'top-start' | 'top' | 'top-end' | 'start' | 'center' | 'end' | 'bottom-start' | 'bottom' | 'bottom-end'

/** The props of every slide, whatever its layout. */
interface SlideOwnProps {
  /** Where its content sits, whatever the theme and the layout say: `top-start` … `bottom-end` (`center`: the middle, both ways). */
  align?: SlideAlign
  /** Whether the deck's footer shows on it: `footer` shows it, `:footer="false"` hides it; without it, its layout decides. */
  footer?: boolean
  /** Its body shrunk just enough to fit, when it overflows (down to 60% of its size). */
  fit?: boolean
  /** Its body drawn at this percentage of its size, any number above 0: `scale="80"` shrinks it, `scale="120"` enlarges it (default 100). */
  scale?: number | `${number}`
  /** Its section's ARIA role, an HTML attribute passed to it (`role="region"`, with an `aria-label`): no prop of Slide's. */
  role?: string
}

/** The layout of each kind (SlideKind, state/stage.ts), a slide's when it names none: cover and end the cover, section the section. */
type SlideKindLayouts = { cover: 'cover'; section: 'section'; end: 'cover' }
/**
 * The layout a slide is drawn with, whose parameters and zones it takes: the one it names (L), else
 * its kind's (K), else default. never is a prop not given (L and K default to it).
 */
type SlideLayoutOf<L extends keyof SlideLayouts, K extends SlideKind> =
  [L] extends [never] ? ([K] extends [never] ? 'default' : SlideKindLayouts[K]) : L

/**
 * A Slide's props for a layout and a kind: its kind, the layout's name, the props of every slide,
 * and the parameters of the layout it is drawn with (its own, else its kind's).
 */
type SlideProps<L extends keyof SlideLayouts, K extends SlideKind> = {
  /** What it is in the deck: `cover`, `section` (an Agenda lists it) or `end`. Without a layout, it takes its kind's (cover and end the cover, section the section); a layout named changes only how it looks. */
  kind?: K
  layout?: L
} & SlideOwnProps & SlideLayouts[SlideLayoutOf<L, K>]
/** A slot of a Slide, given the slide's current step. */
type SlideSlot = (props: { step: number }) => unknown
/**
 * The zones of a slide whose layout is L, each a slot, with the zone's description as its doc (a
 * mapped type of the zones keeps it): that layout's, or, when L is several (:layout="x", x one of
 * them), any of theirs, as it takes any of their parameters: each layout's zone slots, put together
 * (a union of function parameters infers their intersection). The mapped type is written out, not
 * named, so that an error lists the zones there are.
 */
type SlideZoneSlots<L extends keyof SlideLayouts> =
  (L extends keyof SlideLayouts ? (zones: { [Z in keyof SlideLayoutZones[L]]?: SlideSlot }) => void : never) extends (zones: infer Z) => void ? Z : never
/** Its slots for a layout: the default and #title, every slide's, and the layout's zones. */
type SlideSlots<L extends keyof SlideLayouts> = {
  /** The slide's content: its title (the h1 or h2 it starts with, a `.kicker` right before it with it) and its subtitle (the headings right after it) in the header, then the body. */
  default?: SlideSlot
  /** The slide's header instead of the heading its content starts with (a logo, more than a kicker and a heading): the whole content is then the body. */
  title?: SlideSlot
} & SlideZoneSlots<L>
/**
 * Slide as templates see it (exported as such, src/index.ts): generic in its layout and its kind,
 * so that the attributes it accepts are the parameters (layout-…) of the layout it is drawn with,
 * and no other layout's, besides the props of every slide (kind, align, footer, fit, scale), its
 * section's ARIA role, and what every component takes (class, style, key, ref), and its named
 * templates that layout's zones, and no other's, besides #title. Volar infers L from layout="…" and K from kind="…": the
 * layout is L; without one, K's (Slide(kind="section") takes the section's parameters); with
 * neither, default, which takes no parameter and has no zone.
 */
export type SlideComponent = new <L extends keyof SlideLayouts = never, K extends SlideKind = never>(props: SlideProps<L, K> & PublicProps) =>
  Omit<ComponentPublicInstance<SlideProps<L, K>, {}, {}, {}, {}, {}, PublicProps>, '$slots'> & { $slots: SlideSlots<SlideLayoutOf<L, K>> }
</script>

<script setup lang="ts">
import { Comment, Fragment, Text, camelize, cloneVNode, computed, h, normalizeClass, onBeforeUnmount, onMounted, onUpdated, ref, shallowRef, useAttrs, useSlots, watch, type FunctionalComponent, type PropType, type StyleValue, type VNode } from 'vue'
import { layoutTokens } from 'virtual:arao/layout-tokens'
import { checkLayoutParam } from '../core/layout-values'
import { warnOnce } from './warn-once'
import { markColumns } from '../core/figures'
import { useDeck, useDeckName } from '../state/deck'
import { createSlide } from '../state/slide'
import { useOverflow } from '../composables/useOverflow'
import Notes from './Notes.vue'
import Background from './Background.vue'

// the attributes go on the section, a layout's parameters as tokens (params(), below)
defineOptions({ inheritAttrs: false })
const props = defineProps({
  // what it is in the deck: cover, section or end (kinded, below); none, a slide
  kind: { type: String as PropType<SlideKind>, default: undefined },
  // the layout: the section's class is layout-<name>, and the layout's CSS (layouts/) does the
  // rest; none, its kind's, else default (layoutName, below)
  layout: { type: String as PropType<keyof SlideLayouts>, default: undefined },
  // where its content sits: one of the nine points (placed(), below); none: the layout's own
  align: { type: String as PropType<SlideAlign>, default: undefined },
  // the deck's footer shown (true) or hidden (false) on it; undefined, the prop not given: the
  // layout's (a Boolean prop with no default would be false when absent)
  footer: { type: Boolean, default: undefined },
  // its body shrunk to fit (useOverflow, core/overflow.ts)
  fit: { type: Boolean, default: false },
  // its body at this percentage of its size (80, "120"); 100: as it is
  scale: { type: [Number, String] as PropType<number | `${number}`>, default: 100 },
})
const slots = useSlots()
const attrs = useAttrs()

// ---- its kind, and the layout it is drawn with ------------------------------------------------
// The kind as given, null without one; one it does not take warns in development, once, and is
// none. The layout: the one named, else its kind's (cover and end: cover; section: section), else
// default. A layout named changes only the look: the kind stays what the deck reads (state/stage.ts).
const KIND_LAYOUTS: Record<string, string> = { cover: 'cover', section: 'section', end: 'cover' }
const kinded = computed((): SlideKind | null => {
  const k: string | undefined = props.kind
  if (k == null || k === '') return null
  if (!Object.hasOwn(KIND_LAYOUTS, k)) {
    warnOnce(`Slide kind="${k}": it takes ${Object.keys(KIND_LAYOUTS).join(', ')}`)
    return null
  }
  return k as SlideKind
})
const layoutName = computed(() => props.layout || (kinded.value && KIND_LAYOUTS[kinded.value]) || 'default')

// ---- the layout's parameters ------------------------------------------------------------------
// The slide's attributes, for its section: each one named as a parameter of its layout (a token
// its CSS reads, --ar-layout-<layout>-<thing>: layout-<thing>, or layoutThing in camelCase, the
// form a template may also write: vite/layout-params.js) becomes that token in the style, its
// value as it is, after the slide's own style (the same token there loses); one empty sets
// nothing (the layout's default stays); one its layout does not take (its doc block lists what
// it does) warns in development (core/layout-values.ts). The rest go on as they are (a parameter
// written without its prefix, columns="…", among them: an attribute of the section, which does
// nothing). Then the scale's factor (scaled(), below). Called by the render, so a change in the
// attributes, the layout or the props applies at once.
function params() {
  const things = layoutTokens[layoutName.value] ?? []
  const tokens: Record<string, string> = {}
  const rest: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(attrs)) {
    const thing = things.find((t) => key === `layout-${t}` || key === camelize(`layout-${t}`))
    if (thing === undefined) rest[key] = value
    else if (value != null && value !== false && value !== '') {
      tokens[`--ar-layout-${layoutName.value}-${thing}`] = String(value)
      checkLayoutParam(layoutName.value, thing, String(value))
    }
  }
  const factor = scaled()
  if (factor !== null) tokens['--_ar-slide-scale'] = String(factor)
  return { ...rest, style: [rest.style as StyleValue, tokens] }
}

// ---- kind, align, footer, fit, scale: what the section carries, for the CSS ---------------------
// kind as data-ar-kind (for a theme, and a check of the deck); align split into its two axes, data-ar-align-y and data-ar-align-x (start, center or end each:
// what the CSS below and the layouts read); footer as data-ar-footer, on or off; fit as
// data-ar-fit; scale as data-ar-scale, as written, its factor a token in the style (params()).
// What a prop does not say is not set: the layout's and the theme's own. A value a prop does not
// take warns in development, once, and is left out.
const ALIGNS: readonly string[] = ['top-start', 'top', 'top-end', 'start', 'center', 'end', 'bottom-start', 'bottom', 'bottom-end']
const AXIS: Record<string, string> = { top: 'start', start: 'start', bottom: 'end', end: 'end' }
function aligned(): { y: string; x: string } | null {
  const point: string | undefined = props.align
  if (point == null || point === '') return null
  if (!ALIGNS.includes(point)) {
    warnOnce(`Slide align="${point}": it takes one of ${ALIGNS.join(', ')}`)
    return null
  }
  // top-start: top to bottom, then across; top, bottom: centred across; start, end: in the middle
  const [first, last] = point.split('-')
  const vertical = first === 'top' || first === 'bottom'
  return { y: vertical ? AXIS[first] : 'center', x: last ? AXIS[last] : vertical || first === 'center' ? 'center' : AXIS[first] }
}
// the scale as a factor (80 → 0.8); null at 100, and for what is no number above 0
function scaled(): number | null {
  const value = props.scale
  const n = typeof value === 'number' ? value : String(value).trim() ? Number(value) : NaN
  if (!Number.isFinite(n) || n <= 0) {
    warnOnce(`Slide scale="${value}": it takes a percentage, a number above 0 (80 shrinks its body, 120 enlarges it)`)
    return null
  }
  return n === 100 ? null : n / 100
}
function placed() {
  const at = aligned()
  return {
    'data-ar-align-y': at?.y,
    'data-ar-align-x': at?.x,
    'data-ar-footer': props.footer === undefined ? undefined : props.footer ? 'on' : 'off',
    'data-ar-kind': kinded.value ?? undefined,
    'data-ar-fit': props.fit ? '' : undefined,
    'data-ar-scale': scaled() === null ? undefined : String(props.scale).trim(),
  }
}

const deck = useDeck()
const el = ref<HTMLElement | null>(null)
// the background layer, where a Background inside the slide draws itself (Background.vue)
const layer = shallowRef<HTMLElement | null>(null)
// its place in the stage (with its layout and its kind, for useDeck().slides), its step; still:
// export mode or a thumbnail, no transition; drawn: whether its content is (state/slide.ts);
// rendering: which drawing of the deck this is (audience, presenter…: useDeck().role)
const { id, index, active, drawn, step, steps, still, role: rendering, total, footer: footerSlot } = createSlide({ el, layer, layout: () => layoutName.value, kind: () => kinded.value })

// ---- tables: their columns of figures, and their highlighted columns ---------------------------
// Every table's columns of figures (amounts, counts, percentages) marked, each of their cells
// data-ar-num, which utilities.css aligns at the end (core/figures.ts: what a figure is, and what
// a class says instead), and its highlighted columns (a thead th.highlight over them), each of
// their cells data-ar-highlight, which styles/modifiers/highlight.css tints: once mounted and after
// every render, before the browser paints, and before the slide is measured (these hooks are
// registered before useOverflow's). Reads text and classes only, no layout.
// A table a component inside the slide draws renders on its own: when a class in a table changes
// (th.highlight moved by the component's own state, a .num, a row a step shows) and the slide does
// not render, a MutationObserver on the slide's classes marks it again, before the paint. The marks
// are attributes, no class, so marking does not wake it; a class changed outside every table, and a
// table's text or rows changed by a component alone, do not mark (the slide's next render does).
const columns = () => { if (el.value) markColumns(el.value) }
const inTable = (r: MutationRecord) => (r.target as Element).closest?.('table') != null
let classes: MutationObserver | undefined
onMounted(() => {
  columns()
  if (!el.value) return
  classes = new MutationObserver((records) => { if (records.some(inTable)) columns() })
  classes.observe(el.value, { subtree: true, attributes: true, attributeFilter: ['class'] })
})
onUpdated(columns)
onBeforeUnmount(() => classes?.disconnect())

// ---- what does not fit ---------------------------------------------------------------------------
// Slide(fit) (its body shrunk until it fits: data-ar-fit on the section) and, in development, a
// warning when what is on screen overflows (composables/useOverflow.ts; the export checks every
// page)
useOverflow({ el, active, step, steps, index, role: rendering, theme: deck.theme, deck: useDeckName() })

// ---- zones: header, body, a zone per named slot -----------------------------------------------
// Slot content rendered by this component's own render (VNodes only places it), so a change in
// it re-renders the slide as before, and onUpdated still sweeps v-step.
const VNodes: FunctionalComponent<{ nodes: VNode[] }> = (p) => p.nodes
VNodes.props = ['nodes']

// The title: the heading(s) a slot's content starts with: an h1 or an h2, then any heading right
// after it. Those of its tag are titles (one title, or one per step: h2(v-step.only.collapse="1"),
// h2(…="2")…), any other its subtitle (h2 then h3). Comments (v-if), blank text, Notes and
// Background (they draw nothing where they are) do not count. Its kicker comes with it: one
// element right before its first heading, the first thing the content shows, of the class kicker
// and no heading (p.kicker, a line above the title: styles/modifiers/kicker.css). Only that one, so that what
// was body before kickers existed (a p, a .bar, two kickers) still is. In a #title slot, which is
// all header, the headings may come after anything.
// → [first, title, end): the header's run is nodes[first] up to nodes[end - 1], its title starting
// at nodes[title] (first < title with a kicker); all -1 when there is none. A Notes or a Background
// between the kicker and the title goes into the header with them: harmless, neither draws there.
const blank = (n: VNode) => n.type === Comment || n.type === Notes || n.type === Background || (n.type === Text && !String(n.children).trim())
const opens = (n: VNode) => n.type === 'h1' || n.type === 'h2'
const heading = (n: VNode) => typeof n.type === 'string' && /^h[1-6]$/.test(n.type)
const kicker = (n: VNode) => typeof n.type === 'string' && !heading(n) && normalizeClass(n.props?.class).split(/\s+/).includes('kicker')
// A slot's nodes, its fragments opened: a component wrapping Slide passes its own slot on as one
// fragment (Slide: slot), a v-for at the top is one, and what they hold is the slide's content
// all the same (its title first). The DOM is the same either way.
const flat = (nodes: VNode[]): VNode[] => nodes.flatMap((n) => (n.type === Fragment && Array.isArray(n.children) ? flat(n.children as VNode[]) : [n]))
function titleRun(nodes: VNode[], anywhere = false): [number, number, number] {
  let i = 0
  while (i < nodes.length && (blank(nodes[i]) || (anywhere && !opens(nodes[i])))) i++
  const first = i
  if (!anywhere && i < nodes.length && kicker(nodes[i])) {
    i++
    while (i < nodes.length && blank(nodes[i])) i++
  }
  if (i === nodes.length || !opens(nodes[i])) return [-1, -1, -1]
  let end = i + 1
  for (let j = end; j < nodes.length && (blank(nodes[j]) || heading(nodes[j])); j++) if (heading(nodes[j])) end = j + 1
  return [first, i, end]
}
// a title's run (its kicker if any, then its first heading and the headings after it), its
// headings marked: .ar-title, or .ar-subtitle for a tag other than the first one's
function marked(nodes: VNode[]) {
  const tag = nodes.find(heading)?.type
  return nodes.map((n) => (heading(n) ? cloneVNode(n, { class: n.type === tag ? 'ar-title' : 'ar-subtitle' }) : n))
}
// the nodes with their title marked, in place; { nodes, tag } (its first heading's tag)
type Marked = { nodes: VNode[]; tag: VNode['type'] | null }
function mark(nodes: VNode[], anywhere?: boolean): Marked {
  const [first, title, end] = titleRun(nodes, anywhere)
  if (first < 0) return { nodes, tag: null }
  return { nodes: [...nodes.slice(0, first), ...marked(nodes.slice(first, end)), ...nodes.slice(end)], tag: nodes[title].type }
}
// the header (#title, else the title the default slot starts with) and the body (the rest)
function zoned() {
  const scope = { step: step.value }
  const content = flat(slots.default?.(scope) ?? [])
  let head: Marked | null = null
  let body = content
  if (slots.title) {
    head = mark(flat(slots.title(scope)), true)
  } else {
    const [first, title, end] = titleRun(content)
    if (first >= 0) {
      head = { nodes: marked(content.slice(first, end)), tag: content[title].type }
      body = [...content.slice(0, first), ...content.slice(end)]
    }
  }
  const zones: VNode[] = []
  if (head) {
    zones.push(h('div', {
      key: 'ar-header',
      class: ['ar-header', head.tag && `ar-header-${String(head.tag)}`, { 'ar-header-band': band.value }],
    }, head.nodes))
  }
  // a body of nothing visible (only Notes, Backgrounds, v-if comments) gets no box; they still mount
  if (body.some((n) => !blank(n))) zones.push(h('div', { key: 'ar-body', class: 'ar-body' }, body))
  else zones.push(...body)
  return zones
}
// A slide whose content is not drawn (a thumbnail's, but its cover): its title alone (not its
// kicker), hidden, for the deck's list of slides (state/slide.ts reads it); nothing else of it
// mounts.
function titleOnly() {
  const scope = { step: step.value }
  const nodes = flat((slots.title ?? slots.default)?.(scope) ?? [])
  const [, title, end] = titleRun(nodes, !!slots.title)
  return title < 0 ? [] : [h('div', { class: 'ar-header', style: { display: 'none' } }, marked(nodes.slice(title, end)))]
}
// the named slots that are zones: all but the default slot and #title (the header's), and only
// slots: after a hot reload Vue's own flag (_) is among the keys of the slots object
const zoneNames = () => Object.keys(slots).filter((n) => n !== 'default' && n !== 'title' && typeof slots[n] === 'function')

// What CSS alone cannot say, read from the computed style: whether the theme gives the header a
// band (--ar-header-height). Read once mounted, after every render, and whenever the theme or the
// layout changes, before the first paint either way; per-layout values (.layout-x { … }) work too.
const band = ref(false)
function readTokens() {
  if (!el.value) return
  const hh = getComputedStyle(el.value).getPropertyValue('--ar-header-height').trim()
  band.value = !!hh && hh !== 'auto'
}
onMounted(readTokens)
onUpdated(readTokens)
watch([deck.theme, layoutName], readTokens, { flush: 'post' })
</script>

<style>
/* The slide: the canvas's size, padded (the safe margin), its content in a column: the default
   layout. A layout (layouts/) restyles it through its class, layout-<name>. */
.ar-slide {
  position: absolute; inset: 0;
  box-sizing: border-box;
  /* the safe margin; the bottom is at least the footer's band, whether it shows or not */
  padding: var(--ar-pad-y) var(--ar-pad-x) max(var(--ar-pad-y), var(--ar-footer-height));
  display: flex; flex-direction: column;
  isolation: isolate; /* its own stacking context: the background layer stays inside it */
}

/* Layers, bottom to top: the slide's own background (CSS on the slide, a layout's colour), the
   background layer (.ar-slide-bg), the content, the footer, then the addons (z-index 10, outside
   the slides). The layer never catches the pointer, so it never gets in the way of the content. */
.ar-slide-bg {
  position: absolute; inset: 0; z-index: -1;
  overflow: hidden; pointer-events: none; user-select: none;
}
/* each child of the layer (the theme's default, every Background) covers the whole slide,
   stacked in order */
.ar-slide-bg > * { position: absolute; inset: 0; }
/* the theme's default background (tokens, tokens.css):
     --ar-slide-bg-image      a CSS background-image: a gradient, or url(…) relative to the theme
                              file, url(../images/venue.jpg), which Vite resolves (default none)
     --ar-slide-bg-position   where it sits, as CSS background-position (default center)
     --ar-slide-bg-opacity    0..1 (default 1)
   It is drawn to cover the slide, but on a slide with a Background (its own, or the deck's). A
   theme can leave a layout out, and a slide too (style="--ar-slide-bg-image: none"):
     [data-theme="x"] .layout-section { --ar-slide-bg-image: none; } */
.ar-slide-bg-theme {
  background: var(--ar-slide-bg-image) var(--ar-slide-bg-position) / cover no-repeat;
  opacity: var(--ar-slide-bg-opacity);
}
.ar-slide-bg:has(> .ar-background) > .ar-slide-bg-theme { display: none; }

/* Zones (default layout): the header (its title), the body.
   The header is as tall as its title (and its subtitle), and its margin (--ar-title-gap, below)
   separates it from the body. When the theme sets --ar-header-height, the header is a band at
   least that tall with the title centred in it, the gap under the band. */
.ar-header { flex: none; display: flex; flex-direction: column; margin-bottom: var(--_ar-title-gap); }
.ar-header-band { min-height: var(--ar-header-height); justify-content: center; box-sizing: border-box; }
/* A header with nothing to show, its headings all visually hidden (h2.visually-hidden: the slide
   named, no title drawn; a Background's hidden anchor beside them), takes no room: no gap under
   it, no band, whatever the layout gives a header (cover and section their own gap: one class
   more than theirs). Its headings are out of the flow already (utilities.css), so it is 0 tall. */
.ar-slide > .ar-header:not(:has(> :not(.visually-hidden, [hidden]))) { margin-bottom: 0; min-height: 0; }
/* The body fills the rest: a column like the slide itself, so what has flex: 1 fills it (an Img,
   a Snippet, .grow). What does not fill it sits where --ar-body-align says (start, center, end;
   default start); what does not fit overflows at the bottom, never at the top (safe; an invalid
   value is start). */
.ar-body {
  flex: 1 1 auto; min-height: 0;
  display: flex; flex-direction: column;
  justify-content: safe var(--ar-body-align);
}

/* The align prop (the header above: Align), as the section carries it, its two axes apart:
   data-ar-align-y top to bottom, data-ar-align-x across, each start, center or end. Top to bottom,
   --ar-body-align, which the body reads (above) and the layouts that place their content
   otherwise (cover, section, split, grid). Across, the slide's text and its title's (and the
   subtitle's and kicker's): --ar-title-align is set on the slide, so what the author wrote on it
   wins over a theme's --ar-title-align, set on the deck (a theme aligns the titles of the slides
   that give no align); and --_ar-align-x for the layouts that place a group or rows across
   (cover, section, grid: align-items, justify-content). A block keeps its width. One class and an
   attribute: over a layout's own placement (.layout-section, :where(.layout-grid)), and under a
   theme's rule written for these attributes. */
.ar-slide[data-ar-align-y="start"] { --ar-body-align: start; }
.ar-slide[data-ar-align-y="center"] { --ar-body-align: center; }
.ar-slide[data-ar-align-y="end"] { --ar-body-align: end; }
.ar-slide[data-ar-align-x="start"] { --_ar-align-x: start; text-align: start; --ar-title-align: start; }
.ar-slide[data-ar-align-x="center"] { --_ar-align-x: center; text-align: center; --ar-title-align: center; }
.ar-slide[data-ar-align-x="end"] { --_ar-align-x: end; text-align: end; --ar-title-align: end; }

/* A zone, one per named slot (template(#image) → .ar-zone-image): a column, placed by the
   layout's CSS (a slide whose layout places none shows them below the body). It keeps its width:
   what is wider is clipped at its edge, never painted over its neighbour; heights do not clip. */
.ar-zone { display: flex; flex-direction: column; min-width: 0; min-height: 0; overflow-x: clip; }

/* The deck's footer (Deck #footer): a band --ar-footer-height tall at the bottom of the slide, in
   its bottom padding, with the slide's side padding, its children in a row (--ar-footer-align:
   space-between puts one at the start, two at both ends), above the content. A layout hides it
   with a rule of its own (cover, section, full); the slide's footer prop wins over it
   (data-ar-footer, below). The slide's bottom padding is at least the band (.ar-slide),
   so the content never sits under it; a layout that pads its zones itself instead of the slide
   (image-*) does the same for them, with the same max(). A layout that takes the slide's padding
   away (full) takes the band with it: a footer shown there is drawn over the content. */
.ar-footer {
  position: absolute; left: 0; right: 0; bottom: 0; z-index: 1;
  box-sizing: border-box; height: var(--ar-footer-height);
  padding: 0 var(--ar-pad-x);
  display: flex; align-items: center; justify-content: var(--ar-footer-align); gap: var(--ar-gap-sm);
  font-size: var(--ar-footer-size); line-height: 1.2; color: var(--_ar-footer-color);
  white-space: nowrap;
}
/* the footer prop: shown or hidden, over the layout (whose rule is one class and the footer's:
   this one is an attribute more) */
.ar-slide[data-ar-footer="on"] > .ar-footer { display: flex; }
.ar-slide[data-ar-footer="off"] > .ar-footer { display: none; }

/* slide transition */
.ar-slide-enter-active, .ar-slide-leave-active { transition: opacity var(--ar-slide-duration) ease; }
.ar-slide-enter-from, .ar-slide-leave-to { opacity: 0; }

/* Content, styled only through tokens. Headings in the theme's heading font (--ar-font-heading),
   else in the font around them, as before it existed (it has no default: the fallback inherits);
   zero specificity of the slide: a deck's own heading rule wins. */
:where(.ar-slide) :is(h1, h2, h3, h4, h5, h6) { font-family: var(--ar-font-heading, inherit); }
.ar-slide h1 { font-size: var(--ar-title); line-height: 1.05; margin: 0 0 .4em; }
.ar-slide h2 { font-size: calc(var(--ar-title) * .6); margin: 0 0 .6em; color: var(--ar-accent-color); }
.ar-slide p { margin: 0 0 .6em; }

/* The slide's title (.ar-title) and its subtitle (.ar-subtitle): the headings of its header, in
   every layout. The title looks the same whatever its tag, h1 or h2: its look is the tokens' (and
   a layout's, which may set them or style its own title: a cover's and a section's are larger),
   never the tag's. Its defaults are an h2's (the convention: h2 a slide's title, h1 on a cover or
   a section, h3 a subtitle or a heading inside); the headings of the body keep the rules above.
     --ar-title-size       its font size (default 0.6x --ar-title)
     --ar-title-color      its colour (default --ar-accent-color)
     --ar-title-align      start | center | end, the subtitle's too (default: as the slide's text;
                           a slide's align sets it on that slide, over a theme's)
     --ar-title-gap        the space under the header, before the body (default 0.6x the title's
                           size; em there is the slide's text size)
     --ar-subtitle-size    the subtitle's font size (default 0.45x --ar-title)
     --ar-subtitle-color   its colour (default --ar-muted-color)
     --ar-subtitle-gap     the space above it, under the title (default .2em: its own size)
   Same specificity as the rules above, after them: a deck's own h2 rule still wins. The tokens
   whose default is another token are read through a private --_ar-… (tokens.css). */
.ar-slide :is(h1, h2, h3, h4, h5, h6):where(.ar-title) {
  font-size: var(--_ar-title-size);
  line-height: inherit;
  color: var(--_ar-title-color);
  text-align: var(--ar-title-align);
  margin: 0;
}
.ar-slide :is(h1, h2, h3, h4, h5, h6):where(.ar-subtitle) {
  font-size: var(--_ar-subtitle-size);
  font-weight: 400;
  line-height: inherit;
  color: var(--_ar-subtitle-color);
  text-align: var(--ar-title-align);
  margin: var(--ar-subtitle-gap) 0 0;
}

/* lists: --ar-list-gap between items (default 0). Zero specificity: a deck's li rule wins. */
:where(.ar-slide li + li) { margin-top: var(--ar-list-gap); }

/* tables: a plain table is set, all of it from tokens: full width, every other body row on a
   band, the header (the th of its thead) small, in capitals, over a strong rule, a tfoot (a total)
   bold under the same rule, a th elsewhere (a row's own header) in the text, bold, every cell
   centred top to bottom, a caption under it as a source line; its corners rounded and its
   shadow (a surface: utilities.css, Tables); a column of figures at the end, its
   digits of one width (the script above marks its cells data-ar-num, core/figures.ts; their
   look is utilities.css's, Tables, with .num and .text). Zero specificity: any rule of the
   deck's wins.
     --ar-table-pad-y        a cell's padding at its top and bottom (default .5em)
     --ar-table-pad-x        and at its sides (default .8em); either, on a row group, a row or a
                             cell, theirs, in their own em
     --ar-table-stripe-tint  the band of every other body row (default the text colour at 5 %)
     --ar-table-border       a line between body rows (default none)
     --ar-table-head-bg-color  the header cells' background (default transparent)
     --ar-table-head-color   their text (default the accent: on a section, its second one)
     --ar-table-head-size, --ar-table-head-case, --ar-table-head-tracking, --ar-table-head-weight
                             their size, text-transform, letter-spacing and weight (a label's:
                             --ar-label-size, -case, -tracking, -weight)
     --ar-table-head-rule    the line under the header and over a tfoot (default 2px, the
                             header's colour)
   The classes that vary it are utilities.css's (Tables): compact sets on the table what the
   rules here read, private and inherited:
     --_ar-table-pad-y, --_ar-table-pad-x
                        the cells' padding: --ar-table-pad-y and -x, or table.compact's.
                        Registered, so they are worked out on the table (its em are the table's
                        text): a header cell, whose text is smaller, has a body cell's padding,
                        and the columns' text lines up. The table consumes --ar-table-pad-y and
                        -x: inside it, each is only what is set there (on a row group, a row, a
                        cell), which a cell takes over the table's, in its own em
   The table is drawn in the separate model, which rounds corners (the collapsed one does not).
   A band is painted on the row's cells, not on the row, so that the corner cells' radius
   (utilities.css, Tables) clips it. Bands count the rows of each tbody, as nth-child does. The
   last body row has no line under it: over a tfoot, the tfoot's rule is the line (two would
   double it); with none, the table ends there, and a line along its rounded corners would bend.
   The header's rule is under its last row (a cell spanning down from a row above keeps it), the
   tfoot's over its first. */
@property --_ar-table-pad-y { syntax: '<length-percentage>'; inherits: true; initial-value: 0px; }
@property --_ar-table-pad-x { syntax: '<length-percentage>'; inherits: true; initial-value: 0px; }
:where(.ar-slide table) {
  width: 100%; border-collapse: separate; border-spacing: 0;
  --_ar-table-pad-y: var(--ar-table-pad-y); --_ar-table-pad-x: var(--ar-table-pad-x);
}
:where(.ar-slide table > *) { --ar-table-pad-y: initial; --ar-table-pad-x: initial; }
:where(.ar-slide :is(th, td)) {
  padding: var(--ar-table-pad-y, var(--_ar-table-pad-y)) var(--ar-table-pad-x, var(--_ar-table-pad-x));
  text-align: start; vertical-align: middle;
  border-bottom: var(--ar-table-border);
}
:where(.ar-slide tbody > tr:nth-child(even) > :is(th, td)) { background: var(--_ar-table-stripe-tint); }
:where(.ar-slide table > tbody:last-of-type > tr:last-child > *) { border-bottom: 0; }
:where(.ar-slide th) { font-weight: 600; }
:where(.ar-slide thead th) {
  background: var(--ar-table-head-bg-color);
  color: var(--_ar-table-head-color);
  font-size: var(--_ar-table-head-size);
  text-transform: var(--_ar-table-head-case);
  letter-spacing: var(--_ar-table-head-tracking);
  font-weight: var(--_ar-table-head-weight);
  vertical-align: bottom;
  border-bottom: var(--_ar-table-head-rule);
}
:where(.ar-slide thead > tr:not(:last-child) > th:not([rowspan])) { border-bottom: 0; }
:where(.ar-slide tfoot :is(th, td)) {
  font-weight: 700;
  border-top: var(--_ar-table-head-rule);
  border-bottom: 0;
}
:where(.ar-slide tfoot > tr:not(:first-child) > :is(th, td)) { border-top: 0; }
:where(.ar-slide caption) {
  caption-side: bottom; text-align: start;
  padding-top: .7em;
  font-size: var(--ar-text-small); color: var(--ar-muted-color);
}

/* the footer's own paragraphs, if any, sit on its line */
.ar-footer p { margin: 0; }
</style>
