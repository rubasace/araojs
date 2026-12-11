// The utility classes and the modifiers, as their stylesheets say them: src/styles/utilities.css,
// then one file per modifier in src/styles/modifiers/ (rule.css, elevation.css…): the classes a
// deck writes on an element of a slide, grouped, each with what it does. `arao layouts` prints
// them after the layouts (and lists them in its --json), so that an agent learns them where it
// learns the layouts; the library build checks the stylesheets against their own docs
// (vite.config.js). readClassSheets reads the stylesheets, describeSheets describes them.
//
// Every /** … */ comment of a file documents a group of classes (/*** … and /**/ are ordinary
// comments, as are /* … */ ones), each line written after a * as in JSDoc:
//   /**
//    * Placement: arrange a block's children.
//    * Optional longer description lines.
//    * @example
//    * .cols
//    *   p One
//    * @class cols    columns side by side, one per child
//    * @class cols-2  two equal columns, filled row by row
//    */
//   - the lines before the first tag: the first is "<Group>: <summary>", the group's name and what
//     its classes do; the rest the description (as written: their line breaks kept, their common
//     indent removed);
//   - @example: Pug, on the lines after it, as written (its common indent removed); a second
//     @example is added to the first, after a blank line. Inside it a line is a tag only if it is
//     @example or @class, not indented: a Pug line starting with @ is the example's;
//   - @class <name> <description>: a class of the group; its description goes on until the next
//     tag. A class may be in two groups (accent: on a card, on a badge, and on text).
// The classes are the stylesheets' own, taken together: every class a rule of one names (in its
// selectors; but the engine's, ar-…) is documented in a group of one of them (a modifier names the
// card it draws on, which utilities.css documents), and every documented one is named by a rule of
// one; what does not match is a problem, and so is what a group gets wrong (no summary, an unknown
// tag…).
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { scanCss, cssCode } from './layout-params.js'
import { dedent } from './layout-docs.js'

/**
 * @typedef {{ name: string, description: string }} ClassDoc
 * @typedef {{ name: string, summary: string, description: string, example: string,
 *   classes: ClassDoc[] }} ClassGroup
 */

const TAGS = ['example', 'class']
// a class's name, as CSS writes one (no escapes)
const CLASS = /^-?[A-Za-z_][\w-]*$/
// a doc comment: /** and then neither * nor / (/*** … and /**/ are ordinary comments)
const DOC_COMMENT = /^\/\*\*(?![*/])/
// a tag inside @example: one of the two, not indented (a Pug line may start with @)
const EXAMPLE_TAG = new RegExp(`^@(${TAGS.join('|')})(?:\\s+(.*))?$`)
// a tag anywhere else: any, so that one that is none is said
const ANY_TAG = /^\s*@([\w-]+)(?:\s+(.*))?$/
// the engine's own classes, which a utility rule may name (.ar-slide .cols): no utility class
const ENGINE = /^ar-/

/**
 * A group's doc comment read (see the top).
 * @param {string} text the comment, without its /** and its *\/
 * @returns {{ group: ClassGroup, problems: string[] }}
 */
function readGroup(text) {
  // each line without what starts it: white space, a *, and one space or tab after it
  const lines = text.split(/\r?\n/).map((l) => l.replace(/^\s*\*(?:[ \t]|$)/, ''))
  /** @type {{ tag: string | null, first: string, lines: string[] }[]} */
  const sections = [{ tag: null, first: '', lines: [] }]
  for (const line of lines) {
    const tag = line.match(sections[sections.length - 1].tag === 'example' ? EXAMPLE_TAG : ANY_TAG)
    if (tag) sections.push({ tag: tag[1], first: tag[2] ?? '', lines: [] })
    else sections[sections.length - 1].lines.push(line)
  }
  /** @type {ClassGroup} */
  const group = { name: '', summary: '', description: '', example: '', classes: [] }
  /** @type {string[]} */
  const problems = []
  const [said, ...tagged] = sections
  const prose = dedent([said.lines[0]?.trim() ?? '', ...said.lines.slice(1)])
  const head = prose[0]?.trim().match(/^([^:]+?):\s*(\S.*)$/)
  if (head) {
    group.name = head[1].trim()
    group.summary = head[2].trim()
    group.description = dedent(prose.slice(1)).join('\n')
  } else problems.push(`a group's doc comment starts with no line "<Group>: <what its classes do>"${prose[0] ? ` ("${prose[0].trim()}")` : ''}`)
  const where = group.name ? `${group.name}: ` : ''
  for (const { tag, first, lines: rest } of tagged) {
    if (tag === 'example') {
      const example = dedent(first.trim() ? [first, ...rest] : rest).join('\n')
      group.example = group.example && example ? `${group.example}\n\n${example}` : group.example || example
      continue
    }
    if (tag !== 'class') {
      problems.push(`${where}@${tag} is no tag of a class group's doc comment (${TAGS.map((t) => `@${t}`).join(', ')})`)
      continue
    }
    const [, name = '', text = ''] = first.match(/^(\S*)\s*(.*)$/) ?? []
    const description = [text, ...rest].map((l) => l.trim()).filter(Boolean).join(' ')
    if (!name) problems.push(`${where}@class with no name: @class <name> <description>`)
    else if (!CLASS.test(name)) problems.push(`${where}@class ${name}: a class's name is letters, digits, - and _`)
    else if (group.classes.some((c) => c.name === name)) problems.push(`${where}@class ${name} is in the group twice`)
    else group.classes.push({ name, description })
  }
  return { group, problems }
}

