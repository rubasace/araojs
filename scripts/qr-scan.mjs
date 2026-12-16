// The QR's scannability check (#142, a prototype): every option of the QR board, in every theme,
// decoded from what the browser draws. (A deck's own QR codes are decoded by the skill's
// check-deck script, with jsQR, as drawn on its slides; this measures the board's options.)
//
//   node scripts/qr-scan.mjs [base URL, http://127.0.0.1:5173] [--json <file>] [--summary <file>]
//
// Needs the playground's dev server (npm run dev) and Playwright's Chromium. It opens the scan
// fixture (playground/src/decks/QrScan.vue: each option a slide, its codes on it, a short and a
// long address with no logo and with one, or, for the logo plate's options, with each of four test
// logos: a transparent mark, an app icon, a wordmark, a photo), takes a picture of each code as
// drawn (an element screenshot: the tile, the symbol and the plate over it) and reads it back
// three ways, as
// Sidevoice's design system read its QR:
//   sharp  the picture as drawn (400 css px a code: 6 to 11 px a module)
//   small  scaled down to 3 px a module (the least a camera at arm's length reads)
//   soft   at 4 px a module, halved and scaled back up (a camera's blur)
// with two decoders, devDependencies used here only: jsQR (the strictest of the three Sidevoice
// measured) and paulmillr's qr (the one its design system reads with). A read is the value back,
// dark on light: jsQR is told not to invert, and one it reads only inverted (light on dark) is a
// failure, flagged "inverted".
// The looks (the board's presets, the logo plate's options and the colour options) are read in
// every theme; the shapes (each eye's outer part round the rounded inner one, each inner part in
// the rounded outer one, each module shape) in one, meridian: a shape reads the same in any
// colours, and the colours are the looks' part.
// And the contrast: each colour the symbol is drawn in (its modules, the gradient's edge, the
// eyes' outer and inner parts) against the tile, WCAG's ratio, the lowest of them.
// Prints a table; --json writes every read, --summary what the board shows (counts, failures).
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import decodeQR from 'qr/decode.js'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright-core')
const jsQR = require('jsqr')
const VERSIONS = { jsqr: require('jsqr/package.json').version, paulmillr: JSON.parse(readFileSync(new URL('../node_modules/qr/package.json', import.meta.url), 'utf8')).version }

const args = process.argv.slice(2)
const jsonAt = args.indexOf('--json')
const jsonFile = jsonAt >= 0 ? args.splice(jsonAt, 2)[1] : null
const summaryAt = args.indexOf('--summary')
const summaryFile = summaryAt >= 0 ? args.splice(summaryAt, 2)[1] : null
const base = (args[0] || 'http://127.0.0.1:5173').replace(/\/$/, '')
const THEMES = ['base', 'meridian', 'aurora', 'carbon', 'terminal', 'dark', 'folio']
const SHAPES_THEME = 'meridian'
const WAYS = ['sharp', 'small', 'soft']
const DECODERS = ['jsqr', 'paulmillr']
const isShape = (variant) => variant.includes(':')

// in the page: a code's picture each way, as RGBA (base64)
async function pictures({ png, modules }) {
  const image = new Image()
  image.src = `data:image/png;base64,${png}`
  await image.decode()
  const scaled = (source, w) => {
    const c = document.createElement('canvas')
    c.width = c.height = w
    const ctx = c.getContext('2d', { willReadFrequently: true })
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(source, 0, 0, w, w)
    return c
  }
  const four = scaled(image, modules * 4)
  const canvases = { sharp: scaled(image, image.width), small: scaled(image, modules * 3), soft: scaled(scaled(four, Math.round(four.width / 2)), four.width) }
  const out = {}
  for (const [way, c] of Object.entries(canvases)) {
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height)
    let s = ''
    for (let i = 0; i < data.length; i += 0x8000) s += String.fromCharCode(...data.subarray(i, i + 0x8000))
    out[way] = { width: c.width, data: btoa(s) }
  }
  return out
}

