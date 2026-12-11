// A Stat's props, one definition for the two components that take them: Stat, and StatCard,
// which passes them to the Stat it holds.
import type { PropType } from 'vue'

export type Trend = 'up' | 'down' | 'flat' | 'none'
export type Good = 'up' | 'down' | 'none'
export type Place = 'below' | 'top-end' | 'bottom-end'

export const statProps = {
  // the figure, as written ("98.6%", "€1.2M", "3×"; :value="n" for a number)
  value: { type: [String, Number] as PropType<string | number>, required: true as const },
  // a unit after it, drawn smaller ("%", "ms", "k")
  unit: String,
  // what it is
  label: String,
  // how it changed, as written: its sign is its trend ("+12%", "−42 ms"); a number is written
  // with its sign (:delta="12" is +12; 0 has none)
  delta: [String, Number] as PropType<string | number>,
  // up, down, flat or none (no mark): what the delta's sign says, unless given
  trend: String as PropType<Trend>,
  // the way that is better: up (the default), down (a latency, a cost), none (neither: the delta
  // in the neutral colour)
  good: { type: String as PropType<Good>, default: 'up' },
  // where the delta is: below (under the label), top-end (above the figure, at the end) or
  // bottom-end (at the foot, at the end). It only sets --ar-stat-delta-place on the Stat; unset,
  // the token's (below unless a theme, a slide or a block around it says)
  place: String as PropType<Place>,
}