/**
 * The classes a stylesheet's rules name in their selectors, but the engine's own (ar-…).
 * @param {string} css
 */
function ruleClasses(css) {
  /** @type {Set<string>} */
  const names = new Set()
  // a rule's selector list: what comes before its {, from the }, { or ; before that (no nesting)
  for (const [, list] of cssCode(css).matchAll(/([^{};]*)\{/g)) {
    if (list.trim().startsWith('@')) continue // an at-rule's prelude (@property --ar-cols)
    for (const m of list.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) if (!ENGINE.test(m[1])) names.add(m[1])
  }
  return names
}

/**
 * The groups one stylesheet documents, in the order written, and what is wrong with them.
 * @param {string} css
 * @param {string} name the stylesheet's name, which starts each problem ('' for none)
 * @returns {{ groups: ClassGroup[], problems: string[] }}
 */
function readGroups(css, name) {
  /** @type {ClassGroup[]} */
  const groups = []
  /** @type {string[]} */
  const problems = []
  const at = name ? `${name}: ` : ''
  for (const { start, end } of scanCss(css).comments) {
    const text = css.slice(start, end)
    if (!DOC_COMMENT.test(text)) continue
    if (!text.endsWith('*/')) {
      problems.push(`${at}the /** comment at line ${css.slice(0, start).split('\n').length} is not closed`)
      continue
    }
    const read = readGroup(text.slice(3, -2))
    groups.push(read.group)
    problems.push(...read.problems.map((p) => at + p))
  }
  return { groups, problems }
}

/**
 * The classes some stylesheets document, taken together: by group, in the order written (sheet
 * by sheet), and what is wrong: a group's problems, a class a rule of one names that no group of
 * any documents, and one documented that no rule of any names.
 * @param {{ name: string, css: string }[]} sheets each named as its problems say it ('' for none)
 * @returns {{ groups: ClassGroup[], problems: string[] }}
 */
export function describeSheets(sheets) {
  /** @type {ClassGroup[]} */
  const groups = []
  /** @type {string[]} */
  const problems = []
  /** @type {Set<string>} */
  const ruled = new Set()
  for (const { name, css } of sheets) {
    const read = readGroups(css, name)
    groups.push(...read.groups)
    problems.push(...read.problems)
    for (const c of ruleClasses(css)) ruled.add(c)
  }
  const documented = new Set(groups.flatMap((g) => g.classes.map((c) => c.name)))
  for (const name of ruled) if (!documented.has(name)) problems.push(`.${name} is in a rule, and in no group's @class`)
  for (const name of documented) if (!ruled.has(name)) problems.push(`@class ${name} is in no rule`)
  return { groups, problems }
}

/**
 * The classes one stylesheet documents: describeSheets, of it alone.
 * @param {string} css
 * @returns {{ groups: ClassGroup[], problems: string[] }}
 */
export const describeClasses = (css) => describeSheets([{ name: '', css }])

// the folder of the modifiers, in the stylesheets' folder: one file per modifier
export const MODIFIERS = 'modifiers'

/**
 * The library's stylesheets of classes, read from its folder of stylesheets (src/styles in the
 * package): utilities.css, then every .css file of modifiers/, by name; each named by its path
 * from that folder (utilities.css, modifiers/rule.css), as its problems say it.
 * @param {string} styles the folder's path
 * @returns {{ name: string, css: string }[]}
 */
export function readClassSheets(styles) {
  const modifiers = readdirSync(join(styles, MODIFIERS)).filter((f) => f.endsWith('.css')).sort()
  return ['utilities.css', ...modifiers.map((f) => `${MODIFIERS}/${f}`)]
    .map((name) => ({ name, css: readFileSync(join(styles, name), 'utf8') }))
}
