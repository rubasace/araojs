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
// being meant to), Slide API that is gone (a removed
// prop is no error in Vue: it lands on the slide as a plain HTML attribute and does nothing; a
// slide class that is a prop now, top, middle, center, bottom, fit, no-footer, with-footer and
// scale-90/80/70, does nothing either; a layout parameter written without its layout- prefix,
// columns="…", is a plain attribute; the agenda, compare, quote, statement, caption and overlay
// layouts, gone too, when neither araojs nor the project has one; grid's cards), components that
// are gone (Cols, Rows, Grid: Vue renders an element of that name that lays nothing out), each
// with its replacement, and saves a screenshot of every step in outDir (default ./deck-check), named
// s<slide>-<step>.png. Exit code 1 if any warning, error, overflow, removed Slide API or
// component, quirks mode (no <!doctype html>) or no slide rendered. The layout lint's findings
// are read, not counted: they leave the exit code alone, unless --strict-layout.
// Themes and engines: the deck is walked once per theme it offers (--themes all, the default:
// the themes its "t" key cycles through; --themes a,b: those, each one of them), in Chromium, and
// with --webkit in WebKit too (Playwright's: npx playwright-core install webkit, or a WebKit
// named by ARAO_WEBKIT; a WebKit that cannot start is said, and fails the check). With more than
// one walk, each is reported under its own heading (theme, engine), its screenshots in
// outDir/<theme>-<engine>/, and then what one engine finds that the other does not, theme by
// theme. The checks of the deck's source (removed API and components, zones, subtitles) are made
// once, on the first walk.
// It warns, without failing, about what may be gone or may be the deck's own: a center element
// (the Center component, or HTML's old <center>), the class small (now text-sm, or a class of
// the deck's), the modifier classes that are gone (rule-left and rule-right, now rule-start and
// rule-end; table.highlight-1 … highlight-6, now th.highlight on the column's header; card.flat;
// kicker.line, now the kicker's default), each of which may be the deck's own, a timeline or
// process class on a list, ol or ul (now Timeline and Process), and layout="agenda" when a
// stylesheet styles .layout-agenda (a hook for a theme's rules, or the removed layout). As a hint,
// it says which slides look like a section (layout="section") and are none (no role: an Agenda
// lists only the slides of role section). It also
// warns, without failing, about named templates that are no zone of their slide's layout (the
// project's layouts and their zones from `arao layouts --json`, run in the project; not checked
// when that fails, as with an older araojs): the layout's CSS does not place them, but a theme or
// the deck's own CSS may (.ar-zone-<name>), and then the type check needs them declared
// (ProjectLayoutZones: docs/guide/slides-and-layouts.md). And about a slide whose header has an
// h3 subtitle (the h3 right after its title) while its body goes on with h3 headings: the first
// one was most likely meant as a heading of the body too.
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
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


