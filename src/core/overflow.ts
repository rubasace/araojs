// What does not fit on a slide, measured on its section as it is laid out now, in canvas px
// (whatever the scale the canvas is drawn at), and Slide(fit), which shrinks a slide's body until
// it fits. DOM only, no Vue: the slide's own watch (composables/useOverflow.ts) and the export
// (exporter.ts, every page before it is copied) both call it.
//
//   measureSlide(section)          [] when everything fits; else what overflows, by how much
//   measureSlide(section, 'body')  the body's part alone: what Slide(fit) looks at
//   fitSlide(section)              Slide(fit): the body shrunk just enough to fit, down to FIT_MIN
//                                  of its size (null for a slide without fit, whose body is left
//                                  as it is)
//   describeOverflow(found)        what measureSlide found, in words (the warnings say it)
//   overflowFixes(found, fit)      how to fix it, by kind ({ kind, text }: what overflows where,
//                                  and what fitSlide did); sayFixes(fixes) in words
//
// What is checked: what shows against the box it has.
//   - the slide's zones (its header, its body, each zone .ar-zone-<name>): what shows in them past
//     their content box, and past the slide's padding (a body that grows with its content, as a
//     cover's does, pushed past the bottom; a zone pulled out by a negative margin, as grid's body
//     is, may reach as far as that margin). Past the body's bottom, it is said to be under the
//     footer, in the bottom margin, or cut off past the slide's edge;
//   - the blocks of a zone (its children: split's sides, grid's blocks, a paragraph too wide): what
//     shows in them past their content box;
//   - any element inside that clips (overflow other than visible: the columns of .cols, a side of
//     split): what shows in it past its content box, which it cuts off.
// What shows: text (the lines of an element's own text, and what of it sticks out of its box; an
// inline element's text, a strong or an em, by its lines too: each line as tall as its line-height,
// or as its font's size when that is more, not as its glyphs' box), media and the library's
// components that crop by design (Img, Snippet, Icon, img, svg, video, canvas…: their own box,
// nothing inside; of a captioned Img, its picture: its caption is text), and the box of an element
// that paints itself (a background, a border, a shadow: a card), or that is trimmed to its text
// (text-box: a Quote's mark over its words); an inline one by its lines (a
// span.highlight's marker, a code's fill: a background fills its font's box, taller than its line
// in some fonts, and that is not past its box), its own padding and border with them. Text inside
// an element drawn transformed (turned, scaled, moved) or zoomed, between it and its zone, by its
// box instead: its rects are not its lines at the canvas's scale then. An element that paints
// nothing is only what it holds: a list as tall as the items still to come (a step not shown yet
// takes its room) shows only its items shown. An element trimmed to its text (text-box-trim) is
// its box and its text's ink (below) past it, but on the edges it trims: there the font's room
// past the box, which text-box takes off by design, is none of it, nor is a glyph's ink over the
// edge it is trimmed to (a mark over the cap height); on its other edges (the foot of a box
// trimmed at its start only, as tall as it was told), its glyphs count as far as they reach.
// What does not: what is meant to reach past its box. The background layer (Background) and the
// footer are no zone; an element positioned absolutely or fixed is placed by design, and nothing
// inside it counts; nor does an element marked data-ar-bleed (a picture meant to reach the slide's
// edge, say). Nor what is not shown: hidden elements, a step not reached yet (opacity 0),
// visibility hidden.
// But an ornament, placed so by its component (data-ar-ornament: a Quote's mark hung out of its
// lines, or behind them as a watermark) over or under what is around it, is placed by design
// only as far as the slide goes: what of its ink is cut off, past the slide's edge or past a box
// around it that clips (overflow other than visible), counts, as that edge's ("past the slide's
// edge", "cut off at its edge"), with a fix of its own (give it room); the rest of it never does.
// Its ink: its text as its font draws it, from its baseline (a canvas's measureText), not its
// box, which holds its font's room, empty under a mark's ink; across, its text's box. Each
// ornament's cut is said (two Quotes cut on one side, two findings; a zone that overflows on that
// side too, both), but the ornaments of one component, which the value of data-ar-ornament names
// (a Quote's two marks), are said once a side, by the more. In the flow, an ornament is content
// as any other.
// Not measured as drawn: ink (an ornament's, a trimmed box's) inside an element drawn transformed
// (turned, scaled) between it and the slide: its glyphs' reach is the font's at the canvas's
// scale (k), its rects the transformed ones. Nor what an ornament reaches over that does not cut
// it (a long hung mark over the words beside it): it is cut off nowhere.
// Overflow under TOLERANCE px is rounding, not overflow (Slide(fit) is stricter: FIT_TOLERANCE).
// Positions are read with getBoundingClientRect: transforms count as drawn. The canvas's own
// scale is taken out (k); what moves (a step's glide, a fade) is to be measured once it is still:
// the callers wait for the slide's animations to finish.

