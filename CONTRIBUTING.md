# Contributing to Arao

How to work on Arao itself: the library, its tests, its docs and its releases. To write decks
with it, start at the [docs](docs/index.md); how the engine is built is in
[docs/architecture.md](docs/architecture.md).

## The design model

The rules the API follows (what a layout, a component, a modifier and a token are; when
something is a prop, a class or a token; naming; what goes into the core) are in
[docs/contributing/design-model.md](docs/contributing/design-model.md). Read it before adding or
changing a component, a prop, a class or a token.

## Development

Node 20.19 or newer to use the library; 22.18 or newer to build it (the build loads the UI
catalogues, `src/i18n/*.ts`, with Node's own TypeScript support).

The library is TypeScript, strict (`tsconfig.json`): `src/` is `.ts`, and its components are
`<script setup lang="ts">`. The code Node runs unbuilt, `vite/` (the Vite plugin) and `bin/`
(the CLI), stays JavaScript, typed with JSDoc and checked by the same `tsconfig.json`. Props keep
their runtime declarations (`type: String as PropType<…>`, with their validators), so that a wrong
value still warns in the browser, not only in the editor.

| Script | What it does |
|---|---|
| `npm run dev` | the playground, on the library's source, on 127.0.0.1:5173 (`ARAO_PUBLIC_HOST` allows a tunnel host) |
| `npm run typecheck` | `vue-tsc --noEmit`: the whole repository's types (`src/`, `vite/`, `bin/`) |
| `npm test` | the layout values check (`vite/layout-literals.js`: a layout's literal colours and fixed lengths) against its table of cases (`scripts/layout-literals-test.mjs`), the runtime's checks that need no browser (`src/core`: how many lines the lint lets an element take, what a layout parameter takes) against theirs (`scripts/core-test.mjs`), and the figures of tables (`src/core/figures.ts`: which cell texts are figures, which columns hold them, where a cell sits with colspan and rowspan) against theirs (`scripts/figures-test.mjs`, which imports the TypeScript module itself: Node 22.18 or newer); `npm run build` runs it first |
| `npm run build` | the type check, then the library into `dist/`: `index.js` (ESM, imports its CSS) and `arao.css`, and the public types, one self-contained file per entry: `dist/types/index.d.ts` and `dist/types/vite.d.ts` (`tsconfig.build.json` emits every module's declarations, `scripts/bundle-types.mjs` bundles them, dropping the engine's CSS and theme imports, and fails if they still import a relative path, a `.vue` or `.css` file or a virtual module; they also declare the global components and directives for templates); also run by `npm pack` / `npm publish`. Fails if a UI catalogue (`src/i18n/`) does not have exactly the keys of `en.ts`, or if a library layout's token is no attribute of `Slide`, the layout writes a literal colour or a fixed length instead of a token, or it is not documented in full: a doc block with a summary, an `@example`, a `@param` per token and a `@zone` per zone it styles (`scripts/layout-types.mjs`, which first rewrites `src/components/library-layouts.ts`, the library's layouts, their docs, parameters and zones, from `layouts/`: commit it; CI fails when the committed one is not what the build writes, and the same for `playground/src/arao-layouts.d.ts`, which `npm run dev` rewrites) |
| `node scripts/types-consumer.mjs <tgz>` | type-checks a small TypeScript project (`scripts/types-consumer/`) against a packed `araojs`, with `moduleResolution` bundler and nodenext and `skipLibCheck` off: read-only refs, typed template props, the layout names `Slide` accepts (after a `vite build` with the plugin, which must write `src/arao-layouts.d.ts` from its `src/layouts`: a project layout is accepted, an unknown name is an error). CI runs it, and builds on Node 22.18 and smoke-tests the package on Node 20.19 |
| `npm run smoke [-- <file.tgz>]` | the packaged-consumer smoke test (below) |
| `npm run docs:dev` / `npm run docs:build` | the docs site (VitePress on `docs/`), live or built into `docs/.vitepress/dist` with an `llms.txt` |
| `npm run shots` | the screenshots of `docs/examples/` into `docs/assets/shots/`, and their source into the `<!-- example:… -->` blocks of the README and the guides |
| `npm run hero-gif` | `docs/assets/hero.gif`, the README's animation |

## Repository layout

```
src/
  index.ts          what 'araojs' exports (the only barrel: every other module imports a file)
  plugin.ts         the Vue plugin: global components and directives, the global CSS (in CSS order)
  app.ts            createDeckApp
  state/            the deck, its stages, its slides, the talk's timer: createDeck/useDeck, createStage/useStage, createSlide/useSlide, createTimer/useTimer
  composables/      the effects (internal): useDeckSync, usePresenterWindow, useShortcuts, useSlideNumber, useKeyboard, useTouchGestures, useAutoHide, useFullscreen
  core/             plain modules: sync, exporter, image, icons, flip, shortcuts, figures
  views/            full screens: AudienceView, PresenterView, ExportView; DeckSelectorView (createDeckApp's list of decks)
  components/       what authors write: Deck, Slide, Background, Img, Icon, Snippet, Notes, Agenda, Stat, StatCard, Callout
    internal/       the engine's components, which no author names: Stage (the scaled canvas), Controls, PresenterBar, Thumbnail, DeckCover (a deck's cover in the list)
  directives/       v-step and v-step-from (step.ts)
  addons/           ProgressBar, SlideNumber: things drawn over every slide
  i18n/             the engine's UI text: one catalogue per language (en.ts the reference), i18n.ts the lookup
  styles/           only what is global: tokens.css (every token and its default: the base theme),
                    utilities.css (the utility classes a deck writes, each documented: arao layouts
                    lists them), base.css (page, viewport, steps); every component brings its own
                    CSS in its .vue file
themes/             the built-in themes, one CSS file each, named as the theme (meridian.css, the one a deck that lists none wears; base.css names the defaults): the library's theme source (both always load; arao({ builtinThemes }) says which others do)
layouts/            the slide layouts, one CSS file each, named as the layout (cover, section, split, grid, image-left, image-right, full): Slide has no code for any of them; a project's src/layouts adds or replaces some
vite/               the Vite plugin (araojs/vite; icons.js resolves the icons; callout-types.js
                    names a Callout's types and their icons, for Callout.vue and for the plugin,
                    which always builds those in; layout-docs.js and class-docs.js read the
                    layouts' and the utility classes' doc comments)
bin/                the arao command (arao export, arao layouts: the layouts, then the utility classes)
playground/         a tiny slides project on the library's source, for developing it
scripts/            smoke.mjs (the smoke test), shots.mjs, hero-gif.mjs and theme-sheets.mjs (the docs' pictures)
docs/               the user docs (shipped in the package, and the source of the docs site):
  index.md          their map; getting-started.md, guide/, reference/
  architecture.md   how the engine is built: folders, views, provide/inject, useDeck's face
  examples/         small decks behind the docs' pictures (with their snippets and theme)
  assets/           the pictures: shots/ (npm run shots), hero.gif (npm run hero-gif), themes/ (npm run theme-sheets)
  .vitepress/       the docs site's config (its cache and build are not committed)
dist/               the build (npm run build): index.js, arao.css, types/ (the .d.ts the package exports)
```

## Docs

The docs are plain Markdown that reads the same on GitHub, raw from `node_modules/araojs/docs`
and on the docs site: relative `.md` links, GitHub alerts (`> [!NOTE]`), no VitePress-only
syntax. They follow a light [Diátaxis](https://diataxis.fr/): a tutorial
(`getting-started.md`), guides (how to do something, with examples) and a reference (every prop,
slot, token, option and URL). Each fact has one home; other pages link to it.

The pictures come from real decks, so code and picture never drift:

- `docs/examples/<name>.vue` is a small deck (one slide), with its snippets in
  `docs/examples/snippets/` and its themes in `docs/examples/themes/`. A comment
  `<!-- shots: 2 3 -->` at its top names the steps to capture (default: its last step); the last
  one is `<name>.png`, the others `<name>-<step>.png`.
- `<!-- example:<name> -->…<!-- /example -->` in the README or a docs page is filled with that
  example's source (`<name>` may also be a file of `docs/examples/` with its extension, such as
  `themes/ocean.css`).
- `npm run theme-sheets` draws the built-in themes' contact sheets (`docs/assets/themes/<name>.png`,
  for [Built-in themes](docs/guide/built-in-themes.md)): `scripts/theme-sheets/Tour.vue` in each
  theme, eleven slides and the presenter view; `-- <name>` for one theme.
