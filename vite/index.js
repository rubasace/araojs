// Vite plugin for Arao: everything a slides project needs in its vite.config.js.
//   import arao from 'araojs/vite'
//   export default defineConfig({ plugins: [arao()] })
// It brings @vitejs/plugin-vue along (with Pug for the templates), so the project adds neither;
// Vue's options go in arao({ vue: { … } }). Do not add vue() as well: the plugin would run twice.
//
// It exposes the project's folders as virtual modules, so slides name files and need no imports:
//   decks     /talk                       default src/decks      (each .vue file directly in it)
//   snippets  <Snippet file="App.java">   default src/snippets   (source text, loaded lazily)
//   images    <Img file="team.jpg">       default src/images     (URLs; subfolders allowed)
//   themes    Deck(:themes="['venue']")   default src/themes     (each .css file directly in it;
//                                                                 a list of folders and packages)
//   layouts   Slide(layout="epigraph")    default src/layouts    (each .css file directly in it)
//   arao({ decks: 'src/decks', snippets: 'src/snippets', images: 'src/images', themes: 'src/themes', layouts: 'src/layouts' })
// A folder is a path relative to the Vite root, or an absolute path. One outside the root
// ("../shared/images") works the same: the dev server is allowed to serve it (server.fs.allow)
// and watches it. A folder that was set but does not exist is reported when Vite starts.
//
// Decks: one lazily loaded chunk each; createDeckApp() picks one from the URL's path, /<file name>
// (after the base). The export CLI (arao export) asks this plugin for them (api.decks()), so both
// see the same decks.
// A deck's path is the app's page at another URL: the dev server and vite preview answer it with
// index.html (Vite's SPA fallback). A static host answers it with 404.html where it has nothing
// else (GitHub Pages, and most hosts can be told to): the build writes index.html again as
// 404.html, next to it, unless the project's public folder has a 404.html of its own.
//
// Images: only pictures are taken (png, jpg, jpeg, gif, webp, avif, svg, in any case); anything
// else in the folder (notes, sources, .psd) stays out of the build. Names are case-sensitive,
// as on most servers: file="Team.jpg" is not team.jpg.
// Their URLs are eager: a slide renders its pictures at once, with no async hop, so a slide
// never shows an empty box first. The cost: every slide is in the page from the start, so the
// browser fetches every picture the deck uses when it opens. Size photos for the screen: text and
// SVG stay sharp at any scale, but a photo is upscaled with the canvas, so for 4K a full-slide
// background wants ~3840 px wide (twice its size in canvas px); prefer WebP/AVIF/JPEG for photos.
//
// Themes come only from their sources: first the library's own (its themes/ folder, one file per
// theme: `meridian`, the theme a deck wears unless it lists others, and `base`, the engine's
// defaults as they are, both always; and the other built-in themes, all of them unless arao({
// builtinThemes }) says false or which); then arao({ themes }), the project's,
// one source or a list of them, in order (default 'src/themes'):
//   a folder    a path, as the other folders ('src/themes', '../shared/themes', './themes': a
//               folder at the root needs the "./", else it reads as a package's name)
//   a package   a bare lowercase npm name ('arao-themes', '@acme/arao-themes'), installed:
//               its themes are the .css files of its themes/ folder, or of the folder its
//               package.json names ("arao": { "themes": "css" }). A package not installed, or
//               one that gives no theme, stops the build.
// Every .css file directly in a source's folder is loaded, after the engine's own CSS, with nothing
// to import (virtual:arao/theme-styles), source after source, and names the themes of its
// [data-theme="<name>"] selectors (one file may hold several; comments, :not(…) and names with
// white space do not count), and of the local partials it @import-s: virtual:arao/themes gives the
// engine those names, in the order a Deck without themes offers them: 'meridian' first, then the
// project's, source after source, then the built-in ones. A file that names none is still loaded
// (shared rules, fonts) and Vite says so. Subfolders hold what the themes use (pictures, @import-ed
// partials), and are not loaded on their own. A name two of the project's sources give is offered
// once, where it comes first, and Vite warns: both files are loaded and both apply; at equal
// specificity the later source wins. A project theme named like a built-in one replaces it: the
// built-in file is not loaded at all (nor its fonts), and Vite says so (but for 'base', the
// defaults, which a project's own refines). A built-in theme turned off (builtinThemes) is not loaded either: its CSS, and so
// its fonts, stay out of the build.
// Sources are taken by their real folder (symlinks resolved: a linked package is watched where its
// files are), and one named twice counts once.
// A theme no source gives (a CSS file the project imports itself) is not one: a deck that lists it
// is warned and does not wear it. Its folder or its package goes in arao({ themes }).
//
// Layouts are CSS, one file per layout, named as the layout: <name>.css styles the slides of
// Slide(layout="<name>"), whose section carries the class layout-<name>; the engine has no code of
// its own for any of them. First the library's own (its layouts/ folder: cover, section, split,
// grid, image-left, image-right, full), then the project's,
// arao({ layouts }), one folder (default 'src/layouts'): every .css file directly in it. All of
// them are loaded, with nothing to import (virtual:arao/layout-styles), after the engine's CSS and
// before the themes' (so a theme's rule
// wins over a layout's of the same specificity), the library's first. A project file named like a
// library one replaces it: the library's file is not loaded at all, and Vite says so. A file whose
// name is no layout's (letters, digits, - and _), or that never names .layout-<name>, is loaded
// all the same, and Vite warns. Subfolders hold what the layouts use, and are not loaded on their
// own.
// Their parameters: each token of its own a layout's CSS reads, --ar-layout-<name>-<thing>, is an
// attribute layout-<thing> of Slide(layout="<name>"), set as that token on the slide
// (layout-params.js says which tokens are, and names their attributes; Slide.vue sets them). The engine has them from
// virtual:arao/layout-tokens (by layout, its parameters: the library's loaded and the project's,
// one of the project's replacing the library's of its name), and what each takes, for those its
// doc block lists values for ({a|b}, {0..1}: layout-docs.js), which Slide warns about in
// development (src/core/layout-values.ts). A token of a project file that is
// no attribute (its name is not lower-case kebab-case) still works in style or a theme, and Vite
// warns, once.
// A layout file added, removed or edited so that the parameters (or what they take) change
// reloads the page.
// Their names and parameters, for the editor and vue-tsc: Slide is typed with SlideLayouts, the
// library's layouts (its types, generated from its layouts/) with the project's over them,
// ProjectLayouts, which the plugin fills in a declaration file, src/arao-layouts.d.ts (where a
// Vite project's tsconfig includes it: src/**), when Vite starts (dev server or build) and again
// when a layout file changes. Only if its text changes, so it never stirs the watcher for
// nothing; only once the project has a layout of its own (it stays, emptied, if the last one
// goes); only valid names. arao({ dts: 'path' }) moves it (from the Vite root), arao({ dts:
// false }) turns it off.
// What each layout says of itself: the doc block its file starts with (layout-docs.js: what it is
// for, an example, its zones, its parameters described). It is in the types, on each layout's
// entry and its layout member (an editor shows it on hovering layout="…"), its parameters' and its
// zones' descriptions on theirs; a layout's zones (its @zone and the .ar-zone-<name> its CSS
// styles) are the named templates Slide takes for it (ProjectLayoutZones, in the same file). The
// arao layouts command prints all of it, for every layout the project has (api.layouts()). A
// project file with no doc block is a layout all the same; what a doc block gets wrong (a @param
// naming no token, an unknown tag…) Vite warns about, once, and so it does about a colour or a
// length the file writes as a literal instead of a token (layout-literals.js).
//
// Icons: <Icon name="lucide:rocket"> draws an icon of an installed Iconify set (@iconify-json/<prefix>),
// resolved here, at build time: the source is read for the names it uses and only those go into
// virtual:arao/icons (icons.js). arao({ icons: ['lucide:rocket'] }) adds names the source
// does not spell out (built at runtime). The icons the library's own components draw (a Callout's,
// one per type: callout-types.js) are always built in: the library's source is never read.
//
// Fonts: a font family a theme names in a --ar-font-* token is fetched from a font
// provider (Google Fonts, Bunny…) and served with the deck (fonts.js, fontless).
// arao({ fonts: false }) turns it off; arao({ fonts: { … } }) passes fontless's options.
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { normalizePath, searchForWorkspaceRoot } from 'vite'
import { fonts } from './fonts.js'
import { CALLOUT_ICONS } from './callout-types.js'
import { createIcons, forced } from './icons.js'
import { DEFAULT_LAYOUT, describeLayout, layoutEntry, takes, valueSpec, zonesEntry } from './layout-docs.js'
import { cssCode } from './layout-params.js'
import shortcuts from './shortcuts.js'

