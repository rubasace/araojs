// arao export: PDFs of a project's decks, run in a slides project (the current directory):
//   arao export [--deck framework] [--theme dark] [--per-slide] [--notes] [--out exports/] [--strict] [--strict-layout]
//   (npm run export -- …, when the project's "export" script is "arao export")
// Run by bin/arao.js: its options are what follows the command.
// Without --deck it exports every deck of the project, one PDF each, one after the other; with
// --deck, that one. Builds the project once into a temporary folder (vite build, with the
// project's own Vite config), serves it on a free local port (vite preview, under the project's
// base), and opens each deck at its path in export mode (/<deck>?export, src/core/exporter.ts) in
// one headless Chromium and prints it: one page
// per step of every slide (or, --per-slide, one page per slide, each slide as it stands at its
// last step), every page the canvas size (1920x1080 px, which a PDF measures as 1440x810 pt),
// text as text. Needs no dev server running.
// Each PDF gets bookmarks by section (bin/pdf-outline.js, from what the page reports: a slide of
// kind section with its slides nested under it, every other slide at the top, each opening its
// slide's first page); a PDF they cannot be written into is written without them, with a warning.
// Each PDF is checked (one page per page of the deck, and of the deck asked for: the page says
// which deck it printed) and put in place only once complete: an export that fails or is stopped
// leaves no half file, and an earlier PDF at its place as it was. --url is the site's base: one
// that ends in a deck's name (a deck's own URL, /renovate, or a base named like a deck) gets a
// warning naming the base it may have meant, and the export goes on (the deck each page reports
// keeps a deck's URL from printing it under another deck's name).
// A build error stops the run. A deck that fails once the site is up (it does not render, throws
// before its pages are ready, crashes its page, cannot be printed or written) is reported and
// does not stop the others; the exit code is 1 if any failed. Two decks of one run never write the
// same file: the second one fails instead (deck names that differ only in case, or a deck named
// like another's themed file: Alpha in dark and alpha-dark in its first theme).
// --theme with several decks: the decks that list that theme are printed in it, the others in
// their first theme, after them (their summary line says so, and their file name has no theme);
// a theme no deck lists is an error, and nothing is written. With --deck, a theme the deck does
// not list is an error.
// Every page is measured as it is printed (src/core/overflow.ts, Slide(fit) settled first): the
// slides whose content does not fit are listed at the end of the run, after the total, each with
// what overflows and by how many px (said by the page), and how to fix it. A warning: the exit
// code stays 0 unless --strict, which makes it 1 (the PDFs are written all the same).
// The layout lint too (src/core/lint.ts: what fits but wraps, nearly wraps or misaligns without
// being meant to): its slides are listed after those that do not fit, each with what was found;
// then the modifier lint's (a modifier's class where it draws nothing, a keyword token set to a
// word it does not take), each with what to do, and the picture lint's (a picture that says
// nothing about who it is); then the QR lint's (a QR code a camera may not read), each with the
// token to change. A warning as well, which --strict leaves alone: --strict-layout makes any of
// them exit 1.
// Stopped (Ctrl-C, SIGTERM, SIGHUP), it closes the browser and the server and removes its
// temporary build.
//
// Chromium is the one Playwright downloads for its version of playwright-core:
//   npx playwright-core install chromium
// or any Chrome/Chromium already installed, named by ARAO_CHROMIUM=/path/to/chrome.
import { access, mkdir, mkdtemp, rename, stat, writeFile } from 'node:fs/promises'
import { constants, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { addOutline } from './pdf-outline.js'
import { projectPlugin } from './project.js'

/**
 * What the export page reports (src/core/exporter.ts, ExportView.vue): window.__araoReady.
 * overflow: the pages whose slide does not fit, said by the page (src/core/overflow.ts).
 * @typedef {{ kind: 'usual' | 'floor' | 'stuck' | 'placed' | 'ornament', text: string }} Fix
 * @typedef {{ slide: number, step: number, steps: number, title: string, what: string, fixes: Fix[] }} OverflowPage
 * layout: the pages where the layout lint finds something, said by the page (src/core/lint.ts);
 * modifiers: those where the modifier lint does, the same way; pictures: those where the picture
 * lint does (a picture that says nothing about who it is); qr: those where the QR lint does.
 * @typedef {{ slide: number, step: number, steps: number, title: string, what: string, kinds: string[] }} LayoutPage
 * bookmarks: the PDF's outline (src/core/outline.ts), its top entries, a section's slides nested.
 * @typedef {import('./pdf-outline.js').Bookmark} Bookmark
 * @typedef {{ deck?: string | null, error?: string, code?: string, themes?: string[], theme?: string,
 *   pages: number, slides: number, steps: number, width: number, height: number,
 *   missing: string[], stalled?: string[], overflow?: OverflowPage[], layout?: LayoutPage[], modifiers?: LayoutPage[], pictures?: LayoutPage[], qr?: LayoutPage[],
 *   bookmarks?: Bookmark[] }} Ready
 */

const HELP = `Usage: arao export [options]     (in a project: npm run export -- [options])

  --deck <name>   just this deck of the project's decks folder (default: every deck, one PDF each)
  --theme <name>  one of the deck's themes (default: its first); with several decks, only the
                  decks that list it are printed in it, the others in their first theme (a
                  theme no deck lists is an error)
  --per-slide     one page per slide, each at its last step, instead of one per step
  --notes         after each slide with speaker notes, a page with its notes
  --out <path>    where to write it (default: exports/<deck>[-<theme>][-slides][-notes].pdf);
                  a folder (one that exists, or a path ending in /) gets that default name in it.
                  With several decks it is always a folder: a path ending in .pdf is an error
  --url <url>     print from a server already running instead of building the site: the
                  site's URL, its base (npm run dev: http://127.0.0.1:5173/; under a base,
                  http://127.0.0.1:5173/talks/), not a deck's; each deck opens at <url><deck>
  --strict        exit with 1 when a slide's content does not fit it (the PDFs are written all
                  the same); without it the overflow is a warning
  --strict-layout exit with 1 when the layout lint, the modifier lint, the picture lint or the
                  QR lint finds
                  something (below); without it, and with --strict alone, those are warnings
  -h, --help      this help

Run it in the slides project: its folder is the current directory, its decks folder the one its
Vite config gives the arao() plugin (src/decks by default).
Every step is a page by default. With --per-slide a slide's page shows it at its last step:
everything revealed, the last highlight of its snippets; what only shows at an earlier step
(v-step.only) is not on it.
Every PDF has bookmarks by section: one per Slide(kind="section"), its slides nested under it,
one at the top per slide in no section (the cover, the end, before the first section), each its
slide's title, opening its first page.
Prints one line per PDF and, with several decks, a total. A build error stops the run; a deck
that fails after it is reported and the others go on; exits with 1 if any deck failed.
Every page is checked for content that does not fit its slide (cut off at the bottom, under the
footer, too wide): the slides that overflow are listed at the end, each with what overflows and
by how much, and how to fix it; a warning (exit 0), unless --strict.
Then the layout lint: what fits but wraps (a title on 3 lines, an element marked data-ar-nowrap
on 2), fills its line so tightly that another font or engine may wrap it, or does not line up
with its neighbours (cards stretched side by side, one shorter): listed after it, each slide with
what was found; a warning (exit 0), unless --strict-layout. Fix it, or mark what is meant
data-ar-wrap-ok. Then the modifier lint: a modifier's class where it draws nothing (a rule on what
is no surface, a rule's or a highlight's colour with no rule or highlight), or a keyword token
set to a word it does not take (--ar-quote-mark-place: middle), each slide with what to do; a
warning (exit 0), unless --strict-layout. Then the picture lint: a picture that says
nothing about who it is (an Avatar with no name and no alt), each slide with what to do; a
warning (exit 0), unless --strict-layout. Then the QR lint: a QR code a camera may not read (too
little contrast, a quiet zone under 4 modules, modules too small on the canvas, a logo past what
its error correction mends), each slide with the token to change; a warning (exit 0), unless
--strict-layout.
Chromium: npx playwright-core install chromium, or ARAO_CHROMIUM=/path/to/chrome.`

const root = process.cwd()
// an error of the export itself (its message is all there is to say), not a bug of this script
class ExportError extends Error {}
/** @param {string} msg @returns {never} */
const fail = (msg) => {
  throw new ExportError(msg)
}
/** @param {number} ms */
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
/** @param {string} msg @returns {never} */
const usage = (msg) => {
  console.error(`export: ${msg}\n\n${HELP}`)
  process.exit(1)
}

/** @type {{ deck?: string, theme?: string, 'per-slide': boolean, notes: boolean, out?: string, url?: string, strict: boolean, 'strict-layout': boolean, help: boolean }} */
let args
try {
  args = parseArgs({
    args: process.argv.slice(3),
    options: {
      deck: { type: 'string' },
      theme: { type: 'string' },
      'per-slide': { type: 'boolean', default: false },
      notes: { type: 'boolean', default: false },
      out: { type: 'string' },
      url: { type: 'string' },
      strict: { type: 'boolean', default: false },
      'strict-layout': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  }).values
} catch (e) {
  usage(/** @type {Error} */ (e).message)
}
if (args.help) {
  console.log(HELP)
  process.exit(0)
}
if (args.url != null && !URL.canParse(args.url)) usage(`--url ${args.url} is not a URL (http://127.0.0.1:5173/)`)
const perSlide = args['per-slide']

// The project's Vite, the one its config is written for (a peer dependency of this package).
// Its config says where the decks are: the arao() plugin's decks folder (project.js).
const { build, preview } = await import('vite')
const plugin = await projectPlugin('export', root)
const decksDir = plugin.folders().decks
const decksWhere = relative(root, decksDir) || decksDir
// the decks as the app has them (the plugin's); the app lists the decks on a name it does not
// know: check the name here, before the build
const all = plugin.decks()
if (!all.length) {
  console.error(`export: no decks in ${decksWhere} (each .vue file directly in it is a deck)`)
  process.exit(1)
}
let decks = all
if (args.deck != null) {
  const wanted = args.deck.toLowerCase()
  decks = all.filter((d) => d.toLowerCase() === wanted).slice(0, 1)
  if (!decks.length) {
    console.error(`export: no deck "${args.deck}" in ${decksWhere} (there are: ${all.join(', ')})`)
    process.exit(1)
  }
}
const several = decks.length > 1
// --url is where / lists the decks: a path that ends in a deck's name is most likely that deck's
// URL, or else a base named like the deck (/talks/ and a deck talks). A warning, with the base it
// would mean, and on: a deck's URL opens that deck under every other deck's name, which the page's
// report of the deck it printed then refuses, writing nothing (render, below).
if (args.url != null) {
  const u = new URL(args.url)
  const segments = u.pathname.split('/').filter(Boolean)
  let last = segments.at(-1) ?? ''
  try {
    last = decodeURIComponent(last)
  } catch {}
  const named = all.find((d) => d.toLowerCase() === last.trim().toLowerCase())
  if (named) {
    const meant = new URL(`/${segments.slice(0, -1).map((s) => `${s}/`).join('')}`, u.origin).href
    console.warn(`export: --url ${args.url} ends in the name of the deck "${named}". If it is that deck's own URL, give the site's base instead, --url ${meant} (each deck opens at <url><deck>); if the site's base is named like the deck, nothing to do. Going on: a page that prints another deck than the one asked for writes nothing.`)
  }
}
// a deck's path is case-insensitive, and so are the file names: such decks open as one, and only
// the first gets its file
/** @type {Map<string, string[]>} */
const byName = new Map()
for (const d of decks) byName.set(d.toLowerCase(), [...(byName.get(d.toLowerCase()) ?? []), d])
const sameName = [...byName.values()].filter((g) => g.length > 1)
if (sameName.length)
  console.warn(`export: deck names that differ only in case open as the same deck and go to the same file: only the first of each is exported, the others fail: ${sameName.map((g) => g.join(' and ')).join('; ')}`)

// where each PDF goes: --out a file (one deck only) or a folder, or exports/ by default
/** @param {string} p */
const isDir = async (p) => (await stat(p).catch(() => null))?.isDirectory() ?? false
/** @param {string} deck @param {string | undefined} theme */
const fileName = (deck, theme) => `${[deck.toLowerCase(), theme, perSlide && 'slides', args.notes && 'notes'].filter(Boolean).join('-')}.pdf`
let outDir = join(root, 'exports') // a folder the PDFs go in by their default name
/** @type {string | null} */
let outFile = null // or the one file --out names
if (args.out) {
  const out = resolve(args.out)
  if (/[\\/]$/.test(args.out) || (await isDir(out))) outDir = out
  else if (several && /\.pdf$/i.test(args.out))
    usage(`--out ${args.out} is one file, and there are ${decks.length} decks to export: give a folder (--out ${args.out.replace(/\.pdf$/i, '')}/), or one deck with --deck`)
  else if (several) outDir = out
  else outFile = out
}
/** @param {string} p */
const show = (p) => relative(process.cwd(), p) || p
// a place it cannot be written to fails now, not after the whole render
try {
  if (outFile && (await isDir(outFile))) throw new Error('there is a folder of that name')
  const dir = outFile ? dirname(outFile) : outDir
  await mkdir(dir, { recursive: true })
  await access(dir, constants.W_OK)
} catch (e) {
  console.error(`export: cannot write ${show(outFile ?? outDir)}: ${/** @type {Error} */ (e).message}`)
  process.exit(1)
}

// the deck's URL on the site at site (its base, ending in /): its path, export mode, per step
// unless --per-slide
/** @param {string} site @param {string} deck @param {string | undefined} theme */
const urlOf = (site, deck, theme) => {
  const flags = [theme && `theme=${encodeURIComponent(theme)}`, 'export', perSlide && 'per-slide', args.notes && 'notes'].filter(Boolean)
  return new URL(`${encodeURIComponent(deck.toLowerCase())}?${flags.join('&')}`, site).href
}
// a site's URL as its base: no query or hash, a path ending in /
/** @param {string} url */
const siteOf = (url) => {
  const u = new URL(url)
  u.search = ''
  u.hash = ''
  if (!u.pathname.endsWith('/')) u.pathname += '/'
  return u.href
}

// ---- what has to go, however the export ends ------------------------------------------
/** @type {string | null} */
let tmp = null // the site's build
/** @type {string | null} */
let partial = null // the PDF being written, until it is complete and in place
/** @type {import('vite').PreviewServer | null} */
let server = null
/** @type {import('playwright-core').Browser | null} */
let browser = null
// synchronous, so that it also runs on process.exit
function removeTemp() {
  for (const p of [tmp, partial]) {
    try {
      if (p) rmSync(p, { recursive: true, force: true })
    } catch {}
  }
}
// each part on its own: one that fails does not keep the others from going
async function cleanup() {
  try {
    await browser?.close()
  } catch {}
  try {
    await server?.close()
  } catch {}
  removeTemp()
}
process.on('exit', removeTemp)
let stopping = false
for (const [signal, code] of /** @type {[NodeJS.Signals, number][]} */ ([['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]])) {
  process.on(signal, () => {
    if (stopping) process.exit(code) // a second one: now (the exit handler still cleans up)
    stopping = true
    console.error(`\nexport: ${signal}, stopping`)
    Promise.race([cleanup(), pause(3000)]).finally(() => process.exit(code))
  })
}

// what a failed wait of Playwright means: the page crashed, the time ran out, or what it says
const CRASHED = 'the page crashed (its renderer died: out of memory?)'
/** @param {any} e what a promise rejected with: anything @param {string} timedOut */
const why = (e, timedOut) => (/crash/i.test(e?.message ?? '') ? CRASHED : e?.name === 'TimeoutError' ? timedOut : String(e?.message ?? e).split('\n')[0])

let unnamed = false // said once: a page that does not name the deck it printed
// renders one deck of the site at base in a page of its own; resolves to what the deck reported,
// and the PDF (none when the deck reported an error). Until the deck is ready, an error the page
// throws fails it at once, and so does a crash, at any point.
/**
 * @param {string} base @param {string} deck @param {string | undefined} theme
 * @returns {Promise<{ ready: Ready, pdf?: Buffer }>}
 */
async function render(base, deck, theme) {
  const url = urlOf(base, deck, theme)
  const page = await /** @type {import('playwright-core').Browser} */ (browser).newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  /** @type {Ready | null} */
  let ready = null
  /** @type {(e: Error) => void} */
  let stop = () => {}
  /** @type {Promise<never>} */
  const trouble = new Promise((_, ko) => { stop = ko })
  trouble.catch(() => {})
  /** @template T @param {Promise<T>} p @returns {Promise<T>} */
  const guard = (p) => Promise.race([p, trouble])
  try {
    page.on('crash', () => stop(new ExportError(CRASHED)))
    // the page's own complaints, as they come (pictures that did not load, a slide still busy…)
    page.on('pageerror', (e) => {
      console.warn(`  page error: ${e.message}`)
      if (!ready) stop(new ExportError(`the deck threw before its pages were ready: ${e.message.split('\n')[0]}`))
    })
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && console.warn(`  page ${m.type()}: ${m.text()}`))
    // not until "load": a picture that never answers would hold it; the deck says when it is ready
    await guard(page.goto(url, { waitUntil: 'domcontentloaded' }).catch((e) => fail(`cannot open ${url}: ${why(e, 'no answer in time')}`)))
    // a deck that does not even mount fails here, not after the long wait; so does a page that
    // shows the list of decks (the URL names no deck), whose covers are slides too
    const drawn = await guard(page.waitForSelector('.ar-export .ar-slide, .ar-decks', { state: 'attached', timeout: 60_000 })
      .catch((e) => fail(`the deck did not render at ${url}: ${why(e, 'no slide in 60 s')}`)))
    if (await drawn.evaluate((el) => !!el.closest('.ar-decks')))
      fail(`${url} shows the list of decks, not ${deck}: the site does not open its decks at <base><deck>${args.url ? ' (is --url the site\'s base?)' : ''}`)
    /** @type {Ready} */
    const got = await guard(page.waitForFunction(() => /** @type {Window & { __araoReady?: Ready }} */ (window).__araoReady, null, { timeout: 10 * 60_000, polling: 200 })
      .then((h) => /** @type {Promise<Ready>} */ (h.jsonValue()), (e) => fail(why(e, 'the deck did not finish its pages in 10 minutes'))))
    ready = got
    // the deck printed is the one asked for, or nothing is written
    if (typeof got.deck === 'string' && got.deck.toLowerCase() !== deck.toLowerCase())
      fail(`${url} printed the deck "${got.deck}", not ${deck}: nothing written${args.url ? ` (is --url ${args.url} the site's base?)` : ''}`)
    if (typeof got.deck !== 'string' && !unnamed) {
      unnamed = true
      console.warn('  the page does not say which deck it printed (an app of its own, not createDeckApp?): not checked against the deck asked for')
    }
    if (got.error) return { ready: got }
    // whatever else is still on its way, for a moment (not when something is known not to come)
    if (!got.stalled?.length) await guard(page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {}))
    const pdf = await guard(page.pdf({
      width: `${got.width}px`,
      height: `${got.height}px`,
      printBackground: true,
      preferCSSPageSize: true,
    }).catch((e) => fail(`cannot print the PDF: ${why(e, 'no PDF in time')}`)))
    return { ready: got, pdf }
  } finally {
    await page.close().catch(() => {})
  }
}

// the files written in this run, by path: the deck each one is of
/** @type {Map<string, string>} */
const written = new Map()
/** @param {string} out @param {string} deck */
const claim = (out, deck) => {
  const other = written.get(out)
  if (other != null && other !== deck)
    fail(`${show(out)} is ${other}'s, written in this run: not overwritten (${other} and ${deck} resolve to the same file)`)
}

// exports one deck, in theme (or, fallback, in its first theme); resolves to its page count, or,
// when the deck does not list the theme and there are several decks, to { notListed: its themes }
/**
 * @param {string} base @param {string} deck @param {{ theme?: string, fallback?: boolean }} [options]
 * @returns {Promise<{ pages: number, notListed?: undefined } | { notListed: string[], pages?: undefined }>}
 */
async function exportDeck(base, deck, { theme, fallback = false } = {}) {
  console.log(`Rendering ${deck}${theme ? ` (${theme})` : ''}, one page per ${perSlide ? 'slide' : 'step'}${args.notes ? ', with notes' : ''}…`)
  const out = outFile ?? join(outDir, fileName(deck, theme))
  const where = show(out)
  claim(out, deck) // before the render, not after it
  const { ready, pdf } = await render(base, deck, theme)
  if (ready.code === 'theme-not-listed' && several && !fallback) return { notListed: ready.themes ?? [] }
  if (ready.error || !pdf) fail(ready.error ?? 'no PDF')
  const stalled = ready.stalled ?? []

  // the PDF has as many pages as the book, or a page did not fit the paper
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length
  if (!pages) console.warn(`  the PDF's pages are not readable as plain text: not checked against the deck's ${ready.pages}`)
  else if (pages !== ready.pages) fail(`the PDF came out with ${pages} pages, the deck made ${ready.pages}: ${where} not written`)
  // its bookmarks, written into the file (bin/pdf-outline.js); a file they cannot be written into,
  // or a page that reports none, is written without them, with a warning
  let file = pdf
  /** @param {string} why */
  const noBookmarks = (why) => console.warn(`  no bookmarks (${why}): the PDF is written without them`)
  if (!ready.bookmarks?.length) noBookmarks('the export page reported none')
  else {
    try {
      file = addOutline(pdf, ready.bookmarks)
    } catch (e) {
      noBookmarks(/** @type {Error} */ (e).message)
    }
  }
  if (await isDir(out)) fail(`cannot write ${where}: there is a folder of that name`)
  claim(out, deck)
  // next to its place first, then moved in whole
  partial = `${out}.tmp`
  try {
    await writeFile(partial, file)
    await rename(partial, out)
  } catch (e) {
    try {
      rmSync(partial, { force: true })
    } catch {}
    fail(`cannot write ${where}: ${/** @type {Error} */ (e).message}`)
  } finally {
    partial = null
  }
  written.set(out, deck)

  if (ready.overflow?.length) overflowing.push({ deck, pages: ready.overflow })
  if (ready.layout?.length) linted.push({ deck, pages: ready.layout })
  if (ready.modifiers?.length) modded.push({ deck, pages: ready.modifiers })
  if (ready.pictures?.length) pictured.push({ deck, pages: ready.pictures })
  if (ready.qr?.length) coded.push({ deck, pages: ready.qr })
  if (ready.missing.length) console.warn(`  ${ready.missing.length} pictures missing, printed as placeholders: ${ready.missing.join(', ')}`)
  if (stalled.length) console.warn(`  ${stalled.length} still loading when printed (no answer in time), printed as they stood: ${stalled.join(', ')}`)
  const said = fallback ? ` (it does not list ${args.theme}: its first theme)` : ''
  console.log(`${where}: ${pages || ready.pages} pages (${ready.slides} slides, ${ready.steps} steps), ${ready.width}x${ready.height} px, theme ${ready.theme}${said}`)
  return { pages: pages || ready.pages }
}

/** @type {[string, string][]} */
const failed = [] // [deck, message]
let total = 0
/** @type {{ deck: string, pages: OverflowPage[] }[]} */
const overflowing = [] // the decks written whose pages do not all fit, in the order written
/** @type {{ deck: string, pages: LayoutPage[] }[]} */
const linted = [] // the decks written with pages the layout lint finds something on
/** @type {{ deck: string, pages: LayoutPage[] }[]} */
const modded = [] // the decks written with pages the modifier lint finds something on
/** @type {{ deck: string, pages: LayoutPage[] }[]} */
const pictured = [] // the decks written with pages the picture lint finds something on
/** @type {{ deck: string, pages: LayoutPage[] }[]} */
const coded = [] // the decks written with pages the QR lint finds something on

// The slides that do not fit, after everything else: one line per slide (its steps that overflow
// alike put together: steps 2-4 of 5), what overflows as the page said it, and how to fix it, by
// the fix's kind (the page's): the usual one (Slide(fit), the scale, fewer blocks) once at the end,
// any other (fit at its floor, fit that cannot shrink it, content placed past the top or the left)
// on its slide's line. Returns how many slides.
function reportOverflow() {
  /** @type {{ head: string, steps: number, from: number, to: number, what: string, fixes: Fix[] }[]} */
  const lines = []
  /** @param {Fix[]} fixes */
  const key = (fixes) => fixes.map((f) => f.kind).join()
  for (const { deck, pages } of overflowing) {
    for (const p of pages) {
      const head = `${deck}, slide ${p.slide}${p.title ? ` "${p.title}"` : ''}`
      const last = lines.at(-1)
      // the next step of the last line's slide, overflowing alike: that line, one step longer
      if (last && last.head === head && last.what === p.what && key(last.fixes) === key(p.fixes) && last.to === p.step - 1) last.to = p.step
      else lines.push({ head, steps: p.steps, from: p.step, to: p.step, what: p.what, fixes: p.fixes })
    }
  }
  if (!lines.length) return 0
  /** @param {typeof lines[number]} l */
  const where = (l) => (l.steps <= 1 ? l.head : `${l.head}, ${l.from === l.to ? `step ${l.from}` : `steps ${l.from}-${l.to}`} of ${l.steps}`)
  /** @param {string} s */
  const cap = (s) => `${s[0].toUpperCase()}${s.slice(1)}`
  const slides = new Set(lines.map((l) => l.head)).size
  // the usual fix (Slide(fit), the scale, fewer blocks) said once, at the end; any other on its line
  const usual = lines.flatMap((l) => l.fixes).find((f) => f.kind === 'usual')
  console.warn(`\n${slides} ${slides === 1 ? 'slide does' : 'slides do'} not fit (${args.strict ? '--strict: exit 1' : 'a warning: --strict makes it an error'}):`)
  for (const l of lines) console.warn(`  ${where(l)}: ${l.what}${l.fixes.filter((f) => f.kind !== 'usual').map((f) => `. ${cap(f.text)}`).join('')}`)
  if (usual) console.warn(`  ${cap(usual.text)}.`)
  return slides
}
// The slides where the layout lint finds something, after those that do not fit, then those where
// the modifier lint does, then those where the picture lint does: one line per slide (its steps
// found alike put together, as above), what was found as the page said it, and, for the layout
// lint, what to do once at the end (a modifier's or a picture's finding says its own). Returns how
// many slides.
/**
 * @param {{ deck: string, pages: LayoutPage[] }[]} found
 * @param {string} said what they are: layout warnings, modifier warnings, picture warnings
 * @param {string | null} fix
 */
function reportLint(found, said, fix) {
  /** @type {{ head: string, steps: number, from: number, to: number, what: string }[]} */
  const lines = []
  for (const { deck, pages } of found) {
    for (const p of pages) {
      const head = `${deck}, slide ${p.slide}${p.title ? ` "${p.title}"` : ''}`
      const last = lines.at(-1)
      if (last && last.head === head && last.what === p.what && last.to === p.step - 1) last.to = p.step
      else lines.push({ head, steps: p.steps, from: p.step, to: p.step, what: p.what })
    }
  }
  if (!lines.length) return 0
  const slides = new Set(lines.map((l) => l.head)).size
  console.warn(`\n${slides} ${slides === 1 ? 'slide has' : 'slides have'} ${said} (${args['strict-layout'] ? '--strict-layout: exit 1' : 'a warning: --strict-layout makes it an error'}):`)
  for (const l of lines) console.warn(`  ${l.steps <= 1 ? l.head : `${l.head}, ${l.from === l.to ? `step ${l.from}` : `steps ${l.from}-${l.to}`} of ${l.steps}`}: ${l.what}`)
  if (fix) console.warn(`  ${fix}`)
  return slides
}
try {
  // first the browser: without one, there is no point in building
  const { chromium } = await import('playwright-core')
  try {
    browser = await chromium.launch({
      executablePath: process.env.ARAO_CHROMIUM || undefined,
      // the signals are this script's: it closes the browser itself, along with the rest
      handleSIGINT: false,
      handleSIGTERM: false,
      handleSIGHUP: false,
    })
  } catch (e) {
    // the browser's own stderr says why it did not start; Playwright's first line rarely does
    const message = /** @type {Error} */ (e).message
    const lines = message.split('\n')
    const cause = lines.find((l) => l.includes('[err]'))?.replace(/^.*?\[err\]\s*/, '') ?? lines[0]
    const hint = /doesn't exist/.test(message) ? 'install it with "npx playwright-core install chromium", or set ARAO_CHROMIUM to a Chrome/Chromium'
      : /shared librar/.test(message) ? 'system libraries are missing ("npx playwright-core install-deps chromium" installs them)'
      : 'see below'
    fail(`cannot start Chromium: ${hint}.\n${cause}`)
  }

  // a build error stops the run: no deck could be printed
  /** @type {string} */
  let base
  if (args.url) base = siteOf(args.url)
  else {
    tmp = await mkdtemp(join(tmpdir(), 'arao-export-'))
    console.log('Building…')
    await build({ root, logLevel: 'error', build: { outDir: tmp, emptyOutDir: true } })
    const site = await preview({ root, logLevel: 'error', build: { outDir: tmp }, preview: { host: '127.0.0.1', port: 0, strictPort: true, open: false } })
    // where vite preview serves the site: under the project's base (/, or /talks/)
    server = site
    const at = site.resolvedUrls?.local?.[0]
    base = siteOf(at ?? `http://127.0.0.1:${/** @type {import('node:net').AddressInfo} */ (site.httpServer.address()).port}/`)
  }

  // one deck, reported and not thrown if it fails: the next one goes on
  /** @param {string} deck @param {{ theme?: string, fallback?: boolean }} options */
  const attempt = async (deck, options) => {
    try {
      return await exportDeck(base, deck, options)
    } catch (e) {
      if (stopping) return null
      const msg = e instanceof ExportError ? e.message : `unexpected error: ${/** @type {Error} */ (e)?.stack ?? e}`
      failed.push([deck, msg])
      console.error(`export: ${deck}: ${msg}`)
      return null
    }
  }
  // one deck after the other; with --theme, those that do not list it wait until the end
  /** @type {[string, string[]][]} */
  const notListed = [] // [deck, its themes]
  for (const deck of decks) {
    if (stopping) break
    const done = await attempt(deck, { theme: args.theme })
    if (done?.notListed) notListed.push([deck, done.notListed])
    else if (done) total += done.pages
  }
  if (notListed.length && notListed.length === decks.length) {
    // no deck lists it: a typo, not a fallback for every deck
    const themes = [...new Set(notListed.flatMap(([, t]) => t))]
    fail(`no deck lists the theme "${args.theme}" (their themes: ${themes.join(', ')}): nothing exported`)
  }
  for (const [deck] of notListed) {
    if (stopping) break
    const done = await attempt(deck, { fallback: true })
    if (done?.pages != null) total += done.pages
  }
  if (several && !stopping) {
    const done = decks.length - failed.length
    console.log(`${done} of ${decks.length} decks exported, ${total} pages${failed.length ? `; failed: ${failed.map(([d]) => d).join(', ')}` : ''}`)
  }
  // what does not fit, and the layout lint, last, so that they are what the run ends on
  const overflow = stopping ? 0 : reportOverflow()
  const layout = stopping ? 0 : reportLint(linted, 'layout warnings', 'Fix the slide (shorter text, more room, a smaller size), or, if it is meant, mark it data-ar-wrap-ok.')
  const modifiers = stopping ? 0 : reportLint(modded, 'modifier warnings', null)
  const unnamed = stopping ? 0 : reportLint(pictured, 'picture warnings', null)
  const qr = stopping ? 0 : reportLint(coded, 'QR warnings', null)
  if (failed.length || (overflow && args.strict) || ((layout || modifiers || unnamed || qr) && args['strict-layout'])) process.exitCode = 1
} catch (e) {
  // stopping: what broke is what the signal handler is closing, nothing to report
  if (!stopping) console.error(`export: ${e instanceof ExportError ? e.message : /** @type {Error} */ (e).stack}`)
  process.exitCode = 1
} finally {
  await cleanup()
}