// in the page: the colours the code is drawn in, against its tile
function measure(el) {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgb = (colour) => {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1, 1)
    ctx.fillStyle = colour; ctx.fillRect(0, 0, 1, 1)
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }
  const lum = (c) => c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05) }
  const tile = rgb(getComputedStyle(el).backgroundColor)
  const fill = (sel, prop = 'fill') => { const e = el.querySelector(sel); return e ? rgb(getComputedStyle(e)[prop]) : null }
  const gradient = !!el.querySelector('radialGradient')
  const parts = {
    modules: gradient ? fill('.ar-qr-stop-centre', 'stopColor') : fill('.ar-qr-modules'),
    edge: gradient ? fill('.ar-qr-stop-edge', 'stopColor') : null,
    eyes: fill('.ar-qr-eye-outer'),
    inner: fill('.ar-qr-eye-inner'),
  }
  const ratios = Object.fromEntries(Object.entries(parts).filter(([, c]) => c).map(([k, c]) => [k, Math.round(ratio(c, tile) * 10) / 10]))
  return { ratios, min: Math.min(...Object.values(ratios)), inverted: lum(parts.modules) > lum(tile) }
}

function decode(decoder, { width, data }, value) {
  const pixels = new Uint8ClampedArray(Buffer.from(data, 'base64'))
  try {
    if (decoder === 'jsqr') {
      if (jsQR(pixels, width, width, { inversionAttempts: 'dontInvert' })?.data === value) return 'ok'
      return jsQR(pixels, width, width, { inversionAttempts: 'onlyInvert' })?.data === value ? 'inverted' : 'fail'
    }
    return decodeQR({ width, height: width, data: pixels }) === value ? 'ok' : 'fail'
  } catch {
    // either throws on a picture it cannot place: a code it does not read
    return 'fail'
  }
}

const browser = await chromium.launch()
const results = {}
for (const theme of THEMES) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  await page.goto(`${base}/qrscan?theme=${theme}#/1`)
  await page.waitForSelector('.ar-qr svg', { timeout: 30000 })
  const variants = await page.evaluate(() => [...document.querySelectorAll('.qs-variant[data-variant]')].map((e) => e.dataset.variant))
  for (const [i, variant] of variants.entries()) {
    if (isShape(variant) && theme !== SHAPES_THEME) continue
    await page.evaluate((n) => { location.hash = `#/${n}` }, i + 1)
    await page.waitForTimeout(600)
    const codes = page.locator(`.ar-qr[data-variant="${variant}"]`)
    for (let c = 0; c < await codes.count(); c++) {
      const code = codes.nth(c)
      if (!await code.isVisible()) continue
      await page.waitForFunction((el) => !el.hasAttribute('data-ar-busy'), await code.elementHandle(), { timeout: 10000 }).catch(() => {})
      const meta = await code.evaluate((el) => ({
        value: el.getAttribute('aria-label'), logo: el.dataset.logo, version: +el.dataset.arQrVersion, ecc: el.dataset.arQrEcc,
        modules: +el.querySelector('svg').getAttribute('viewBox').split(' ')[2], logoModules: +(el.dataset.arQrLogo || 0),
      }))
      const shots = await page.evaluate(pictures, { png: (await code.screenshot()).toString('base64'), modules: meta.modules })
      const colours = await code.evaluate(measure)
      const reads = Object.fromEntries(DECODERS.map((d) => [d, Object.fromEntries(WAYS.map((w) => [w, decode(d, shots[w], meta.value)]))]))
      ;((results[variant] ??= {})[theme] ??= []).push({
        value: meta.value.length > 40 ? 'long' : 'short', logo: meta.logo, version: meta.version, ecc: meta.ecc, logoModules: meta.logoModules,
        reads, contrast: colours.min, ratios: colours.ratios, inverted: colours.inverted,
      })
    }
  }
  await page.close()
}
await browser.close()

