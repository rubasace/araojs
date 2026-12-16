// The QR board's check (#142): every QR code on every slide of the board (/qrboard), in every
// theme, decoded as the browser draws it, its ink measured against its tile. So that a slide whose
// code does not read (its modules the tile's colour, drawn light on dark, too small) cannot pass
// unseen.
//
//   node scripts/qr-board-check.mjs [base URL, http://127.0.0.1:5173] [--deck qrboard]
//
// Needs the playground's dev server (npm run dev) and Playwright's Chromium. Two passes:
//   load    each theme loaded on its own (?theme=)
//   switch  the deck loaded in its first theme, then each other worn with t (Arao's key), as a
//           person at the screen does: a code that keeps the colours it read in the theme before
//           shows here
// On every slide, every code drawn on it (a slide drawn small inside it too) is pictured as drawn
// (an element screenshot) and read by two decoders, devDependencies used here only: jsQR (told not
// to invert: light on dark fails) and paulmillr's qr. Its contrast is measured on the picture: the
// tile (the quiet zone's colour) against the ink (the median of what differs from it in the
// symbol), WCAG's ratio; none differing is 1:1, an invisible code.
// A code with a logo is pictured again with its plate hidden (what the knock-out left shows):
// every pixel within the plate and the gap round it (the plate's own box and corners, as drawn;
// the gap, --ar-qr-logo-gap modules; less 1.5 px for the edge's smoothing) must be the tile's,
// none at 2:1 from it (a module, or part of one, the knock-out did not clear). And again at 150 px
// (in the load pass), the plate checked the same, and read: how many read is said, never a
// failure (a small code is the lint's to warn of: its module size).
// A code fails where neither decoder reads its value, where its ink is under 4.5:1 on its tile
// (the QR lint's floor), where it reads only inverted, or where ink is left within its plate and
// gap (at its size or at 150 px). A code drawn bad on purpose (the lint's fixture: what the lint
// says of it is the point, and a lenient reader may still read it) carries
// data-qb-expect="unreadable" and is left out, counted apart. A code the board shows as fragile
// (data-qb-expect="fragile": a look the board says decoders miss at its size) is read and listed
// with what read it, never as a failure: so it is said on every run. Prints a line per failure and
// a count per pass and theme; exit 1 on any failure.
import { createRequire } from 'node:module'
import decodeQR from 'qr/decode.js'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright-core')
const jsQR = require('jsqr')

const args = process.argv.slice(2)
const deckAt = args.indexOf('--deck')
const deck = deckAt >= 0 ? args.splice(deckAt, 2)[1] : 'qrboard'
const base = (args[0] || 'http://127.0.0.1:5173').replace(/\/$/, '')
const THEMES = ['base', 'meridian', 'aurora', 'carbon', 'terminal', 'dark', 'folio']
const FLOOR = 4.5

// in the page: the picture's pixels, its tile and its ink
async function measure({ png, modules, quiet }) {
  const img = new Image()
  img.src = `data:image/png;base64,${png}`
  await img.decode()
  const c = document.createElement('canvas')
  c.width = img.width; c.height = img.height
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  const { data } = ctx.getImageData(0, 0, c.width, c.height)
  const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }
  const lum = (i) => 0.2126 * lin(data[i]) + 0.7152 * lin(data[i + 1]) + 0.0722 * lin(data[i + 2])
  const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  const W = c.width, m = W / modules, at = (x, y) => (Math.round(y) * W + Math.round(x)) * 4
  // the tile: the quiet zone, halfway in, along the middle of each side
  const ring = []
  for (let t = 0.3; t <= 0.7; t += 0.02) {
    const d = (quiet / 2) * m
    ring.push(lum(at(t * W, d)), lum(at(t * W, W - 1 - d)), lum(at(d, t * W)), lum(at(W - 1 - d, t * W)))
  }
  ring.sort((a, b) => a - b)
  const tile = ring[ring.length >> 1]
  // the ink: what differs from the tile in the symbol (the logo's plate is the tile's colour)
  const ink = []
  const from = quiet * m, to = W - quiet * m, step = Math.max(1, Math.floor(m / 3))
  for (let y = from; y < to; y += step) for (let x = from; x < to; x += step) {
    const l = lum(at(x, y))
    if (ratio(l, tile) >= 1.5) ink.push(l)
  }
  ink.sort((a, b) => a - b)
  const mid = ink.length ? ink[ink.length >> 1] : tile
  return { width: W, data: btoa(Array.from(data, (v) => String.fromCharCode(v)).join('')), contrast: Math.round(ratio(mid, tile) * 10) / 10, inverted: mid > tile }
}

