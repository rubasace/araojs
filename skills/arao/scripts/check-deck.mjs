#!/usr/bin/env node
// Headless check of one Arao deck, against a running dev server.
//   node check-deck.mjs <url> [outDir] [--themes all|a,b] [--webkit] [--strict-layout]
//   e.g. node check-deck.mjs http://localhost:5173/mytalk shots   (the URL Vite prints)
// Run it from the slides project (it imports playwright-core, a dependency of araojs). Chromium
// once: npx playwright-core install chromium (or any Chrome/Chromium, named by ARAO_CHROMIUM).
// Prints: console warnings/errors and page errors, the slide count, the highest step reached on
// each slide, the slides whose content overflows (the warnings Arao itself gives in development,
// "[arao] overflow: …", one per slide and step: what overflows, by how many px, and how to fix
// it; the script waits on every step, so each is measured), the layout lint's findings (Arao's
// "[arao] layout: …" warnings, as many: what fits but wraps, nearly wraps or misaligns without
// being meant to), the modifier lint's ("[arao] modifier: …": a modifier's class where it draws
// nothing, a rule on what is no surface; a keyword token set to a word it does not take), the
// picture lint's ("[arao] picture: …": a picture that says nothing about who it is, an Avatar
// with no name and no alt), the QR lint's ("[arao] qr: …": a QR code a camera may not read, from
// its tokens and its geometry), and saves a screenshot of every step in outDir (default
// ./deck-check), named s<slide>-<step>.png. Every QR code (a Qr)
// that shows is decoded too, as it is drawn on the 1920x1080 page, at every step where it looks
// different (its value, its colours, its shapes, its logo, its size: Qr.vue's data-ar-qr-drawn
// and its colours as computed, and what is behind it), with jsQR (Apache-2.0), and where jsQR
// reads nothing, with paulmillr's qr (MIT or Apache-2.0), which reads codes drawn in dots that
// jsQR misses: development dependencies of the project, npm i -D jsqr qr, each used if it is
// there. Those that no reader decodes are listed, and those that decode to another value than
// their value prop. With neither reader usable, the codes found are counted and said NOT
// DECODED, and --strict-layout fails on it: a check that read none of them is no check; a reader
// is said not installed, or failed to load (it is there, but its module or the export asked for is
// missing, or its import fails), and why. A code that has no box of its own (display: contents),
// or shows but has nothing drawn (its chunk still loading after the wait, or failed to load; a
// value too long) or is under 8px wide, is listed NOT CHECKED, at each step it is found so, with
// the readers' state, and --strict-layout fails on it too.
// What it does not see: the dedupe of looks reads what the code is drawn with and what is behind
// it, not the pixels, so a later step that clips it, covers it with something else or changes an
// ancestor's opacity, and nothing else, is not decoded again. qr's answer is taken as dark on
// light where the code's quiet zone (a ring just inside its box) is lighter than the code as a
// whole: a heuristic, which a light border round an inverted code, or an uneven backdrop, can
// fool. With jsQR alone, a code drawn in dots that jsQR misses cannot be verified here: it is
// listed among those that do not decode, with that said, and --strict-layout fails on it
// (npm i -D qr).
// Exit code 1 if any warning, error, overflow, a QR code read as another value, quirks mode (no
// <!doctype html>) or no slide rendered. The layout lint's, the modifier lint's, the picture
// lint's and the QR lint's findings, the QR codes that do not decode, those not decoded (no
// reader) and those not checked (no box, not drawn, too small), are read, not counted: they leave
// the exit code alone, unless --strict-layout.
// Themes and engines: the deck is walked once per theme it offers (--themes all, the default:
// the themes its "t" key cycles through; --themes a,b: those, each one of them), in Chromium, and
// with --webkit in WebKit too (Playwright's: npx playwright-core install webkit, or a WebKit
// named by ARAO_WEBKIT; a WebKit that cannot start is said, and fails the check). With more than
// one walk, each is reported under its own heading (theme, engine), its screenshots in
// outDir/<theme>-<engine>/, and then what one engine finds that the other does not, theme by
// theme. The checks of the deck's source (sections, zones, subtitles) are made once, on the first
// walk.
// As a hint, it says which slides look like a section (layout="section") and are none (no kind:
// an Agenda lists only the slides of kind section). It warns, without failing, about named
// templates that are no zone of their slide's layout (the project's layouts and their zones from
// `arao layouts --json`, run in the project; not checked when that fails): the layout's CSS does
// not place them, but a theme or the deck's own CSS may (.ar-zone-<name>), and then the type
// check needs them declared (ProjectLayoutZones: docs/guide/slides-and-layouts.md). And about a slide whose header has an
// h3 subtitle (the h3 right after its title) while its body goes on with h3 headings: the first
// one was most likely meant as a heading of the body too.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

