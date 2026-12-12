// FLIP for collapsed steps: when a .collapse step appears or disappears, the elements around it
// glide to their new place instead of jumping (First, Last, Invert, Play).
// Only translation is animated (never size, it would distort text); inline boxes cannot move.
// A box placed with position: fixed (a pinned Badge, on its surface's edge) does not glide: it is
// placed against its containing block, which carries it when that one glides. And a translate
// makes the box it is on the containing block of what is fixed in it: a box that holds a fixed
// box placed against one outside it glides by its offsets instead (position: relative, left and
// top, for the glide only), which leaves that fixed box where it is placed (core/fixed.ts). For
// that glide it is the containing block of what is absolutely placed in it: such a box, placed
// against one around it, is placed against it until the glide ends.
import { holdsFixed, placedOutside } from './fixed'

// Elements whose position may change when `roots` change display: each root, its ancestors up
// to the slide, and every sibling along that path. Returned in document order, so ancestors
// come before their descendants.
// an element with the animations this file keeps on it (cancelled when a newer one starts)
// (and, while it glides by its offsets, its own inline position, given back once it is done)
export type Gliding = HTMLElement & { __phGlide?: Animation; __phFade?: Animation; __phPosition?: string }
export type Snapshot = Map<Gliding, DOMRect | null>

function around(host: Element, roots: Iterable<Element>): Gliding[] {
  const set = new Set<Gliding>()
  for (const root of roots) {
    for (let n: Element | null = root; n && n !== host && n.parentElement; n = n.parentElement) {
      for (const s of n.parentElement.children) set.add(s as Gliding)
    }
  }
  return [...set].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
}

const box = (el: Element) => (el.getClientRects().length ? el.getBoundingClientRect() : null)

// First: where everything around `roots` is on screen now (mid-glide positions included).
export function snapshot(host: Element, roots: Iterable<Element>): Snapshot {
  return new Map(around(host, roots).map((el) => [el, box(el)]))
}

function timing(host: Element) {
  const v = getComputedStyle(host).getPropertyValue('--ar-step-duration').trim()
  const ms = v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000
  return { duration: ms >= 0 ? ms : 350, easing: 'ease' }
}

// Apply `change` (which returns the elements it made appear), then Invert and Play: each element
// starts where `first` saw it and glides to its new place; elements that appeared fade in.
// Every position is read before any animation starts: a started animation moves its element's
// descendants at once, so reading after it would see them already displaced.
export function flip(host: HTMLElement, first: Snapshot, change: () => Iterable<Gliding>) {
  for (const el of first.keys()) el.__phGlide?.cancel() // positions read from here on are final
  const appeared = change()
  // rects are in screen px, translations in canvas px: undo the deck's scale
  const scale = host.getBoundingClientRect().width / host.offsetWidth || 1
  const { duration, easing } = timing(host)

  // Read: total shift of every element that can move (`first` is in document order, so an
  // ancestor is always decided before its descendants)
  const moved = new Map<Element, { x: number; y: number }>() // element that will glide → its total shift, in screen px
  // each glide: the element, its shift left to animate, and, when it glides by its offsets, the
  // offsets it has (canvas px) to glide back to
  const glides: [Gliding, number, number, { left: number; top: number } | null][] = []
  // the fixed boxes in the slide, read once
  const fixed = [...host.querySelectorAll('*')].filter((e) => getComputedStyle(e).position === 'fixed')
  for (const [el, a] of first) {
    const b = a && box(el)
    if (!b) continue
    const cs = getComputedStyle(el)
    if (cs.position === 'fixed') continue // carried by its containing block
    const shift = { x: a.left - b.left, y: a.top - b.top }
    // the nearest gliding ancestor carries this element by its own total shift:
    // only the difference is left to animate
    let x = shift.x, y = shift.y
    for (let p = el.parentElement; p && p !== host; p = p.parentElement) {
      const d = moved.get(p)
      if (d) { x -= d.x; y -= d.y; break }
    }
    if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) continue
    if (cs.display === 'inline') continue // inline boxes cannot be translated
    moved.set(el, shift)
    // a translate on it would hold a fixed box in it that is placed against one outside it
    const holds = !holdsFixed(cs) && /^(static|relative)$/.test(cs.position)
      && fixed.some((f) => f !== el && el.contains(f) && placedOutside(f, el))
    glides.push([el, x, y, holds ? (cs.position === 'static' ? { left: 0, top: 0 } : { left: parseFloat(cs.left) || 0, top: parseFloat(cs.top) || 0 }) : null])
  }

  // Write: start every glide
  for (const [el, x, y, at] of glides) {
    let glide: Animation
    if (at) {
      // by its offsets: relative for the glide (its inline position kept, to give back)
      if (el.__phPosition === undefined) el.__phPosition = el.style.position
      el.style.position = 'relative'
      glide = el.animate(
        [{ left: `${at.left + x / scale}px`, top: `${at.top + y / scale}px` }, { left: `${at.left}px`, top: `${at.top}px` }],
        { duration, easing },
      )
    } else {
      glide = el.animate(
        [{ translate: `${x / scale}px ${y / scale}px` }, { translate: '0 0' }],
        { duration, easing },
      )
    }
    el.__phGlide = glide
    // done or cancelled, and no newer glide on it: its inline position given back
    const settle = () => {
      if (el.__phGlide !== glide || el.__phPosition === undefined) return
      el.style.position = el.__phPosition
      delete el.__phPosition
    }
    glide.finished.then(settle, settle)
  }
  // what appeared fades in, once the others have started making room for it
  for (const el of appeared) {
    el.__phFade?.cancel()
    el.__phFade = el.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration, easing, delay: moved.size ? duration / 3 : 0, fill: 'backwards',
    })
  }
}
