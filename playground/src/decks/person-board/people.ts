// The board's people: invented, their portraits flat silhouettes drawn for it
// (playground/src/images/people). Luis and Marta have no picture, so that the fallback shows.
// And its companies, the same component with a logo for a picture (playground/src/images/logos,
// invented too): Northwind Traders has none, so its initials show.
export interface Someone {
  name: string
  role: string
  file?: string
  // the third line of decision 2 (option B's company, option C's slot) and of the contact slide
  company?: string
  handle?: string
  email?: string
  // a company: drawn with logo where the board writes it (decision 1b)
  logo?: boolean
}

export const ana: Someone = { name: 'Ana García', role: 'Staff engineer · Acme', file: 'people/ana.svg', company: 'Acme', handle: '@anagarcia', email: 'ana@acme.dev' }
export const ben: Someone = { name: 'Ben Okafor', role: 'Product designer', file: 'people/ben.svg' }
export const luis: Someone = { name: 'Luis Pardo', role: 'Site reliability', email: 'luis@acme.dev' }
export const chen: Someone = { name: 'Chen Wei', role: 'Engineering manager', file: 'people/chen.svg' }
export const marta: Someone = { name: 'Marta Ruiz', role: 'Data scientist' }
export const dara: Someone = { name: 'Dara Novak', role: 'Developer advocate', file: 'people/dara.svg', email: 'dara@acme.dev' }

export const acme: Someone = { name: 'Acme', role: 'Venue partner', file: 'logos/acme.svg', logo: true }
export const northwind: Someone = { name: 'Northwind Traders', role: 'Gold sponsor', logo: true }
export const globex: Someone = { name: 'Globex', role: 'Gold sponsor', file: 'logos/globex.svg', logo: true }

// what a Person takes of someone (name, role, file)
export const card = ({ name, role, file }: Someone) => ({ name, role, file })

export const team6 = [ana, ben, luis, chen, marta, dara]
export const team4 = [ana, ben, luis, chen]
export const contacts = [dara, luis]
// a row of people and companies, each with a picture and without: the partners of an event
export const partners = [{ ...ana, role: 'Organiser' }, acme, { ...luis, role: 'Organiser' }, northwind, globex]
export const companies = [acme, northwind, globex]