const require = createRequire(import.meta.url)
// the package's own name, so that renaming it on publish needs no change here
const { name: PACKAGE } = require('../package.json')

/**
 * arao()'s options: the three content folders (paths from the Vite root, or absolute), the theme
 * sources (a folder or a package, or a list of them), the built-in themes to load (true: all,
 * false: none but meridian and base, or their names and those two), the project's layouts
 * folder, the declaration file of its layouts' names (true: src/arao-layouts.d.ts, a path from the
 * Vite root, or false: none), icon names to include whatever the source says, the web fonts
 * (fonts.js), and the options of Vue's own plugin (plugin-vue).
 * @typedef {{ decks?: string, snippets?: string, images?: string, themes?: string | string[], builtinThemes?: boolean | string[], layouts?: string, dts?: boolean | string, icons?: string[], fonts?: import('./fonts.js').FontsOption, vue?: import('@vitejs/plugin-vue').Options }} AraoOptions
 * @typedef {'decks' | 'snippets' | 'images'} Folder
 * @typedef {{ spec: string, dir: string, pkg: string | null, label: string, files?: string[] }} ThemeSource
 * A layout the project has (api.layouts()): what it is (layout-docs.js), where it comes from (the
 * engine: default; the library's layouts/; the project's folder), its file (none for default),
 * whether it replaces the library's of its name, whether its name is a layout's (validName: a
 * slide can name it), and what its file gets wrong (its doc block's problems, its tokens that are
 * no attribute, a name that is no layout's, a file that styles no slide).
 * @typedef {import('./layout-docs.js').LayoutInfo & { source: 'engine' | 'library' | 'project',
 *   file: string | null, replaces: boolean, validName: boolean }} ProjectLayout
 */

const IMAGES = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg']
/** @type {Record<Folder, string>} */
const DEFAULTS = { decks: 'src/decks', snippets: 'src/snippets', images: 'src/images' }
const DEFAULT_THEMES = 'src/themes'
// the library's own themes: the themes/ folder at the package's root, one file per theme, named
// as the theme (<name>.css), read and loaded like a theme package's, always the first source. It
// must hold DEFAULT_THEME and BARE_THEME, both always loaded, whatever builtinThemes says:
// DEFAULT_THEME is the one a Deck without themes offers first, and so wears, and the one a list
// left with no theme falls back to (state/theme.ts); BARE_THEME is the engine's defaults as they
// are, with only what its page needs to read (what every deck wore before DEFAULT_THEME was
// meridian). The others are loaded as
// builtinThemes says. No theme of the library is named 'default'
const BUILTIN_THEMES = fileURLToPath(new URL('../themes', import.meta.url))
const DEFAULT_THEME = 'meridian'
const BARE_THEME = 'base'
const ALWAYS_THEMES = [DEFAULT_THEME, BARE_THEME]
// the library's own layouts: the layouts/ folder at the package's root, one file per layout, named
// as the layout (<name>.css), always loaded but where the project has a file of the same name
const BUILTIN_LAYOUTS = fileURLToPath(new URL('../layouts', import.meta.url))
const DEFAULT_LAYOUTS = 'src/layouts'
// what a layout's name may be: it becomes a class, layout-<name>
const LAYOUT_NAME = /^[A-Za-z0-9_-]+$/
// the declaration file of the project's layouts' names (see the top), from the Vite root
const DEFAULT_DTS = 'src/arao-layouts.d.ts'
// how long after a layout file's last reported change the declaration file is written for it
// (watchChange, below): past the watcher's throttle of a file's changes (50 ms)
const SETTLE_MS = 150
// a source that is a package's name, not a path: a bare lowercase npm name, 'name' or
// '@scope/name' (npm's rules: lowercase letters, digits, - . _ ~); anything else, or a name
// written with './', is a folder
const PACKAGE_NAME = /^(?:@[a-z0-9~][a-z0-9._~-]*\/)?[a-z0-9~][a-z0-9._~-]*$/

// what each folder's glob takes, and how; and what a missing folder means
/** @type {Record<Folder, { pattern: string, options?: string, missing: string }>} */
const modules = {
  decks: { pattern: '*.vue', options: '{}', missing: 'createDeckApp() has no deck to open' },
  snippets: { pattern: '**/*', options: "{ query: '?raw', import: 'default' }", missing: 'files named in slides will show as missing' },
  images: { pattern: `**/*.{${IMAGES}}`, options: "{ query: '?url', import: 'default', eager: true, caseSensitive: false }", missing: 'files named in slides will show as missing' },
}
// the themes have their own two modules (load, below): the names, and the styles

// the files of a folder with an extension, by name without it: what import.meta.glob takes for
// '*<ext>' (files directly in it or symlinks to files, not dotfiles, case-sensitive)
/** @param {string} folder @param {string} ext @returns {string[]} */
function filesIn(folder, ext) {
  let entries
  try {
    entries = readdirSync(folder, { withFileTypes: true })
  } catch {
    return []
  }
  return entries
    .filter((e) => !e.name.startsWith('.') && e.name.endsWith(ext)
      && (e.isFile() || (e.isSymbolicLink() && statSync(join(folder, e.name), { throwIfNoEntry: false })?.isFile())))
    .map((e) => e.name.slice(0, -ext.length))
    .sort()
}
/** @param {string} folder */
const decksIn = (folder) => filesIn(folder, '.vue')

