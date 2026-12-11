// The deck's outline and the PDF bookmarks made of it, against tables of cases: which slides each
// entry of the outline holds (src/core/outline.ts: what the jump menu nests and the bookmarks
// follow), and the bookmarks bin/pdf-outline.js writes into a PDF, read back here on their own
// (every object as the file's last definition of it has it, not through the module's reader): a
// small PDF made here, its pages in a page tree of two levels whose object numbers are not in page
// order, and a catalog and an info dictionary with nested dictionaries and strings (and a comment
// in its page tree, with a reference in it, that is no page); and the files it must refuse (a
// cross-reference stream, encryption, a bookmark past the last page, a kid that is no reference,
// no end).
// Chromium's own PDFs are checked by the smoke test (npm run smoke, arao export). `npm test` runs
// it, and `npm run build` runs that first, so CI does too; it exits 1 when a case disagrees,
// listing every one that did. It imports the TypeScript module itself: Node 22.18 or newer.
//   node scripts/outline-test.mjs
import { deckOutline } from '../src/core/outline.ts'
import { addOutline } from '../bin/pdf-outline.js'

const wrong = []
let cases = 0
const check = (what, got, want) => {
  cases++
  if (JSON.stringify(got) !== JSON.stringify(want)) wrong.push(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`)
}

// ---- the outline: kinds in → top entries out, as "place" or "place[its slides]" ---------------
// c cover, s section, e end, . none
const OUTLINES = [
  ['', ''],
  ['...', '0 1 2'],
  ['c..', '0 1 2'],
  ['c.s..s.e', '0 1 2[3 4] 5[6] 7'],
  ['ss.s', '0[] 1[2] 3[]'],
  ['s..e..s.', '0[1 2] 3 4 5 6[7]'],
  ['.c.s.c.', '0 1 2 3[4] 5 6'],
  ['e', '0'],
]
const KINDS = { c: 'cover', s: 'section', e: 'end', '.': null }
for (const [kinds, want] of OUTLINES) {
  const got = deckOutline([...kinds].map((k) => ({ kind: KINDS[k] })))
    .map((e) => (e.kind === 'section' ? `${e.index}[${e.slides.join(' ')}]` : `${e.index}${e.slides.length ? '!' : ''}`)).join(' ')
  check(`deckOutline("${kinds}")`, got, want)
}

// ---- a PDF of its own ------------------------------------------------------------------------
// objects: 1 the catalog, 2 the page tree's root, 3 and 4 its nodes, 5-9 the pages (page order:
// 9 5 | 6 7 8), 10 the info dictionary
const OBJECTS = {
  1: '<< /Type /Catalog /Pages 2 0 R /MarkInfo << /Type /MarkInfo /Marked true >> /Lang (en-US) >>',
  2: '<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 5 >>',
  3: '<< /Type /Pages /Parent 2 0 R /Kids [9 0 R 5 0 R] /Count 2 >>',
  4: '<< /Type /Pages /Parent 2 0 R /Kids [6 0 R\n7 0 R 8 0 R] /Count 3 >>',
  ...Object.fromEntries([5, 6, 7, 8, 9].map((n) => [n, `<< /Type /Page /Parent ${n === 5 || n === 9 ? 3 : 4} 0 R /MediaBox [0 0 1440 810] /Resources << /ProcSet [/PDF /Text] /Font << >> >> >>`])),
  10: '<< /Creator (a (nested\\) string>>) /Producer <48656c6c6f> >>',
}
const PAGE_ORDER = [9, 5, 6, 7, 8]
// objects: numbered 1 on, none missing
function makePdf({ trailer = '', xrefStream = false, objects = OBJECTS } = {}) {
  let s = '%PDF-1.4\n%\xd3\xeb\xe9\xe1\n'
  const offsets = {}
  const size = Object.keys(objects).length + 1
  for (const [n, body] of Object.entries(objects)) {
    offsets[n] = s.length
    s += `${n} 0 obj\n${body}\nendobj\n`
  }
  const xref = s.length
  if (xrefStream) s += `${size} 0 obj\n<< /Type /XRef /Size ${size + 1} /Root 1 0 R >>\nstream\nendstream\nendobj\n`
  else {
    s += `xref\n0 ${size}\n0000000000 65535 f \n${Object.values(offsets).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`
    s += `trailer\n<</Size ${size}\n/Root 1 0 R\n/Info 10 0 R${trailer}>>\n`
  }
  return Buffer.from(`${s}startxref\n${xref}\n%%EOF`, 'latin1')
}

// the file read back: every object as its last definition has it, the last trailer, and the
// update's cross-reference entries ([number, offset, generation])
function readBack(buf) {
  const s = buf.toString('latin1')
  const objects = {}
  for (const [, n, , body] of s.matchAll(/(\d+) (\d+) obj\n([\s\S]*?)\nendobj/g)) objects[n] = body
  const trailer = [...s.matchAll(/trailer\s*(<<[\s\S]*?>>)\s*startxref\s+(\d+)/g)].at(-1)
  const xref = s.slice(Number(trailer[2]))
  const entries = []
  for (const [, first, count, lines] of xref.matchAll(/(\d+) (\d+)\r?\n((?:\d{10} \d{5} n\r\n)+)/g))
    lines.trim().split(/\r\n/).forEach((l, k) => entries.push([Number(first) + k, Number(l.slice(0, 10)), Number(l.slice(11, 16))]))
  return { s, objects, trailer: trailer[1], entries }
}
const num = (body, key) => Number(new RegExp(`${key} (\\d+) 0 R`).exec(body)?.[1] ?? NaN)
// a text string as written: (literal), with its escapes, or <FEFF…> in UTF-16BE
function text(body) {
  const lit = /\/Title \(((?:\\.|[^\\)])*)\)/.exec(body)
  if (lit) return lit[1].replace(/\\(.)/g, '$1')
  const hex = /\/Title <FEFF([0-9A-F]*)>/.exec(body)
  return hex ? String.fromCharCode(...hex[1].match(/.{4}/g).map((h) => parseInt(h, 16))) : null
}
// the outline below an item: [{ title, page, count, kids }], checking each item's links on the way
function items(objects, parent, problems) {
  const out = []
  let prev = null
  const first = num(objects[parent], '/First')
  const last = num(objects[parent], '/Last')
  for (let n = first; !Number.isNaN(n); n = num(objects[n], '/Next')) {
    const body = objects[n]
    if (!body) return problems.push(`object ${n} is not in the file`), out
    if (num(body, '/Parent') !== parent) problems.push(`item ${n}'s /Parent is not ${parent}`)
    if (prev != null ? num(body, '/Prev') !== prev : /\/Prev /.test(body)) problems.push(`item ${n}'s /Prev is not ${prev ?? 'absent'}`)
    const dest = /\/Dest \[(\d+) 0 R \/Fit\]/.exec(body)
    const kids = /\/First /.test(body) ? items(objects, n, problems) : []
    const count = /\/Count (-?\d+)/.exec(body)?.[1]
    if ((count == null ? 0 : Number(count)) !== kids.length) problems.push(`item ${n}'s /Count is ${count}, for ${kids.length} items under it`)
    out.push({ title: text(body), page: dest ? PAGE_ORDER.indexOf(Number(dest[1])) + 1 : null, kids })
    prev = n
    if (out.length > 100) return problems.push('the items loop'), out
  }
  if (out.length && prev !== last) problems.push(`item ${parent}'s /Last is ${last}, not ${prev}`)
  return out
}

const MARKS = [
  { title: 'Cover', page: 1 },
  { title: 'Part one (the start) \\ back', page: 2, slides: [{ title: 'A slide', page: 3 }, { title: 'Ünïcode — 日本 😀', page: 4 }] },
  { title: 'Part two', page: 5, slides: [] },
]
const WANT = [
  { title: 'Cover', page: 1, kids: [] },
  { title: 'Part one (the start) \\ back', page: 2, kids: [{ title: 'A slide', page: 3, kids: [] }, { title: 'Ünïcode — 日本 😀', page: 4, kids: [] }] },
  { title: 'Part two', page: 5, kids: [] },
]
{
  const before = makePdf({ trailer: '\n/ID [<0a0b> <0a0b>]' })
  const after = addOutline(before, MARKS)
  const { s, objects, trailer, entries } = readBack(after)
  const problems = []
  if (!after.subarray(0, before.length).equals(before)) problems.push('the printed bytes changed')
  if (!/^\s*$/.test(s.slice(s.lastIndexOf('%%EOF') + 5))) problems.push('it does not end with %%EOF')
  // the trailer: the same root, info and id, the new size, and the file's own cross-reference
  const oldXref = /startxref\n(\d+)/.exec(before.toString('latin1'))[1]
  for (const part of ['/Root 1 0 R', '/Info 10 0 R', '/ID [<0a0b> <0a0b>]', `/Prev ${oldXref}`, `/Size ${11 + 1 + 5}`])
    if (!trailer.includes(part)) problems.push(`its trailer ${trailer} has no ${part}`)
  // every entry of the update's cross-reference section at its object
  for (const [n, offset, gen] of entries) if (!s.startsWith(`${n} ${gen} obj`, offset)) problems.push(`the cross-reference puts object ${n} at ${offset}, where it is not`)
  check('the update\'s cross-reference entries', entries.map(([n]) => n), [1, 11, 12, 13, 14, 15, 16])
  // the catalog again, all of it, with /Outlines; the outline's root and its items
  const catalog = objects[1]
  for (const part of ['/Type /Catalog', '/Pages 2 0 R', '/MarkInfo << /Type /MarkInfo /Marked true >>', '/Lang (en-US)'])
    if (!catalog.includes(part)) problems.push(`the catalog ${catalog} lost ${part}`)
  const root = num(catalog, '/Outlines')
  if (!/\/Type \/Outlines/.test(objects[root] ?? '')) problems.push(`the catalog's /Outlines (${root}) is no outline`)
  else {
    const tree = items(objects, root, problems)
    check('the bookmarks read back', tree, WANT)
    check('the outline\'s /Count', Number(/\/Count (\d+)/.exec(objects[root])?.[1]), 5)
  }
  for (const p of problems) wrong.push(`addOutline: ${p}`)
  cases++
}

// written over a file that has an outline already, in an update of its own (the second one reads
// the first one's cross-reference and trailer): the new outline replaces it
try {
  const once = addOutline(makePdf(), [{ title: 'First', page: 1 }])
  const twice = readBack(addOutline(once, [{ title: 'Second', page: 2 }]))
  const tree = items(twice.objects, num(twice.objects[1], '/Outlines'), [])
  check('bookmarks written twice', tree.map((t) => `${t.title}:${t.page}`), ['Second:2'])
  check('a catalog with /Outlines twice', (twice.objects[1].match(/\/Outlines/g) ?? []).length, 1)
} catch (e) {
  check('bookmarks written twice', e.message, 'no error')
}

// a comment in the page tree is no kid, though a reference be written in it: here, object 11,
// a page the tree leaves out (read as a kid, it would be page 4, and every later page one on)
const COMMENTED = {
  ...OBJECTS,
  4: '<< /Type /Pages /Parent 2 0 R /Kids [6 0 R % 11 0 R, left out\n7 0 R 8 0 R] /Count 3 >>',
  11: '<< /Type /Page /Parent 4 0 R /MediaBox [0 0 1440 810] >>',
}
try {
  const { objects } = readBack(addOutline(makePdf({ objects: COMMENTED }), [{ title: 'Fourth', page: 4 }, { title: 'Fifth', page: 5 }]))
  const tree = items(objects, num(objects[1], '/Outlines'), [])
  check('a comment in /Kids: the pages its bookmarks open', tree.map((t) => `${t.title}:${t.page}`), ['Fourth:4', 'Fifth:5'])
} catch (e) {
  check('a comment in /Kids', e.message, 'no error')
}

// what it refuses, saying why
const REFUSED = [
  ['a cross-reference stream', () => addOutline(makePdf({ xrefStream: true }), MARKS), /cross-reference stream/],
  ['an encrypted file', () => addOutline(makePdf({ trailer: '\n/Encrypt 12 0 R' }), MARKS), /encrypted/],
  ['a bookmark past the last page', () => addOutline(makePdf(), [{ title: 'Late', page: 6 }]), /"Late" is on page 6, and the file has 5/],
  ['a page tree with a kid that is no reference', () => addOutline(makePdf({ objects: { ...OBJECTS, 4: '<< /Type /Pages /Parent 2 0 R /Kids [6 0 R (7 0 R) 8 0 R] /Count 3 >>' } }), MARKS), /a kid that is no reference \(object 4: \(7 0 R\)\)/],
  ['a file cut short', () => addOutline(makePdf().subarray(0, 300), MARKS), /startxref/],
]
for (const [what, run, said] of REFUSED) {
  let message = null
  try {
    run()
  } catch (e) {
    message = e.message
  }
  check(`${what}: refused, saying why`, message != null && said.test(message), true)
}

if (wrong.length) {
  console.error(`outline: ${wrong.length} of ${cases} cases wrong:\n  ${wrong.join('\n  ')}`)
  process.exit(1)
}
console.log(`outline: ${cases} cases right`)