export const TOLERANCE = 2
const FIT_TOLERANCE = 0.5
// the smallest a fitted body's text gets: this much of the size it would have
export const FIT_MIN = 0.6

export type Side = 'top' | 'right' | 'bottom' | 'left'
export interface Overflow {
  // what overflows, in words: 'the body', 'block 3 of the body (div)', 'a ul.steps in the body'
  box: string
  side: Side
  // how far what shows reaches past the box on that side, canvas px
  px: number
  // below a zone: whether it ends under the footer, in the bottom margin, or past the slide's edge
  // (cut off); a box that clips: cut, its content is cut off at its edge
  where?: 'footer' | 'margin' | 'edge' | 'cut'
  // an ornament's (data-ar-ornament), cut off: its own fix
  ornament?: boolean
}
// a rectangle in the viewport's px
type Box = { l: number; t: number; r: number; b: number }

// what shows by its own box, and nothing inside it (the layout lint, core/lint.ts, skips it too)
export const OPAQUE = '.ar-img, .ar-snippet, .ar-icon, img, svg, picture, video, audio, canvas, iframe, object, embed, math, input, button, select, textarea'
const SIDES: Side[] = ['top', 'right', 'bottom', 'left']
const px = (v: string) => parseFloat(v) || 0
// a computed colour with nothing in it: transparent, or of alpha 0 (rgba(r, g, b, 0), or a colour
// function's "/ 0"); rgb(r, g, 0) is blue-less, not see-through
export const clear = (c: string) => c === 'transparent' || /^rgba\((?:[^,]*,){3}\s*0\s*\)$/.test(c) || /\/\s*0\s*\)$/.test(c)

const union = (a: Box | null, b: Box | null): Box | null =>
  !a ? b : !b ? a : { l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) }
const fromRect = (r: DOMRect): Box => ({ l: r.left, t: r.top, r: r.right, b: r.bottom })

// an element's box, shrunk by its borders (the padding box) and its padding too (the content box),
// in the viewport's px, k being the canvas's scale
function inset(el: Element, cs: CSSStyleDeclaration, k: number, what: 'padding' | 'content'): Box {
  const r = fromRect(el.getBoundingClientRect())
  const by = (side: string) => px(cs.getPropertyValue(`border-${side}-width`)) + (what === 'content' ? px(cs.getPropertyValue(`padding-${side}`)) : 0)
  return { l: r.l + by('left') * k, t: r.t + by('top') * k, r: r.r - by('right') * k, b: r.b - by('bottom') * k }
}

// how far `content` reaches past `box` on each side, canvas px
function past(content: Box, box: Box, k: number): Record<Side, number> {
  return { top: (box.t - content.t) / k, right: (content.r - box.r) / k, bottom: (content.b - box.b) / k, left: (box.l - content.l) / k }
}