// the themes a stylesheet names: its [data-theme="<name>"] selectors (quoted or not, any case
// flag), not [data-theme^="…"] and the like, nor one inside :not(…), nor what its comments say.
// A name is read as the browser reads it: CSS escapes resolved ("caf\e9" is café), nothing
// trimmed. A name with white space in it is no theme's (state/deck.js turns it down too): it goes
// to `spaced`, for a warning. What the sheet @import-s goes to `imports`, as written.
const THEME_SELECTOR = /\[\s*data-theme\s*=\s*(?:"((?:\\[\s\S]|[^"\\])*)"|'((?:\\[\s\S]|[^'\\])*)'|((?:\\[0-9a-f]{1,6}\s?|\\[\s\S]|[^\s"'\]\\])+))\s*(?:[is]\s*)?\]/gi
const IMPORT = /@import\s+(?:url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)|"([^"]*)"|'([^']*)')/gi
// CSS escapes, as CSS reads them: \<1-6 hex digits> with one white space after them (a code
// point), \<newline> (a string's line continuation: nothing), \<any other character> (itself)
/** @param {string} s */
const unescapeCss = (s) => s.replace(/\\(?:([0-9a-f]{1,6})(?:\r\n|[ \t\n\r\f])?|(\r\n|[\n\r\f])|([\s\S]))/gi, (/** @type {string} */ _, /** @type {string} */ hex, /** @type {string} */ nl, /** @type {string} */ ch) => {
  if (nl) return ''
  if (ch) return ch
  const cp = parseInt(hex, 16)
  return cp === 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff) ? '�' : String.fromCodePoint(cp)
})
// the text without what each :not(…) holds (its parentheses nested; strings and escapes skipped)
/** @param {string} css */
function withoutNot(css) {
  let out = ''
  let from = 0
  for (const m of css.matchAll(/:not\(/gi)) {
    if (m.index < from) continue // inside a :not(…) already cut
    out += css.slice(from, m.index)
    let i = m.index + m[0].length
    for (let depth = 1, /** @type {string | null} */ quote = null; i < css.length && depth; i++) {
      const c = css[i]
      if (c === '\\') i++
      else if (quote) quote = c === quote ? null : quote
      else if (c === '"' || c === "'") quote = c
      else if (c === '(') depth++
      else if (c === ')') depth--
    }
    from = i
  }
  return out + css.slice(from)
}
/** @param {string} css */
function themesOf(css) {
  /** @type {Set<string>} */
  const names = new Set()
  /** @type {Set<string>} */
  const spaced = new Set()
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of withoutNot(text).matchAll(THEME_SELECTOR)) {
    const name = unescapeCss(m[1] ?? m[2] ?? m[3])
    if (/\s/.test(name)) spaced.add(name)
    else if (name) names.add(name)
  }
  const imports = [...text.matchAll(IMPORT)].map((m) => m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5])
  return { names, spaced, imports }
}
// the local file an @import names, or null: a path relative to the sheet, or from the root
// ("/styles/x.css"). A URL, a package's file (what is not next to the sheet) or a missing file is
// not followed: the browser still loads it, but the themes it names are no theme (put its folder
// or package in arao({ themes }))
/** @param {string} path @param {string} from @param {string} root */
function importedFile(path, from, root) {
  const p = path.replace(/[?#].*$/, '')
  if (!p || /^[a-z][a-z\d+.-]*:/i.test(p) || p.startsWith('//')) return null
  const file = p.startsWith('/') ? join(root, p) : resolve(dirname(from), p)
  return statSync(file, { throwIfNoEntry: false })?.isFile() ? file : null
}
// a themes folder: every name its files give, sorted (the reader's alphabetical order, code-point
// order between names that differ only in case); the files that give none; the names skipped for
// their white space ({ file, name }); and every file read (the folder's and the local partials
// they @import, followed all the way down), for the dev server to follow
/** @param {string} a @param {string} b */
const byName = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }) || (a < b ? -1 : a > b ? 1 : 0)
/** @param {string} folder @param {string} root @param {string[] | null} [only] the files to read (names without .css), else all */
function themesIn(folder, root, only = null) {
  /** @type {Set<string>} */
  const names = new Set()
  /** @type {string[]} */
  const unnamed = []
  /** @type {{ file: string, name: string }[]} */
  const spaced = []
  /** @type {Set<string>} */
  const sources = new Set()
  for (const file of filesIn(folder, '.css').filter((n) => !only || only.includes(n)).map((n) => `${n}.css`)) {
    /** @type {Set<string>} */
    const found = new Set()
    /** @type {Set<string>} */
    const seen = new Set()
    /** @param {string} path */
    const read = (path) => {
      if (seen.has(path)) return
      seen.add(path)
      sources.add(normalizePath(path))
      let sheet
      try {
        sheet = themesOf(readFileSync(path, 'utf8'))
      } catch {
        return
      }
      for (const n of sheet.names) found.add(n)
      for (const n of sheet.spaced) spaced.push({ file: path, name: n })
      for (const i of sheet.imports) {
        const partial = importedFile(i, path, root)
        if (partial) read(partial)
      }
    }
    read(join(folder, file))
    if (!found.size) unnamed.push(file)
    for (const n of found) names.add(n)
  }
  return { names: [...names].sort(byName), unnamed, spaced, sources }
}

