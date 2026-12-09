// The types of a Callout and the icon each draws, pure (no DOM, no Vue, no Node): one source for
// the engine, which draws them (src/components/Callout.vue), and for the Vite plugin, which builds
// these icons into virtual:arao/icons whatever the project's source says (index.js): it reads the
// project's source for the names it uses, never the library's, so a name written only here would
// not be found. Each name is written out, as every icon name must be.
//   note     something to know, beside the point (the default)
//   tip      a better way to do it
//   key      the one thing to remember: the takeaway, a decision
//   warning  a risk, a pitfall: watch out
//   danger   what breaks, or cannot be undone
/** @type {Readonly<Record<'note' | 'tip' | 'key' | 'warning' | 'danger', string>>} */
export const CALLOUT_ICONS = Object.freeze({
  note: 'lucide:info',
  tip: 'lucide:lightbulb',
  key: 'lucide:key-round',
  warning: 'lucide:triangle-alert',
  danger: 'lucide:octagon-alert',
})

/** @typedef {keyof typeof CALLOUT_ICONS} CalloutType */

/** @type {readonly CalloutType[]} */
export const CALLOUT_TYPES = /** @type {CalloutType[]} */ (Object.keys(CALLOUT_ICONS))
