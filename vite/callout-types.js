// The types of a Callout and the icon each draws, pure (no DOM, no Vue, no Node): one source for
// the engine, which draws them (src/components/Callout.vue), and for the Vite plugin, which builds
// these icons into virtual:arao/icons whatever the project's source says (index.js): it reads the
// project's source for the names it uses, never the library's, so a name written only here would
// not be found. Each name is written out, as every icon name must be.
// The types are GitHub's alerts (> [!NOTE], > [!TIP]…), each drawn in a tone of the theme's
// palette (tokens.css), its colour, its tint and its icon:
//   note       something to know, beside the point (the default): info
//   tip        a better way to do it: success
//   important  what the audience must take away: the takeaway, a decision: the accent
//   warning    a risk, a pitfall: watch out: warning
//   caution    what breaks, or cannot be undone: danger
// The names are ones the project's own @iconify-json/lucide has too, when it installs one (a set
// is looked up from the project first: icons.js): alert-triangle and alert-octagon are in every
// published lucide set (icons until 2024, then aliases of their new names, which older sets do
// not have; Iconify keeps a renamed icon's name); key-round is in every set since 1.1.97
// (June 2023), and reads as a key at a line's height better than key, which is in all of them
// (GitHub's own icon for important, a speech bubble with a mark, is message-square-warning in
// lucide, which older sets than 2024's do not have).
/** @type {Readonly<Record<'note' | 'tip' | 'important' | 'warning' | 'caution', string>>} */
export const CALLOUT_ICONS = Object.freeze({
  note: 'lucide:info',
  tip: 'lucide:lightbulb',
  important: 'lucide:key-round',
  warning: 'lucide:alert-triangle',
  caution: 'lucide:alert-octagon',
})

/** @typedef {keyof typeof CALLOUT_ICONS} CalloutType */

/** @type {readonly CalloutType[]} */
export const CALLOUT_TYPES = /** @type {CalloutType[]} */ (Object.keys(CALLOUT_ICONS))