// The theme sources, resolved: the library's own (BUILTIN_THEMES, a package source named after the
// package; files, the built-in themes enabled), then the ones arao({ themes }) names, each a folder ({ spec, dir, pkg: null }) or an
// installed package's themes folder ({ spec, dir, pkg: its name }); dir is its real path (symlinks
// resolved), each real folder once (naming the library's own package adds nothing); label is how
// messages name it. A package is looked up as Node does, in node_modules from the root up, else
// through Node's resolution (Yarn PnP); its folder is themes/, or what its package.json says
// ("arao": { "themes": "<folder>" }, inside the package).
// Throws on a package not installed, or whose folder is not one.
/** @param {string} p */
const real = (p) => {
  try {
    return realpathSync(p)
  } catch {
    return p // not there (yet): as written
  }
}
/** @param {string[]} specs @param {string} root @param {string[]} enabled @returns {ThemeSource[]} */
function resolveThemeSources(specs, root, enabled) {
  /** @type {Set<string>} */
  const seen = new Set()
  /** @type {ThemeSource} */
  const builtin = { spec: PACKAGE, dir: real(BUILTIN_THEMES), pkg: PACKAGE, label: `${PACKAGE}'s built-in themes`, files: enabled }
  return [builtin, ...specs.map((spec) => resolveThemeSource(spec, root))].filter((t) => !seen.has(t.dir) && seen.add(t.dir))
}
/** @param {string} spec @param {string} root @returns {ThemeSource} */
function resolveThemeSource(spec, root) {
  if (!PACKAGE_NAME.test(spec)) return { spec, dir: real(resolve(root, spec)), pkg: null, label: spec }
  let pkgDir = null
  for (let d = root; ; d = dirname(d)) {
    if (existsSync(join(d, 'node_modules', spec, 'package.json'))) { pkgDir = join(d, 'node_modules', spec); break }
    if (dirname(d) === d) break
  }
  if (!pkgDir) {
    try {
      pkgDir = dirname(createRequire(join(root, 'package.json')).resolve(`${spec}/package.json`))
    } catch {
      // not resolvable that way either (or its exports hide package.json)
    }
  }
  if (!pkgDir) {
    const folder = statSync(resolve(root, spec), { throwIfNoEntry: false })?.isDirectory()
    throw new Error(folder
      ? `[arao] themes: "${spec}" is read as a package's name, and no package "${spec}" is installed. There is a folder "${spec}" at the root: write "./${spec}" to use it`
      : `[arao] themes: no package "${spec}" installed (node_modules/${spec}). Install it, or, if you meant a folder at the root, write "./${spec}"`)
  }
  pkgDir = real(pkgDir)
  /** @type {{ arao?: { themes?: unknown } }} */
  let meta = {}
  try {
    meta = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
  } catch {
    // an unreadable package.json: the default folder
  }
  const named = meta.arao?.themes
  if (named != null && (typeof named !== 'string' || !named.trim()))
    throw new Error(`[arao] themes: package "${spec}" says "arao": { "themes": ${JSON.stringify(named)} } in its package.json: a folder's path is wanted`)
  const folder = typeof named === 'string' ? named.trim() : 'themes'
  const inside = relative(pkgDir, resolve(pkgDir, folder))
  if (isAbsolute(folder) || inside === '..' || inside.startsWith('..' + sep) || isAbsolute(inside))
    throw new Error(`[arao] themes: package "${spec}" names "${folder}" as its themes folder ("arao": { "themes" } in its package.json): it must be a folder inside the package`)
  const dir = real(resolve(pkgDir, folder))
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory())
    throw new Error(`[arao] themes: package "${spec}" has no ${folder}/ folder (${dir}): a theme package keeps its CSS in themes/, or names its folder in its package.json, "arao": { "themes": "<folder>" }`)
  return { spec, dir, pkg: spec, label: `${spec} (${folder}/)` }
}
// every source's themes: the project's sources first (all but sources[0], the library's own), in
// order, their names each once where it comes first (the names a later source gives again: dupes,
// { name, first, then }); then the built-in themes enabled that no project source gives (loaded:
// the files to load), a project theme of the same name replacing the built-in one (shadowed,
// { name, by }; BARE_THEME left out: the defaults, which a project's own refines). The names in the order a Deck without themes
// offers them: DEFAULT_THEME, the project's, the built-in ones. And the files that name none, the
// names skipped and the files read, as themesIn gives them, the files by full path; perSource, the
// names each source gives (by spec)
/** @param {ThemeSource[]} sources @param {string} root */
function themesOfSources(sources, root) {
  const [builtin, ...project] = sources
  /** @type {string[]} */
  const names = []
  /** @type {Map<string, string>} */
  const from = new Map()
  /** @type {{ name: string, first: string, then: string }[]} */
  const dupes = []
  /** @type {string[]} */
  const unnamed = []
  /** @type {{ file: string, name: string }[]} */
  const spaced = []
  /** @type {Set<string>} */
  const files = new Set()
  /** @type {Map<string, string[]>} */
  const perSource = new Map()
  /** @param {ThemeSource} source @param {ReturnType<typeof themesIn>} got */
  const take = (source, got) => {
    perSource.set(source.spec, got.names)
    for (const n of got.names) {
      const first = from.get(n)
      if (first == null) {
        from.set(n, source.label)
        names.push(n)
      } else dupes.push({ name: n, first, then: source.label })
    }
    for (const file of got.unnamed) unnamed.push(join(source.dir, file))
    spaced.push(...got.spaced)
    for (const file of got.sources) files.add(file)
  }
  for (const source of project) take(source, themesIn(source.dir, root))
  const enabled = builtin.files ?? []
  const shadowed = enabled.filter((n) => n !== BARE_THEME && from.has(n)).map((n) => ({ name: n, by: /** @type {string} */ (from.get(n)) }))
  const loaded = enabled.filter((n) => !from.has(n))
  take(builtin, themesIn(builtin.dir, root, loaded))
  const first = names.indexOf(DEFAULT_THEME)
  if (first > 0) names.unshift(...names.splice(first, 1))
  return { names, dupes, shadowed, loaded, unnamed, spaced, sources: files, perSource }
}

// glob syntax in a folder's name is literal: "talk (draft)", "[2024]"
/** @param {string} s */
const escapeGlob = (s) => s.replace(/[()[\]{}*?!+@|\\]/g, '\\$&')
// An eager import of CSS files of a folder, for their styles alone (a folder missing gives
// nothing): every one ('*'), or the ones named (cssPick); a glob from the root ("/../x" leaves it).
// The theme and layout styles modules are made of these.
/** @param {string} root @param {string} folder @param {string} pick */
function cssGlob(root, folder, pick) {
  const rel = relative(root, folder).split(sep).join('/')
  return `import.meta.glob(${JSON.stringify((rel ? `/${escapeGlob(rel)}/` : '/') + pick + '.css')}, { eager: true })`
}
// the files named (without .css), as a glob's pick: one name, or {a,b}; '' for none
/** @param {string[]} names */
const cssPick = (names) => (names.length > 1 ? `{${names.map(escapeGlob).join(',')}}` : names.map(escapeGlob)[0] ?? '')