// whether an element paints its own box: a background, a border, a shadow (core/lint.ts too: a
// box that shows)
export function paints(el: Element, cs: CSSStyleDeclaration) {
  if (cs.backgroundImage !== 'none' || !clear(cs.backgroundColor) || cs.boxShadow !== 'none') return true
  return SIDES.some((s) => px(cs.getPropertyValue(`border-${s}-width`)) > 0 && !/none|hidden/.test(cs.getPropertyValue(`border-${s}-style`)) && !clear(cs.getPropertyValue(`border-${s}-color`)))
}
// whether an element holds text of its own
function holdsText(el: Element) {
  for (const node of el.childNodes) if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return true
  return false
}

// Lines of text as laid out (their client rects), each taken as tall as the line-height (line, in
// the viewport's px; 0, a line-height of 'normal': the glyphs' box then), not as its glyphs' box:
// a font whose ascent and descent add up to more than the line-height (most do at 1.2) draws
// within its lines all the same. Never shorter than the font's size (em, viewport px), though: a
// line-height under 1 (8px lines of 32px text) does not hold its glyphs, which still show. Inside
// a transformed element, the callers pass 0 (their box): their rects are drawn turned or scaled,
// and a word turned on its side is as tall as it is long, not as its line. edge:
// what an inline element that paints draws around its font's box, top and bottom (its padding and
// its border, viewport px), which counts: its rects are that much taller than its font's box, and
// only the font's room past the line is taken off (as much on each side: the line is centred on it).
function lines(rects: DOMRectList, line: number, em: number, edge = 0): Box | null {
  let out: Box | null = null
  for (const r of rects) {
    if (!r.width && !r.height) continue
    const over = line ? Math.max(0, r.height - edge - Math.max(line, em)) / 2 : 0
    out = union(out, { l: r.left, r: r.right, t: r.top + over, b: r.bottom - over })
  }
  return out
}
// whether an element is drawn transformed (a transform, a rotate, a scale or a translate other
// than the identity: a translate: 0, which makes a Card the box a pinned Badge is placed against,
// is none) or zoomed: what is in it is drawn at a scale or an angle other than the canvas's (k),
// and its rects are not its lines times k. The canvas's own scale is the stage's, outside the
// slide, and is k
function transformed(cs: CSSStyleDeclaration) {
  // a value's numbers: translate's lengths, rotate's axis and then its angle, scale's factors
  const nums = (v: string) => v.trim().split(/\s+/).map(parseFloat)
  return (cs.transform !== 'none' && !new DOMMatrixReadOnly(cs.transform).isIdentity)
    || (cs.translate !== 'none' && nums(cs.translate).some((n) => n !== 0))
    || (cs.rotate !== 'none' && nums(cs.rotate).at(-1) !== 0)
    || (cs.scale !== 'none' && nums(cs.scale).some((n) => n !== 1))
    || !['', '1', 'normal'].includes(cs.zoom)
}
// what an element draws around its content box top and bottom: its padding and its border, px
const edge = (cs: CSSStyleDeclaration) =>
  ['top', 'bottom'].reduce((sum, side) => sum + px(cs.getPropertyValue(`padding-${side}`)) + px(cs.getPropertyValue(`border-${side}-width`)), 0)

// an element for a message: its tag and its first class of its own (div.cols-3), else the
// engine's that names it (div.ar-card: a Card; span.ar-badge), never a step's state (ar-step-…)
export function named(el: Element) {
  const own = [...el.classList].find((c) => !c.startsWith('ar-')) ?? [...el.classList].find((c) => !c.startsWith('ar-step'))
  return own ? `${el.localName}.${own}` : el.localName
}

interface Walk {
  k: number
  // the zone being walked, and what is found in it
  zone: Element
  zoneName: string
  found: Overflow[]
  tol: number
  // the ornaments placed out of the flow in it (data-ar-ornament): measured against what cuts them
  ornaments: Element[]
}

// which edges of an element's box are trimmed to its text (text-box-trim: its first line's top,
// its last line's bottom, at the font's cap height, its baseline…): none, the start, the end, both
function trims(cs: CSSStyleDeclaration): { start: boolean; end: boolean } | null {
  const v = cs.getPropertyValue('text-box-trim').trim()
  if (!v || v === 'none') return null
  return { start: v !== 'trim-end', end: v !== 'trim-start' }
}