// per option: per decoder, how many reads came back (codes x ways, in each theme it was read in),
// what failed, and the lowest contrast in each theme
const summary = {}
for (const [variant, byTheme] of Object.entries(results)) {
  const s = (summary[variant] = { themes: {}, failures: {} })
  for (const d of DECODERS) {
    s[d] = { reads: 0, of: 0 }
    s.failures[d] = []
  }
  for (const [theme, codes] of Object.entries(byTheme)) {
    s.themes[theme] = { contrast: Math.min(...codes.map((r) => r.contrast)), inverted: codes.some((r) => r.inverted), of: codes.length * WAYS.length }
    for (const d of DECODERS) {
      const ok = codes.reduce((n, r) => n + WAYS.filter((w) => r.reads[d][w] === 'ok').length, 0)
      s.themes[theme][d] = ok
      s[d].reads += ok
      s[d].of += codes.length * WAYS.length
      for (const r of codes) for (const w of WAYS) if (r.reads[d][w] !== 'ok') s.failures[d].push(`${theme} ${r.value}${r.logo === 'off' ? '' : r.logo === 'on' ? '+logo' : `+${r.logo}`} ${w}${r.reads[d][w] === 'inverted' ? ' (inverted)' : ''}`)
    }
  }
}

const pad = (v, w) => String(v).padEnd(w)
console.log(`reads of each option's codes x 3 ways (sharp, small, soft) in each theme (4 codes: of 12; a plate's 8: of 24): j jsQR ${VERSIONS.jsqr}, p paulmillr qr ${VERSIONS.paulmillr}; the lowest contrast on the tile; inv: light on dark`)
console.log(pad('look', 16) + THEMES.map((t) => pad(t, 20)).join(''))
for (const [variant, s] of Object.entries(summary)) {
  if (isShape(variant)) continue
  console.log(pad(variant, 16) + THEMES.map((t) => {
    const x = s.themes[t]
    return pad(x ? `j${x.jsqr} p${x.paulmillr}${x.of !== 12 ? `/${x.of}` : ''} ${x.contrast.toFixed(1)}${x.inverted ? ' inv' : ''}` : '-', 20)
  }).join(''))
}
console.log(`\nshapes, in ${SHAPES_THEME}: reads of 12 (j jsQR, p paulmillr), and what failed`)
for (const [variant, s] of Object.entries(summary)) {
  if (!isShape(variant)) continue
  const failed = DECODERS.filter((d) => s.failures[d].length).map((d) => `${d[0]}: ${s.failures[d].map((f) => f.replace(`${SHAPES_THEME} `, '')).join(', ')}`)
  console.log(`${pad(variant, 18)} j${s.jsqr.reads} p${s.paulmillr.reads}  ${failed.join('; ')}`)
}
console.log('\nlooks: what failed')
for (const [variant, s] of Object.entries(summary)) {
  if (isShape(variant)) continue
  for (const d of DECODERS) if (s.failures[d].length) console.log(`  ${variant} ${d}: ${s.failures[d].join(', ')}`)
}
if (jsonFile) {
  writeFileSync(jsonFile, JSON.stringify({ decoders: VERSIONS, themes: THEMES, shapesTheme: SHAPES_THEME, ways: WAYS, summary, results }) + '\n')
  console.log(`written: ${jsonFile}`)
}
// --summary: what the board shows (QrBoard.vue): each option's counts and failures, and its codes'
// versions and levels as drawn in the shapes' theme
if (summaryFile) {
  const codes = Object.fromEntries(Object.entries(results).map(([v, byTheme]) => [v, (byTheme[SHAPES_THEME] ?? []).map(({ value, logo, version, ecc, logoModules }) => ({ value, logo, version, ecc, logoModules }))]))
  writeFileSync(summaryFile, JSON.stringify({ decoders: VERSIONS, themes: THEMES, shapesTheme: SHAPES_THEME, ways: WAYS, summary, codes }, null, 1) + '\n')
  console.log(`written: ${summaryFile}`)
}