// playwright-core is resolved from the project (the current folder), not from this script's
// folder: the skill may be installed outside the project.
const require = createRequire(join(process.cwd(), 'package.json'))
const resolvePw = () => {
  try {
    return require.resolve('playwright-core')
  } catch {
    // not hoisted: the copy araojs depends on
    return createRequire(join(process.cwd(), 'node_modules/araojs/package.json')).resolve('playwright-core')
  }
}
const pw = await import(pathToFileURL(resolvePw()).href)
// the QR readers: the project's (development dependencies), each tried in turn. One whose package
// is in no node_modules on the way up is not installed; one whose package is there but does not
// load failed to load, and is said so with why (readerTrouble), never as not installed: the module
// asked for is not in it (its package.json does not export it, or its entry is missing: missing
// export "./decode.js"), its import throws, or it holds no reader function (missing export
// decodeQR)
const readerTrouble = []
const packageOf = (name) => name.split('/').slice(0, name.startsWith('@') ? 2 : 1).join('/')
const firstLine = (e) => String(e?.message ?? e).split('\n')[0]
const installed = (from, pkg) => {
  for (let dir = dirname(from); ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'node_modules', pkg, 'package.json'))) return true
    if (dirname(dir) === dir) return false
  }
}
const reader = async (name, expected, pick) => {
  const pkg = packageOf(name)
  let found = null
  let failure = null
  for (const from of [join(process.cwd(), 'package.json'), join(process.cwd(), 'node_modules/araojs/package.json')]) {
    try {
      found = createRequire(from).resolve(name)
      break
    } catch (e) {
      if (!failure && installed(from, pkg)) failure = e
    }
  }
  if (!found) {
    const subpath = `.${name.slice(pkg.length)}`
    readerTrouble.push({ name, why: failure ? `failed to load (missing export "${subpath}": ${failure.code === 'ERR_PACKAGE_PATH_NOT_EXPORTED' ? `not in ${pkg}'s package.json exports` : firstLine(failure)})` : 'not installed' })
    return null
  }
  try {
    const fn = pick(await import(pathToFileURL(found).href))
    if (typeof fn === 'function') return fn
    readerTrouble.push({ name, why: `failed to load (missing export ${expected} in ${found})` })
  } catch (e) {
    readerTrouble.push({ name, why: `failed to load (${firstLine(e)})` })
  }
  return null
}
// jsQR (rgba, width, height, options) → { data } | null; qr's decodeQR({ width, height, data }) →
// string, or throws
const jsQR = await reader('jsqr', 'default (jsQR)', (m) => m.default?.default ?? m.default ?? m)
const qrDecode = await reader('qr/decode.js', 'decodeQR', (m) => m.decodeQR ?? m.default)
// what became of the readers that are not used, for the report: "jsqr: not installed"
const troubles = () => readerTrouble.map((t) => `${packageOf(t.name)}: ${t.why}`).join('; ')
// each reader as it stands, used or why not: "jsqr: used; qr: not installed"
const readerStatus = () => [['jsqr', jsQR], ['qr', qrDecode]].map(([n, fn]) => `${n}: ${fn ? 'used' : readerTrouble.find((t) => packageOf(t.name) === n)?.why}`).join('; ')
// each reader as { name, read(px) }: what it reads dark on light, or null; and what it reads light
// on dark (inverted), or null. qr reads both at once: its reading is dark on light where the code's
// quiet zone (px.quiet: a ring just inside its box) is lighter than the code as a whole
const readers = [
  jsQR && {
    name: 'jsQR',
    read: (px) => { try { return jsQR(px.data, px.width, px.height, { inversionAttempts: 'dontInvert' })?.data ?? null } catch { return null } },
    inverted: (px) => { try { return jsQR(px.data, px.width, px.height, { inversionAttempts: 'onlyInvert' })?.data ?? null } catch { return null } },
  },
  qrDecode && {
    name: 'qr',
    read: (px) => (px.lightQuiet ? qrOf(px) : null),
    inverted: (px) => (px.lightQuiet ? null : qrOf(px)),
  },
].filter(Boolean)
function qrOf(px) {
  try { return qrDecode({ width: px.width, height: px.height, data: px.data }) ?? null } catch { return null }
}
// whether a code's quiet zone is lighter than the code: the mean luminance of a ring just inside
// its box (box: x, y, width, height in px's pixels), 1 % to 5 % of its side in, against its whole box
function lightQuiet(px, box) {
  let ring = 0, rings = 0, all = 0, alls = 0
  const lum = (x, y) => {
    const i = (Math.round(y) * px.width + Math.round(x)) * 4
    return 0.2126 * px.data[i] + 0.7152 * px.data[i + 1] + 0.0722 * px.data[i + 2]
  }
  const [inner, outer] = [box.width * 0.01, box.width * 0.05]
  for (let y = box.y; y < box.y + box.height - 1; y++) for (let x = box.x; x < box.x + box.width - 1; x++) {
    const v = lum(x, y)
    all += v; alls++
    const edge = Math.min(x - box.x, y - box.y, box.x + box.width - 1 - x, box.y + box.height - 1 - y)
    if (edge >= inner && edge <= outer) { ring += v; rings++ }
  }
  return rings > 0 && ring / rings > all / alls
}
const engines = { chromium: pw.chromium ?? pw.default.chromium, webkit: pw.webkit ?? pw.default.webkit }

const USAGE = 'usage: node check-deck.mjs <deck url> [outDir] [--themes all|a,b] [--webkit] [--strict-layout]'
let opts
try {
  opts = parseArgs({
    allowPositionals: true,
    options: { themes: { type: 'string', default: 'all' }, webkit: { type: 'boolean', default: false }, 'strict-layout': { type: 'boolean', default: false } },
  })
} catch (e) {
  console.error(`${e.message}\n${USAGE}`)
  process.exit(2)
}
const [url, outDir = 'deck-check'] = opts.positionals
if (!url) {
  console.error(USAGE)
  process.exit(2)
}
mkdirSync(outDir, { recursive: true })


// the zones of each layout the project has (name → zone names), from the araojs it has installed:
// null when that cannot be asked (the command fails: a config that does not load)
const zonesOf = (() => {
  try {
    const bin = join(dirname(require.resolve('araojs/package.json')), 'bin', 'arao.js')
    const run = spawnSync(process.execPath, [bin, 'layouts', '--json'], { encoding: 'utf8' })
    if (run.status !== 0) return null
    return Object.fromEntries(JSON.parse(run.stdout).layouts.map((l) => [l.name, l.zones.map((z) => z.name)]))
  } catch {
    return null
  }
})()

// ---- one walk: a theme in an engine -------------------------------------------------------
// the deck's URL in a theme (null: as the URL has it), at its first slide
const at = (theme) => {
  const u = new URL(url.replace(/#.*$/, ''))
  if (theme) u.searchParams.set('theme', theme)
  return `${u.href}#/1/1`
}
const browsers = {}
// an engine's browser, launched once; null when it cannot start (and why, in launchError)
const launchError = {}
async function browserOf(engine) {
  if (engine in browsers) return browsers[engine]
  const executablePath = (engine === 'webkit' ? process.env.ARAO_WEBKIT : process.env.ARAO_CHROMIUM) || undefined
  try {
    browsers[engine] = await engines[engine].launch({ executablePath })
  } catch (e) {
    browsers[engine] = null
    const lines = e.message.split('\n').map((l) => l.replace(/[║╔╗╚╝═]/g, '').trim()).filter(Boolean)
    launchError[engine] = lines.slice(0, 6).join(' ')
  }
  return browsers[engine]
}
const closeAll = () => Promise.all(Object.values(browsers).filter(Boolean).map((b) => b.close()))

// A page of the deck, its console listened to: what it says lands in rec (problems, overflow,
// layout); throws when no slide renders
async function open(engine, theme, rec) {
  const page = await browsers[engine].newPage({ viewport: { width: 1920, height: 1080 } })
  page.on('console', (m) => {
    const text = m.text()
    if (m.type() === 'warning' && text.startsWith('[arao] overflow: ')) rec.overflow.add(text.slice('[arao] overflow: '.length))
    // the layout warning's last sentence, what to do, is the same in each: said once, in the report
    else if (m.type() === 'warning' && text.startsWith('[arao] layout: ')) rec.layout.add(text.slice('[arao] layout: '.length).replace(/ Fix the slide \(.*$/, ''))
    // a modifier's finding says what to do itself
    else if (m.type() === 'warning' && text.startsWith('[arao] modifier: ')) rec.modifier.add(text.slice('[arao] modifier: '.length))
    // and a picture's
    else if (m.type() === 'warning' && text.startsWith('[arao] picture: ')) rec.picture.add(text.slice('[arao] picture: '.length))
    // and a QR code's, which names the token to change itself
    else if (m.type() === 'warning' && text.startsWith('[arao] qr: ')) rec.qr.add(text.slice('[arao] qr: '.length))
    else if (m.type() === 'warning' || m.type() === 'error') rec.problems.push(`${m.type()}: ${text.split('\n')[0]}`)
  })
  page.on('pageerror', (e) => rec.problems.push(`pageerror: ${e.message}`))
  try {
    await page.goto(at(theme))
    await page.waitForSelector('.ar-slide', { timeout: 15000 })
    // and one of them on screen (a deck whose slides are all hidden shows nothing to check)
    await page.waitForFunction(() => [...document.querySelectorAll('.ar-slide')].some((e) => getComputedStyle(e).display !== 'none'), null, { timeout: 15000 })
  } catch (e) {
    throw new Error(`no .ar-slide rendered at ${url} (wrong URL or port? is the dev server running?): ${e.message.split('\n')[0]}`)
  }
  await page.waitForTimeout(800)
  return page
}

// the theme worn: the audience's viewport's
const worn = (page) => page.evaluate(() => document.querySelector('.ar-viewport[data-theme]')?.getAttribute('data-theme') ?? null)

// Walks the deck: → until the hash stops changing, each state waited for (what the slide on screen
// is still loading, data-ar-busy, 15 s at most; then the slide transition and Arao's measure: its
// overflow and layout warnings come a moment after the slide settles, and not at all once the deck
// has moved on), then a screenshot in dir. → { slides, steps }
async function walk(page, dir, rec) {
  mkdirSync(dir, { recursive: true })
  const hash = () => page.evaluate(() => location.hash)
  const parse = (h) => (h.match(/^#\/(\d+)\/(\d+)/) || []).slice(1).map(Number)
  const steps = {}
  const visit = async () => {
    await page.waitForFunction(() => {
      const shown = [...document.querySelectorAll('.ar-slide')].find((e) => getComputedStyle(e).display !== 'none')
      return !shown?.querySelector('[data-ar-busy]')
    }, null, { timeout: 15000, polling: 100 }).catch(() => {})
    await page.waitForTimeout(900)
    const [s, st] = parse(await hash())
    steps[s] = Math.max(steps[s] || 0, st)
    await page.screenshot({ path: join(dir, `s${s}-${st}.png`) })
    await decodeQrs(page, s, st, rec)
  }
  await visit()
  for (let guard = 0; guard < 2000; guard++) {
    const before = await hash()
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(100)
    if ((await hash()) === before) break
    await visit()
  }
  await page.waitForTimeout(1500) // the last state's warnings, if any
  return { slides: await page.locator('.ar-slide').count(), steps }
}

// Decodes every QR code on the slide on screen, as drawn: a screenshot of it with a margin of what
// is around it (a camera sees that too), its pixels read in the page (a canvas), decoded with
// each reader in turn until one reads it, dark on light only (a code that jsQR reads inverted
// alone is said). Once per look: a step that leaves it as it was reads it again for nothing, one
// that changes anything it is drawn with (its key, data-ar-qr-drawn: its value, its tokens, its
// logo; its colours as computed; its size; what is behind it: the slide's background layer) reads
// it again. Lands in rec.qrSeen (each look), rec.qrRead (decoded, as the prop says), rec.qrUnread
// and rec.qrWrong; with no reader, each look is counted, and none decoded. Every code on the slide
// is found, drawn or not, with a box or not: one with no box of its own (display: contents: the
// page cannot place it), one with no code drawn (its chunk still loading after the wait, or
// failed: lazy.ts; a value too long) and one under QR_MIN_PX wide, too small to read, land in
// rec.qrNotChecked, once per code and step: the key holds its slide, its step and the code itself
// (an id given to its element here), so another code in its place at another step is another.
// Only a code that is not displayed (display: none on it or round it: a step that collapses it,
// hidden) or does not show (a step still to come, opacity 0; visibility hidden) is passed over:
// it is checked where it shows.
const QR_MIN_PX = 8
async function decodeQrs(page, slide, step, rec) {
  // the slide on screen's codes, in its order
  const codes = await page.locator('.ar-slide:visible').last().locator('.ar-qr').all()
  for (const [i, code] of codes.entries()) {
    const state = await code.evaluate((q) => {
      // not displayed: display none on it or on what holds it
      let collapsed = false
      for (let el = q; el && !collapsed; el = el.parentElement) collapsed = getComputedStyle(el).display === 'none'
      // a box of its own (none with display: contents); its size is not asked (a placeholder
      // whose CSS has not come has none)
      const boxed = q.getClientRects().length > 0
      window.__arCheckQr ??= { ids: new WeakMap(), next: 1 }
      const ids = window.__arCheckQr
      if (!ids.ids.has(q)) ids.ids.set(q, ids.next++)
      return {
        collapsed, boxed, display: getComputedStyle(q).display, id: ids.ids.get(q),
        // shows: not in a step still to come (opacity 0), not visibility hidden
        shown: boxed && (q.checkVisibility ? q.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true),
        version: q.dataset.arQrVersion ?? null, busy: q.dataset.arBusy ?? null, failed: q.hasAttribute('data-ar-qr-failed'),
        none: q.dataset.arQrNone ?? null, value: q.dataset.arQrValue ?? q.getAttribute('aria-label') ?? '',
      }
    })
    if (state.collapsed) continue
    const at = `${slide}:${step}:${state.id}`
    const named = `slide ${slide}, step ${step}, QR ${i + 1} ("${state.value.slice(0, 48)}${state.value.length > 48 ? '…' : ''}")`
    // no box before whether it shows: an element with no box never shows, its content may
    if (!state.boxed) {
      rec.qrNotChecked.set(`${at}:nobox`, `${named}: no box of its own (display: ${state.display}), so it cannot be found on the page to be read${state.version ? '' : ', and nothing drawn'}: drop the display: ${state.display} from it`)
      continue
    }
    if (!state.shown) continue
    const box = await code.boundingBox()
    if (!state.version) {
      const why = state.failed ? 'its code (the Qr chunk) failed to load'
        : state.busy === 'qr chunk' ? 'its code (the Qr chunk) still loading after the wait'
          : state.none === 'long' ? 'its value is too long for a QR code'
            : state.none ? `nothing to draw (${state.none})`
              : state.busy ? `still busy after the wait (${state.busy})` : 'nothing drawn'
      rec.qrNotChecked.set(`${at}:none`, `${named}: not drawn: ${why}`)
      continue
    }
    if (!box || box.width < QR_MIN_PX) {
      rec.qrNotChecked.set(`${at}:small`, `${named}: too small to read (${box ? `${box.width.toFixed(1)}px` : 'no box'} wide on the 1920x1080 page; ${QR_MIN_PX}px at least to be checked)`)
      continue
    }
    const value = await code.getAttribute('data-ar-qr-value')
    const look = await code.evaluate((q) => {
      const cs = getComputedStyle(q)
      const paint = (sel, prop) => { const el = q.querySelector(sel); return el ? getComputedStyle(el).getPropertyValue(prop) : '' }
      const layer = q.closest('.ar-slide')?.querySelector(':scope > .ar-slide-bg')
      const behind = layer ? [...layer.children].map((c) => `${c.className}:${getComputedStyle(c).display}:${getComputedStyle(c).opacity}`).join(',') : ''
      return {
        dots: cs.getPropertyValue('--_ar-qr-module').trim() === 'dots',
        key: [q.dataset.arQrDrawn, cs.color, cs.backgroundColor, cs.borderTopColor, paint('.ar-qr-modules', 'fill'), paint('.ar-qr-eye-outer', 'fill'), paint('.ar-qr-eye-inner', 'fill'),
          paint('.ar-qr-stop-edge', 'stop-color'), q.querySelector('.ar-qr-logo img')?.currentSrc ?? '', behind].join('|'),
      }
    })
    const key = `${slide}:${i}:${value}:${Math.round(box.width)}x${Math.round(box.height)}:${look.key}`
    if (rec.qrSeen.has(key)) continue
    rec.qrSeen.add(key)
    if (!readers.length) continue
    const dots = look.dots
    const viewport = page.viewportSize()
    const m = box.width * 0.08
    const x = Math.max(0, box.x - m)
    const y = Math.max(0, box.y - m)
    const clip = { x, y, width: Math.min(viewport.width, box.x + box.width + m) - x, height: Math.min(viewport.height, box.y + box.height + m) - y }
    const png = await page.screenshot({ clip })
    const pixels = await page.evaluate(async (b64) => {
      const img = new Image()
      img.src = `data:image/png;base64,${b64}`
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      let bytes = ''
      for (let at = 0; at < data.length; at += 0x8000) bytes += String.fromCharCode.apply(null, data.subarray(at, at + 0x8000))
      return { width: canvas.width, height: canvas.height, data: btoa(bytes) }
    }, png.toString('base64'))
    const px = { width: pixels.width, height: pixels.height, data: new Uint8ClampedArray(Buffer.from(pixels.data, 'base64')) }
    px.lightQuiet = lightQuiet(px, { x: Math.round(box.x - x), y: Math.round(box.y - y), width: Math.floor(Math.min(box.width, pixels.width - (box.x - x))), height: Math.floor(Math.min(box.height, pixels.height - (box.y - y))) })
    const where = `slide ${slide}, QR ${i + 1} ("${(value ?? '').slice(0, 48)}${(value ?? '').length > 48 ? '…' : ''}", ${Math.round(box.width)}px)`
    let said = null
    for (const r of readers) if ((said = r.read(px)) != null) break
    if (said === value) rec.qrRead++
    else if (said != null) rec.qrWrong.push(`${where}: reads "${said.slice(0, 48)}"`)
    else {
      const inverted = readers.some((r) => r.inverted(px) === value)
      const tried = readers.map((r) => r.name).join(' or ')
      rec.qrUnread.push(`${where}: ${inverted ? 'reads only inverted (light on dark), which many readers do not' : `no code found by ${tried}${dots && !qrDecode ? ' (drawn in dots: jsQR misses most of those; npm i -D qr, a reader that reads them, is tried after it)' : ''}`}`)
    }
  }
}

// ---- a first look: Chromium, the deck as its URL has it --------------------------------------
const record = () => ({ problems: [], overflow: new Set(), layout: new Set(), modifier: new Set(), picture: new Set(), qr: new Set(), qrSeen: new Set(), qrRead: 0, qrUnread: [], qrWrong: [], qrNotChecked: new Map() })
const fail = async (message, rec) => {
  console.log(message)
  if (rec?.problems.length) console.log(`console problems (${rec.problems.length}):\n  ${rec.problems.join('\n  ')}`)
  await closeAll()
  process.exit(1)
}
if (!(await browserOf('chromium'))) await fail(`cannot start Chromium (npx playwright-core install chromium, or ARAO_CHROMIUM=/path/to/chrome): ${launchError.chromium}`)
const firstRec = record()
let page
try {
  page = await open('chromium', null, firstRec)
} catch (e) {
  await fail(e.message, firstRec)
}
// no <!doctype html> in index.html: quirks mode, tables lose their theme
const quirks = (await page.evaluate(() => document.compatMode)) === 'BackCompat'

// the deck's themes: those its "t" key cycles through, from the one it wears
const offered = []
for (let t = await worn(page); t && !offered.includes(t) && offered.length < 64; t = await worn(page)) {
  offered.push(t)
  await page.keyboard.press('t')
  await page.waitForTimeout(150)
}
const themes = opts.values.themes === 'all' ? offered : opts.values.themes.split(',').map((t) => t.trim()).filter(Boolean)
const unknown = offered.length ? themes.filter((t) => !offered.includes(t)) : []
if (unknown.length) await fail(`--themes: the deck offers no theme ${unknown.join(', ')} (its themes: ${offered.join(', ')})`)
if (!themes.length) themes.push(null) // a page without the deck's viewport: as it is

// a slide of the section layout with no kind, as a hint: it looks like a section and is none (no
// Agenda lists it)
const kindless = await page.evaluate(() => [...document.querySelectorAll('.ar-slide')].flatMap((slide, i) =>
  slide.matches('.layout-section') && !slide.hasAttribute('data-ar-kind') ? [`slide ${i + 1}`] : []))

// named templates that are no zone of their slide's layout: its CSS does not place them (a theme
// or the deck's CSS may), and the type check turns them down unless they are declared. A warning:
// it does not fail the check. A layout the project has no file for is not judged
const strayZones = zonesOf == null ? [] : await page.evaluate((zones) => [...document.querySelectorAll('.ar-slide')].flatMap((slide, i) => {
  const layout = [...slide.classList].find((c) => c.startsWith('layout-'))?.slice('layout-'.length) ?? 'default'
  const own = zones[layout]
  if (!own) return []
  const stray = [...slide.querySelectorAll(':scope > .ar-zone')]
    .flatMap((z) => [...z.classList].filter((c) => c.startsWith('ar-zone-')).map((c) => c.slice('ar-zone-'.length)))
    .filter((n) => !own.includes(n))
  return stray.length ? [`slide ${i + 1} (layout ${layout}): ${stray.map((n) => `template(#${n})`).join(', ')}; its zones: ${own.length ? own.map((n) => `#${n}`).join(', ') : 'none'}`] : []
}), zonesOf)

// an h3 right after the title is its subtitle (Slide.vue), even when the slide's other h3 are
// headings of its body: a slide with an h3 subtitle and an h3 directly in its body likely meant
// the first one as a body heading. A warning: it does not fail the check
const subtitleHeadings = await page.evaluate(() => [...document.querySelectorAll('.ar-slide')].flatMap((slide, i) => {
  const sub = slide.querySelector(':scope > .ar-header > h3.ar-subtitle')
  return sub && slide.querySelector(':scope > .ar-body > h3') ? [`slide ${i + 1}: "${sub.textContent.trim()}"`] : []
}))

// the first page was for the checks of the source and the themes: each walk opens its own
await page.close()

// ---- every walk ------------------------------------------------------------------------------
const runs = themes.flatMap((theme) => [{ theme, engine: 'chromium' }, ...(opts.values.webkit ? [{ theme, engine: 'webkit' }] : [])])
const several = runs.length > 1
const label = (r) => [r.theme, r.engine].filter(Boolean).join(', ')
for (const [i, r] of runs.entries()) {
  r.rec = record()
  if (!(await browserOf(r.engine))) {
    r.error = `cannot start ${r.engine === 'webkit' ? 'WebKit (npx playwright-core install webkit, and its system libraries: npx playwright-core install-deps webkit; or a WebKit named by ARAO_WEBKIT)' : 'it'}: ${launchError[r.engine]}`
    continue
  }
  try {
    const p = await open(r.engine, r.theme, r.rec)
    Object.assign(r, await walk(p, several ? join(outDir, `${r.theme ?? 'deck'}-${r.engine}`) : outDir, r.rec))
    await p.close()
  } catch (e) {
    r.error = e.message.split('\n')[0]
  }
}
await closeAll()

// ---- the report ----------------------------------------------------------------------------
if (quirks) runs[0].rec.problems.push('quirks mode: index.html has no <!doctype html> as its first line')
const list = (title, items) => items.length && console.log(`${title} (${items.length}):\n  ${items.join('\n  ')}`)
for (const r of runs) {
  if (several) console.log(`\n== ${label(r)} ==`)
  if (r.error) {
    console.log(`NOT CHECKED: ${r.error}`)
    continue
  }
  console.log(`slides: ${r.slides}`)
  console.log(`steps per slide: ${Object.entries(r.steps).map(([k, v]) => `${k}:${v}`).join(' ')}`)
  list('content that does not fit (each says how to fix it; npm run export lists the same)', [...r.rec.overflow])
  list(`layout warnings (each a slide to look at: fix it, shorter text, more room, a smaller size, or mark what is meant data-ar-wrap-ok; ${opts.values['strict-layout'] ? '--strict-layout: they fail the check' : 'they do not fail the check'})`, [...r.rec.layout])
  list(`modifier warnings (each a class or a keyword that draws nothing where it is, and what to do; ${opts.values['strict-layout'] ? '--strict-layout: they fail the check' : 'they do not fail the check'})`, [...r.rec.modifier])
  list(`picture warnings (each a picture that says nothing about who it is, and what to do; ${opts.values['strict-layout'] ? '--strict-layout: they fail the check' : 'they do not fail the check'})`, [...r.rec.picture])
  list(`QR warnings (each a QR code a camera may not read, and the token to change; ${opts.values['strict-layout'] ? '--strict-layout: they fail the check' : 'they do not fail the check'})`, [...r.rec.qr])
  const codes = r.rec.qrSeen.size
  if (codes && !readers.length) console.log(`QR codes: ${codes} found, NOT DECODED: no QR reader could be used (${troubles()}; npm i -D jsqr qr); ${opts.values['strict-layout'] ? '--strict-layout: this fails the check' : 'not checked, though the check passes (--strict-layout fails on it)'}`)
  else if (codes) {
    const unused = readerTrouble.filter((t) => t.why !== 'not installed')
    console.log(`QR codes decoded (${readers.map((x) => x.name).join(', then ')}, as drawn on the page, each look a step gives it): ${r.rec.qrRead} of ${codes} read as their value${unused.length ? ` (${troubles()})` : qrDecode ? '' : ' (npm i -D qr adds a reader of codes drawn in dots, which jsQR misses)'}`)
    list(`QR codes that do not decode (${opts.values['strict-layout'] ? '--strict-layout: they fail the check' : 'they do not fail the check'}: a phone may still read them, but no reader here does; the QR warnings above say why, most often)`, r.rec.qrUnread)
    list('QR codes that decode to another value than their value prop (they fail the check)', r.rec.qrWrong)
  }
  list(`QR codes NOT CHECKED, none decoded (QR readers: ${readerStatus()}; ${opts.values['strict-layout'] ? '--strict-layout: they fail the check' : 'they do not fail the check; --strict-layout fails on them'})`, [...r.rec.qrNotChecked.values()])
  if (r.rec.problems.length) console.log(`console problems (${r.rec.problems.length}):\n  ${r.rec.problems.join('\n  ')}`)
  else console.log('console: clean')
}
// what one engine finds that the other does not, theme by theme: the same finding by a few px
// more or less is the same finding (its px are in each walk's own list above)
const gist = (t) => t.replace(/\d+(\.\d+)?px/g, '…px')
if (opts.values.webkit) {
  const diffs = []
  for (const theme of themes) {
    const [c, w] = ['chromium', 'webkit'].map((e) => runs.find((r) => r.theme === theme && r.engine === e))
    if (c.error || w.error) continue
    const found = (r) => new Map([...[...r.rec.overflow].map((t) => `overflow: ${t}`), ...[...r.rec.layout].map((t) => `layout: ${t}`), ...[...r.rec.modifier].map((t) => `modifier: ${t}`), ...[...r.rec.picture].map((t) => `picture: ${t}`), ...[...r.rec.qr].map((t) => `qr: ${t}`)].map((t) => [gist(t), t]))
    const [fc, fw] = [found(c), found(w)]
    for (const [g, t] of fc) if (!fw.has(g)) diffs.push(`${theme ?? 'deck'}, Chromium only: ${t}`)
    for (const [g, t] of fw) if (!fc.has(g)) diffs.push(`${theme ?? 'deck'}, WebKit only: ${t}`)
  }
  if (several) console.log('')
  if (diffs.length) list('engines differ (the same slide laid out differently: look at both screenshots)', diffs)
  else if (runs.every((r) => !r.error)) console.log('engines: Chromium and WebKit find the same')
}
if (several) console.log('')
if (kindless.length) console.log(`hint: these slides look like a section (layout="section") and are none: no Agenda lists them. If one starts a section, write Slide(kind="section") (its layout follows); if it is only the look, leave it (${kindless.length} slides):\n  ${kindless.join(', ')}`)
if (zonesOf == null) console.log('zones: not checked (npx arao layouts --json failed)')
else if (strayZones.length) console.log(`warning: templates that are no zone of their layout, placed only if a theme or the deck's CSS styles .ar-zone-<name> (${strayZones.length} slides; npx arao layouts):\n  ${strayZones.join('\n  ')}`)
if (subtitleHeadings.length) console.log(`warning: an h3 right after the title is its subtitle, and these slides have more h3 in the body: did you mean a body heading? Put something before it (a p), or use template(#title) for the header (${subtitleHeadings.length} slides):\n  ${subtitleHeadings.join('\n  ')}`)
if (several) console.log(`themes: ${themes.join(', ')}${offered.length > themes.length ? ` (the deck offers ${offered.join(', ')}; --themes all for every one)` : ''}; engines: ${opts.values.webkit ? 'Chromium, WebKit' : 'Chromium (--webkit for WebKit too)'}`)
console.log(`screenshots: ${outDir}/${several ? '<theme>-<engine>/' : ''}`)
const bad = runs.some((r) => r.error || r.rec.problems.length || r.rec.overflow.size || r.rec.qrWrong.length || (opts.values['strict-layout'] && (r.rec.layout.size || r.rec.modifier.size || r.rec.picture.size || r.rec.qr.size || r.rec.qrUnread.length || r.rec.qrNotChecked.size || (r.rec.qrSeen.size && !readers.length))))
process.exit(bad ? 1 : 0)
