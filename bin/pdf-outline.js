// Bookmarks (the document outline a PDF reader shows beside the pages) added to a PDF that
// Chromium printed: arao export's (bin/export.js), from what the export page reports
// (window.__araoReady.bookmarks, src/core/exporter.ts): the deck's outline (src/core/outline.ts),
// a section's slides nested under it, every entry a slide's title that opens its first page,
// fitted whole in the window (/Fit). Sections open: their slides show. No page mode is set: the
// reader opens the file as it opens any other.
//   addOutline(pdf, bookmarks)   pdf: the file as page.pdf() gives it; bookmarks: [{ title, page,
//                                slides: [{ title, page }] }], pages 1-based → the new file: the
//                                same bytes, then an incremental update (ISO 32000-1, 7.5.6): the
//                                outline's objects, the catalog again with /Outlines, a
//                                cross-reference section for them and a trailer that points back
//                                at the file's own (/Prev). Nothing the printer wrote is rewritten.
// What it reads of the file is what Chromium (Skia) writes: a cross-reference table (not a stream),
// the catalog and the page tree as plain dictionaries, no encryption. A file it cannot read so (or
// a bookmark on a page it does not have) throws, an Error saying why, and the caller writes the PDF
// without bookmarks: never a file that is half written.
// A title is written as a PDF text string: printable ASCII as it is, anything else in UTF-16.

/** @typedef {{ title: string, page: number }} Mark */
/** @typedef {Mark & { slides?: Mark[] }} Bookmark */

const WS = /[\0\t\n\f\r ]/
const DELIMITER = /[\0\t\n\f\r ()<>[\]{}/%]/

/** @param {string} s @param {number} i  where the next token starts: past whitespace and comments */
function skip(s, i) {
  for (;;) {
    while (i < s.length && WS.test(s[i])) i++
    if (s[i] !== '%') return i
    while (i < s.length && s[i] !== '\n' && s[i] !== '\r') i++
  }
}

/** @param {string} s @param {number} i  where the regular token at i ends (a name's body, a number, a keyword) */
function word(s, i) {
  while (i < s.length && !DELIMITER.test(s[i])) i++
  return i
}

/** @param {string} s @param {number} i  where the value at i ends: a dictionary, an array, a string, a name, a reference, a number or a keyword */
function valueEnd(s, i) {
  const c = s[i]
  if (s.startsWith('<<', i)) {
    i = skip(s, i + 2)
    while (!s.startsWith('>>', i)) {
      if (i >= s.length) throw new Error('a dictionary in the file does not end')
      i = skip(s, valueEnd(s, i))
    }
    return i + 2
  }
  if (c === '[') {
    i = skip(s, i + 1)
    while (s[i] !== ']') {
      if (i >= s.length) throw new Error('an array in the file does not end')
      i = skip(s, valueEnd(s, i))
    }
    return i + 1
  }
  if (c === '<') {
    const end = s.indexOf('>', i)
    if (end < 0) throw new Error('a hex string in the file does not end')
    return end + 1
  }
  if (c === '(') {
    let depth = 0
    for (; i < s.length; i++) {
      if (s[i] === '\\') i++
      else if (s[i] === '(') depth++
      else if (s[i] === ')' && --depth === 0) return i + 1
    }
    throw new Error('a string in the file does not end')
  }
  if (c === '/') return word(s, i + 1)
  const end = word(s, i)
  if (end === i) throw new Error(`a value in the file cannot start with "${c}"`)
  // an integer followed by another and R is one value: a reference
  const ref = /^[\0\t\n\f\r ]+\d+[\0\t\n\f\r ]+R(?![^\0\t\n\f\r ()<>[\]{}/%])/.exec(s.slice(end, end + 32))
  return /^\d+$/.test(s.slice(i, end)) && ref ? end + ref[0].length : end
}

/** @param {string} s @param {number} i  the dictionary at i, its entries as written: key (with its /) → value */
function entries(s, i) {
  /** @type {Map<string, string>} */
  const map = new Map()
  if (!s.startsWith('<<', i)) throw new Error('the file has no dictionary where one was expected')
  i = skip(s, i + 2)
  while (!s.startsWith('>>', i)) {
    if (s[i] !== '/') throw new Error('a dictionary key in the file is not a name')
    const k = word(s, i + 1)
    const key = s.slice(i, k)
    const v = skip(s, k)
    const end = valueEnd(s, v)
    map.set(key, s.slice(v, end))
    i = skip(s, end)
  }
  return map
}