- `npm run shots` (and `npm run hero-gif`, `npm run theme-sheets`) run on demand, not in CI: after
  changing an example, an engine change that shows on them, a built-in theme, or the default theme
  (meridian, which the examples wear: they list no theme), run them and commit the result.
  They drive Chromium through `playwright-core` like the smoke test (below), and `hero-gif` needs
  `ffmpeg` on the `PATH` (or `FFMPEG=/path/to/ffmpeg`).

The site deploys to GitHub Pages from `main` (`.github/workflows/docs.yml`), once Pages is set to
"GitHub Actions" in the repository's settings.

## Smoke test

`scripts/smoke.mjs` checks the package the way a user gets it. It packs the library (or takes the
tarball it is given), installs it into a new slides project in a temporary folder with the
playground's decks, images, snippets and layouts, a theme of its own in `src/themes` (with a second one in a
partial it `@import`s; its `src/main.js` imports no theme), and four tiny decks of its own: the
second with a duration and a list of themes, the third with neither, the fourth with a file name
and a cover heading far too long for a card (listing that theme first), the fifth listing first a
theme from outside `src/themes`, declared in its own `<style>`. Then it:

1. runs `vite build`, which must also write `dist/404.html`, a copy of `dist/index.html`, and hold
   the CSS of every layout, the library's and the project's (the playground's `quote`); with a
   project `src/layouts/cover.css` the library's cover is not in the build and a message says so,
   and a layout file whose name is no layout's, or that names no `.layout-<name>`, warns; each
   build writes `src/arao-layouts.d.ts` with the project's layouts' valid names;
2. opens every deck at its path under the dev server (Vue's own warnings only show up in dev) and
   under `vite preview`, and walks each one with ArrowRight to its last step, and the playground's
   deck again in each built-in theme (the installed package's `themes/`). Any console warning or
   error, any page error, or a deck with no slides fails the test; a deck of QR codes
   is decoded as drawn in every built-in theme (with jsQR, then paulmillr's `qr` where jsQR reads
   nothing, as in dots: development dependencies), on a section and over a picture too, its code's
   chunk fetched by that deck and by no other, and its export waits for it, each code by a name of
   its own;
3. opens `/` under both servers: it must list every deck, each card with its cover drawn in it,
   its title the file name in words (written out in the test) from the list's first render, and
   the same once the covers are in, the second and the fourth deck's cover heading under its
   title, its path shown as its link's (decoded), every card as tall as the others, its title,
   cover heading and path on one line each (the fourth deck's cut), each cover in its deck's first
   theme (the fifth's from outside `src/themes`, the others' discovered), and the page's URL
   untouched;
   each link must open its deck (the first one followed with the keyboard) and keep the page's
   query, and the covers stay covers on `/?presenter`; an unknown path must show the list with a
   notice and one warning;
4. checks `useDeck()` on the second deck, under the dev server: the object is frozen, writes
   through its refs change nothing, `setTheme` of a name the deck has not gives one `[arao]`
   warning, and in the presenter view's preview no function acts; and the themes, on the third
   deck: it wears `meridian` and lists it, the project's themes and then the other built-in ones
   (`base` among them), `t` and
   `?theme=` wear the project's first, `?theme=` wears each built-in theme (a background of its
   own), the
   defaults reach the presenter view (outside every theme), and a `:root` rule of the project's
   wins over a default in `base` (its swatch shows it, and `--ar-controls-accent-color` reaches the
   docked controls) while a theme wins over that rule; the fifth deck wears its theme from outside
   `src/themes` with no warning;
5. checks `Background` with steps on the playground's slide "A background", under the dev server:
   one with `v-step` on it and one inside an element with `v-step` show in the slide's background
   layer from their steps on, the slide counts those steps, and nothing warns; under both servers,
   on the playground's deck Backgrounds, that the `Background` written in its `Deck` is drawn on
   every slide with none of its own and on no other, in the audience and presenter views, the
   deck's cover in the list and the export, and that each tint is drawn above its picture,
   unblurred, at its own opacity and colour (`tint="bg"` and a bare `tint`: the slide
   background), its gradient where its props put it; on a decks folder of its own (step 9), that
   `Background`s a keyed `v-for` moves (the deck's and a slide's) stack in their new order, that
   a `tint-opacity` prop wins over a class, which wins over the theme, that `tint-from="start"`
   inside a `dir="rtl"` element runs from the right, that an empty `Background` draws nothing
   (neither the deck's nor the theme's), and that one revealed by a step is hidden before it, in
   the export's page for that step too; and, still under the dev server, a layout file added to
   `src/layouts` and removed again: `src/arao-layouts.d.ts` lists it, then no longer does, and an
   edit of a layout file leaves it untouched;
6. changes the talk's duration in the presenter view of the second deck (`duration="15m"`), under
   the dev server: `1h30` typed with real keys moves no slide and opens no jump menu, the
   countdown follows and an audience window gets it; after an apply or `Esc` from the keyboard,
   `Space` and `→` move the slides; an invalid value and one outside 1 minute – 24 hours show
   their error; no key moves the slides with the focus on the field's button, and `Tab` out of
   the field closes it; an open field follows a change made in another presenter window (or keeps
   typed text) and says so; a reload keeps the duration, a new audience window takes it, and going
   back restores the deck's 15:00 everywhere. On the third deck (no duration), one set adds the
   countdown and going back removes it;
7. presses `p` on the second deck under the dev server: the presenter window must open at
   `/<second>?presenter` and move with the audience's window, either way, while a window of the
   other deck stays put;
8. opens the second deck at `/<second>#/2/1`, under the dev server, and `/` in another window of
   the same browser, then reloads `/`: the deck's window must keep its hash and its timer;
9. rewrites the project's `vite.config.js` and `src/main.js` for createDeckApp's other cases,
   under the dev server. On a decks folder holding one deck: it opens at `/` and at its path,
   and windows at `/` and `/<second>` move together, either way, `/` staying `/` (`p` there
   opens `/<second>?presenter`); `createDeckApp({ deckList: 'always' })` lists it at `/`, with
   its cover; `createDeckApp({ deckList: 'sometimes' })` opens it, with one `[arao]` warning. On a
   decks folder holding a deck that lists a theme there is not before the project's, and one that
   lists no theme there is: `/` lists them with no warning, their covers in the project's theme
   and in `meridian`, and each opens in that theme with one `[arao]` warning. On a decks folder
   of 14 decks, at 390x844: the covers far
   below the screen are not drawn until scrolled to, a deck that throws as it is drawn shows "Sin
   vista previa" (one `[arao]` warning), and `/café` is shown as such;
10. runs `<bin> export` with no `--deck` and checks one PDF per deck at its default name, each with
   as many pages (counted in the PDF itself) as steps, as its summary line says and as the walk
   counted, plus the total line (the fifth deck's line says it is printed in its theme from outside
   `src/themes`); then `<bin> export --deck <name> --per-slide`, whose PDF must have as many
   pages as slides;
11. runs `<bin> export --deck <other> --url` against `vite preview`: with a deck's own URL it must
   warn, naming the base meant, and then fail on the deck printed; with a URL under which the
   second deck opens, it must fail on the deck printed, with no warning; both exit 1 and write
   nothing;
12. builds the project under a sub-path (`base: '/sub/'`): `dist/404.html` again; under `vite
   preview` the list at `/sub/` (the same checks as in 3), a deck at `/sub/<name>`, and
   `<bin> export --deck <name>` printing it;
13. runs the CLI's other cases on small decks folders of their own, into `--out <folder>`:
   `--url` at a site built under a base named like one of its decks (`/talks/`, a deck `Talks`),
   which warns and exports every deck; `--theme` over a deck that lists it and one that falls back
   (a symlinked deck, next to a dotfile that must not count), a theme no deck lists (exit 1,
   nothing written), a deck that throws at runtime (the others exported, exit 1), and decks that
   resolve to the same file (the second fails), and `--theme` with a theme from outside
   `src/themes` (in the deck's `<style>`) over a deck that lists it.

The package name and the CLI's name come from `package.json`. CI runs it on every pull request and
on every push to `main`. To run it locally:

```bash
npx playwright-core install chromium   # once; or ARAO_CHROMIUM=/path/to/chrome
npm run smoke                          # or: node scripts/smoke.mjs path/to/package.tgz
```

It needs network access (`npm install`). Anything Chromium needs on your machine (shared
libraries through `LD_LIBRARY_PATH`, `FONTCONFIG_FILE`) is passed through to the browser.
`SMOKE_KEEP=1` keeps the temporary project and prints its path.

## Releasing

Releases are automated with [release-please](https://github.com/googleapis/release-please) and
npm trusted publishing (`.github/workflows/release-please.yml`):

1. Commit to `main` using [Conventional Commits](https://www.conventionalcommits.org/):
   `feat:` (minor while below 1.0), `fix:`, `perf:`, `refactor:` and `docs:` (patch), and `feat!:`
   or `BREAKING CHANGE:` (minor while below 1.0). `ci:`, `chore:`, `test:` and similar don't
   trigger a release.
2. On every push to `main`, release-please opens or updates a release pull request that bumps
   `package.json` and `.release-please-manifest.json` and writes `CHANGELOG.md`.
3. Merging that pull request tags the version (`0.3.1`, no `v`, like the existing tags) and
   creates the GitHub release.
4. The `publish` job in the same workflow builds the package and runs `npm stage publish`. It
   authenticates through OIDC, so there is no npm token. npm adds provenance on its own when the
   repository is public.
5. The version waits in npm's staging queue until the owner approves it with 2FA, on npmjs.com or
   with `npm stage approve`. Nothing goes live without that approval.

The release pull request is opened with `GITHUB_TOKEN`, and GitHub doesn't start other workflows
for events made with that token. As a result, CI doesn't run on the release PR by itself. To get
CI on it, give the action a fine-grained PAT or a GitHub App token through its `token` input.

One-time setup by the owner:

- **GitHub**: Settings → Actions → General → Workflow permissions: select "Read and write
  permissions" and tick "Allow GitHub Actions to create and approve pull requests".
- **npm**: the package (published as `araojs`) has to exist on npmjs.com first. Then, under the
  package's Settings → Trusted publisher → GitHub Actions, set organization or user `rubasace`,
  repository `araojs`, workflow filename `release-please.yml`, and leave the environment empty.
  Under "Allowed actions", keep only `npm stage publish` (the default): CI stages, the owner
  approves. Every field is case-sensitive. If you rename the package or the repository, update the
  trusted publisher and `repository.url` in `package.json` too: they have to match.