// The text sticking out of an element: its own text nodes, when its content is wider (or taller)
// than its box, by their lines (flat: nothing between it and its zone is transformed; else by
// their box). Inline elements have none of their own (their box is their text's: content() takes
// their lines).
function text(el: Element, cs: CSSStyleDeclaration, k: number, flat: boolean): Box | null {
  if (cs.display === 'inline') return null
  // a box trimmed to its text: its box (content() counts it), and its glyphs' ink past it but on a
  // trimmed edge, where the font's room and the glyph over the edge it is trimmed to are none of it
  const trim = trims(cs)
  if (trim) {
    const drawn = inked(el, k)
    if (!drawn) return null
    const box = fromRect(el.getBoundingClientRect())
    return { l: drawn.l, r: drawn.r, t: trim.start ? Math.max(drawn.t, box.t) : drawn.t, b: trim.end ? Math.min(drawn.b, box.b) : drawn.b }
  }
  const wide = el.scrollWidth > el.clientWidth + 1
  const tall = el.scrollHeight > el.clientHeight + 1
  if (!wide && !tall) return null
  let out: Box | null = null
  const range = document.createRange()
  const line = flat ? px(cs.lineHeight) * k : 0 // 'normal': 0, the glyphs' box then
  for (const node of el.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue
    range.selectNodeContents(node)
    out = union(out, lines(range.getClientRects(), line, px(cs.fontSize) * k))
  }
  return out
}

// What shows of what `el` holds, as one box (null: nothing): its children that paint and what is
// in them, and its own text that sticks out. Along the way, its blocks (the zone's children) and
// whatever clips are checked against their own content box. flat: neither el nor anything between
// it and the zone is drawn transformed (transformed()), the zone included.
function content(el: Element, cs: CSSStyleDeclaration, w: Walk, flat: boolean): Box | null {
  let out = text(el, cs, w.k, flat)
  for (const child of el.children) {
    if (child.hasAttribute('hidden') || child.hasAttribute('data-ar-bleed')) continue
    const ccs = getComputedStyle(child)
    if (ccs.display === 'none') continue
    if (ccs.visibility === 'hidden' || ccs.visibility === 'collapse' || parseFloat(ccs.opacity) === 0) continue
    if (ccs.position === 'absolute' || ccs.position === 'fixed') {
      if (child.hasAttribute('data-ar-ornament')) w.ornaments.push(child)
      continue
    }
    if (ccs.display === 'contents') {
      out = union(out, content(child, ccs, w, flat))
      continue
    }
    const opaque = child.matches(OPAQUE)
    const painted = !opaque && paints(child, ccs)
    if (!opaque && ccs.display === 'inline') {
      // an inline element, its text and what it paints (a highlight's marker, a code's fill), by
      // its lines: its box is its font's, taller than its lines in a font such as meridian's
      // Source Sans 3, and a background fills that box, past the line above and below. Its own
      // padding and border count (edge). Inside a transformed element, by its box (line 0)
      if (painted || holdsText(child)) out = union(out, lines(child.getClientRects(), flat ? px(ccs.lineHeight) * w.k : 0, px(ccs.fontSize) * w.k, painted ? edge(ccs) * w.k : 0))
    } else if (opaque || painted || holdsText(child)) {
      const r = child.getBoundingClientRect()
      if (r.width || r.height) out = union(out, fromRect(r))
    }
    if (opaque) continue
    let inner = content(child, ccs, w, flat && !transformed(ccs))
    if (!inner) continue
    const clipsX = ccs.overflowX !== 'visible'
    const clipsY = ccs.overflowY !== 'visible'
    if (el === w.zone || clipsX || clipsY) check(child, ccs, inner, w, el === w.zone, clipsX, clipsY)
    // what a box clips is not drawn past it: what reaches out of it is clipped on that axis
    if (clipsX || clipsY) {
      const pad = inset(child, ccs, w.k, 'padding')
      inner = {
        l: clipsX ? Math.max(inner.l, pad.l) : inner.l, r: clipsX ? Math.min(inner.r, pad.r) : inner.r,
        t: clipsY ? Math.max(inner.t, pad.t) : inner.t, b: clipsY ? Math.min(inner.b, pad.b) : inner.b,
      }
    }
    out = union(out, inner)
  }
  return out
}

