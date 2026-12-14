// The reference's sections, in the deck's order: the components, then the modifiers, then the
// design-system foundation they share.
import card from './card.js'
import badge from './badge.js'
import pin from './pin.js'
import stat from './stat.js'
import callout from './callout.js'
import table from './table.js'
import { timeline, process } from './sequence.js'
import compare from './compare.js'
import { quote, statement, caption } from './blocks.js'
import { agenda, snippet, img, icon, background } from './media.js'
import { rule, elevation, highlight, kicker } from './modifiers.js'
import { palette, slide, lint } from './foundation.js'

export const sections = [
  card, badge, pin, stat, callout, table, timeline, process, compare, quote, statement, caption, agenda, snippet, img, icon, background,
  rule, elevation, highlight, kicker,
  palette, slide, lint,
]