// The layouts: the library's files (by name, without .css), the project folder's, the library's
// that a project file replaces (shadowed), and the library's to load (loaded). And what a
// project file gets wrong, for its problems (layoutsInfo): its name is no layout's (badName), or
// it never names .layout-<name> (unstyled). The library's own files are trusted.
/** @param {string} folder */
function layoutsOf(folder) {
  const builtin = filesIn(BUILTIN_LAYOUTS, '.css')
  const project = filesIn(folder, '.css')
  const shadowed = builtin.filter((n) => project.includes(n))
  const loaded = builtin.filter((n) => !project.includes(n))
  const badName = project.filter((n) => !LAYOUT_NAME.test(n))
  const unstyled = project.filter((n) => LAYOUT_NAME.test(n) && !stylesLayout(join(folder, `${n}.css`), n))
  return { builtin, project, shadowed, loaded, badName, unstyled }
}
// What each layout is (layout-docs.js), by layout: the library's that are loaded, and every file
// of the project's folder, each replacing the library's of its name, in that order (each by name),
// each with where it comes from and whether its name is a layout's (validName: no slide can name
// the others, which are loaded all the same). All that a project file gets wrong is here, for a
// warning (sayProblems) and for arao layouts: its doc block's problems, its tokens that are no
// attribute, a name that is no layout's, a file that names no .layout-<name>. The library's own
// are checked when it is built. An unreadable file is a layout with nothing known of it.
/** @param {string} folder */
function layoutsInfo(folder) {
  const { loaded, project, shadowed, badName, unstyled } = layoutsOf(folder)
  /** @type {Record<string, ProjectLayout>} */
  const layouts = Object.create(null)
  /** @param {string} file @param {string} name */
  const read = (file, name) => {
    try {
      return describeLayout(readFileSync(file, 'utf8'), name)
    } catch {
      return describeLayout('', name)
    }
  }
  for (const n of loaded) layouts[n] = { ...read(join(BUILTIN_LAYOUTS, `${n}.css`), n), source: 'library', file: join(real(BUILTIN_LAYOUTS), `${n}.css`), replaces: false, validName: true }
  for (const n of project) {
    const info = read(join(folder, `${n}.css`), n)
    const problems = [
      ...(badName.includes(n) ? [`"${n}" is no layout's name (letters, digits, - and _ only): it is loaded, but no slide can name it in its layout`] : []),
      ...(unstyled.includes(n) ? [`it names no .layout-${n}, so it styles no slide of Slide(layout="${n}") (it is loaded all the same)`] : []),
      ...info.problems,
      ...info.skipped.map((s) => `--ar-layout-${n}-${s.thing} is no attribute of Slide(layout="${n}"): ${s.why}. It works set in style or in a theme; rename it to make it an attribute`),
    ]
    layouts[n] = { ...info, problems, source: 'project', file: join(folder, `${n}.css`), replaces: shadowed.includes(n), validName: !badName.includes(n) }
  }
  return layouts
}
// The layouts' parameters, by layout, those a slide can name (no prototype: a layout named
// __proto__ is one more key)
/** @param {Record<string, ProjectLayout>} layouts */
function paramsOf(layouts) {
  /** @type {Record<string, string[]>} */
  const params = Object.create(null)
  for (const [n, l] of Object.entries(layouts)) if (l.validName) params[n] = l.params.map((p) => p.thing)
  return params
}
// What the parameters that list their values take, by layout, then by parameter: its words, its
// ranges of numbers ([from, to]), whether a CSS string (<string>), and that in words, for Slide's
// warning (src/core/layout-values.ts)
/** @param {Record<string, ProjectLayout>} layouts */
function valuesOf(layouts) {
  /** @type {Record<string, Record<string, { words: string[], ranges: [number, number][], string: boolean, takes: string }>>} */
  const values = Object.create(null)
  for (const [n, l] of Object.entries(layouts)) {
    const listed = l.validName ? l.params.filter((p) => p.values.length) : []
    if (listed.length) values[n] = Object.fromEntries(listed.map((p) => [p.thing, { ...valueSpec(p.values), takes: takes(p) }]))
  }
  return values
}
// The tokens module's data, as it is served (and compared, to know when it changed): the
// parameters, and what they take
/** @param {Record<string, ProjectLayout>} layouts */
const tokensData = (layouts) => JSON.stringify([paramsOf(layouts), valuesOf(layouts)])
// The declaration file's text: the project's layouts (valid names: what no slide can name stays
// out), each with what it says of itself, its parameters and its zones, as members of the
// library's ProjectLayouts and ProjectLayoutZones, by module augmentation (export {} makes the
// file a module: without it, declare module would replace the package's types instead of adding
// to them)
/** @param {ProjectLayout[]} layouts */
const layoutsDts = (layouts) => `// Generated by ${PACKAGE}/vite: the project's layouts (the .css files of its layouts folder), each
// with what its doc block says of it, its parameters (an attribute layout-<thing> per
// --ar-layout-<name>-<thing> token it reads) and its zones (the named templates it places), for
// the editor and vue-tsc to check Slide's layout, its attributes and its templates, and to show
// each one's doc. Do not edit: it is rewritten when Vite starts and when a layout file changes.
// Commit it, so a type check needs no Vite run first. arao({ dts: false }) stops it,
// arao({ dts: 'path' }) moves it.
export {}
declare module '${PACKAGE}' {
  interface ProjectLayouts {
${layouts.map((l) => layoutEntry(l, '    ')).join('')}  }
  interface ProjectLayoutZones {
${layouts.map((l) => zonesEntry(l, '    ')).join('')}  }
}
`
// whether a stylesheet names .layout-<name> (in its code: not in a comment or a string); an
// unreadable file does not
/** @param {string} file @param {string} name */
function stylesLayout(file, name) {
  let css
  try {
    css = readFileSync(file, 'utf8')
  } catch {
    return false
  }
  // name is a layout's (LAYOUT_NAME): nothing in it is special in a pattern
  return new RegExp(`\\.layout-${name}(?![\\w-])`).test(cssCode(css))
}

/**
 * @param {AraoOptions} [options]
 * @returns {import('vite').Plugin[]}
 */