// in the page: ink within the plate and its gap, on the picture of the code with its plate hidden.
// The plate's signed distance (its rounded box, as drawn), in the picture's pixels
async function plateInk({ png, modules, quiet, g }) {
  const img = new Image()
  img.src = `data:image/png;base64,${png}`
  await img.decode()
  const c = document.createElement('canvas')
  c.width = img.width; c.height = img.height
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  const { data } = ctx.getImageData(0, 0, c.width, c.height)
  const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }
  const lum = (i) => 0.2126 * lin(data[i]) + 0.7152 * lin(data[i + 1]) + 0.0722 * lin(data[i + 2])
  const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  const W = c.width, k = W / g.width, m = W / modules, at = (x, y) => (Math.round(y) * W + Math.round(x)) * 4
  const ring = []
  for (let t = 0.3; t <= 0.7; t += 0.02) {
    const d = (quiet / 2) * m
    ring.push(lum(at(t * W, d)), lum(at(t * W, W - 1 - d)), lum(at(d, t * W)), lum(at(W - 1 - d, t * W)))
  }
  ring.sort((a, b) => a - b)
  const tile = ring[ring.length >> 1]
  const [cx, cy, hx, hy] = [(g.x + g.w / 2) * k, (g.y + g.h / 2) * k, (g.w / 2) * k, (g.h / 2) * k]
  const r = Math.min(g.radius * k, hx, hy), reach = g.gap * k - 1.5
  let ink = 0, worst = 1
  for (let y = Math.max(0, Math.floor(cy - hy - reach)); y < Math.min(c.height, Math.ceil(cy + hy + reach)); y++) {
    for (let x = Math.max(0, Math.floor(cx - hx - reach)); x < Math.min(W, Math.ceil(cx + hx + reach)); x++) {
      const qx = Math.abs(x + 0.5 - cx) - (hx - r), qy = Math.abs(y + 0.5 - cy) - (hy - r)
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
      if (d > reach) continue
      const q = ratio(lum((y * W + x) * 4), tile)
      if (q >= 2) ink++
      worst = Math.max(worst, q)
    }
  }
  return { ink, worst: Math.round(worst * 10) / 10, gap: Math.round(g.gap * k * 10) / 10 }
}

// the plate as drawn, in the code's box: its box, its corners, the gap in px
const plateOf = (el) => el.evaluate((q) => {
  const logo = q.querySelector('.ar-qr-logo')
  const svg = q.querySelector('svg')
  if (!logo || !svg) return null
  const r = q.getBoundingClientRect(), p = logo.getBoundingClientRect(), s = svg.getBoundingClientRect()
  // its corners as computed: a share of its side (22%, calc(22%)) or a length (0px)
  const corner = getComputedStyle(logo).borderTopLeftRadius
  const share = /(-?[\d.]+)%/.exec(corner), length = /(-?[\d.]+)px/.exec(corner)
  const radius = share ? (parseFloat(share[1]) / 100) * p.width : length ? parseFloat(length[1]) * (p.width / logo.offsetWidth) : 0
  const m = s.width / +svg.getAttribute('viewBox').split(' ')[2]
  return { x: p.left - r.left, y: p.top - r.top, w: p.width, h: p.height, radius, gap: (parseFloat(getComputedStyle(q).getPropertyValue('--_ar-qr-logo-gap')) || 0) * m, width: r.width }
})

