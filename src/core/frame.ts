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
//                        .6 as Slide(fit)'s FIT_MIN), as worn by el; a value that is no share of 1
//                        is FIT_MIN
//   frameCut(screen)     how far what the screen holds reaches past it, at the bottom and on the
//                        right, px (0: it does not)
//   frameScale(screen)   the factor its content is drawn at (1: whole)
// A Snippet's window is a Frame (Snippet.vue): its code is sized by the Snippet's own CSS (its
// rows and columns against the window), down to the same floor, so it is not fitted here, and its
// factor is its code's size over its standard size.
//   fitScreen(screen, min) the content shrunk just enough to fit, down to min; → the factor

import { FIT_MIN } from './overflow'

export const FRAME_KINDS = ['browser', 'window', 'terminal', 'phone', 'tablet', 'laptop', 'desktop', 'watch'] as const
export type FrameKind = (typeof FRAME_KINDS)[number]

// a Frame whose content sizes itself (a Snippet's code: Snippet.vue), to the same floor
const SELF_SIZED = 'ar-snippet'
// up to this much past the screen is rounding, not a cut (px)
const SLACK = 1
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
  return v > 0 && v <= 1 ? v : FIT_MIN
}

// Past the screen: its own scroll, and its children's (a line of text past its block runs into
// the screen's padding first, which the screen's own scroll does not count). Layout px: what
// scales the slide (the canvas) does not change them.
export function frameCut(screen: HTMLElement): { bottom: number; right: number } {
  let bottom = screen.scrollHeight - screen.clientHeight
  let right = screen.scrollWidth - screen.clientWidth
  for (const c of screen.children) {
    bottom = Math.max(bottom, c.scrollHeight - c.clientHeight)
    right = Math.max(right, c.scrollWidth - c.clientWidth)
  }
  return { bottom: bottom > SLACK ? bottom : 0, right: right > SLACK ? right : 0 }
}
const cuts = (c: { bottom: number; right: number }) => c.bottom > 0 || c.right > 0

export function frameScale(screen: HTMLElement): number {
  const snippet = screen.closest(`.${SELF_SIZED}`)
  const code = snippet?.querySelector('.ar-snippet-code')
  if (snippet && code) {
    const std = parseFloat(getComputedStyle(snippet).getPropertyValue('--sn-size-std'))
    return std > 0 ? Math.min(1, parseFloat(getComputedStyle(code).fontSize) / std) : 1
  }
  return parseFloat(screen.style.getPropertyValue('--_ar-frame-fit')) || 1
}

/**
 * The screen's content shrunk just enough to fit (never grown): a factor, --_ar-frame-fit on the
 * screen, on its text size (Frame.vue: what is in em follows it), the largest at which nothing is
 * cut, to within 1 %, down to min. At min it may still be cut (too much on it): it stays at min,
 * and the layout lint says so. If shrinking cuts no less than whole (what it holds is sized in
 * px, not em), it is left whole: shrunk for nothing, it would only be smaller.
 */
export function fitScreen(screen: HTMLElement, min: number): number {
  const set = (v: number) => (v >= 1 ? screen.style.removeProperty('--_ar-frame-fit') : screen.style.setProperty('--_ar-frame-fit', v.toFixed(3)))
  set(1)
  const whole = frameCut(screen)
  if (!cuts(whole) || min >= 1) return 1
  set(min)
  const least = frameCut(screen)
  if (!(least.bottom < whole.bottom - SLACK || least.right < whole.right - SLACK)) {
    set(1)
    return 1
  }
  if (cuts(least)) return min
  let lo = min
  let hi = 1
  while (hi - lo > 0.01) {
    const mid = (lo + hi) / 2
    set(mid)
    if (cuts(frameCut(screen))) hi = mid
    else lo = mid
  }
  set(lo)
  return lo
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
