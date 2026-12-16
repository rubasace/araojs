// What a Frame (components/Frame.vue) measures of itself: its bar's scale, and what its screen
// holds shrunk to fit it; and what of that is still cut. Frame.vue fits itself (fitFrame) whenever
// its size or content changes; the export (core/exporter.ts) and the slide's watch in development
// (composables/useOverflow.ts) fit a slide's frames again (fitFrames) before they measure it, as
// they do Slide(fit), so that a page is printed and checked with its frames fitted, whatever
// frame their observers are at; the layout lint says what a screen still cuts (core/lint.ts,
// frame), measured here the same way, so that what the fitter calls a fit and what the lint calls
// a cut are one measure. DOM only, no Vue.
//
//   fitFrame(frame)      a Frame (its .ar-frame) fitted: a window's bar scaled to its width, its
//                        screen's content shrunk to fit (fitScreen); → the factor (null: not drawn)
//   fitFrames(root)      every Frame in root, outer ones first
//
//   FRAME_KINDS          the kinds a Frame draws
//   frameKind(frame)     the kind a Frame (its .ar-frame) is drawn as
//   frameScreen(frame)   its screen (.ar-frame-screen), or null
//   frameFloor(el)       how far a screen's content may shrink: --ar-frame-min-scale (tokens.css,
//                        .6 as Slide(fit)'s FIT_MIN), as worn by el; 0, no floor (down to LEAST);
//                        a value that is no share of 1 is FIT_MIN
//   clipsIn(screen)      what cuts what the screen holds: the screen, and every box in it that clips
//   frameCut(screen)     how much of what the screen holds is cut, at the bottom and on the right,
//                        px (0: nothing is)
//   frameScale(screen)   the factor its content is drawn at (1: whole)
// A Snippet's window is a Frame (Snippet.vue): its code is sized by the Snippet's own CSS (its
// rows and columns against the window), down to the same floor, so it is not fitted here, and its
// factor is its code's size over its standard size.
//   fitScreen(screen, min) the content shrunk just enough to fit, down to min; → the factor
// Shrunk two ways, on the screen (Frame.vue's CSS draws them): --_ar-frame-fit, a factor on its
// text size, which what is in em follows (its text stays crisp, and rewraps); and, where that is
// not enough (a block sized in px), --_ar-frame-zoom, a CSS zoom on what it holds, which is laid
// out again at that factor, px and all. The factor it is drawn at is the two times each other.

import { FIT_MIN, OPAQUE } from './overflow'

export const FRAME_KINDS = ['browser', 'window', 'terminal', 'phone', 'tablet', 'laptop', 'desktop', 'watch'] as const
export type FrameKind = (typeof FRAME_KINDS)[number]

// a Frame whose content sizes itself (a Snippet's code: Snippet.vue), to the same floor
const SELF_SIZED = 'ar-snippet'
// up to this much past the screen is rounding, not a cut (px)
const SLACK = 1
// the least a factor goes, with no floor (--ar-frame-min-scale: 0): a zoom of 0 is none
const LEAST = 0.01
// a window's bar is in px at its full size (tokens.css) in a window this wide: in a narrower one
// it is drawn at the window's share of it (--_ar-frame-kw), down to --ar-frame-chrome-min (the
// CSS clamps it: --_ar-frame-k)
const FULL = 1380

export function frameKind(frame: Element): FrameKind {
  return FRAME_KINDS.find((k) => frame.classList.contains(`ar-frame-${k}`)) ?? 'browser'
}

export function frameScreen(frame: Element): HTMLElement | null {
  return frame.querySelector<HTMLElement>(':scope > .ar-frame-shell > .ar-frame-lid > .ar-frame-screen')
}

export function frameFloor(el: Element): number {
  const v = parseFloat(getComputedStyle(el).getPropertyValue('--ar-frame-min-scale'))
  return v >= 0 && v <= 1 ? v : FIT_MIN
}

// a box that clips, and on which axes: { el, x, y }
export interface Clip { el: Element; x: boolean; y: boolean }
// not looked into: a Frame in it (its own screen, its own cut: said for it), a slide drawn in it (a
// Deck: a picture of its first slide), and what crops by design (a picture, an Img, an Icon…:
// core/overflow.ts)
const OWN = `.ar-frame, .ar-thumb, ${OPAQUE}`

/**
 * What cuts what a screen holds: the screen itself (its overflow is hidden), then every element in
 * it whose overflow is other than visible on an axis (hidden, clip, scroll or auto: nothing
 * scrolls on a slide), outer ones first; an ellipsis is a cut that says so (not on its line's
 * axis). What overflows a box that does not clip is drawn: it is cut only where a box around it
 * clips. Read once per fit: a box's overflow does not change with its size.
 */
export function clipsIn(screen: HTMLElement): Clip[] {
  const clips: Clip[] = [{ el: screen, x: true, y: true }]
  const walker = document.createTreeWalker(screen, NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => ((n as Element).matches(OWN) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  })
  for (let el = walker.nextNode() as Element | null; el; el = walker.nextNode() as Element | null) {
    const cs = getComputedStyle(el)
    const x = cs.overflowX !== 'visible' && cs.textOverflow !== 'ellipsis'
    const y = cs.overflowY !== 'visible'
    if (x || y) clips.push({ el, x, y })
  }
  return clips
}

