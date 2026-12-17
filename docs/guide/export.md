# Export to PDF

`arao export` prints every deck of the project to PDF, one page per step (or per slide), text
kept as text, with bookmarks by section and optional notes pages. In a slides project (`"export": "arao export"` in its
scripts; `npx arao export …` works too):

```bash
npx playwright-core install chromium      # once: the Chromium that playwright-core drives
npm run export                            # every deck: exports/<deck>.pdf each
npm run export -- --deck mytalk           # exports/mytalk.pdf
npm run export -- --deck mytalk --theme acme --per-slide --notes --out talk.pdf
```

The command builds the project (with its own Vite config, base included) into a temporary
folder, serves it, opens each deck at `/<deck>?export` in headless Chromium and prints it, one
deck after the other, with one summary line per PDF. `ARAO_CHROMIUM=/path/to/chrome` uses a
browser you already have. Every option and what happens on errors: [CLI](../reference/cli.md).

Every page is measured as it is printed: a slide whose content does not fit (cut off at the
bottom, under the footer, wider than its box) is listed at the end of the run, with what
overflows, by how many px, and how to fix it ([When it does not fit](composition.md#when-it-does-not-fit)).
A warning: the PDF is written and the exit code stays 0. `--strict` makes it an error (exit 1, the
PDFs still written), for a CI that must not ship a slide cut off:

```
1 slide does not fit (a warning: --strict makes it an error):
  mytalk, slide 7 "Twelve pillars", steps 3-4 of 4: the body overflows by 46px at the bottom, under the footer
  To fit it: Slide(fit) (shrinks the body just enough), Slide(scale="80") (any percentage), a .scale-90, .scale-80 or .scale-70 class on a block, or fewer blocks.
```

A `Slide(fit)` is fitted before its page is taken.

The layout lint is listed after it: what fits but wraps (a title on three lines, an element marked
`data-ar-nowrap` on two), fills its line so tightly that another font or browser may wrap it, or
does not line up with its neighbours ([When it fits, but wraps or misaligns](composition.md#when-it-fits-but-wraps-or-misaligns)).
Then the modifier lint's: a modifier's class where it draws nothing (a rule on what is no
surface), or a keyword token set to a word it does not take (`--ar-quote-mark-place: middle`),
each with what to do; then the picture lint's: a picture that says nothing about who it is (an
`Avatar` with no `name` and no `alt`). Then the QR lint's: a QR code a camera may not read (too
little contrast, a quiet zone under 4 modules, modules too small on the canvas, a logo past what
its error correction mends), each with the token to change ([A QR
code](composition.md#a-qr-code)). Warnings too, which `--strict` leaves alone: `--strict-layout`
makes any of them exit 1. A QR code's own code is fetched as its deck starts: the export waits
for it, as for a picture.

```
1 slide has layout warnings (a warning: --strict-layout makes it an error):
  mytalk, slide 4 "Our platform": a div.cols-3 in the body stretches its children to one height, but child 2 (div.ar-card) ends 22px above the row's bottom: their boxes do not line up
  Fix the slide (shorter text, more room, a smaller size), or, if it is meant, mark it data-ar-wrap-ok.

1 slide has modifier warnings (a warning: --strict-layout makes it an error):
  mytalk, slide 6 "Numbers": a div.rule-top in the body has rule-top, a rule, which is drawn on a surface only (a card, a StatCard, a Callout, a table, a block .elevated makes one; not a list item, a cell, a kicker, a badge, a Snippet or a CompareOption): here nothing is drawn (put it on the surface around it, a Stat's on its StatCard, or drop it)

1 slide has QR warnings (a warning: --strict-layout makes it an error):
  mytalk, slide 12 "Thank you": a Qr ("example.com/talk") in the body has its modules at 2.1:1 on its tile (4.5:1 at least: a projector washes colours out): set --ar-qr-color darker or --ar-qr-bg-color lighter (unset, they are the slide's own two colours, dark on light)
```

Opening `/<deck>?export` in a normal browser and printing to PDF gives the same pages, without
bookmarks ([Bookmarks](#bookmarks)).

## Bookmarks

Every PDF `arao export` writes has bookmarks (the outline a PDF reader shows beside the pages),
by the deck's sections ([The kind of a slide](slides-and-layouts.md#the-kind-of-a-slide)): one
for each `Slide(kind="section")`, the slides of its section nested under it, and one at the top
for each slide in no section (before the first section, the cover, the end, after the end). Each
one is its slide's title (its first heading, as in the jump menu; `Slide n` for a slide without
one) and opens the slide's first page, the whole page in the window; a notes page is never one.
Sections are open: their slides show. Nothing to set: a deck with no section gets one bookmark
per slide.

```
Arao in practice          → page 1 (the cover)
Agenda                    → page 2
Layouts                   → page 3 (a section)
  A centred body          → page 4
  Two sides               → page 5 (its two steps: pages 5 and 6)
Building blocks           → page 7
  …
The end                   → page 40
```

The command writes them into the PDF Chromium prints, as an incremental update of the file (the
printed bytes stay as they are, the outline is added after them). If the file is not as Chromium
writes it (a newer Chromium that writes it otherwise), or the export page reports no bookmarks, the PDF is written without
bookmarks and the run says why (`no bookmarks (…): the PDF is written without them`); the export does not fail.

A PDF printed from the browser's own dialog (`/<deck>?export`, Print → Save as PDF) gets no
bookmarks from Arao: they are written by `arao export`, into the file it is given. A browser may
add an outline of its own, made from the page's headings; for a deck that is every heading of
every page (each step's page repeats its slide's), not its sections. The pages are the same; for
bookmarks by section, use `arao export`.

## Export mode

`?export` on a deck's URL (`/talk?export`) renders the deck as a book of pages for printing: no
controls, no keyboard, no transitions, no sync with other windows; `useDeck().role` is `'export'`.

| Parameter | Effect |
|---|---|
| `export` | one page per step of every slide |
| `per-slide` | one page per slide instead, each at its **last** step (everything revealed, last snippet highlight); `v-step.only` content of earlier steps is not on it |
| `notes` | after the page(s) of a slide with notes, a white page with its notes |
| `theme=<name>` | must be one of the deck's `themes`, else an error |

A flag set to `0`, `false`, `no` or `off` counts as unset. Every page is exactly the canvas size.

## Late content

The export waits for elements with the attribute `data-ar-busy` inside the slide
(or in addons) before copying each page, up to 15 s. Snippet and Img set it while loading. A
component that loads something may do the same:

```pug
div(:data-ar-busy="loading ? '' : undefined")
```

A named value (Img uses its URL) is given up on once, for all later pages; an empty value is
waited for on every page. When done, `window.__araoReady` is
`{ pages, slides, steps, width, height, missing, stalled, overflow, layout, modifiers, pictures, qr, bookmarks, theme }` or `{ error }`; for a
theme the deck does not list, `{ error, code: 'theme-not-listed', themes }`. `overflow` lists the
pages whose slide does not fit, each `{ slide, step, steps, title, what, fixes }` (the slide's
number from 1, its step of `steps`, its title, what overflows and by how much, and how to fix it):
what the CLI prints. Each fix is `{ kind, text }`, its kind `usual` (`Slide(fit)`, a scale, fewer
blocks), `floor` (`fit` at 60% and still too much), `stuck` (`fit` cannot shrink it: sized in px
by hand, or transformed) or `placed` (past the top or the left: mark it, or move it back in).
`layout` lists the pages where the layout lint finds something, each `{ slide, step, steps,
title, what, kinds }`: as `overflow`'s, what it found in words, and the kinds found (`lines`,
`title`, `tight`, `row`, `pin`). `modifiers` lists those where the modifier lint finds
something, the same way (their kind `modifier`), `pictures` those where the picture lint does
(their kind `unnamed`), and `qr` those where the QR lint does (their kind `qr`). `bookmarks` is
what the CLI writes as the PDF's bookmarks:
the top entries in order, each `{ title, page, slides }` (its title, its first page from 1, and
for a section its slides, each `{ title, page }`).

## Printing

Printing goes through Chromium's print path; the deck on screen is untouched.

The book works around what
Chromium prints differently from what it shows:

- A page prints in one piece (`contain: size` on `.ar-page`). Otherwise Chromium splits whatever is
  laid out across the bottom edge of a page that has a page after it, clipped or not, and prints the
  part above the break as a box of its own: no bottom border, no rounded bottom corners, percentages
  of its height taken from that part. A ring placed with `top: 50%; transform: translateY(-50%)`
  (its box, before the transform, reaches past the bottom) printed as an arch on every page but the
  last.
- Blurred `box-shadow`s (outer and inset) are drawn on a canvas and painted as the element's
  `border-image`, outset over the shadow: Chromium prints a blurred shadow as a soft mask of the
  graphics state, which macOS Preview and Quick Look ignore, drawing the shadow's whole box as a
  solid square of its colour (pdf.js, PDFium/Chrome and MuPDF draw it right). A picture with
  transparency every reader draws. Same place, transforms, opacity and clipping as the shadow; a
  visible solid border is drawn into the picture too. Left as Chromium prints them: elements with a
  `border-image` of their own, a border that is not `solid` in one colour, a `filter`, and inline or
  table-part boxes.
- Pictures with a `filter` of blur and colour functions (`Img(blur)`, `Background(src blur)`; blur on a `Background`'s content is a filter on all of it, printed as Chromium prints it)
  are drawn with that filter on a canvas, fitted by `object-fit`/`object-position`, and printed
  unfiltered: Chromium blurs only what is inside the clip, so the soft edge of the blur showed inside
  the box (a dark frame around a blurred background). Left as Chromium prints them: pictures from
  another origin without CORS (a canvas cannot read them), `drop-shadow()` and `url()` filters.

Known limitation: a **blurred `text-shadow`** still prints as a soft mask, so macOS Preview and Quick
Look draw a solid box of the shadow's colour behind the text. Use a `text-shadow` without blur, or
`filter: drop-shadow(0 8px 20px …)` on the element instead of the `text-shadow`: Chromium prints a
filtered element as a picture with transparency, which every reader draws (its text is then part of
that picture, not selectable).

> [!WARNING]
> Pages are static DOM copies: canvas/WebGL drawings, video frames, iframes and shadow DOM are not
> printed faithfully. An SVG of your own keeps its ids as written, so a stylesheet's `url(#id)`, an
> `aria-labelledby` or a link still finds them. They repeat on every page of its slide, and a
> reference finds the first: a gradient of yours whose colours change between steps prints the
> first step's colours on every page (give each step's gradient its own id). Arao's own drawings
> (a `Qr`'s gradient) get ids of their own on each page.
