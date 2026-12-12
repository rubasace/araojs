// What a CompareOption takes from its Compare (Compare.vue, CompareOption.vue): the sign drawn
// before it, between it and the option before it (null: none), and, when that sign is an arrow,
// its direction (null: none), which Compare.vue draws as an icon, never as a glyph of the font.
import type { ComputedRef, InjectionKey } from 'vue'

export type CompareArrow = 'right' | 'left' | 'left-right' | 'up' | 'down' | 'up-down' | 'up-right' | 'down-right' | 'down-left' | 'up-left'

export const COMPARE: InjectionKey<{ marker: ComputedRef<string | null>; arrow: ComputedRef<CompareArrow | null> }> = Symbol('arao-compare')

// the arrows a marker may be, as a character or as typed: each drawn as the one arrow of its
// direction (a double or a long one too, ⇒ ⟶: an icon has one stroke)
const ARROWS: Record<string, CompareArrow> = {
  '→': 'right', '⟶': 'right', '⇒': 'right', '⟹': 'right', '->': 'right', '-->': 'right', '=>': 'right', '==>': 'right',
  '←': 'left', '⟵': 'left', '⇐': 'left', '⟸': 'left', '<-': 'left', '<--': 'left', '<==': 'left',
  '↔': 'left-right', '⟷': 'left-right', '⇔': 'left-right', '⟺': 'left-right', '<->': 'left-right', '<-->': 'left-right', '<=>': 'left-right',
  '↑': 'up', '⇑': 'up', '↓': 'down', '⇓': 'down', '↕': 'up-down', '⇕': 'up-down',
  '↗': 'up-right', '⇗': 'up-right', '↘': 'down-right', '⇘': 'down-right', '↙': 'down-left', '⇙': 'down-left', '↖': 'up-left', '⇖': 'up-left',
}

/** The direction of a marker that is an arrow (→, ⇒, ->, ↔…), else null. */
export const arrowOf = (sign: string | null): CompareArrow | null => (sign != null && Object.hasOwn(ARROWS, sign) ? ARROWS[sign] : null)
