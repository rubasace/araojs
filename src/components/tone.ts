// The palette's six tones (styles/tokens.css: each a colour, a tint and a foreground), as the
// components that take one name them: Card and Badge (its tone prop), and the Stat's delta, a Badge.
export type Tone = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger'

export const TONES: readonly string[] = ['neutral', 'accent', 'info', 'success', 'warning', 'danger']