// the plate hidden, the code pictured, the ink round the plate measured
async function knockout(page, el, meta) {
  const g = await plateOf(el)
  if (!g) return null
  await el.evaluate((q) => q.setAttribute('data-qb-bare', ''))
  await page.waitForTimeout(60)
  const png = (await el.screenshot()).toString('base64')
  await el.evaluate((q) => q.removeAttribute('data-qb-bare'))
  return page.evaluate(plateInk, { png, modules: meta.modules, quiet: meta.quiet, g })
}

function read(decoder, width, height, pixels, value) {
  try {
    if (decoder === 'jsqr') {
      if (jsQR(pixels, width, height, { inversionAttempts: 'dontInvert' })?.data === value) return 'ok'
      return jsQR(pixels, width, height, { inversionAttempts: 'onlyInvert' })?.data === value ? 'inverted' : 'no'
    }
    return decodeQR({ width, height, data: pixels }) === value ? 'ok' : 'no'
  } catch {
    return 'no'
  }
}

// the board's slides (not the ones drawn small inside them), and the one on screen
const slidesOf = (page) => page.evaluate(() => [...document.querySelectorAll('.ar-slide')].filter((s) => !s.closest('.qb-scene')).length)

async function checkSlide(page, theme, n, pass, failures) {
  await page.evaluate((n) => { location.hash = `#/${n}` }, n)
  await page.waitForTimeout(900)
  await page.waitForFunction(() => !document.querySelector('.ar-qr[data-ar-busy]'), null, { timeout: 15000 }).catch(() => {})
  const codes = await page.evaluateHandle(() => {
    const slide = [...document.querySelectorAll('.ar-slide')].find((s) => !s.closest('.qb-scene') && getComputedStyle(s).display !== 'none' && s.offsetWidth)
    return slide ? [...slide.querySelectorAll('.ar-qr')].filter((q) => q.offsetWidth > 0) : []
  })
  const count = await codes.evaluate((list) => list.length)
  let checked = 0
  for (let i = 0; i < count; i++) {
    const el = await codes.evaluateHandle((list, i) => list[i], i)
    const meta = await el.evaluate((q) => ({
      value: q.getAttribute('data-ar-qr-value'), drawn: !!q.querySelector('.ar-qr-modules'),
      modules: +(q.querySelector('svg')?.getAttribute('viewBox')?.split(' ')[2] || 0),
      quiet: parseFloat(getComputedStyle(q).getPropertyValue('--_ar-qr-quiet-zone')) || 4,
      expect: q.getAttribute('data-qb-expect'),
    }))
    const where = `${pass} ${theme}, slide ${n}, QR ${i + 1} ("${meta.value}")`
    if (meta.expect === 'unreadable') { left.add(`slide ${n}, QR ${i + 1}`); continue }
    checked++
    if (!meta.drawn) { failures.push(`${where}: not drawn`); continue }
    const png = (await el.screenshot()).toString('base64')
    const m = await page.evaluate(measure, { png, modules: meta.modules, quiet: meta.quiet })
    const pixels = new Uint8ClampedArray(Buffer.from(m.data, 'base64'))
    const height = pixels.length / 4 / m.width
    const reads = { jsqr: read('jsqr', m.width, height, pixels, meta.value), paulmillr: read('paulmillr', m.width, height, pixels, meta.value) }
    const reads_ = reads.jsqr === 'ok' || reads.paulmillr === 'ok'
    const said = `jsQR ${reads.jsqr}, paulmillr ${reads.paulmillr}, ${m.contrast}:1${m.inverted ? ' light on dark' : ''}`
    // the knock-out: at its size, and (load) at 150px
    const plate = await knockout(page, el, meta)
    if (plate) {
      plates.checked++
      if (plate.ink) failures.push(`${where}: ${plate.ink} px of ink within its plate and gap (${plate.gap} px), up to ${plate.worst}:1`)
    }
    if (plate && pass === 'load') {
      await el.evaluate((q) => q.setAttribute('data-qb-small', ''))
      await page.waitForTimeout(120)
      const shot = (await el.screenshot()).toString('base64')
      const sm = await page.evaluate(measure, { png: shot, modules: meta.modules, quiet: meta.quiet })
      const px = new Uint8ClampedArray(Buffer.from(sm.data, 'base64'))
      const ok = ['jsqr', 'paulmillr'].some((d) => read(d, sm.width, px.length / 4 / sm.width, px, meta.value) === 'ok')
      const small = await knockout(page, el, meta)
      await el.evaluate((q) => q.removeAttribute('data-qb-small'))
      await page.waitForTimeout(60)
      plates.small++
      if (ok) plates.smallRead++
      else plates.smallMissed.push(`${where}`)
      if (small.ink) failures.push(`${where}, at 150px: ${small.ink} px of ink within its plate and gap (${small.gap} px), up to ${small.worst}:1`)
    }
    if (meta.expect === 'fragile') { fragile.push(`${where}: ${reads_ ? 'reads' : 'does not read'} (${said})`); continue }
    if (!reads_) failures.push(`${where}: does not read (${said})`)
    else if (reads.jsqr === 'inverted' || m.inverted) failures.push(`${where}: light on dark (${said})`)
    else if (m.contrast < FLOOR) failures.push(`${where}: its ink ${m.contrast}:1 on its tile, under ${FLOOR}:1 (${said})`)
  }
  return checked
}