// An element's own text as its font draws it (viewport px): each line's box across, and, top to
// bottom, as far as its glyphs reach from the line's baseline (its content area's top, its font's
// ascent under it; their reach a canvas's measureText of the text, at its font). null when it
// holds no text, or when the browser does not say
let pen: CanvasRenderingContext2D | null | undefined
function inked(el: Element, k: number): Box | null {
  if (pen === undefined) pen = document.createElement('canvas').getContext('2d')
  if (!pen) return null
  const cs = getComputedStyle(el)
  pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
  const range = document.createRange()
  let out: Box | null = null
  for (const node of el.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue
    const m = pen.measureText(node.textContent)
    if (!m.fontBoundingBoxAscent) return null
    range.selectNodeContents(node)
    for (const r of range.getClientRects()) {
      const base = r.top + m.fontBoundingBoxAscent * k
      out = union(out, { l: r.left, r: r.right, t: base - m.actualBoundingBoxAscent * k, b: base + m.actualBoundingBoxDescent * k })
    }
  }
  return out
}
// an ornament's ink: its text's (inked), or its box when it holds no text
const ink = (el: Element, k: number): Box => inked(el, k) ?? fromRect(el.getBoundingClientRect())

// the ornaments placed out of the flow (data-ar-ornament): what of each one's ink is past the
// slide's edge, or past the padding box of an element around it, up to its zone, that clips, on
// the axis it clips. Each one's cut is its own finding, but those of one component (the value of
// their data-ar-ornament: a Quote's two marks at the slide's top) cut on one side are said once,
// by the more
function cut(w: Walk, slide: Box) {
  const said = new Map<string, Overflow>()
  let alone = 0
  for (const el of w.ornaments) {
    const of = el.getAttribute('data-ar-ornament') || `\0${alone++}`
    const add = (o: Overflow) => {
      const key = `${of}\n${o.side}\n${o.where}`
      const before = said.get(key)
      if (before) before.px = Math.max(before.px, o.px)
      else {
        said.set(key, o)
        w.found.push(o)
      }
    }
    const drawn = ink(el, w.k)
    if (drawn.r <= drawn.l && drawn.b <= drawn.t) continue
    const box = `a ${named(el)} in ${w.zoneName}`
    const over = past(drawn, slide, w.k)
    const edged = new Set<Side>()
    for (const side of SIDES) {
      if (!(over[side] > w.tol)) continue
      add({ box, side, px: Math.round(over[side]), where: 'edge', ornament: true })
      edged.add(side)
    }
    for (let e = el.parentElement; e && e !== w.zone.parentElement; e = e.parentElement) {
      const cs = getComputedStyle(e)
      const clipsX = cs.overflowX !== 'visible'
      const clipsY = cs.overflowY !== 'visible'
      if (!clipsX && !clipsY) continue
      const by = past(drawn, inset(e, cs, w.k, 'padding'), w.k)
      for (const side of SIDES) {
        if (edged.has(side) || !(side === 'left' || side === 'right' ? clipsX : clipsY) || !(by[side] > w.tol)) continue
        add({ box, side, px: Math.round(by[side]), where: 'cut', ornament: true })
        edged.add(side)
      }
    }
  }
}