// the layouts the project has, from the araojs it has installed: null when that cannot be asked
// (an araojs without arao layouts, a config that does not load)
const layoutsJson = (() => {
  try {
    const bin = join(dirname(require.resolve('araojs/package.json')), 'bin', 'arao.js')
    const run = spawnSync(process.execPath, [bin, 'layouts', '--json'], { encoding: 'utf8' })
    if (run.status !== 0) return null
    return JSON.parse(run.stdout).layouts
  } catch {
    return null
  }
})()
// each layout's zones (name → zone names)
const zonesOf = layoutsJson && Object.fromEntries(layoutsJson.map((l) => [l.name, l.zones.map((z) => z.name)]))
// each layout's parameters, the attributes a slide of it takes (name → their names)
const paramsOf = layoutsJson && Object.fromEntries(layoutsJson.map((l) => [l.name, l.params.map((p) => p.name)]))
// whether that araojs has Slide's props and role (align, footer, fit, scale, role) and names a
// layout's parameters layout-<thing>: what the checks of the slide classes, the parameters
// without their prefix and the role rely on (an older araojs has those classes, and its
// parameters have no prefix)
const propsApi = paramsOf != null && Object.values(paramsOf).flat().some((n) => n.startsWith('layout-'))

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
async function walk(page, dir) {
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

// ---- a first look: Chromium, the deck as its URL has it --------------------------------------
const record = () => ({ problems: [], overflow: new Set(), layout: new Set() })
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

// Slide API that is gone (araojs 0.5): its props fall through to the slide's section as plain
// attributes, and template(#background) is a zone like any other (.ar-zone-background), as are
// split's old #left and #right. And the agenda layout: a name with no CSS is the default layout,
// where an Agenda looks the same (its look is its own), but the layout's parameters are plain
// attributes and a hand-written ol is a plain list. Said only when the project's layouts are
// known (arao layouts --json) and none is agenda: not its own src/layouts/agenda.css, nor the
// library's of an older araojs. And only as a warning, which does not fail the check, when a
// stylesheet of the page names .layout-agenda (a theme's [data-theme="x"] .layout-agenda h2, the
// deck's own): the name may be kept on purpose, as a hook for those rules.
// Gone later (with Slide's props, propsApi): the slide classes that are props now (top, middle,
// center, bottom, fit, no-footer, with-footer, scale-90/80/70: classes of the section, which no
// rule styles any more), a layout parameter written without its prefix (an attribute of the
// section named as a parameter of its layout, columns for layout-columns), grid's cards, and the
// compare, quote, statement, caption and overlay layouts when the project has none of that name
// (the slide is of the default layout, its parameters plain attributes). And, as a hint, a slide
// of the section layout with no role: it looks like a section and is none (no Agenda lists it)
const agendaGone = zonesOf != null && !Object.hasOwn(zonesOf, 'agenda')
const goneLayouts = zonesOf == null ? [] : ['compare', 'quote', 'statement', 'caption', 'overlay'].filter((n) => !Object.hasOwn(zonesOf, n))
const { removed, agendaHooks, roleless } = await page.evaluate(({ agendaGone, goneLayouts, propsApi, paramsOf }) => {
  const now = {
    bg: 'Background(src="…") inside the slide, or style="background: …" for a colour',
    bgopacity: 'Background(opacity)', bgposition: 'Background(position)', bgblur: 'Background(blur)', bgfit: 'Background(fit)',
    ratio: 'layout-columns="2fr 1fr", a parameter of image-left, image-right and split',
    title: "the slide's first heading, which names it",
  }
  // the slide classes that are props now, each with the prop
  const classes = {
    top: 'align="top-start"', middle: 'align="start"', center: 'align="center"', bottom: 'align="bottom-start"',
    fit: 'fit, a prop: Slide(fit)', 'no-footer': ':footer="false"', 'with-footer': 'footer, a prop: Slide(footer)',
    'scale-90': 'scale="90"', 'scale-80': 'scale="80"', 'scale-70': 'scale="70"',
  }
  // the layouts that are components now, or a Background
  const layouts = {
    compare: 'the Compare component, a CompareOption per option, in any layout',
    quote: 'the Quote component, in Slide(align="center")',
    statement: 'the Statement component, in any layout',
    caption: 'the Caption component, in any layout',
    overlay: 'any layout and a Background(src, opacity, blur) inside the slide; align="bottom-start" for the text\'s place',
  }
  const roleless = []
  // a rule of a stylesheet of the page that names .layout-agenda (its cssText holds the rules
  // nested in it, @media, @layer…; a sheet of another origin, unreadable, names nothing)
  const styled = agendaGone && [...document.styleSheets].some((sheet) => {
    try {
      return [...sheet.cssRules].some((rule) => /\.layout-agenda(?![\w-])/.test(rule.cssText))
    } catch {
      return false
    }
  })
  const agendaHooks = []
  const removed = [...document.querySelectorAll('.ar-slide')].flatMap((slide, i) => {
    // the layout it is drawn with, and its parameters: an attribute named as one of them, without
    // its prefix, is said as that (below), not as an older prop of that name (a section's bg)
    const layout = [...slide.classList].find((c) => c.startsWith('layout-'))?.slice('layout-'.length) ?? 'default'
    const params = propsApi ? (paramsOf[layout] ?? []).filter((p) => p.startsWith('layout-')).map((p) => p.slice('layout-'.length)) : []
    const found = [...slide.attributes].map((a) => a.name).filter((n) => now[n.replace(/-/g, '')] && !params.includes(n))
      .map((n) => `${n} (now ${now[n.replace(/-/g, '')]})`)
    if (slide.querySelector(':scope > .ar-zone-background')) found.push('template(#background) (now Background inside the slide)')
    if (slide.matches('.layout-split') && slide.querySelector(':scope > :is(.ar-zone-left, .ar-zone-right)'))
      found.push('template(#left) / template(#right) on split (now its two sides are the body\'s two children, a div each)')
    if (agendaGone && slide.matches('.layout-agenda')) {
      if (styled) agendaHooks.push(`slide ${i + 1}`)
      else found.push('layout="agenda" (now a Slide with Agenda in it, which has its own look; its parameters are --ar-agenda-* tokens, style="--ar-agenda-done-opacity: 1"; a hand-written ol is ol.agenda)')
    }
    for (const name of goneLayouts) if (slide.matches(`.layout-${name}`)) found.push(`layout="${name}" (now ${layouts[name]})`)
    if (propsApi) {
      for (const [c, prop] of Object.entries(classes)) if (slide.classList.contains(c)) found.push(`the class ${c} (now ${prop})`)
      for (const p of params.filter((p) => slide.hasAttribute(p))) found.push(`${p}="…" (now layout-${p}="…", a parameter of ${layout})`)
      if (slide.matches('.layout-grid') && (slide.hasAttribute('cards') || slide.hasAttribute('layout-cards')))
        found.push('grid\'s cards (gone: a .card per block for a box, the grid only places them)')
      if (slide.matches('.layout-section') && !slide.hasAttribute('data-ar-role')) roleless.push(`slide ${i + 1}`)
    }
    return found.length ? [`slide ${i + 1}: ${found.join('; ')}`] : []
  })
  return { removed, agendaHooks, roleless }
}, { agendaGone, goneLayouts, propsApi, paramsOf: paramsOf ?? {} })

// components and classes that are gone (araojs 0.5): Cols, Rows, Grid and Center are no
// components (Vue warns once and renders an element of that name, cols, rows, grid, center, that
// lays nothing out), and the class small is text-sm. A slide's columns are its layout (split,
// grid); inside a block, the utility classes (src/styles/utilities.css: npx arao layouts). Gone
// later, the modifiers' classes rule-left, rule-right, table.highlight-1 … 6, card.flat and
// kicker.line, each with what replaces it.
// cols, rows and grid are no HTML elements: found, they are the removed components, and fail the
// check. A center element may be HTML's own old <center>, and a class small (or one of the
// modifiers') the deck's own: those are warnings, which do not fail it. So are the timeline and
// process classes on an ol or a ul (both styled up to araojs 0.5, gone since: the Timeline and
// Process components), which may be the deck's own classes too
const { gone, maybeGone } = await page.evaluate(() => {
  const now = {
    cols: 'Cols (now: Slide(layout="split") for two sides, layout="grid" for blocks; inside a block, .cols, uneven with style="--ar-cols: 2fr 1fr")',
    rows: 'Rows (now: .stack, with .grow on what fills; or .rows, style="--ar-rows: auto 1fr")',
    grid: 'Grid (now: Slide(layout="grid"), a div per block, layout-columns="3", a .card per block for boxes; inside a block, .cols-2, .cols-3, .cols-4)',
  }
  const maybe = {
    center: 'a center element: the removed Center? (now: .center.grow; .stack.center.grow around a picture with a size; nothing around a Snippet)',
    '.small': 'the class small: the removed one? (now text-sm)',
    ':is(.rule-left, .rule-right)': 'the class rule-left or rule-right: the removed ones? (now rule-start, rule-end; a rule is drawn on a surface: a card, a StatCard, a Callout, a table, a block .elevated)',
    'table:is(.highlight-1, .highlight-2, .highlight-3, .highlight-4, .highlight-5, .highlight-6)': 'table.highlight-1 … highlight-6: the removed column highlight? (now th.highlight on the column\'s header, in the thead)',
    '.card.flat': 'the class flat on a card: the removed one? (a card with no variant has that look)',
    '.kicker.line': 'the class line on a kicker: the removed one? (a kicker is a line by default: p.kicker; kicker-pill and kicker-plain its other looks)',
    ':is(ol, ul).timeline': 'ol.timeline or ul.timeline: the removed class? (now: Timeline, a TimelineItem(label="…") per li, its leading strong the label; .horizontal is direction="horizontal", li.current the Timeline\'s current="n" or v-step on the items)',
    ':is(ol, ul).process': 'ol.process or ul.process: the removed class? (now: Process, a ProcessStep(title="…") per li, its leading strong the title; li.current is the Process\'s current="n", or v-step on the steps)',
  }
  const per = (table) => [...document.querySelectorAll('.ar-slide')].flatMap((slide, i) => {
    const found = Object.keys(table).filter((sel) => slide.querySelector(sel)).map((sel) => table[sel])
    return found.length ? [`slide ${i + 1}: ${found.join('; ')}`] : []
  })
  return { gone: per(now), maybeGone: per(maybe) }
})

// named templates that are no zone of their slide's layout: its CSS does not place them (a theme
// or the deck's CSS may), and the type check turns them down unless they are declared. A warning:
// it does not fail the check. A layout the project has no file for is not judged, nor
// template(#background) (removed Slide API, above)
const strayZones = zonesOf == null ? [] : await page.evaluate((zones) => [...document.querySelectorAll('.ar-slide')].flatMap((slide, i) => {
  const layout = [...slide.classList].find((c) => c.startsWith('layout-'))?.slice('layout-'.length) ?? 'default'
  const own = zones[layout]
  if (!own) return []
  const stray = [...slide.querySelectorAll(':scope > .ar-zone')]
    .flatMap((z) => [...z.classList].filter((c) => c.startsWith('ar-zone-')).map((c) => c.slice('ar-zone-'.length)))
    .filter((n) => n !== 'background' && !own.includes(n))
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
    Object.assign(r, await walk(p, several ? join(outDir, `${r.theme ?? 'deck'}-${r.engine}`) : outDir))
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
    const found = (r) => new Map([...[...r.rec.overflow].map((t) => `overflow: ${t}`), ...[...r.rec.layout].map((t) => `layout: ${t}`)].map((t) => [gist(t), t]))
    const [fc, fw] = [found(c), found(w)]
    for (const [g, t] of fc) if (!fw.has(g)) diffs.push(`${theme ?? 'deck'}, Chromium only: ${t}`)
    for (const [g, t] of fw) if (!fc.has(g)) diffs.push(`${theme ?? 'deck'}, WebKit only: ${t}`)
  }
  if (several) console.log('')
  if (diffs.length) list('engines differ (the same slide laid out differently: look at both screenshots)', diffs)
  else if (runs.every((r) => !r.error)) console.log('engines: Chromium and WebKit find the same')
}
if (several) console.log('')
list('removed Slide API (slides)', removed)
if (roleless.length) console.log(`hint: these slides look like a section (layout="section") and are none: no Agenda lists them. If one starts a section, write Slide(role="section") (its layout follows); if it is only the look, leave it (${roleless.length} slides):\n  ${roleless.join(', ')}`)
if (agendaHooks.length) console.log(`warning: layout="agenda" is no layout any more, but a stylesheet of the page styles .layout-agenda: kept as a hook for it? If not, a Slide with Agenda in it (its look is its own; the layout's parameters are --ar-agenda-* tokens; a hand-written ol is ol.agenda) (${agendaHooks.length} slides; troubleshooting.md, decks written for an older Arao):\n  ${agendaHooks.join(', ')}`)
if (gone.length) console.log(`removed components (${gone.length} slides; troubleshooting.md, decks written for an older Arao):\n  ${gone.join('\n  ')}`)
if (maybeGone.length) console.log(`warning: maybe removed, maybe the deck's own (${maybeGone.length} slides; troubleshooting.md, decks written for an older Arao):\n  ${maybeGone.join('\n  ')}`)
if (zonesOf == null) console.log('zones: not checked (npx arao layouts --json failed)')
else if (strayZones.length) console.log(`warning: templates that are no zone of their layout, placed only if a theme or the deck's CSS styles .ar-zone-<name> (${strayZones.length} slides; npx arao layouts):\n  ${strayZones.join('\n  ')}`)
if (subtitleHeadings.length) console.log(`warning: an h3 right after the title is its subtitle, and these slides have more h3 in the body: did you mean a body heading? Put something before it (a p), or use template(#title) for the header (${subtitleHeadings.length} slides):\n  ${subtitleHeadings.join('\n  ')}`)
if (several) console.log(`themes: ${themes.join(', ')}${offered.length > themes.length ? ` (the deck offers ${offered.join(', ')}; --themes all for every one)` : ''}; engines: ${opts.values.webkit ? 'Chromium, WebKit' : 'Chromium (--webkit for WebKit too)'}`)
console.log(`screenshots: ${outDir}/${several ? '<theme>-<engine>/' : ''}`)
const bad = runs.some((r) => r.error || r.rec.problems.length || r.rec.overflow.size || (opts.values['strict-layout'] && r.rec.layout.size))
process.exit(bad || removed.length || gone.length ? 1 : 0)