/** @param {string} array  an array as written, "[5 0 R 6 0 R]" → its elements as written, past comments: ["5 0 R", "6 0 R"] */
function elements(array) {
  /** @type {string[]} */
  const list = []
  let i = skip(array, 1)
  while (array[i] !== ']') {
    if (i >= array.length) throw new Error('an array in the file does not end')
    const end = valueEnd(array, i)
    list.push(array.slice(i, end))
    i = skip(array, end)
  }
  return list
}

/** @param {string | undefined} raw  a reference, "12 0 R" → [12, 0], or null */
function refOf(raw) {
  const m = /^(\d+)\s+(\d+)\s+R$/.exec(raw ?? '')
  return m ? [Number(m[1]), Number(m[2])] : null
}

/**
 * The file's objects, as its cross-reference tables say where they are (the newest section first,
 * then the older ones its trailers name, /Prev), and its newest trailer.
 * @param {string} s @returns {{ at: Map<number, { offset: number, gen: number }>, trailer: Map<string, string>, xref: number }}
 */
function crossReference(s) {
  const tail = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(s.slice(-1024))
  if (!tail) throw new Error('the file does not end with startxref and %%EOF')
  const xref = Number(tail[1])
  /** @type {Map<number, { offset: number, gen: number }>} */
  const at = new Map()
  /** @type {Map<string, string> | null} */
  let trailer = null
  const seen = new Set()
  for (let section = /** @type {number | null} */ (xref); section != null;) {
    if (seen.has(section)) throw new Error("the file's cross-reference sections loop")
    seen.add(section)
    if (!s.startsWith('xref', section)) throw new Error("the file's cross-reference is no table where startxref says (a cross-reference stream?)")
    let i = skip(s, section + 4)
    while (!s.startsWith('trailer', i)) {
      const head = /^(\d+)[ \t]+(\d+)/.exec(s.slice(i, i + 40))
      if (!head) throw new Error("the file's cross-reference table cannot be read")
      const [first, count] = [Number(head[1]), Number(head[2])]
      i = skip(s, i + head[0].length)
      for (let k = 0; k < count; k++) {
        const entry = /^(\d{10}) (\d{5}) ([nf])/.exec(s.slice(i, i + 18))
        if (!entry) throw new Error("the file's cross-reference table cannot be read")
        if (entry[3] === 'n' && !at.has(first + k)) at.set(first + k, { offset: Number(entry[1]), gen: Number(entry[2]) })
        i = skip(s, i + 18)
      }
    }
    const dict = entries(s, skip(s, i + 7))
    if (dict.has('/XRefStm')) throw new Error('the file has a cross-reference stream as well as tables')
    trailer ??= dict
    const prev = dict.get('/Prev')
    section = prev == null ? null : Number(prev)
  }
  return { at, trailer: /** @type {Map<string, string>} */ (trailer), xref }
}

/** @param {string} text  a PDF text string: printable ASCII as a literal string, anything else as UTF-16BE */
function textString(text) {
  if (/^[\x20-\x7e]*$/.test(text)) return `(${text.replace(/[\\()]/g, '\\$&')})`
  let hex = 'FEFF'
  for (let k = 0; k < text.length; k++) hex += text.charCodeAt(k).toString(16).toUpperCase().padStart(4, '0')
  return `<${hex}>`
}

/**
 * @param {Buffer} pdf @param {Bookmark[]} bookmarks
 * @returns {Buffer}
 */