// a block of the zone, or an element that clips: what shows in it past its content box
function check(el: Element, cs: CSSStyleDeclaration, inner: Box, w: Walk, block: boolean, clipsX: boolean, clipsY: boolean) {
  const over = past(inner, inset(el, cs, w.k, 'content'), w.k)
  const n = block ? [...el.parentElement!.children].filter((c) => !c.hasAttribute('hidden')).indexOf(el) + 1 : 0
  const box = block ? `block ${n} of ${w.zoneName} (${named(el)})` : `a ${named(el)} in ${w.zoneName}`
  for (const side of SIDES) {
    if (!(over[side] > w.tol)) continue
    const cut = side === 'left' || side === 'right' ? clipsX : clipsY
    w.found.push({ box, side, px: Math.round(over[side]), ...(cut && { where: 'cut' }) })
  }
}

const ZONES = ':scope > :is(.ar-header, .ar-body, .ar-zone)'
const zoneName = (z: Element) => z.classList.contains('ar-body') ? 'the body'
  : z.classList.contains('ar-header') ? 'the header'
  : `the zone #${[...z.classList].find((c) => c.startsWith('ar-zone-'))?.slice('ar-zone-'.length) ?? '?'}`

/**
 * What overflows on the slide (its section), as laid out now: [] when everything fits. With
 * 'body', the body alone (Slide(fit)). tol: how far past its box is still rounding (canvas px). A
 * slide not drawn (display: none) has nothing to measure.
 */
export function measureSlide(slide: HTMLElement, only?: 'body', tol = TOLERANCE): Overflow[] {
  if (!slide.offsetWidth) return []
  const edge = fromRect(slide.getBoundingClientRect())
  const k = (edge.r - edge.l) / slide.offsetWidth || 1
  const area = inset(slide, getComputedStyle(slide), k, 'content') // inside the slide's padding: where its zones go
  // the footer's band, when it shows: what ends in it is under the footer
  const footer = slide.querySelector<HTMLElement>(':scope > .ar-footer')
  const band = footer && getComputedStyle(footer).display !== 'none' ? footer.getBoundingClientRect().top : null
  const found: Overflow[] = []
  for (const zone of slide.querySelectorAll(ZONES)) {
    if (only === 'body' && !zone.classList.contains('ar-body')) continue
    const zcs = getComputedStyle(zone)
    if (zcs.display === 'none' || zcs.visibility === 'hidden' || parseFloat(zcs.opacity) === 0) continue
    const name = zoneName(zone)
    const w: Walk = { k, zone, zoneName: name, found: [], tol, ornaments: [] }
    const inner = content(zone, zcs, w, !transformed(zcs))
    cut(w, edge)
    if (!inner) {
      found.push(...w.found)
      continue
    }
    // what shows past the zone's content box, and past the slide's padding, grown by as much as a
    // negative margin pulls the zone out
    const out = (side: string) => Math.max(0, -px(zcs.getPropertyValue(`margin-${side}`))) * k
    const room = { l: area.l - out('left'), t: area.t - out('top'), r: area.r + out('right'), b: area.b + out('bottom') }
    const held = past(inner, inset(zone, zcs, k, 'content'), k)
    const placed = past(inner, room, k)
    for (const side of SIDES) {
      const over = Math.max(held[side], placed[side])
      if (!(over > tol)) continue
      const o: Overflow = { box: name, side, px: Math.round(over) }
      if (side === 'bottom') o.where = inner.b > edge.b + tol * k ? 'edge' : band != null && inner.b > band + tol * k ? 'footer' : 'margin'
      found.push(o)
    }
    // a block's or a clipping element's overflow on a side its zone already overflows is that one;
    // an ornament's cut is its own (its fix is not the zone's)
    const said = new Set(found.filter((o) => o.box === name).map((o) => o.side))
    found.push(...w.found.filter((o) => o.ornament || !said.has(o.side)))
  }
  return found
}

/**
 * What Slide(fit) did: the factor applied (1: whole), whether the body fits at it, and whether
 * shrinking helped with all of what overflows at the bottom and on the right (false: some of it is
 * sized in px by hand, or transformed, and does not shrink with the rest).
 */
