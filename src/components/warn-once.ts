// A development warning said once per page, whichever copy of a component says it: the presenter
// view and the export draw each slide again (each with its own components), and each would say
// it again. Nothing in production.
const said = new Set<string>()

export function warnOnce(message: string) {
  if (!import.meta.env.DEV || said.has(message)) return
  said.add(message)
  console.warn(`[arao] ${message}`)
}
