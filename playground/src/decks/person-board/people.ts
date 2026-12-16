// The board's people: invented, their portraits flat silhouettes drawn for it
// (playground/src/images/people). Luis, Marta, Sam and Noor have no picture, so that their
// initials show. And its companies, the same Avatar with a logo for a picture
// (playground/src/images/logos, invented too): Northwind Traders has none, so its initials show.
export interface Someone {
  name: string
  role: string
  file?: string
  // what goes in the slot, under the role: a handle on the speaker slide, an email on the contact one
  handle?: string
  email?: string
  // a company: drawn with logo
  logo?: boolean
  // the initials' colour, where there is no picture
  tone?: 'accent' | 'info' | 'success' | 'warning' | 'danger'
}

export const ana: Someone = { name: 'Ana García', role: 'Staff engineer · Acme', file: 'people/ana.svg', handle: '@anagarcia', email: 'ana@acme.dev' }
export const ben: Someone = { name: 'Ben Okafor', role: 'Product designer', file: 'people/ben.svg' }
export const luis: Someone = { name: 'Luis Pardo', role: 'Site reliability', email: 'luis@acme.dev' }
export const chen: Someone = { name: 'Chen Wei', role: 'Engineering manager', file: 'people/chen.svg' }
export const marta: Someone = { name: 'Marta Ruiz', role: 'Data scientist' }
export const dara: Someone = { name: 'Dara Novak', role: 'Developer advocate', file: 'people/dara.svg', email: 'dara@acme.dev' }

export const acme: Someone = { name: 'Acme', role: 'Venue partner', file: 'logos/acme.svg', logo: true }
export const northwind: Someone = { name: 'Northwind Traders', role: 'Gold sponsor', logo: true }
export const globex: Someone = { name: 'Globex', role: 'Gold sponsor', file: 'logos/globex.svg', logo: true }

// what an Avatar takes of someone (name, role, file, logo)
export const card = ({ name, role, file, logo }: Someone) => ({ name, role, file, logo })

export const team = [ana, ben, luis, chen, marta, dara]
export const contacts = [dara, luis]
// a row of people and companies, each with a picture and without: the partners of an event
export const partners = [{ ...ana, role: 'Organiser' }, acme, { ...luis, role: 'Organiser' }, northwind, globex]
// who to ask, by area: no pictures, the area's colour on the initials, and its name in the role
// (the colour is never the only thing that says it); the last one in the default, neutral
export const askers: Someone[] = [
  { name: 'Luis Pardo', role: 'Infrastructure', tone: 'info' },
  { name: 'Marta Ruiz', role: 'Data and reporting', tone: 'success' },
  { name: 'Sam Ito', role: 'Payments', tone: 'warning' },
  { name: 'Noor Haddad', role: 'Anything else' },
]