export interface FitResult { scale: number; fits: boolean; helps: boolean }
// what Slide(fit) acts on: what spills past the body's room at the bottom and on the right. At the
// top and on the left, content is placed there (a negative margin, a transform): shrinking the
// text does not bring it back
type Shrinks = 'bottom' | 'right'
const SHRINKS: readonly Shrinks[] = ['bottom', 'right']
const shrinks = (side: Side): side is Shrinks => side === 'bottom' || side === 'right'
// how far what shows in the body spills on those sides, canvas px (0: it does not)
function spill(slide: HTMLElement): Record<Shrinks, number> {
  const s = { bottom: 0, right: 0 }
  for (const o of measureSlide(slide, 'body', FIT_TOLERANCE)) if (shrinks(o.side)) s[o.side] = Math.max(s[o.side], o.px)
  return s
}

/**
 * Slide(fit): on a slide with fit (data-ar-fit), the body shrunk just enough to fit, down to FIT_MIN,
 * by one factor, --_ar-fit on the body. The CSS does the shrinking (utilities.css): the body's
 * font-size, which what is in em follows, and by the same factor what is sized otherwise (the
 * theme's size tokens, a layout's sizes, an Agenda, an Icon in px: --_ar-zoom); nothing here
 * knows what is inside. Measured from the size it would have, so it grows back when there is room
 * again. A slide without fit is never touched (its --_ar-fit, if a fit it had left one, goes).
 * Only what spills at the bottom and on the right counts, and only where shrinking helps: if at
 * FIT_MIN a side spills no less than at full size (a block sized in px by hand, a transform), that
 * side is not fitted, and if no side gets better, the body stays whole (helps: false, a warning
 * says so).
 * → null for a slide without fit (or without a body); else what it did (FitResult).
 */
export function fitSlide(slide: HTMLElement): FitResult | null {
  const body = slide.querySelector<HTMLElement>(':scope > .ar-body')
  if (!body) return null
  const was = parseFloat(body.style.getPropertyValue('--_ar-fit')) || 1
  const set = (v: number) => (v >= 1 ? body.style.removeProperty('--_ar-fit') : body.style.setProperty('--_ar-fit', v.toFixed(3)))
  if (!slide.hasAttribute('data-ar-fit')) {
    if (was !== 1) set(1)
    return null
  }
  if (!slide.offsetWidth) return { scale: was, fits: true, helps: true } // not drawn: nothing to measure
  const at = (v: number) => {
    set(v)
    return spill(slide)
  }
  const clean = (s: Record<Shrinks, number>, sides: readonly Shrinks[]) => sides.every((side) => !s[side])
  // as it is already, if nothing spills and a little more would (or it is whole): nothing to change
  if (clean(spill(slide), SHRINKS)) {
    if (was >= 1) return { scale: 1, fits: true, helps: true }
    const more = clean(at(Math.min(1, was + 0.01)), SHRINKS)
    set(was)
    if (!more) return { scale: was, fits: true, helps: true }
  }
  const whole = at(1)
  if (clean(whole, SHRINKS)) return { scale: 1, fits: true, helps: true }
  const least = at(FIT_MIN)
  // the sides shrinking helps with: those that spill less at FIT_MIN than whole
  const helped = SHRINKS.filter((side) => whole[side] > 0 && least[side] < whole[side] - 1)
  const stuck = SHRINKS.some((side) => whole[side] > 0 && !helped.includes(side))
  if (!helped.length) {
    set(1)
    return { scale: 1, fits: false, helps: false }
  }
  if (!clean(least, helped)) return { scale: FIT_MIN, fits: false, helps: !stuck }
  // the largest factor at which what shrinking helps with no longer spills, to within 1 %
  let lo = FIT_MIN
  let hi = 1
  while (hi - lo > 0.01) {
    const mid = (lo + hi) / 2
    if (clean(at(mid), helped)) lo = mid
    else hi = mid
  }
  set(lo)
  return { scale: Number(lo.toFixed(3)), fits: !stuck, helps: !stuck }
}

