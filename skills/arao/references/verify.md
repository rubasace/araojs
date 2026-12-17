# Verify a deck

Do all four before calling a deck done.

## 1. Walk it in the browser

`npm run dev` and open the deck at the URL Vite prints (`Local: http://localhost:5173/`, or
another port if that one is taken), plus `/<name>`; walk it with `→`. Check `#/<slide>/<step>` in
the URL and the step dots (move the mouse to show the controls). Open `/` too: the deck's card
shows its cover, its file name in words and, under it, the cover's heading.

## 2. Headless check

Chromium once, from the slides project:

```bash
npx playwright-core install chromium
```

Chromium also needs system libraries. Where you have root (CI, a container), install them with
it: `npx playwright-core install --with-deps chromium`. Without root and with libraries missing,
Chromium fails to launch with an error naming the missing `.so`: ask for them to be installed.

Then, with the dev server running, from the slides project:

```bash
node <skill>/scripts/check-deck.mjs <the URL Vite printed><name> deck-check
# e.g. node .claude/skills/arao/scripts/check-deck.mjs http://localhost:5173/mytalk deck-check
```

`<skill>` is this skill's folder (where `SKILL.md` is). The script, at a 1920x1080 viewport:

- collects `console` warnings/errors and page errors: expect none. Two kinds:
  - Vue's own, `[Vue warn]: Invalid prop: …`, when a prop fails its type or validator
    (`Snippet(size="36")` without the colon, `fit="fill"`), and `Failed to resolve component` for a
    name that is no component of Arao's or the project's (a typo);
  - Arao's, prefixed `[arao]`: missing files or icons, values it cannot use (`duration`),
    `v-step` or `Notes` outside a slide, `Background` outside a deck, a `Background` tint value it
    cannot take (`tint-from="left"`) or a `tint-*` without `tint`, a path that names no deck, an unknown
    theme name;
- hints (without failing) at a slide with `layout="section"` and no `kind`: it looks like a
  section and is none, since an `Agenda` lists only the slides of `kind="section"`. Write
  `Slide(kind="section")` if it starts a section; leave it if it is only the look;