const browser = await chromium.launch()
const failures = []
const left = new Set() // the codes drawn bad on purpose
const fragile = [] // the codes the board shows as fragile: what read them
const plates = { checked: 0, small: 0, smallRead: 0, smallMissed: [] } // the knock-outs checked
// the check's own rules in the page: a code's plate hidden, a code drawn small
const CHECK_CSS = '.ar-qr[data-qb-bare] .ar-qr-logo { visibility: hidden !important } .ar-qr[data-qb-small] { --ar-qr-size: 150px !important }'
const counts = []
// load: each theme on its own
for (const theme of THEMES) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  await page.goto(`${base}/${deck}?theme=${theme}#/1`)
  await page.waitForSelector('.ar-slide', { timeout: 30000 })
  await page.addStyleTag({ content: CHECK_CSS })
  await page.waitForTimeout(1500)
  let codes = 0
  const before = failures.length
  for (let n = 1; n <= await slidesOf(page); n++) codes += await checkSlide(page, theme, n, 'load', failures)
  counts.push(`load ${theme}: ${codes} codes, ${failures.length - before} failing`)
  await page.close()
}
// switch: the first theme, then each other worn with t
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  await page.goto(`${base}/${deck}?theme=${THEMES[0]}#/1`)
  await page.waitForSelector('.ar-slide', { timeout: 30000 })
  await page.addStyleTag({ content: CHECK_CSS })
  await page.waitForTimeout(1500)
  for (let t = 1; t < THEMES.length; t++) {
    await page.keyboard.press('t')
    await page.waitForTimeout(800)
    const theme = await page.evaluate(() => new URL(location.href).searchParams.get('theme'))
    let codes = 0
    const before = failures.length
    for (let n = 1; n <= await slidesOf(page); n++) codes += await checkSlide(page, theme, n, 'switch', failures)
    counts.push(`switch → ${theme}: ${codes} codes, ${failures.length - before} failing`)
  }
  await page.close()
}
await browser.close()

console.log(counts.join('\n'))
console.log(`knock-outs: ${plates.checked} plates clear of ink at their size; ${plates.small} again at 150px, ${plates.smallRead} of them read there${plates.smallMissed.length ? ` (not: ${plates.smallMissed.join('; ')})` : ''}`)
if (fragile.length) console.log(`declared fragile (${fragile.filter((f) => f.includes('does not read')).length} of ${fragile.length} reads fail):\n${fragile.map((f) => `  ${f}`).join('\n')}`)
if (left.size) console.log(`left out, drawn bad on purpose (the lint's fixture): ${[...left].join(', ')}`)
if (failures.length) {
  console.log(`\n${failures.length} failing:`)
  for (const f of failures) console.log(`  ${f}`)
  process.exitCode = 1
} else console.log('\nevery code reads, dark on light, at 4.5:1 or more')
