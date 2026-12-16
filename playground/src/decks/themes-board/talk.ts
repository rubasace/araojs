// The sample talk's data: what the board's real slides show, the same in every theme.

export const code = `import { startOnboarding } from './onboarding'

// one call: the checklist, the sample project, the first invite
const session = await startOnboarding(user, {
  steps: ['profile', 'project', 'invite'],
  skippable: true,
})
console.log(\`\${session.done} of \${session.total} done\`)`

export const plans = [
  { plan: 'Starter', seats: '3', guided: 'yes', sample: 'yes', support: 'no', price: '€0' },
  { plan: 'Team', seats: '25', guided: 'yes', sample: 'yes', support: 'partial', price: '€12' },
  { plan: 'Business', seats: '250', guided: 'yes', sample: 'yes', support: 'yes', price: '€29' },
]

export const steps = [
  { step: 'Profile', owner: 'Design', tone: 'success', look: 'soft', status: 'Shipped' },
  { step: 'Sample project', owner: 'Platform', tone: 'info', look: 'soft', status: 'In review' },
  { step: 'First invite', owner: 'Growth', tone: 'warning', look: 'outlined', status: 'At risk' },
  { step: 'Old wizard', owner: 'Platform', tone: 'danger', look: 'solid', status: 'Removed' },
  { step: 'Help centre', owner: 'Support', tone: 'neutral', look: 'soft', status: 'Later' },
] as const

export const tones = ['neutral', 'accent', 'info', 'success', 'warning', 'danger'] as const

// the side by side miniatures' code: short, so that it fits beside the text
export const miniCode = `// one call: the checklist, the sample project
const session = await startOnboarding(user, {
  steps: ['profile', 'project', 'invite'],
  skippable: true,
})`
