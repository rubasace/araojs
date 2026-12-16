// The palette's six tones (styles/tokens.css: each a colour, a tint and a foreground), as the
// components that take one name them: Card, Badge and Avatar (its tone prop), and the Stat's
// delta, a Badge.
export type Tone = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger'

export const TONES: readonly string[] = ['neutral', 'accent', 'info', 'success', 'warning', 'danger']

// The palette's names a Callout takes (its tone prop): the six tones, and important, the palette's
// one colour of no tone (--ar-important-color: no tint, no foreground)
export type CalloutTone = Tone | 'important'

export const CALLOUT_TONES: readonly string[] = [...TONES, 'important']