export default function arao(options = {}) {
  const { vue: vueOptions = {}, icons: iconsOption, themes: themesOption, builtinThemes = true, layouts: layoutsOption, dts = true, fonts: fontsOption, ...rest } = options
  const names = /** @type {Folder[]} */ (Object.keys(modules))
  /** @type {Record<Folder, string>} */
  const folders = { ...DEFAULTS }
  for (const name of names) {
    const f = rest[name] ?? DEFAULTS[name]
    if (typeof f !== 'string' || !f.trim()) throw new Error(`[arao] the ${name} folder must be a path, got ${JSON.stringify(f)}`)
    folders[name] = f.trim()
  }
  // the theme sources as written: one, or a list (a folder's path or a package's name each)
  const themeSpecs = (themesOption == null ? [DEFAULT_THEMES] : Array.isArray(themesOption) ? themesOption : [themesOption]).map((t) => {
    if (typeof t !== 'string' || !t.trim()) throw new Error(`[arao] themes: each source must be a folder's path or a package's name, got ${JSON.stringify(t)}`)
    return t.trim()
  })
  if (!themeSpecs.length) throw new Error('[arao] themes: the list is empty (leave it out for src/themes)')
  // the built-in themes to load: all (true), none but meridian and base (false), or the ones
  // named, and those two
  const builtinNames = filesIn(BUILTIN_THEMES, '.css')
  for (const name of ALWAYS_THEMES) if (!builtinNames.includes(name))
    throw new Error(`[arao] the library's own themes folder (${BUILTIN_THEMES}) has no ${name}.css: the package is incomplete, install it again`)
  /** @type {string[]} */
  let enabledBuiltins
  if (builtinThemes === true) enabledBuiltins = builtinNames
  else if (builtinThemes === false) enabledBuiltins = builtinNames.filter((n) => ALWAYS_THEMES.includes(n))
  else if (Array.isArray(builtinThemes)) {
    const unknown = builtinThemes.filter((n) => typeof n !== 'string' || !builtinNames.includes(n))
    if (unknown.length)
      throw new Error(`[arao] builtinThemes: no built-in theme ${unknown.map((n) => JSON.stringify(n)).join(', ')} (there are: ${builtinNames.join(', ')})`)
    enabledBuiltins = builtinNames.filter((n) => ALWAYS_THEMES.includes(n) || builtinThemes.includes(n))
  } else throw new Error(`[arao] builtinThemes must be true, false or a list of built-in themes' names, got ${JSON.stringify(builtinThemes)}`)
  // the project's layouts folder
  const layoutsFolder = layoutsOption ?? DEFAULT_LAYOUTS
  if (typeof layoutsFolder !== 'string' || !layoutsFolder.trim()) throw new Error(`[arao] the layouts folder must be a path, got ${JSON.stringify(layoutsFolder)}`)
  if (!filesIn(BUILTIN_LAYOUTS, '.css').length)
    throw new Error(`[arao] the library's own layouts folder (${BUILTIN_LAYOUTS}) has no layout: the package is incomplete, install it again`)
  // the declaration file of the project's layouts: the default, one of the project's, or none
  if (typeof dts !== 'boolean' && (typeof dts !== 'string' || !dts.trim()))
    throw new Error(`[arao] dts must be true, false or a file's path, got ${JSON.stringify(dts)}`)
  /** @type {ThemeSource[]} */
  let themeSources = [] // resolved once the root is known (configResolved)
  let root = process.cwd()
  let publicDir = ''
  let ssr = false
  /** @param {Folder} name */
  const dir = (name) => resolve(root, folders[name])
  const layoutsDir = () => resolve(root, layoutsFolder.trim())
  /** @param {string} d */
  const isOutside = (d) => {
    const r = relative(root, d)
    return r === '..' || r.startsWith('..' + sep) || isAbsolute(r)
  }
  const outside = () => [...names.map(dir), ...themeSources.map((t) => t.dir), real(BUILTIN_LAYOUTS), layoutsDir()].filter(isOutside)
  /** @param {string} name */
  const resolved = (name) => `\0virtual:arao/${name}`
  /** @type {string | null} */
  let themeNames = null // the names (and built-in files) the themes modules were last loaded with
  let themeFiles = new Set() // the files they were read from (the sources' files, and their partials)
  /** @param {string} file */
  const unnamedTheme = (file) => logger.warn(`[arao] ${normalizePath(relative(root, file))} names no theme (no [data-theme="<name>"] selector): it is loaded, but no deck can wear it`)
  /** @param {{ name: string, first: string, then: string }} d */
  const dupeTheme = ({ name, first, then }) => logger.warn(`[arao] theme "${name}" is in ${first} and in ${then}: it is offered once; both apply, and at equal specificity ${then} (loaded later) wins`)
  /** @param {{ name: string, by: string }} d */
  const shadowTheme = ({ name, by }) => logger.info(`[arao] theme "${name}" of ${by} replaces the built-in one of that name (${PACKAGE}'s ${name}.css is not loaded)`)
  /** @param {string} file */
  const inThemeFolder = (file) => file.endsWith('.css') && themeSources.some((t) => relative(t.dir, file) === basename(file))
  /** @param {{ file: string, name: string }} s */
  const spacedTheme = ({ file, name }) => logger.warn(`[arao] ${normalizePath(relative(root, file))}: [data-theme=${JSON.stringify(name)}] is no theme (a theme's name has no white space): skipped`)
  /** @type {string | null} */
  let layoutsLoaded = null // the library's layouts the styles module was last loaded with
  /** @param {string} name */
  const layoutFile = (name) => normalizePath(relative(root, join(layoutsDir(), `${name}.css`)))
  /** @param {string} name */
  const shadowLayout = (name) => logger.info(`[arao] layout "${name}" of ${layoutFile(name)} replaces the library's one of that name (${PACKAGE}'s layouts/${name}.css is not loaded)`)
  /** @param {string} file */
  const inLayoutsFolder = (file) => file.endsWith('.css') && relative(layoutsDir(), file) === basename(file)
  // a file of the library's own layouts (edited only when the library itself is worked on)
  /** @param {string} file */
  const inBuiltinLayouts = (file) => file.endsWith('.css') && relative(real(BUILTIN_LAYOUTS), file) === basename(file)
  /** @type {string | null} */
  let paramsLoaded = null // the parameters (and what they take) the tokens module was last loaded with
  /** @type {Set<string>} */
  let saidProblems = new Set() // the project's layouts' problems, as last said
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let settling // the declaration file's read once a layout file's changes have settled (watchChange)
  // Says the problems of the project's layout files (layoutsInfo: their doc blocks', their tokens
  // that are no attribute, a name that is no layout's, a file that styles no slide): each one once
  // while it stays (Vite starting, loading the tokens module, a file edited: nothing twice), and
  // again once it comes back after it was fixed
  /** @param {Record<string, ProjectLayout>} layouts */
  const sayProblems = (layouts) => {
    const now = new Set()
    for (const l of Object.values(layouts)) {
      if (l.source !== 'project') continue
      for (const p of l.problems) {
        const said = `${l.name}\0${p}`
        now.add(said)
        if (!saidProblems.has(said)) logger.warn(`[arao] ${layoutFile(l.name)}: ${p}`)
      }
    }
    saidProblems = now
  }
  // The declaration file of the project's layouts (see the top), written only if its text changed
  // (line endings aside: a checkout may have turned them into CRLF), and not at all while the
  // project has no layout and no such file; one that cannot be written is a warning, never a
  // failed build (the deck does not need it). And the problems of the project's layouts, said here
  // as well (once each), so that Vite says so as it starts
  const writeLayoutsDts = () => {
    const layouts = layoutsInfo(layoutsDir())
    sayProblems(layouts)
    if (dts === false) return
    const file = resolve(root, dts === true ? DEFAULT_DTS : dts.trim())
    const own = Object.values(layouts).filter((l) => l.source === 'project' && l.validName)
    let was = null
    try {
      was = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
    } catch {
      // not written yet
    }
    const text = layoutsDts(own)
    if (text === was || (was == null && !own.length)) return
    // a file of the project's own (dts: 'src/env.d.ts'): never overwritten
    if (was != null && !was.startsWith('// Generated by araojs/vite')) {
      logger.warn(`[arao] dts: ${normalizePath(relative(root, file))} is not the file araojs/vite generates: it is left as it is; point dts at a file of its own`)
      return
    }
    try {
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, text)
    } catch (e) {
      logger.warn(`[arao] cannot write ${normalizePath(relative(root, file))}, the layouts' names, parameters and zones for the editor: ${/** @type {Error} */ (e).message}`)
    }
  }

  // icons used in the source: src/ and the decks folder, but not the snippets and images folders
  // (their files are content, not source); and those a Callout draws for its types, whatever the
  // source says (the library's own source is not read)
  /** @type {Pick<import('vite').Logger, 'warn' | 'info'>} */
  let logger = console
  const icons = createIcons({
    root: () => root,
    sources: () => [resolve(root, 'src'), dir('decks')],
    skip: () => [dir('snippets'), dir('images')],
    force: [...Object.values(CALLOUT_ICONS), ...forced(iconsOption)],
    warn: (msg) => logger.warn(msg),
  })

  // Pug for the project's templates comes from this package: the project does not install it, and
  // it is found even where @vue/compiler-sfc cannot see this package's dependencies (a linked
  // install). Any other template language is required from the project.
  const template = vueOptions.template ?? {}
  const vueWithPug = {
    ...vueOptions,
    template: {
      ...template,
      preprocessCustomRequire: template.preprocessCustomRequire
        ?? ((/** @type {string} */ id) => (id === 'pug' ? require('pug') : createRequire(resolve(root, 'package.json'))(id))),
    },
  }

  /** @type {import('vite').Plugin & { api: { folders: () => Record<Folder, string>, decks: () => string[], layouts: () => ProjectLayout[] } }} */
  const plugin = {
    name: 'arao',
    // for tools that run the project's Vite config (the CLI: arao export, arao layouts): the
    // folders, resolved
    api: {
      folders: () => /** @type {Record<Folder, string>} */ (Object.fromEntries(names.map((n) => [n, dir(n)]))),
      // the decks' names, sorted: what the decks glob below ('*.vue') takes
      decks: () => decksIn(dir('decks')),
      // every layout the project has, with what it is (layoutsInfo): default (the engine's, unless
      // the project has a file of that name), the library's that are loaded, then every file of
      // the project's folder (one whose name is no layout's too: validName, its problems say so),
      // each by name
      layouts: () => {
        const all = Object.values(layoutsInfo(layoutsDir()))
        /** @type {ProjectLayout} */
        const engine = { ...DEFAULT_LAYOUT, source: 'engine', file: null, replaces: false, validName: true }
        return all.some((l) => l.name === DEFAULT_LAYOUT.name) ? all : [engine, ...all]
      },
    },
    config(user) {
      root = resolve(user.root ?? process.cwd()) // as Vite resolves it
      themeSources = resolveThemeSources(themeSpecs, root, enabledBuiltins)
      /** @type {import('vite').UserConfig} */
      const config = {
        // one Vue, the project's, also for this package when it is linked (npm link, file:)
        resolve: { dedupe: ['vue'] },
        optimizeDeps: {
          // the engine imports the virtual modules below, which only this plugin resolves: it is
          // served as it is, not prebundled; what it imports from npm (vue, shiki, @vueuse/core, and
          // uqr, the QR encoder, which only its lazy Qr chunk imports: listed, so that a deck that
          // first draws a QR does not make the dev server optimize it then and reload the page)
          // is prebundled
          exclude: [PACKAGE],
          include: ['vue', `${PACKAGE} > shiki`, `${PACKAGE} > @vueuse/core`, `${PACKAGE} > uqr`],
        },
      }
      const extra = outside()
      // Setting server.fs.allow replaces Vite's default (the workspace root): keep it, unless
      // the project set its own list, which Vite merges with this one.
      if (extra.length) config.server = { fs: { allow: [...(user.server?.fs?.allow ? [] : [searchForWorkspaceRoot(root)]), ...extra] } }
      return config
    },
    configResolved(config) {
      root = config.root
      logger = config.logger
      publicDir = config.publicDir
      ssr = !!config.build.ssr
      if (config.plugins.filter((p) => p.name === 'vite:vue').length > 1)
        throw new Error('[arao] @vitejs/plugin-vue is in the config twice: arao() already includes it. Remove vue() from plugins; its options go in arao({ vue: { … } })')
      for (const name of names) {
        if (rest[name] != null && !existsSync(dir(name)))
          config.logger.warn(`[arao] the ${name} folder "${folders[name]}" does not exist (${dir(name)}): ${modules[name].missing}`)
      }
      if (layoutsOption != null && !existsSync(layoutsDir()))
        config.logger.warn(`[arao] the layouts folder "${layoutsFolder.trim()}" does not exist (${layoutsDir()}): the project's layouts are missing`)
      themeSources = resolveThemeSources(themeSpecs, root, enabledBuiltins)
      const given = themesOfSources(themeSources, root)
      for (const t of themeSources.slice(1)) {
        if (t.pkg) {
          if (!given.perSource.get(t.spec)?.length)
            throw new Error(`[arao] themes: package "${t.spec}" gives no theme: no .css file of ${t.dir} has a [data-theme="<name>"] selector`)
        } else if (themesOption != null && !existsSync(t.dir))
          config.logger.warn(`[arao] the theme source "${t.spec}" is no folder (${t.dir}): its themes are missing`)
      }
    },
    configureServer(server) {
      // the watcher covers the root; a folder outside it is added, so its new files show up live
      for (const d of outside()) server.watcher.add(d)
      // the server closing: the declaration file is not written after it (watchChange, below)
      server.httpServer?.once('close', () => clearTimeout(settling))
    },
    // the layouts' declaration file: when Vite starts (the dev server, a build), and when a layout
    // file is added, removed or edited (its parameters may change; the file is written only if
    // its text does), whatever the HMR settings: once its changes have settled (SETTLE_MS after
    // the last one the watcher reports). Not as the first is reported: the watcher reports a file
    // as its writer starts, and a writer that empties it first and writes it a moment later
    // (fs.writeFile, many editors) would be read empty, its problems said for nothing; and the
    // events of the rest of its write come within the watcher's throttle (chokidar drops a file's
    // changes for 50 ms after one it reports), so nothing would read the file again. The pending
    // write is dropped only when the watching ends: the dev server closing (configureServer,
    // above), vite build --watch stopping (closeWatcher); not when a rebuild of build --watch ends
    // (closeBundle runs after each one, and would drop the write the change it rebuilt for asked)
    buildStart() {
      writeLayoutsDts()
    },
    watchChange(file) {
      if (!inLayoutsFolder(file)) return
      clearTimeout(settling)
      settling = setTimeout(writeLayoutsDts, SETTLE_MS)
      settling.unref?.()
    },
    closeWatcher() {
      clearTimeout(settling)
    },
    resolveId(id) {
      const name = id.startsWith('virtual:arao/') ? id.slice('virtual:arao/'.length) : ''
      return (name && name in modules) || ['icons', 'themes', 'theme-styles', 'layout-styles', 'layout-tokens'].includes(name) ? resolved(name) : null
    },
    // a saved file that uses an icon the module lacks: the module goes first in the same update,
    // so its new data is in place when the file's own update renders the Icon
    async hotUpdate({ type, file, read, modules: changed }) {
      if (this.environment.name !== 'client') return
      // a theme file (or a partial one @import-s) added, removed or edited: if the names the
      // folder gives changed, the names module is loaded again (which reports the files that name
      // none and the names skipped) and the page reloads; else it is a plain CSS update (the styles
      // module's glob follows the files on its own, Vite's CSS the partials), and what that file
      // gets wrong is reported here
      const isTheme = inThemeFolder(file)
      if (isTheme || themeFiles.has(normalizePath(file))) {
        const { names, loaded, unnamed, spaced, sources } = themesOfSources(themeSources, root)
        themeFiles = sources
        const mod = this.environment.moduleGraph.getModuleById(resolved('themes'))
        if (mod && JSON.stringify([names, loaded]) !== themeNames) {
          // the names changed, or the built-in files to load (a project theme now replaces one, or
          // no longer does): both modules again
          this.environment.moduleGraph.invalidateModule(mod)
          const styles = this.environment.moduleGraph.getModuleById(resolved('theme-styles'))
          if (styles) this.environment.moduleGraph.invalidateModule(styles)
          this.environment.hot.send({ type: 'full-reload' })
          return []
        }
        if (type !== 'delete') {
          if (isTheme && unnamed.some((u) => normalizePath(u) === normalizePath(file))) unnamedTheme(file)
          for (const s of spaced) if (normalizePath(s.file) === normalizePath(file)) spacedTheme(s)
        }
      }
      // a layout file of the project's folder added, removed or edited (or one of the library's,
      // while the library itself is worked on): if it changes which of the library's are loaded
      // (it replaces one, or no longer does), the styles module is loaded again; if it changes the
      // layouts' parameters, the tokens module (which reports the tokens that are no attribute);
      // either way the page reloads. Else the styles module's glob follows the files on its own,
      // and an edit is a plain CSS update (what the file gets wrong watchChange says, once)
      if (inLayoutsFolder(file) || inBuiltinLayouts(file)) {
        const { loaded } = layoutsOf(layoutsDir())
        const graph = this.environment.moduleGraph
        const styles = graph.getModuleById(resolved('layout-styles'))
        const tokens = graph.getModuleById(resolved('layout-tokens'))
        const stale = [
          styles && JSON.stringify(loaded) !== layoutsLoaded ? styles : null,
          tokens && tokensData(layoutsInfo(layoutsDir())) !== paramsLoaded ? tokens : null,
        ].filter((m) => m != null)
        if (stale.length) {
          for (const m of stale) graph.invalidateModule(m)
          this.environment.hot.send({ type: 'full-reload' })
          return []
        }
      }
      if (!(await icons.update(type, file, read))) return
      const mod = this.environment.moduleGraph.getModuleById(resolved('icons'))
      return mod ? [mod, ...changed.filter((m) => m !== mod)] : undefined
    },
    // the build: index.html again as 404.html (see the top), once Vite has put the page in the bundle
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        if (ssr || (this.environment && this.environment.name !== 'client')) return
        const page = bundle['index.html']
        if (page?.type !== 'asset' || bundle['404.html'] || (publicDir && existsSync(join(publicDir, '404.html')))) return
        this.emitFile({ type: 'asset', fileName: '404.html', source: page.source })
      },
    },
    load(id) {
      if (id === resolved('icons')) return icons.load()
      if (id === resolved('themes')) {
        const { names, dupes, shadowed, loaded, unnamed, spaced, sources } = themesOfSources(themeSources, root)
        for (const file of unnamed) unnamedTheme(file)
        for (const s of spaced) spacedTheme(s)
        for (const d of dupes) dupeTheme(d)
        for (const d of shadowed) shadowTheme(d)
        themeNames = JSON.stringify([names, loaded])
        themeFiles = sources
        return `export const themes = ${JSON.stringify(names)}
export const themeSources = ${JSON.stringify(themeSources.map((t) => t.label))}`
      }
      // the themes' CSS, each file imported for its styles alone, source after source (a folder
      // missing gives nothing): globs from the root ("/../x" leaves it); of the library's own folder,
      // only the built-in themes to load ({base,folio,meridian}.css)
      if (id === resolved('theme-styles')) {
        const { loaded } = themesOfSources(themeSources, root)
        return themeSources.map((t, i) => {
          const pick = i ? '*' : cssPick(loaded)
          return pick ? cssGlob(root, t.dir, pick) : ''
        }).filter(Boolean).join('\n')
      }
      // the layouts' CSS: the library's own (but those the project replaces), then every file of
      // the project's folder (a folder missing gives nothing), each imported for its styles alone
      if (id === resolved('layout-styles')) {
        const { shadowed, loaded } = layoutsOf(layoutsDir())
        for (const n of shadowed) shadowLayout(n)
        layoutsLoaded = JSON.stringify(loaded)
        const pick = cssPick(loaded)
        return [pick ? cssGlob(root, real(BUILTIN_LAYOUTS), pick) : '', cssGlob(root, layoutsDir(), '*')].filter(Boolean).join('\n')
      }
      // the layouts' parameters, by layout (no prototype, and parsed: a layout named __proto__ is
      // one more key), for Slide to set them; and what those that list their values take, for it
      // to warn about another
      if (id === resolved('layout-tokens')) {
        const layouts = layoutsInfo(layoutsDir())
        sayProblems(layouts)
        paramsLoaded = tokensData(layouts)
        return [
          `const [tokens, values] = JSON.parse(${JSON.stringify(paramsLoaded)})`,
          'export const layoutTokens = Object.assign(Object.create(null), tokens)',
          'export const layoutValues = Object.assign(Object.create(null), values)',
        ].join('\n')
      }
      const name = names.find((n) => id === resolved(n))
      if (!name) return null
      // globs starting with "/" are relative to the root ("/../shared" leaves it); Vite keys
      // each file by its path from the root, so the folder's part is cut off the keys
      const rel = relative(root, dir(name)).split(sep).join('/')
      const prefix = rel ? `/${rel}/` : '/'
      const glob = (rel ? `/${escapeGlob(rel)}/` : '/') + modules[name].pattern
      return `const files = import.meta.glob(${JSON.stringify(glob)}, ${modules[name].options})
const prefix = ${JSON.stringify(prefix)}
// no prototype: a file named "constructor" or "toString" is looked up, not an Object method
export const ${name} = Object.assign(Object.create(null), Object.fromEntries(Object.entries(files).map(([k, v]) => [k.slice(prefix.length), v])))
export const ${name}Dir = ${JSON.stringify(folders[name])}`
    },
  }

  return [vue(vueWithPug), plugin, shortcuts(PACKAGE), ...fonts(fontsOption)]
}

export { arao }