export function addOutline(pdf, bookmarks) {
  const s = pdf.toString('latin1')
  const { at, trailer, xref } = crossReference(s)
  if (trailer.has('/Encrypt')) throw new Error('the file is encrypted')
  /** @param {number[] | null} ref */
  const dictOf = (ref) => {
    const where = ref && at.get(ref[0])
    if (!ref || !where) throw new Error(`the file's object ${ref?.[0]} is not in its cross-reference table`)
    const head = new RegExp(`^${ref[0]}\\s+${ref[1]}\\s+obj\\b`).exec(s.slice(where.offset, where.offset + 40))
    if (!head) throw new Error(`the file's object ${ref[0]} is not where its cross-reference table says`)
    return entries(s, skip(s, where.offset + head[0].length))
  }
  const rootRef = refOf(trailer.get('/Root'))
  const catalog = dictOf(rootRef)

  // the pages, in order: the leaves of the page tree
  /** @type {string[]} */
  const pages = []
  const visited = new Set()
  /** @param {number[] | null} ref @param {number} depth */
  const walk = (ref, depth) => {
    if (!ref || visited.has(ref[0]) || depth > 64) throw new Error("the file's page tree cannot be walked")
    visited.add(ref[0])
    const node = dictOf(ref)
    const type = node.get('/Type')
    if (type === '/Page') return void pages.push(`${ref[0]} ${ref[1]} R`)
    const kids = node.get('/Kids')
    if (type !== '/Pages' || !kids?.startsWith('[')) throw new Error(`the file's page tree has a node that is neither /Pages with /Kids nor /Page (object ${ref[0]})`)
    // its kids as the file's tokens read (a comment is no kid, nor is a reference written in one)
    for (const kid of elements(kids)) {
      const kidRef = refOf(kid)
      if (!kidRef) throw new Error(`the file's page tree has a kid that is no reference (object ${ref[0]}: ${kid.slice(0, 40)})`)
      walk(kidRef, depth + 1)
    }
  }
  walk(refOf(catalog.get('/Pages')), 0)
  /** @param {Mark} m */
  const pageOf = (m) => {
    if (!Number.isInteger(m.page) || m.page < 1 || m.page > pages.length) throw new Error(`"${m.title}" is on page ${m.page}, and the file has ${pages.length}`)
    return pages[m.page - 1]
  }

  // the outline's objects: numbered from the trailer's /Size on, the root first, then every entry
  // (a section before its slides)
  const size = Number(trailer.get('/Size'))
  if (!Number.isInteger(size) || size < 1) throw new Error("the file's trailer has no /Size")
  let next = size
  const root = next++
  const top = bookmarks.map((b) => ({ ...b, n: next++, kids: (b.slides ?? []).map((k) => ({ ...k, n: next++ })) }))
  /** @type {string[]} the new objects, in number order */
  const objects = []
  const shown = top.reduce((sum, b) => sum + 1 + b.kids.length, 0) // every entry: sections are open
  objects.push(top.length ? `<< /Type /Outlines /First ${top[0].n} 0 R /Last ${top.at(-1)?.n} 0 R /Count ${shown} >>` : '<< /Type /Outlines /Count 0 >>')
  /** @param {(Mark & { n: number })[]} list @param {number} parent */
  const items = (list, parent) => list.map((m, k) => [
    `/Title ${textString(m.title)} /Parent ${parent} 0 R`,
    k > 0 && `/Prev ${list[k - 1].n} 0 R`,
    k < list.length - 1 && `/Next ${list[k + 1].n} 0 R`,
    `/Dest [${pageOf(m)} /Fit]`,
  ])
  const tops = items(top, root)
  top.forEach((b, k) => {
    const open = b.kids.length ? [`/First ${b.kids[0].n} 0 R /Last ${b.kids.at(-1)?.n} 0 R /Count ${b.kids.length}`] : []
    objects.push(`<< ${[...tops[k], ...open].filter(Boolean).join(' ')} >>`)
    for (const kid of items(b.kids, b.n)) objects.push(`<< ${kid.filter(Boolean).join(' ')} >>`)
  })

  // the update: the catalog again, with /Outlines, then the new objects, their cross-reference
  // section (the catalog's entry, then theirs) and a trailer pointing back at the file's own
  const [catalogNumber, catalogGen] = /** @type {number[]} */ (rootRef)
  catalog.set('/Outlines', `${root} 0 R`)
  let tail = /[\r\n]$/.test(s) ? '' : '\n'
  /** @param {number} n @param {number} gen @param {string} body */
  const write = (n, gen, body) => {
    const offset = pdf.length + tail.length
    tail += `${n} ${gen} obj\n${body}\nendobj\n`
    return offset
  }
  /** @param {number} offset @param {number} gen */
  const line = (offset, gen) => `${String(offset).padStart(10, '0')} ${String(gen).padStart(5, '0')} n\r\n`
  const catalogAt = write(catalogNumber, catalogGen, `<< ${[...catalog].map(([k, v]) => `${k} ${v}`).join(' ')} >>`)
  const offsets = objects.map((body, k) => write(size + k, 0, body))
  const xrefAt = pdf.length + tail.length
  const after = new Map([...trailer].filter(([k]) => k !== '/Prev'))
  after.set('/Size', String(size + objects.length))
  after.set('/Prev', String(xref))
  tail += `xref\n${catalogNumber} 1\n${line(catalogAt, catalogGen)}${size} ${objects.length}\n${offsets.map((o) => line(o, 0)).join('')}`
  tail += `trailer\n<< ${[...after].map(([k, v]) => `${k} ${v}`).join(' ')} >>\nstartxref\n${xrefAt}\n%%EOF\n`
  return Buffer.concat([pdf, Buffer.from(tail, 'latin1')])
}
