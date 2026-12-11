// A Card's props, one definition for the two components that take them: Card, and StatCard,
// which passes them to the Card it is.
import type { PropType } from 'vue'
import type { Tone } from './tone'

export type CardLook = 'soft' | 'outlined'

export const CARD_LOOKS: readonly string[] = ['soft', 'outlined']

export const cardProps = {
  // one of the palette's six (neutral, accent, info, success, warning, danger): its edge, its
  // heading and its accent in the tone's colour, and, soft, a fill of its tint. None: a card of no
  // tone (a faint fill of its text colour, its accent the theme's)
  tone: String as PropType<Tone>,
  // soft (the default: a fill, no edge unless toned) or outlined (an edge, no fill)
  look: { type: String as PropType<CardLook>, default: 'soft' },
}
