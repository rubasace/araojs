import type { SlideKind } from '../state/stage'

// The deck's outline: its slides grouped under its sections, read from each slide's kind
// (Slide(kind), useDeck().slides), never from its layout. The jump menu lists the deck by it
// (components/internal/Controls.vue) and the export's PDF bookmarks nest by it (core/exporter.ts,
// written into the PDF by bin/pdf-outline.js).
//   deckOutline(slides)   slides: each slide's kind, in the deck's order (null: none)
//                         → the outline's top entries, in order, each { index, kind, slides }: a
//                         slide's place (0-based) and its kind; for a section, the places of its
//                         slides, in order (none for any other entry)
// A section is a slide of kind section and the slides of no kind after it, up to the next slide
// with a kind: the next section starts another one; a cover or an end slide closes it, and is
// never inside a section (a deck's end is not part of its last section). Every other slide is a
// top entry of its own: the slides before the first section, and those after an end (backup
// slides) up to the next section. A section with no slide after it has none.
export interface OutlineEntry {
  readonly index: number
  readonly kind: SlideKind | null
  readonly slides: readonly number[]
}

export function deckOutline(slides: readonly { readonly kind: SlideKind | null }[]): OutlineEntry[] {
  const top: { index: number; kind: SlideKind | null; slides: number[] }[] = []
  let section: { slides: number[] } | null = null
  slides.forEach(({ kind }, index) => {
    if (kind == null && section) return void section.slides.push(index)
    const entry = { index, kind, slides: [] }
    top.push(entry)
    section = kind === 'section' ? entry : null
  })
  return top
}