- warns (without failing) about named templates that are no zone of their slide's layout
  (`template(#image)` on a `split`): its CSS does not place them. Fix the name, unless a theme or
  the deck's CSS places that zone on purpose: then declare it for the type check
  ([troubleshooting.md](troubleshooting.md#warnings-and-what-they-mean)). It asks
  `npx arao layouts --json` for each layout's zones; where that fails it says the zones were not
  checked;
- flags quirks mode (an `index.html` without `<!doctype html>`: tables lose their theme);
- counts the slides and presses `→` until the hash stops changing, recording the highest step per
  slide: compare with what you meant;
- lists the content that does not fit: the warnings Arao gives in development, one per slide and
  step it overflows at (`deck "mytalk", slide 7 "Twelve pillars", step 3 of 4: the body overflows
  by 46px at the bottom, under the footer. To fit it: …`): what overflows, by how many px, and
  how to fix it. Fix each (below, Export);
- lists the layout warnings (`[arao] layout: …`, below): what fits but wraps or misaligns;
  the modifier warnings (`[arao] modifier: …`): a class, or a keyword token's word, that draws
  nothing where it is; the picture warnings (`[arao] picture: …`): an `Avatar` that names no
  one (no `name`, no `alt`); and the QR warnings (`[arao] qr: …`, below): a QR code a camera may
  not read;
- decodes every QR code (`Qr`) that shows, as drawn, at every step where it looks different,
  with jsQR, then with paulmillr's `qr` where jsQR reads nothing (it reads codes drawn in dots):
  development dependencies of the project, `npm i -D jsqr qr`, each used if it is there. It lists
  those that do not decode, and those that decode to another value than their `value` (those fail
  the check). With neither reader usable, it counts the codes and says them `NOT DECODED`,
  each reader as not installed or failed to load (with why: an export it lacks, an import that
  throws): `--strict-layout` fails on that. A code with no box of its own (`display: contents`),
  or that shows with nothing drawn (its chunk still loading after the wait, or failed to load; a
  value too long), or under 8px wide, is listed `NOT CHECKED` at each step it is found so, with
  the readers' state: `--strict-layout` fails on it too. Install both readers: with jsQR alone, a
  code drawn in dots that jsQR misses cannot be verified here, and it fails `--strict-layout` as
  a code that does not decode. What it does not see: a step that only clips a code, covers it or changes an ancestor's opacity is not decoded
  again (it compares what the code is drawn with, not the pixels); and `qr`'s answer counts as
  dark on light by a heuristic (the code's quiet zone lighter than the code), which a light
  border round an inverted code or an uneven backdrop can fool: look at the screenshots;
- saves a screenshot of every step (`deck-check/s<slide>-<step>.png`): look at them.

It exits 2 on bad usage (an option it does not know, no URL). It exits 1 on any warning, error,
quirks mode or content that does not fit; when no slide renders at the URL (wrong URL or port,
server not running): it then prints the console problems it collected; when Chromium cannot
start; when `--themes` names a theme the deck does not offer; and when a walk cannot run (`NOT
CHECKED`: WebKit missing, with `--webkit`). The layout, modifier, picture and QR warnings, the
QR codes that do not decode, those not decoded (no reader) and those not checked (not drawn, too
small) leave the exit code alone
(`--strict-layout` makes them fail it): they are there to be read.
Without the script, do the same with Playwright by hand.

### Every theme, and WebKit

By default the script walks the deck once per theme it offers (the themes its `t` key cycles
through), each reported under its own heading, its screenshots in `deck-check/<theme>-<engine>/`:
a slide that fits in one theme may overflow or wrap in another (its fonts, its sizes).
`--themes a,b` walks those only (`--themes meridian` for one). `--webkit` walks each theme in
WebKit too, Safari's engine, which draws text a little wider or narrower than Chromium: a title
that fits by 5px in Chromium may wrap there. Then it lists what one engine finds that the other
does not ("engines differ"): look at both screenshots of that step. WebKit once:

```bash
npx playwright-core install webkit         # where you have root: --with-deps
node <skill>/scripts/check-deck.mjs <url> deck-check --webkit
```

WebKit needs more system libraries than Chromium. If it cannot start, the script says so, under
each WebKit heading (`NOT CHECKED: cannot start WebKit … Missing libraries: …`), and exits 1:
ask for the libraries to be installed, or point `ARAO_WEBKIT` at a WebKit Playwright can drive.
Say in your report that WebKit was not checked; never claim it was.

### Layout warnings

Next to overflow, Arao lints what fits but goes wrong: one warning per slide and step, in
development (`[arao] layout: deck "mytalk", slide 4 "…": … Fix the slide …, or, if it is meant,
mark it data-ar-wrap-ok.`), in `check-deck`, and at the end of the export. Read every one. Each
finding means:

- `the title wraps onto 3 lines (2 allowed …)`: the slide's `h1`/`h2` takes more than two
  lines. Shorten it, move the rest into an `h3` subtitle; a slide where three lines are meant:
  `Slide(data-ar-title-lines="3")`;
- `a span.tag in the body wraps onto 2 lines (1 allowed: data-ar-nowrap)`: an element marked to
  stay on one line (`data-ar-nowrap`, or `data-ar-lines="N"` for N lines) takes more. Shorten it
  or give it room;
- `a span.ar-badge … wraps onto 2 lines (1 allowed: the library keeps it on one line)`: a badge and a
  kicker (`p.kicker`) are kept on one line by the library, a `Stat`'s figure too (its message says
  `data-ar-nowrap`). Shorten the words; for a figure, fewer columns, `.text-sm` or a unit (`€1.2M`);
- `a p in the body fills its line to within 2.5px of its box: another font or engine may wrap it
  (fragile)`: it fits, but by less than 4px (or 1% of its box): in another theme, in Safari, or
  after a one-letter edit, a word drops to a new line. Give it a little room (a few letters
  less, a wider column) so it fits either way, or let it wrap on purpose;
- `a div.cols-3 in the body stretches its children to one height, but child 2 (div.ar-card) ends
  22px above the row's bottom`: cards side by side that should match do not (usually a margin on
  one of them). Remove the margin, or give every card the same one;
- `a span.ar-badge … is pinned, but in no surface …`, `… is pinned, but to a div between it and
  its surface …`, `… is pinned on a div.ar-card that clips what overflows it …`, `… is pinned to
  the bottom edge of a table with its caption on that side …`: a `Badge(pin)` that is not on its
  surface's edge. Write it inside the surface it belongs to (a `Card`, a `StatCard`, a `Callout`,
  a table, an `.elevated` block), outside a box in it that is transformed, filtered or contained
  (a `Snippet`), drop the overflow of the deck's on its surface, or pin it to the edge away from a
  table's caption.

For each: fix the slide, or, when the wrap or the difference is what you want, mark it as meant
with `data-ar-wrap-ok` on the element (or on the slide, for all of it). Do not mark warnings away
without looking at the screenshot of that step.

The modifier warnings (`[arao] modifier: …`, "slides have modifier warnings" at the end of the
export) are a class, or a keyword token's word, that draws nothing where it is;
`data-ar-wrap-ok` does not silence them, and each says what to do:

- `a … in the body has rule-top, a rule, which is drawn on a surface only (…): here nothing is
  drawn`: a rule class on what is no surface (a `Stat`, a paragraph, a plain `div`; a kicker, a
  list item, a cell, a badge, a `Snippet` or a `CompareOption`, even `.elevated`). Put it on
  the surface around it (a card, a `StatCard`, a `Callout`, a table, an `.elevated` block): a
  `Stat`'s on its `StatCard`;
- `a … has rule-info, the colour of a rule, but no rule` (or `highlight-info`, … of a
  highlight): a tone class alone names a colour. Add `.rule` (or a side) or `.highlight`, or
  drop it;
- `a … has --ar-quote-mark-place: middle, none of the words it takes (…): it is drawn inline`:
  a keyword token (a `Quote`'s look) set to a word it does not take, so its component draws its
  default. Write one of the words it lists, or drop it.

`--strict-layout` (the export, `check-deck`) fails on them as on the layout warnings.

The QR warnings (`[arao] qr: …`, "slides have QR warnings" at the end of the export) are a `Qr`
a camera may not read, from its tokens and its geometry; `data-ar-wrap-ok` does not silence them,
and each names the token to change: too little contrast on its tile (`--ar-qr-color`,
`--ar-qr-bg-color`, an eye's colour; or light on dark), a quiet zone under 4 modules
(`--ar-qr-quiet-zone`), modules under 4px on the canvas (a larger `--ar-qr-size`, a shorter
value), dots under 6px a module, bar-shaped eyes (`--ar-qr-eye-inner: sound` or `bars`), a logo
plate past what the error correction mends (`--ar-qr-logo-size: auto`), a value too long. A QR
that `check-deck` cannot decode most often has one of them. The exception is a code drawn in dots
(`--ar-qr-module: dots`): jsQR misses most of those as drawn, and `check-deck` reads them with
`qr` after it (`npm i -D qr`; without it, it says so beside the code). A logo plate asked for
larger than the error correction pays for is drawn smaller, as large as it pays for, and the
QR lint says so (`--ar-qr-logo-size` smaller, or `auto`). A code over a picture with no tile of
its own, or a see-through one (a token's), cannot be measured, and the lint says that too: give it
an opaque tile. The lint measures a gradient behind a code as its stops and the colours between
them; it does not work out blend modes, filters or something positioned over the code: there,
trust `check-deck`'s decoding and the screenshots.

## 3. Export

```bash
npm run export -- --deck <name>
```

Read the summary line: pages (one per step by default; `--per-slide` for one per slide), slides,
steps, missing pictures. Without `--deck` it exports every deck. Options: `docs/reference/cli.md`.
The PDF has bookmarks by section (each `Slide(kind="section")` with its slides nested under it):
a line `no bookmarks (…)` means they could not be written (the PDF is complete without them).

Then read the end of the output: every slide whose content does not fit is listed there, after
the total, with what overflows and by how many px:

```
2 slides do not fit (a warning: --strict makes it an error):
  mytalk, slide 7 "Twelve pillars", steps 3-4 of 4: the body overflows by 46px at the bottom, under the footer
  mytalk, slide 9 "The config": block 2 of the body (div) overflows by 120px at the right, cut off at its edge
  To fit it: Slide(fit) (shrinks the body just enough), Slide(scale="80") (any percentage), a .scale-90, .scale-80 or .scale-70 class on a block, or fewer blocks.
```

Fix every one, then export again, until no such lines are left. In order of preference: cut
(fewer blocks, shorter text, two slides: one idea per slide); `Slide(fit)` (its body shrinks
just enough, down to 60%: the text and everything inside with it, headings, gaps, an `Agenda`, a
layout's sizes, icons); `Slide(scale="80")` (its body at a fixed size, any percentage: what
still does not fit warns); `.scale-90` / `.scale-80` / `.scale-70` on the block that overflows.
"Slide(fit) shrank its body to 60%, its floor" means it cannot fit: split it. "Slide(fit) cannot
shrink it" means what overflows is sized in px by hand (a width in a
style) or transformed: make it smaller, or size it in em. Overflow at the top or the left was put there (a negative margin, a
transform): if it is meant to reach past its box (a decoration), `position: absolute` or
`data-ar-bleed` on it; else move it back in. A `Quote`'s hung mark or watermark counts only
where it is cut off, past the slide's edge or a box that clips ("an ornament … is cut off", a
part for each `Quote` cut): give it room, or a smaller mark. A `Quote`'s mark in its lines that
reaches past its box (a tall `mark` under the last line) counts as far as it reaches. Both are
overflow like the rest: `Slide(fit)` shrinks for them at the bottom and on the right, and
`--strict` fails on them, not `--strict-layout`. The export's exit code stays 0 with overflow;
`--strict` makes it 1 (for CI). The layout warnings come after, as "<n> slides have layout
warnings": the same findings as above, read and fixed or marked the same way (`--strict-layout`
makes them exit 1). The check-deck script reports overflow only against the dev
server (`npm run dev`): a production build does not measure.

## 4. Build

`npm run build` must pass.