// a factor set on the screen (1: none)
const own = (screen: HTMLElement, name: string) => {
  const v = parseFloat(screen.style.getPropertyValue(name))
  return Number.isFinite(v) ? v : 1
}

/**
 * What is cut: at each box that clips (clipsIn), what it holds past it, as the browser has it (its
 * scroll size past its client size: what reaches past its padding edge; content in its flow, past
 * its content box, padding included, as a scrollbar would show it). Layout px of the screen: what
 * scales the slide (the canvas) does not change them; a box inside what the screen's zoom shrinks
 * counts in its own px, times that zoom.
 */
export function frameCut(screen: HTMLElement, clips: readonly Clip[] = clipsIn(screen)): { bottom: number; right: number } {
  const zoom = own(screen, '--_ar-frame-zoom')
  let bottom = 0
  let right = 0
  for (const { el, x, y } of clips) {
    const k = el === screen ? 1 : zoom
    if (y) bottom = Math.max(bottom, (el.scrollHeight - el.clientHeight) * k)
    if (x) right = Math.max(right, (el.scrollWidth - el.clientWidth) * k)
  }
  return { bottom: bottom > SLACK ? bottom : 0, right: right > SLACK ? right : 0 }
}
const cuts = (c: { bottom: number; right: number }) => c.bottom > 0 || c.right > 0
const amount = (c: { bottom: number; right: number }) => c.bottom + c.right

export function frameScale(screen: HTMLElement): number {
  const snippet = screen.closest(`.${SELF_SIZED}`)
  const code = snippet?.querySelector('.ar-snippet-code')
  if (snippet && code) {
    const std = parseFloat(getComputedStyle(snippet).getPropertyValue('--sn-size-std'))
    return std > 0 ? Math.min(1, parseFloat(getComputedStyle(code).fontSize) / std) : 1
  }
  return own(screen, '--_ar-frame-fit') * own(screen, '--_ar-frame-zoom')
}

/**
 * The screen's content shrunk just enough to fit (never grown), the largest factor at which
 * nothing is cut, to within 1 %, down to min: first its text size (--_ar-frame-fit: what is in em
 * follows it, crisp, rewrapped); if that is not enough at min (a block sized in px does not
 * follow it), all of it instead, at full text size (--_ar-frame-zoom: zoomed, px and all). At min
 * it may still be cut either way (too much on it): it stays at min, the way that cuts less (its
 * text on a tie), and the layout lint says so. If neither cuts less than whole (what it holds is
 * sized or placed in % of the screen), it is left whole: shrunk for nothing, it would only be
 * smaller.
 */
export function fitScreen(screen: HTMLElement, min: number): number {
  const factor = (name: string) => (v: number) => (v >= 1 ? screen.style.removeProperty(name) : screen.style.setProperty(name, v.toFixed(3)))
  const text = factor('--_ar-frame-fit')
  const all = factor('--_ar-frame-zoom')
  const clips = clipsIn(screen)
  const cut = () => frameCut(screen, clips)
  // the largest factor at which nothing is cut, between lo (which fits) and 1
  const largest = (set: (v: number) => void, lo: number) => {
    let hi = 1
    while (hi - lo > 0.01) {
      const mid = (lo + hi) / 2
      set(mid)
      if (cuts(cut())) hi = mid
      else lo = mid
    }
    set(lo)
    return lo
  }
  text(1)
  all(1)
  const whole = cut()
  if (!cuts(whole) || min >= 1) return 1
  const least = Math.max(min, LEAST)
  text(least)
  const byText = cut()
  if (!cuts(byText)) return largest(text, least)
  text(1)
  all(least)
  const byAll = cut()
  if (!cuts(byAll)) return largest(all, least)
  const best = amount(byText) <= amount(byAll) + SLACK ? byText : byAll
  if (amount(best) >= amount(whole) - SLACK) {
    all(1)
    return 1
  }
  if (best === byText) {
    all(1)
    text(least)
  }
  return least
}

/**
 * A Frame fitted, as laid out now: a window's bar scaled to the window's standard width
 * (--_ar-frame-w, worked out by the CSS; with fit, the widest it may be: not what it hugs, so that
 * the bar never changes the size it is measured on), and its screen's content shrunk to fit
 * (fitScreen, down to --ar-frame-min-scale). → the factor; null for a Frame not drawn (a slide not
 * on screen: fitted when it is).
 */
export function fitFrame(frame: HTMLElement): number | null {
  if (!frame.offsetWidth) return null
  if (frame.classList.contains('ar-frame-family-window')) {
    const shell = frame.firstElementChild as HTMLElement | null
    const w = shell ? parseFloat(getComputedStyle(shell).getPropertyValue('--_ar-frame-w')) || shell.offsetWidth : 0
    if (w) frame.style.setProperty('--_ar-frame-kw', (w / FULL).toFixed(3))
  }
  const screen = frameScreen(frame)
  if (!screen) return null
  return frame.classList.contains(SELF_SIZED) ? frameScale(screen) : fitScreen(screen, frameFloor(screen))
}

/** Every Frame in root fitted (fitFrame), in document order: one around another first. */
export function fitFrames(root: Element) {
  for (const frame of root.querySelectorAll<HTMLElement>('.ar-frame')) fitFrame(frame)
}