// one side of a box's overflow in words: "by 46px at the bottom, under the footer"
function say(o: Overflow) {
  const where = o.where === 'footer' ? ', under the footer'
    : o.where === 'margin' ? ', into the bottom margin'
    : o.where === 'edge' ? ', past the slide\'s edge (cut off)'
    : o.where === 'cut' ? ', cut off at its edge'
    : ''
  return `by ${o.px}px at the ${o.side}${where}`
}

/**
 * What measureSlide found, in words, the zones first, one part per box (split by ;): "the body
 * overflows by 46px at the bottom, under the footer; block 2 of the body (div) overflows by 20px
 * at the right, and by 20px at the left".
 */
export function describeOverflow(found: readonly Overflow[]) {
  const boxes = new Map<string, Overflow[]>()
  for (const o of found) boxes.set(o.box, [...(boxes.get(o.box) ?? []), o])
  return [...boxes].map(([box, sides]) => `${box} overflows ${sides.map(say).join(', and ')}`).join('; ')
}

/**
 * A way to fix an overflow, and which: usual, the fit, the scales or fewer blocks (too much at the
 * bottom or on the right); floor, Slide(fit) at FIT_MIN and still too much; stuck, Slide(fit) could
 * not shrink it (sized in px, transformed); placed, past the top or the left (and not past the
 * bottom or the right too, as centred content too big is), where content is put, not pushed;
 * ornament, a component's ornament cut off (data-ar-ornament), which its component placed.
 */
export type FixKind = 'usual' | 'floor' | 'stuck' | 'placed' | 'ornament'
export interface Fix { kind: FixKind; text: string }
const FIXES: Record<FixKind, string> = {
  usual: 'to fit it: Slide(fit) (shrinks the body just enough), Slide(scale="80") (any percentage), a .scale-90, .scale-80 or .scale-70 class on a block, or fewer blocks',
  floor: `Slide(fit) shrank its body to ${Math.round(FIT_MIN * 100)}%, its floor, and it still does not fit: fewer blocks, less text, or two slides`,
  stuck: 'Slide(fit) cannot shrink it (it is sized in px by hand, or transformed): make it smaller, or fewer blocks',
  placed: 'past the top or the left it is placed, not pushed (a negative margin, a transform): if it is meant to reach out (a decoration), give it position: absolute or data-ar-bleed; else move it back in',
  ornament: 'an ornament its component draws out of its lines (a Quote\'s hanging mark, its watermark) is cut off: give it room (move the component in from the edge), or make it smaller (--ar-quote-mark-size, a one-character mark)',
}

/** How to fix what measureSlide found, given what fitSlide did (null: no fit on the slide). */
export function overflowFixes(found: readonly Overflow[], fit: FitResult | null): Fix[] {
  const fixes: Fix[] = []
  const ornaments = found.some((o) => o.ornament)
  found = found.filter((o) => !o.ornament)
  if (found.some((o) => shrinks(o.side))) {
    const kind: FixKind = fit && !fit.helps ? 'stuck' : fit && !fit.fits ? 'floor' : 'usual'
    fixes.push({ kind, text: FIXES[kind] })
  }
  // past the top or the left, and not past the bottom or the right as well (centred content too big
  // spills on both sides: that one is too much, not placed)
  const opposite = { top: 'bottom', left: 'right', bottom: 'top', right: 'left' } as const
  if (found.some((o) => !shrinks(o.side) && !found.some((p) => p.box === o.box && p.side === opposite[o.side]))) fixes.push({ kind: 'placed', text: FIXES.placed })
  if (ornaments) fixes.push({ kind: 'ornament', text: FIXES.ornament })
  return fixes
}

/** Fixes as sentences: "To fit it: …. Past the top …." */
export const sayFixes = (fixes: readonly Fix[]) => fixes.map((f) => `${f.text[0].toUpperCase()}${f.text.slice(1)}.`).join(' ')
