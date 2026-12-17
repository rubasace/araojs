// What a QR code reads its tokens and colours again for, while its slide is on screen: one
// watcher for every code on a slide, not one each (Qr.vue joins it while its slide is active,
// and leaves it). It tells every code on the slide when a class, a style, a hidden attribute or
// what is drawn changes anywhere on the slide outside every code (a block round one given a token,
// a step shown, a Background coming in behind it), and when the deck wears another theme
// (data-theme). A code's own changes (its style, its busy state, a redraw) tell none: no code
// sets another off. Each code then reads again once, a frame later at the soonest (Qr.vue,
// stale), however many changes came.
// DOM only, no Vue.

interface Watch { codes: Set<() => void>; observers: MutationObserver[] }
const slides = new WeakMap<Element, Watch>()

// a change that is no code's own: outside every .ar-qr on the slide
const outside = (records: MutationRecord[]) => records.some((r) => !(r.target as Element).closest?.('.ar-qr'))

/** Tells `stale` of every change on `slide` that may change what its codes are drawn on, until the
 *  returned function is called. One watcher per slide, however many codes join it. */
export function watchSlide(slide: Element, stale: () => void): () => void {
  let watch = slides.get(slide)
  if (!watch) {
    const codes = new Set<() => void>()
    const tell = () => { for (const c of codes) c() }
    const around = new MutationObserver((records) => { if (outside(records)) tell() })
    around.observe(slide, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] })
    const observers = [around]
    const themed = slide.closest('[data-theme]')
    if (themed) {
      const theme = new MutationObserver(tell)
      theme.observe(themed, { attributeFilter: ['data-theme'] })
      observers.push(theme)
    }
    watch = { codes, observers }
    slides.set(slide, watch)
  }
  watch.codes.add(stale)
  const own = watch
  return () => {
    own.codes.delete(stale)
    if (own.codes.size || slides.get(slide) !== own) return
    for (const o of own.observers) o.disconnect()
    slides.delete(slide)
  }
}
