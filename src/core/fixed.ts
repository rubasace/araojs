// What a box placed with position: fixed is placed against. Its containing block is the viewport
// unless a box around it holds it: one with a transform of any kind (transform, translate,
// rotate, scale), a filter, a perspective, layout or paint containment, a size container, what
// will-change names of those (CSS). The layout lint reads it (core/lint.ts: a pinned Badge placed
// against a box other than its surface), and so does the glide of a collapse step (core/flip.ts:
// a glide that would make a box the containing block of what is fixed in it moves it otherwise).

const HOLDS_FIXED_CHANGE = /transform|translate|rotate|scale|perspective|filter|contain/

// whether an element, by its computed style, is the containing block of what is fixed in it
export function holdsFixed(cs: CSSStyleDeclaration): boolean {
  return cs.transform !== 'none' || cs.translate !== 'none' || cs.rotate !== 'none' || cs.scale !== 'none'
    || cs.perspective !== 'none' || cs.filter !== 'none' || cs.backdropFilter !== 'none'
    || cs.transformStyle === 'preserve-3d'
    || /layout|paint|strict|content/.test(cs.contain) || (cs.containerType || 'normal') !== 'normal'
    || cs.contentVisibility === 'auto' || HOLDS_FIXED_CHANGE.test(cs.willChange)
}

// whether a fixed box is placed against a box outside `around` (an ancestor of it): no box from
// its parent up to `around`, `around` included, holds it
export function placedOutside(fixed: Element, around: Element): boolean {
  for (let e = fixed.parentElement; e; e = e.parentElement) {
    if (holdsFixed(getComputedStyle(e))) return false
    if (e === around) return true
  }
  return true
}
