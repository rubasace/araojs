#!/usr/bin/env node
// Packaged-consumer smoke test: installs the packed library into a brand-new slides project, the
// way a user would, and checks that it builds, that every deck runs without a warning, and that
// the export CLI prints a PDF of each deck, per step and per slide.
//
//   node scripts/smoke.mjs [path/to/package.tgz]
//
// Without a tarball it packs one itself (npm pack, which builds the library first).
// The project is made in a temporary folder outside the repository: package.json depending on the
// tarball (vite and vue at the versions of the library's devDependencies), vite.config.js with the
// arao() plugin and three theme sources (src/themes, src/venues and a theme package, THEME_SOURCES),
// index.html, src/main.js (createDeckApp, nothing else: no theme is imported by hand), a
// shortcuts file (src/shortcuts.ts: SHORTCUTS), a theme of
// its own in src/themes (THEME, in a file of another name: the plugin names it by its selector;
// and THEME-extra, in a partial that file @import-s), ROOM in src/venues, IMPORTED in a theme
// package it depends on (vendor/, its CSS in the folder its package.json names), the playground's decks, images,
// snippets, layouts (src/layouts) and slides (src/slides: a component wrapping Slide) as content, and twelve decks of its own (so that the project has several and /
// lists them; the second has a duration and lists its themes, the third neither: it gets every
// theme there is; the fourth a file name and a cover heading far too long for its card, and THEME
// first; the fifth lists first IMPORTED, the theme package's; the sixth opens on its Agenda; the
// seventh, DENSE, holds crowded slides that must fit; the eighth, PLACED, Slide's own props; the
// ninth, LATE, has its cover after a first slide; the tenth, BADGES, badges and pins; the
// eleventh, AVATARS, avatars; the twelfth, QR_CODES, QR codes).
// Then, in order:
//   1. npm install
//   2. vite build                      must pass, and write dist/404.html, a copy of index.html,
//      and hold the CSS of every layout: the installed package's layouts/ and the project's
//      src/layouts; a project cover.css replaces the library's (a message says so, and its CSS is
//      not in the build), and a layout file whose name is no layout's, or that names no
//      .layout-<name>, warns and is loaded; each build writes src/arao-layouts.d.ts, the project's
//      layouts' valid names (for the editor and vue-tsc), each with its parameters (the tokens it
//      reads, as layout- attributes: the playground's epigraph's), the project's cover's replacing
//      the library's (its tone typed as the values its doc block gives it, 'light' | 'dark'), and
//      its token not in kebab-case (--ar-layout-cover-titleColor) none, with one warning; with the
//      zones each places (the cover's doc block's @zone, then the .ar-zone-<name> its CSS styles
//      under .layout-cover, not a rule of split's) and its doc (read after a licence header, a Pug
//      line starting with @ kept in its example), and one warning for its @param naming no token,
//      and one for the literal colour a rule of it writes (a layout's colours are theme tokens);
//      with those files, <bin> layouts --json (the config printing as it loads: on stderr) gives
//      the araojs version and lists default, the library's but cover (each documented in full,
//      its parameters named layout-<thing>: split's layout-columns, layout-divider, layout-gap),
//      then every project file (cover replacing the library's, as its doc block says, its /**
//      comment after its code and its literal colour problems; epigraph, the playground's,
//      documented; plain, with no doc block and its problem; "bad name", which no slide can
//      name), then the utility classes by
//      group (classGroups, each with a summary, an example and its classes, UTILITY_CLASSES
//      among them, each described, none twice in a group: from the stylesheet the package ships);
//      and <bin> layouts prints a block per layout saying
//      where it comes from, then a block per group of classes;
//      with a theme source that is a package not installed, one that gives no theme, one whose
//      themes folder is outside it, or a bare name that is a root folder, it must stop with an
//      [arao] error (the last one with the "./" hint); a name two sources give warns once (a
//      project theme named like a built-in one too, saying its left-out tokens are the built-in's),
//      and a source named twice (the library's own package included) does not warn about itself;
//      a project theme named like a built-in one replaces it (a message says so, and the built-in
//      file's CSS is not in the build); and it writes the files and @font-face of the web font
//      THEME names (WEB_FONT: 400 and 700) and of the defaults' (the engine's CSS: Gelasio, 400,
//      600 and 700, upright and italic) (SKIPPED where the font provider is unreachable); with arao({ fonts: false }), no font files; with
//      system fonts only and builtinThemes: false, no @font-face but for the defaults' families
//      and meridian's (always loaded) and no word about fonts; with one built-in theme
//      (builtinThemes: [name]), no @font-face but for that theme's families, meridian's and the
//      defaults'; with a name that is no built-in theme, the
//      build stops
//   3. every deck of src/decks, under the dev server (Vue's own warnings only exist in dev) and
//      under vite preview (the production build): opened at /<name>, walked with ArrowRight
//      until the hash stops changing; any console warning/error or page error fails, and so does
//      a deck with no slides; and the playground's deck (it lists no themes) walked the same in
//      each of the library's built-in themes (BUILTIN: the installed package's themes/ folder)
//   4. the deck selector, under both servers: / lists every deck, each card with its cover drawn
//      in it (a .ar-slide), its title the file name in words (TITLES) from the list's first
//      render (recorded before any cover is drawn) and the same once the covers are in, the
//      second, the fourth and the ninth deck's cover heading under its title (the ninth's, its
//      slide of kind cover, which its card draws, not its first slide), its path as its link's
//      (decoded), every card as tall as the others, its title, cover heading and path on one line
//      each (the fourth deck's cut), each cover in its deck's first theme (the fourth's THEME, the
//      fifth's IMPORTED, the second's base, the others' meridian), and the page's URL left as it was; each link (the first
//      followed with the keyboard) opens its deck; the links keep the page's query, and the
//      covers stay covers on /?presenter; an unknown path shows the list with a notice and one
//      warning
//   4b. a layout's parameters as Slide's attributes, under both servers: the second deck's cover
//      (kind="cover", which gives it the cover layout) binds layout-bar-color to a ref (BAR), which is
//      --ar-layout-cover-bar-color in its section's style (its .bar painted with it), not an attribute,
//      in the audience view, the presenter view, export mode and its thumbnail in the list, and
//      follows the ref; an attribute that is no parameter (data-smoke, an ARIA role) still reaches the section;
//      the playground's image-right (the library's layout) takes layout-columns="3fr 2fr", its
//      epigraph (the project's) layout-size="48px"
//   4c. the slides of the deck, under both servers, on the playground's deck: a slide of the
//      project's own (src/slides/WrappedSlide.vue, a component wrapping Slide) is a slide like the
//      others: in its place, its heading its header's title and its name in the jump list, its
//      two steps walked, a page per step in the export; a p.kicker right before a title is in the
//      header with it, above it, and the title names the slide, not the kicker, while the cover,
//      which starts with its .bar, has no header (its .bar in the body); and Agenda lists the
//      deck's sections, its slides of kind section (not its end, drawn with the section layout:
//      useDeck().slides gives each slide's kind and layout, the section its data-ar-kind), each
//      done, current (aria-current) or upcoming as seen from its slide (the
//      current one the last section at or before it: none before the first section, the second
//      after the second), in the audience view, the presenter view (its slide and the preview's
//      copy) and the export's book, each with its own look on a slide of the default layout (its
//      CSS, in the package's arao.css); on the sixth deck, an Agenda on its first slide, none current,
//      in its window and in its thumbnail in the list, its Agendas on and after its sections, one
//      forced by its current prop (a title, a place as a string) and one with :highlight="false"
//      (no state class, no aria-current), and a hand-written ol.agenda with the same look
//   4d. the utility classes, under both servers (so the package's arao.css has them), on the
//      playground's slide "Utility classes" at its last step: .cols lays its two children out in
//      columns of 3 to 2 (style="--ar-cols: 3fr 2fr"), which they do not inherit; .middle centres
//      each one in its column, .grow fills; .row is a centred row, .stack a column, .gap-sm the
//      small gap; .text-lg and .text-sm are 1.25 and .75 times the text; .accent is the accent and
//      .highlight has a background of its own
//   4e. Slide's own props, under both servers, on PLACED, at 1600x900: align's nine points each put
//      the content (its title and a short line) in that corner, side or centre of the slide's
//      padding box (data-ar-align-y and -x on the section), and on a cover move its group and its
//      .bar; footer shows the deck's footer on a cover (which hides it) and :footer="false" hides
//      it on a slide of the default layout (data-ar-footer on or off); full draws a picture edge to
//      edge, its title read (the slide's name) and not drawn, no footer; a value align, scale or
//      kind does not take warns once, and is left out
//   4e'. an Img with its caption, under both servers, on PLACED, at 1600x900: in the body (its
//      caption prop), as the first side of split (its #caption template, given with the prop:
//      the template's markup there, a strong, a link and an icon, and not the prop's text), in
//      full's body and in image-left's zone, a figure that fills its column (the body under the
//      title; the side, top to bottom, its half of the width; the whole slide; the zone), its
//      picture as wide as it from its top (covering it in full and the zone), its caption under
//      the picture, as wide, at the figure's foot, with the text it was given; in a grid, two
//      wrappers in (a div, a link) and first in its block, its picture at an Icon's size in the
//      middle of the block, its caption under it and the h3 right under that, in a row another
//      block stretches, and not in a Card after its heading (neither sized nor aligned there); a
//      caption template that writes nothing (blank text, a v-if's comment) is none: the prop when
//      given, a plain Img without it (and with caption=""). Its load across its caption coming and
//      going and its src changing, its picture answered by the smoke (a 500, held, cacheable):
//      busy and no placeholder after a failure and the caption on and off, loaded once let go;
//      busy until a new <img> has loaded; an <img> taken out while loading, which loads (and
//      errs) later, leaves the one drawn busy; a cached picture's caption on and off leaves it
//      not busy; A, B, then A again asks A again, busy until it answers, loaded or (captioned)
//      failed before, and whatever the first A's decode() says late (a picture complete with no
//      width, as the page is made to say); a grid's Card the same size as out of a grid
//   4f. crowded slides, under both servers, on DENSE, in every built-in theme, at 1600x900: each
//      slide stayed on long enough for the engine to measure it, and nothing warns (in dev an
//      overflow would: "[arao] overflow"); measured here too, the body's text inside the slide's
//      padding: grids of 11, 12 and 13 blocks fit; Slide(fit)'s list, which does not fit without
//      the prop, fits with it (--_ar-fit on the body, from .6 to 1); Slide(scale="80")'s body is
//      .8 of the slide's text, Slide(scale="120")'s 1.2; so do, on Slide(fit), an Agenda of ten
//      sections and a grid whose pictures are given 300px (layout-icon-size), neither of which
//      fits without the prop, and fit shrinks what is not in em too: the Agenda's rows and the
//      pictures are --_ar-fit of their size; a span.highlight on the body's first line, its
//      marker painted over its font's box (taller than its line: past the body's top, by more
//      than 2px on lines of 1), says no overflow; blocks .elevated beside a Card in columns (a
//      figure, a list, a p) have no margin: their boxes the Card's top to bottom, as wide as it,
//      the list's indent for its markers the browser's (40px); and two figures .elevated one under
//      the other in a div keep the browser's 1em between them, with none across, none above the
//      first and none under the last
//   4g. an Agenda and a muted line on a section slide, under both servers, on the sixth deck, in
//      every built-in theme: done, current and upcoming, each item's text and number (in the
//      section's text colour by the tokens the deck sets on it: a section recolours no component),
//      and the p.muted (the section's own), at 3:1 at least against the section's background
//      (not the --ar-bg-color the theme's --ar-muted-color is made for), measured on the pixels
//   4h. the jump menu by sections, under both servers: on the sixth deck, its slides nested under
//      their sections (OUTLINE_TREE: its first two slides, its end and the slide after the end at
//      the top, a section with no slide, a slide that only looks like a section in the section
//      before it), each section's list named by its title, the slide on screen the one marked
//      current (aria-current="page"), its end tagged; filtered, a section that does not match is
//      the heading of its slides that do and no item, ↓ goes past it to the next match and Enter
//      goes there; on the playground's deck, its cover first and its end last, each tagged, its
//      three sections with their slides, every slide once and in order
//   4i. Processes and Timelines that advance, under both servers, on the playground's slides
//      "The method, one step at a time" (Process(advance), four steps, then a line at step 5),
//      "This year, quarter by quarter" (Timeline(advance v-step-from="2"), four items: pinned) and
//      "First the quarters, then the method" (a line at step 2, then Timeline(advance) and
//      Process(advance), three items each: chained in the order they are written, steps 3 to 5
//      and 6 to 8): every item shown at every step; the slide counts a step per item (and the
//      lines'), walked with the keyboard to its last and on to the next slide, with as many step
//      dots; at each step the state of every item of every list (aria-current="step" on the current
//      one, and on no other, whatever its value), in the audience view, the presenter view (its
//      slide at the step, its preview at the next) and the export's book (a page per step)
//   4j. badges, under both servers, on the tenth deck (Badge components), in every built-in
//      theme, at 1920x1080, each slide measured once the faces its badges and kickers are drawn in
//      are loaded (a face of their family, weight and style: none registered, or not loaded in
//      15 s, a failure): a Badge in each look (soft, solid, outlined, with a dot) in a heading, a table's
//      cell, a kicker and pinned on a Card, their words in their middle: in
//      short letters (their ink the x-height) on their x-height, in capitals (typed so, by .upper,
//      by --ar-badge-case) on their capitals' height, and with a capital or tall letters over
//      short ones (BADGE_RISEN: Beta, New, neutral, Hold) on the height their ink rises to (and
//      BADGE_RISEN_MORE: a descender, Shipped, hanging below, the gap under it measured from its
//      baseline; an accented capital, Éxito; a Badge its slide's step 2 shows, measured at that
//      step), each
//      Badge saying whether it is in capitals (data-ar-case: "upper" in capitals, "lower" not) and
//      its line trimmed to the capitals' height in capitals, the short letters' not: the gap
//      from the top edge to the top of their ink and the one from their baseline to the bottom edge
//      within BADGE_CENTRING px of each other (its value for each), measured on the pixels, on
//      average over eight positions an eighth of a pixel apart (BADGE_SHIFTS); one height for a
//      Badge in short letters, one in capitals and one with a capital over short letters, in each
//      look and each place (its box's, and its edges' on the pixels), and in a row of both, in a
//      heading and in a line in each look, the
//      same top and bottom edges, within BADGE_HEIGHTS px; a Badge's case read
//      again when its words change (its slot's, and its text node's), and when --ar-badge-case
//      around it changes on the page (none, then uppercase again; with no transition on it, once
//      its slide is entered again), and its own --ar-badge-case:
//      none winning over the uppercase of the line it is in; a solid badge of each tone,
//      the accent too, on a slide and on a section, in the theme's colours and in STANDARD_FILLS: its words (black or white, by its fill) at 4.5:1 at
//      least on its fill, and in a browser without relative colour syntax (its @supports not
//      rules lifted out of it) the theme's background, the accent's its --ar-accent-foreground; a pinned badge in a Card, a StatCard's caption, a Callout's text, a block
//      .elevated and a table's header cell, and in what the library positions inside a surface (a
//      ruled table's rows, a pro's item, a Timeline's item, a Process's step): its middle on its
//      surface's top edge and in the middle across, within PIN_PLACED px, at its surface's badge
//      size, and so at every frame while a collapse step glides (step 2 of slide 9 and back: in a
//      heading that holds it, a sticky one too, on a Card's bottom edge as it grows, on a Card's
//      top edge; the lines after them gliding 3 frames at least each way, the headings moved by
//      the step and not gliding at all); a Stat's trend mark, --ar-stat-icon-up set on one Stat (a square), drawn otherwise
//      than the default (a quarter of its pixels apart at least), its mask the token's
//   4k. the deck's background and the tint, under both servers, on the playground's deck
//      Backgrounds: the Background written in its Deck, outside every slide, drawn on each slide
//      with none of its own and on no other (a slide with its own, tinted or not, shows its own
//      alone), in the audience view, the presenter view (its slide and its preview), the deck's
//      cover in the list and the export's book (DECK_BACKGROUNDS); each tint above its picture,
//      never blurred, at its own opacity (the Background's opacity is its picture's), its
//      gradient's direction and stops where tint-from, tint-reach and tint-soft put them, its
//      colour the theme's slide background for tint="bg" and a bare tint (the theme's tint colour);
//      the theme's default background drawn on none. And, under the dev server, on a decks folder
//      holding TINTS (9): Backgrounds moved by a keyed v-for (the deck's and a slide's) stacked in
//      their new order, the tint opacity a prop gives over a class's over the theme's, a gradient
//      from the start inside a dir="rtl" element running right to left, an empty Background (the
//      deck's not drawn, the theme's not either), and one a step reveals, hidden before it (the
//      export's page for step 1 too) and shown from it
//   4l. the second accent and the Callout, under both servers, on the playground's slides, in
//      every built-in theme: on a slide of the section layout, its kicker, an accent Badge (soft
//      and solid), a highlight, the current item of its Agenda, Process and Timeline, a table's
//      head and a rule on a block in the section's second accent, not the theme's accent, which
//      its background keeps, at ALT_CONTRAST at least on what is drawn behind them, of its
//      background's hue where the theme sets none; a table's head there, in whatever colour the
//      theme gives it, at HEAD_CONTRAST at least on what is drawn behind it, its fills over it; a solid accent Badge's words and the Process's
//      current number in the text on it (black or white, whichever reads better, unless the
//      theme sets it); each Callout of the playground's (its five types, every tone, a colour of
//      the deck's own by a class setting --ar-callout-color, one in a card, one on a section) in
//      its colour, its title and its icon in it, its fill opaque (its colour at 18 % in the
//      theme's background, on a section too), its text the theme's, a rule on it in its colour,
//      its icon centred on its first line's capitals within CALLOUT_ICON_CENTRING px, and its
//      title at CALLOUT_TITLE_CONTRAST at least on its fill (the accent's aside); one whose
//      ancestor sets --ar-callout-color in that colour; the theme's muted text at MUTED_CONTRAST
//      on its page and its footer at FOOTER_CONTRAST
//   4m. avatars, under both servers, on the eleventh deck (AVATARS), at 1600x900: stacked in a
//      grid, the picture over the text and its name, role and slot centred under it, the Avatar's
//      box in the middle of its block, the picture a circle; inline in a grid, the picture before
//      the text, the text in the middle of its height, its lines at its start, the box in the
//      middle of its block; the initials (AVATAR_INITIALS) worked out of the name (its first and
//      last words, one word's letter, accented capitals; a letter and a combining accent, an emoji
//      of several joined, whole, at two letters' size: AVATAR_GRAPHEMES), given (three letters,
//      smaller), in a tone (the palette's colour with 15 % of the text's, resolved on the slide) or
//      neutral, on a tint, aria-hidden, none and a silhouette; a logo's tile 3:2, its corners short of a capsule's, on its tint, its
//      picture whole (contain) inside it with room around, its initials hidden, or its initials
//      shown; a face beside it a circle its picture covers, on no tint; who each picture says it is
//      (a name drawn: the picture aria-hidden, the name once; an alt alone, over a picture or
//      initials: role="img" and its label; alt="": aria-hidden), none marked for the lint, each
//      <img> alt="", and the accessibility tree holding the two images named by their alt and no
//      other; a Quote's author template holding an inline Avatar, no dash before it;
//      --ar-avatar-color and --ar-avatar-tint (AVATAR_OWN) set around Avatars of a tone, of none
//      and with no letters, their colour and fill, over the tone, and --ar-avatar-color on one;
//      a picture answered late (held), its initials on their tint until it has loaded, the
//      picture unseen and its Img busy meanwhile, then the picture alone; one answered with a
//      500, its initials; another src after a failure and after a loaded picture, the initials
//      again until it is in; the box the same throughout; in the export, a picture answered late
//      on its page and its initials hidden, nothing stalled, one that fails its initials, in
//      missing. Then, in every built-in theme, the six tones in a row at the top of a slide:
//      each tile's pixels, its initials hidden, against the initials' colour, AVATAR_CONTRAST
//      at least
//   4n. quotes, under both servers, on DENSE's quote slides (QUOTE_SLIDES), each a Slide(fit), in
//      every built-in theme: none shrunk by fit (its marks in the lines counted as its words are,
//      the closing one above included: a box trimmed to its text is measured by it; a glyph hung
//      or a watermark, out of the lines (position absolute), an ornament, data-ar-ornament; no
//      mark data-ar-bleed); the default's look, a keynote's: both marks
//      shown, set in the words (the opening one on the first line, the closing one, the pair of
//      mark, on the last), in the accent, at QUOTE_MARK_CONTRAST at least on the theme's
//      background, the words bold (700), the lines and the author centred; a quote of two
//      paragraphs (mark="«"): its marks in the first's first line and the last's last line (» the
//      pair of «), the second paragraph from a line of its own; the hanging set on the slide
//      (QUOTE_HANGING): the opening mark alone, out of the first line at its start and inside the
//      quote's box, the lines and the author at the start, the words at 400; marks above (on the
//      Quote's style): the opening one over the first line, the closing one under the last; a
//      watermark: the mark behind the words (z-index -1), the accent at 18 %, inside the box; a
//      quote written as HTML (a space at each end of its words, as Vue keeps it): no space between
//      a mark and its word; one written as HTML with a &nbsp; inside each of those spaces: the
//      &nbsp; kept at each end (a blank taken off is a template's, never one written); a quote of a list, one of a p and a pre, one of an Img: words that are
//      blocks (--_ar-quote-flow), the opening mark over the first block and the closing one under
//      the last (above's), the last block with no margin under it; a list over a watermark: its
//      anchors blocks of no height, its glyph behind (z-index -1), inside the box; a quote at the
//      foot (marks above): a spacer (which does not shrink) set so that its closing mark starts
//      just above the body's foot, its words over it: past it, Slide(fit) shrinks it (the mark
//      counts); the closing mark gone (--ar-quote-marks: open), whole again
//   4o. QR codes, under both servers, on the twelfth deck (QR_CODES), at 1920x1080: the code's
//      own chunk (its encoder, uqr) fetched by no deck without a QR (the second deck) and by the
//      one with them (under preview, the one chunk of the build that holds the encoder, the entry
//      not; under dev, the encoder from the dev server's prebundled dependencies, not optimized
//      late); in every built-in theme, every code on its QR_SLIDES slides drawn and decoded as
//      drawn to its value (QR_VALUES), with jsQR and, when jsQR misses it, paulmillr's qr (both
//      development dependencies of the library; jsQR dark on light only, never inverted), the
//      one in dots too, with no console message (the QR lint says nothing); in a light theme no
//      tile (the code on the slide, in its text colour), in a dark one the theme's text colour as
//      its tile and its background colour as the ink (dark on light); on a section slide and over
//      a Background's picture, in every theme, the lighter of the theme's two colours as the tile
//      and the darker as the ink (on a section light enough to draw on, carbon's, no tile; on
//      meridian's, dark, the tile); Qr.elevated a surface (a fill, a shadow, and in a light theme a
//      card's edge); with a logo, its plate's box clear of every module (its pixels the tile's
//      with the plate hidden); module="dots" drawn in dots, and with its eyes hidden read by
//      neither reader (the eyes carry it); eye-outer="leaf" drawn as a leaf, and under
//      --ar-qr-eye-outer: square, square (the token over the prop). And the export's book, the
//      chunk held back on its way: it waits for every code (data-ar-busy, each its own name),
//      each drawn when the book is ready, every copy of a gradient code pointing at its own
//      page's gradient (its ids made the copy's own) in that step's edge colour (QR_EDGES), the
//      deck's own SVG beside it keeping its ids as written and drawn in its colour (QR_AUTHOR:
//      its stylesheet's url(#…) still finds its gradient), nothing stalled and no QR finding. Under preview, two logos from public/ held back: the
//      one held past the wait stalls its own code's name only (one warning, "not waited for
//      again"), the other code still waited for and drawn with its logo
//   5. useDeck()'s face, under the dev server, on the second deck: its slides, each with its
//      layout and its kind (the cover's its kind's); frozen, its refs read-only all
//      the way down, setTheme refuses a name the deck has not (one [arao] warning), and in the
//      presenter view's preview no function acts
//   5b. themes, under the dev server, on the third deck (no themes listed): it wears 'meridian' and
//      lists 'meridian', then THEME, THEME-extra, ROOM, IMPORTED and LINKED (source after source),
//      then the other built-in themes ('base' among them); a theme added to the linked package (outside the root) while
//      it runs is offered by the next page; t cycles to THEME, and ?theme=THEME wears it; each
//      built-in theme is worn with ?theme=, with a background of its own; the
//      defaults reach what is drawn outside every theme (the presenter view); a :root rule of the
//      project's own wins over a default in 'base' (and a default that is another token follows
//      it), a theme wins over that rule (meridian, worn with no ?theme=, too), and the picker's
//      swatch of 'base' shows it; :root
//      { --ar-controls-accent-color } reaches the presenter view's docked controls, and its length
//      editor's shadow follows :root { --ar-presenter-bg-color }; ?theme=nosuch (no theme is named so)
//      gives one [arao] warning and the deck wears meridian. On the fifth deck, IMPORTED (the theme
//      package's) is worn with no warning
//   5c. speaker notes, under the dev server, on the third deck: the v-steps inside Notes add no step
//      (the slide has two in the audience and in the presenter view), the presenter's panel shows
//      the notes of the slide on screen only (none from the preview), each step's own, and marks
//      what the step brings; a slide without notes says so; the export's notes pages print every
//      step of them, labelled
//   5d. the UI's language, under the dev server, on the third deck and the list: every other page
//      is opened in English (locale en-US); in a browser set to German, Japanese or Simplified
//      Chinese (zh-CN) the controls, the presenter view (its window title too), the notes pages
//      (the step labels, before and after the number) and the list of decks speak it and say so
//      (lang); in one set to a language with no catalogue (pt-BR), English
//   5e. Background and steps, under the dev server, on the playground's slide "A background": a
//      Background with v-step on it and one inside an element with v-step show in the slide's
//      background layer from their steps on, the slide counts those steps, and nothing warns
//   5f. the layouts' names, under the dev server: a layout file added to src/layouts while it runs
//      is in src/arao-layouts.d.ts, and out again once removed; an edit that changes no token
//      leaves the file untouched, one that reads a token more adds that parameter to it and to
//      the tokens module the dev server serves, one that writes a doc block its doc and its zone
//      (written as an editor that empties the file first does: the watcher reports the emptied
//      file and drops the events of the write, and the file still follows)
//   6. the talk's length, under the dev server, on the second deck (duration="15m"), in the
//      presenter's bar: 1h30 typed with real keys moves no slide and opens no jump menu, and the
//      countdown follows in an audience window too (useDeck()); after an apply from the keyboard,
//      Space moves the slides; an invalid length and one outside 1 min – 24 h show their error and
//      change nothing; after Escape, ArrowRight moves the slides; with the focus on the editor's
//      button no key moves them, and Tab out of the editor closes it; an open editor follows a
//      change made in another presenter window while nothing was typed in it, keeps typed text
//      otherwise, and says so; a reload keeps the length with no other window open, a new audience
//      window takes it, and its reset brings back the deck's 15:00 in every window. On the third
//      deck (no duration): none shown, one set adds the countdown, the reset removes it
//   7. the presenter window, under the dev server: "p" on /<second> opens /<second>?presenter,
//      and the two windows move together, either way; a window of the other deck does not
//   8. a deck's window beside the list, under the dev server: /<second>#/2/1 keeps its hash and
//      its timer while / is opened, and reloaded, in another window of the same browser
//   9. createDeckApp's other cases, under the dev server (vite.config.js and src/main.js rewritten
//      for each, and then put back). On a decks folder holding OVERFLOWING, at 1600x900: one
//      [arao] overflow warning at step 2 of its first slide and one at step 3, naming the deck,
//      the slide, its title, its step, the px (the same at both) and the fixes; none at step 1,
//      none again on coming back, none for its second slide (past its box by design); on its
//      third and fourth, two Slide(fit), a block too wide in px and a paragraph pulled past the left:
//      the body left whole, and the warning's fix says why (fit cannot shrink it; placed, not
//      pushed); on its fifth to seventh (OVERFLOW_BELOW), one warning each at the bottom, its text
//      measured by its lines or, transformed, by its box: a marked word turned on its side, an
//      inline code padded far below its line, a marked text wrapped over more lines than the body
//      holds. On the same folder, QUOTED (4n), on the full layout (no padding): one [arao]
//      overflow warning for a watermark whose ink reaches past the slide's top, one for a mark of
//      two characters hung past its start, each a span.ar-quote-glyph past the slide's edge (cut
//      off) with the ornament's fix, none for a mark of one character hung in its room (the two
//      under a line of text, at the slide's start); one for a tall mark (|) above at the slide's
//      foot, the body past the slide's edge, with the usual fix (its closing glyph is words: no
//      ornament's); one for two watermarks cut at the top, each said (two parts); one for a body
//      pulled up past the top with a watermark cut there, both said (the placed fix and the
//      ornament's). Then the same with data-ar-ornament taken off every glyph as it is drawn: no
//      warning for the watermarks or the long mark, the others' without the ornament: the cuts
//      above are said because the glyphs are ornaments. On the
//      same folder, UNNAMED (the picture lint): one [arao] picture warning for its
//      first slide (a face with no name and no alt), one for its second (three, said once with how
//      many, UNNAMED_SAID), none for its third (a name, an alt, alt=""), one for its fourth
//      (alt=" "), none for its fifth while its alt is "", and one each time that alt, set from
//      state, goes (to none, back to "", to none again: nothing else on the slide changes), none
//      again on coming back. On a decks folder of its own, QR_BAD (the QR lint): one [arao] qr
//      warning for its first slide (a grey code with 2 modules of quiet zone, QR_BAD_SAID), none
//      for its second (a code that reads), none again on coming back. On a decks folder holding
//      the second deck alone: it opens at
//      / and at its path, and windows at / and /<second> move together, either way, / staying /
//      ("p" at / opens /<second>?presenter); createDeckApp({ deckList: 'always' }) lists it at /,
//      with its cover; createDeckApp({ deckList: 'sometimes' }) opens it, with one [arao]
//      warning. On a decks folder holding a deck that lists a theme there is not before THEME, and
//      one that lists only 'missing' (no theme is named so): / lists
//      them with no warning, their covers in THEME and in meridian; each opens in that theme, with
//      one [arao] warning. On a decks folder of 14
//      decks, at 390x844: the
//      covers far below the screen are not drawn until scrolled to; a deck that throws as it is
//      drawn says "No preview" (one [arao] warning); /café is shown as such, not
//      percent-encoded. On a decks folder holding a deck whose slides, of a layout of its own
//      (PROBE, in a layouts folder of its own), give layout-position and layout-strength values
//      they take and values they do not (one twice, a number out of its range): one [arao]
//      warning per value not taken, saying what it takes, none for the others; and Snippets
//      whose word rules light nothing somewhere (a word not on its line: the playground's
//      Hello.java at a line off by one; a word there only inside a longer one; one word of two
//      not on its line) give one [arao] warning each, naming the line, the word and what the line
//      holds, and those whose words are there (on its line; across a range, each line one of them)
//      none; and what a word rule lights, on its lines: two words that overlap (foo, foo.bar) all
//      of foo.bar, a word after a character beyond the BMP (😀) itself, not shifted; and a Quote
//      whose --ar-quote-mark-place is a word it does not know gives one [arao] modifier warning
//      (the lint, QUOTE_SAID), its marks drawn as the default's (inline), its --ar-quote-marks
//      (open) taken; a class setting --ar-quote-align to a word it does not take, added to it once
//      drawn, one more, saying both. On a decks folder
//      holding CHANGING, advancing lists that change while shown: two lists of a keyed v-for
//      reversed (the same elements moved, not remounted; the new first one takes steps 1 and 2,
//      the other 3 and 4, in the audience view and in the presenter view, its slide and its
//      preview), advance turned off (no state, one step) and on again, then reversed back (followed
//      still); a list that starts empty (no step: the list after it from step 1), then filled (its
//      items the first steps); a list that loses its only item (the list after it moves back a
//      step) and gets it back; an advancing list in an item of another (the outer one first); with
//      as many step dots as steps at each. On a decks folder holding TINTS, Backgrounds (4k). On
//      a decks folder holding RULED, at 1600x900: a side of split and a column of cols-2, each a
//      block .elevated with a rule on its start, holding a picture wider than itself that reaches
//      its neighbour: the picture drawn up to its edge and none of it past it, over the gap or its
//      neighbour, and its rule drawn whole at its padding edge, from its top to its bottom (on the
//      pixels); its padding there its token's and the rule's room, what it holds starting past it
//  10. <bin> export                    no --deck: every deck, one PDF each, at its default name
//                                      (exports/<deck>.pdf); each PDF must have (its pages counted
//                                      in the file itself) as many pages as its summary line says
//                                      and as the walk counted steps (per step is the default), and
//                                      a total line all the decks; the fifth deck's says IMPORTED;
//                                      nothing said not to fit (DENSE's slides included); and its
//                                      bookmarks (read from the file here): every slide once, in
//                                      order, opening its first page (as the walk counted steps);
//                                      the sixth deck's nested as OUTLINE_TREE says, the
//                                      playground's top ones its cover, its first two slides, its
//                                      three sections (each with slides under it) and its end
//  11. <bin> export --deck <name> --per-slide   the one PDF (exports/<deck>-slides.pdf), with as
//                                      many pages as slides, each slide's bookmark on its page
//  12. <bin> export --url <a deck's URL>, against vite preview: a warning naming the base meant,
//      then it fails on the deck printed (the page says which); --url <a URL under which the
//      second deck opens>: fails on the deck printed, with no warning; both exit 1 and write
//      nothing
//  13. a site under a sub-path (vite.config.js with base: '/sub/', then put back): vite build writes
//      404.html; under vite preview /sub/ lists every deck at /sub/<name>, and the deck opens
//      there; <bin> export --deck <name> prints it
//  14. the CLI's other cases, each on a decks folder of tiny decks of its own (vite.config.js
//      rewritten for each, and put back), with --out <folder> and several decks:
//        --url <vite preview of a site built under /talks/, with a deck Talks>: a warning (the
//        base is named like a deck), and every deck exported;
//        --theme THEME over a deck that lists it and one that does not (a symlink, next to a
//        dotfile deck that must not count): <deck>-THEME.pdf and <other>.pdf, whose line says it
//        fell back; --theme no deck lists: exit 1 and no PDF; a deck that throws at runtime: the
//        others exported, exit 1; decks that resolve to one file (Alpha in THEME and
//        alpha-THEME, Beta and beta): the first kept, the second failed, a warning on the case;
//        --theme IMPORTED (the theme package's) over a deck that lists it;
//        OVERFLOWING: its PDF written, exit 0, and at the end six slides listed as not fitting:
//        the first, steps 2-3 on one line, at the px the dev server said; the third and the fourth
//        with their own fix on their line; the fifth to seventh at the bottom; the usual fix once,
//        last (the second slide not listed); with --strict, the same and exit 1; LINTING and
//        MODIFIED, the layout lint and the modifier lint (MODIFIED: a rule's colour alone;
//        --strict-layout fails on it); WORDED, a Quote's keyword token set to a word it does not
//        take, its only finding: a modifier warning, exit 0, and 1 with --strict-layout; CUT, a
//        Quote's watermark cut off at the slide's top, its only finding: overflow with the
//        ornament's fix, exit 0, 1 with --strict, 0 with --strict-layout; UNNAMED, the picture lint: three
//        slides listed (UNNAMED_SAID), not the one named nor the one whose alt is "", exit 0;
//        with --strict-layout, exit 1; QR_BAD: its PDF written, exit 0, its first slide listed
//        as having QR warnings (QR_BAD_SAID), and nothing else; with --strict-layout, the same
//        and exit 1
// The package name and the CLI's name are read from package.json: nothing here names them.
//
// Environment:
//   ARAO_CHROMIUM=/path/to/chrome   a Chrome/Chromium to use, here and in the export, instead of
//                                   the one Playwright downloads for its version of
//                                   playwright-core (npx playwright-core install chromium)
//   SMOKE_KEEP=1                    keep the temporary project (its path is printed)
// Chromium's own needs (shared libraries, fonts: LD_LIBRARY_PATH, FONTCONFIG_FILE…) pass through
// to the browser and to the export as they are.
import { spawn } from 'node:child_process'
import { cp, mkdir, mkdtemp, open, readdir, readFile, rm, stat, symlink, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const lib = JSON.parse(await readFile(join(repo, 'package.json'), 'utf8'))
const PKG = lib.name
const BIN = typeof lib.bin === 'string' ? PKG.replace(/^@[^/]+\//, '') : Object.keys(lib.bin ?? {})[0]
if (!BIN) throw new Error('package.json has no "bin"')
const CONTENT = ['decks', 'images', 'snippets', 'layouts', 'slides'] // from the playground's src/
// a deck of the smoke project only: with the playground's, the project has several. MARK, its
// heading, tells it from the others once open. Faces keeps every useDeck() it is handed (one per
// drawing of the deck) in window.__faces, for the face check and the duration check (15 min:
// DURATION, in ms).
const MARK = 'A second deck'
// the smoke project's own theme, in src/themes/brand.css: the file's name is not the theme's (the
// plugin takes the names of its [data-theme="…"] selectors); its colours, as computed styles give
// them back, for the theme check
const THEME = 'sample'
const SAMPLE = { bg: 'rgb(16, 32, 48)', accent: 'rgb(233, 30, 99)' }
// the smoke project's shortcuts file (src/shortcuts.ts, loaded by the plugin): an added key in two
// cases (x, X), a code against a key for the same press (KeyQ → prev wins over q → next), a default
// remapped (End → first) and one turned off (PageUp)
const SHORTCUTS = `import { defineShortcuts } from '${PKG}'

export default defineShortcuts({ x: 'next', KeyQ: 'prev', q: 'next', End: 'first', PageUp: null })
`
// a web font THEME names in its font token: the build fetches it (vite/fonts.js, fontless) and
// writes its files under dist/assets/_fonts, unless the machine cannot reach the font provider.
// One no built-in theme names, so that its files are THEME's doing
const WEB_FONT = 'Lora'
const BRAND = ['brand.css', `/* the smoke project's own theme: a [data-theme] rule in src/themes, nothing to import */
@import './parts/extra.css';
[data-theme="${THEME}"] {
  --ar-bg-color: ${SAMPLE.bg};
  --ar-fg-color: rgb(240, 240, 240);
  --ar-accent-color: ${SAMPLE.accent};
  --ar-font-sans: "${WEB_FONT}", sans-serif;
}
`]
// a partial brand.css @import-s, with a theme of its own: the plugin follows the @import
const EXTRA = [`parts/extra.css`, `[data-theme="${THEME}-extra"] { --ar-accent-color: rgb(0, 150, 136); }
`]
// a theme from a package the project installs (a local one, vendor/<HALL_PKG>, depended on with
// file:), named in arao({ themes }): its CSS in css/, the folder its package.json names
const IMPORTED = 'hall'
const HALL = { bg: 'rgb(40, 20, 10)' }
const HALL_PKG = 'arao-hall-themes'
const HALL_FILES = {
  [`vendor/${HALL_PKG}/package.json`]: JSON.stringify({ name: HALL_PKG, version: '1.0.0', arao: { themes: 'css' } }, null, 2),
  [`vendor/${HALL_PKG}/css/hall.css`]: `[data-theme="${IMPORTED}"]{--ar-bg-color:${HALL.bg};--ar-fg-color:rgb(250, 240, 230)}\n`,
}
// a theme in a second folder of the project's, src/venues
const ROOM = 'room'
const ROOM_FILE = ['src/venues/room.css', `[data-theme="${ROOM}"] { --ar-accent-color: rgb(63, 81, 181); }
`]
// a scoped theme package linked from outside the project (as npm link or a workspace does): a
// symlink in node_modules to a folder next to the project, its CSS in themes/ (the default)
const LINKED = 'linked'
const LINKED_PKG = '@smoke/linked-themes'
// the plugin's theme sources, in order
const THEME_SOURCES = `themes: ['src/themes', 'src/venues', '${HALL_PKG}', '${LINKED_PKG}']`
const DURATION = 15 * 60000
// utility classes arao layouts --json must list (src/styles/utilities.css): one of each group
const UTILITY_CLASSES = ['cols', 'cols-2', 'rows', 'stack', 'row', 'middle', 'gap-sm', 'grow', 'text-lg', 'scale-80', 'accent', 'highlight']
// Its cover (kind="cover": the cover layout) has a parameter of its layout, bound to a ref the page
// can change (window.__bar), the colour of its .bar (layout-bar-color, --ar-layout-cover-bar-color: BAR), and
// two attributes that are none: data-smoke, and an ARIA role (role="region"), no prop of a slide
const BAR = ['rgb(1, 2, 3)', 'rgb(4, 5, 6)']
const SECOND = ['Second.vue', `<template lang="pug">
Deck(:themes="['base', '${THEME}']" duration="15m")
  Faces
  Slide(kind="cover" :layout-bar-color="bar" data-smoke="kept" role="region")
    .bar
    h1 ${MARK}
  Slide
    h2 Picked from the list
    p(v-step="2") Every deck of the project is a link on /.
</template>

<script setup>
import { ref } from 'vue'
import { useDeck } from '${PKG}'
const Faces = { setup: () => ((window.__faces ??= []).push(useDeck()), () => null) }
const bar = (window.__bar = ref('${BAR[0]}'))
</script>
`]

// a third deck of the smoke project only, with no duration (the countdown the presenter adds) and
// no themes listed (every theme there is); its second slide has notes with steps, one of them at a
// step the slide does not reach
const UNTIMED = ['Untimed.vue', `<template lang="pug">
Deck
  Slide(kind="cover")
    h1 A deck without duration
  Slide
    h2 No countdown
    p(v-step="2") Until the presenter sets one.
    Notes
      p.n1 Say there is no countdown.
      p.n2(v-step="2") Then set one.
      p.n3(v-step.collapse="3") Never shown: the slide has two steps.
</template>
`]

// a fourth deck of the smoke project only: a file name and a cover heading far too long for the
// one line each has in its card, which must cut them and stay as tall as the others; its first
// theme is THEME, which its cover wears
// (its cover heading takes four lines on purpose: marked as meant, data-ar-wrap-ok, for the layout lint)
const LONG_HEADING = 'A cover heading just as long, far longer than the one line its card keeps for it under the title'
const LONG = ['TheDeckWhoseFileName-is_so-long-that-no-card-of-the-list-could-ever-hold-it-on-one-line.vue', `<template lang="pug">
Deck(:themes="['${THEME}', 'base']")
  Slide(kind="cover" data-ar-wrap-ok)
    h1 ${LONG_HEADING}
  Slide
    h2 A long name
    p(v-step="2") Cut in the list, whole here.
</template>
`]

// a fifth deck of the smoke project only: it lists IMPORTED, the theme package's, first
const VENUE = ['Venue.vue', `<template lang="pug">
Deck(:themes="['${IMPORTED}', 'base']")
  Slide(kind="cover")
    h1 A deck in a theme of its own
  Slide
    h2 From a theme package
    p(v-step="2") Listed, so worn.
</template>
`]

// a sixth deck of the smoke project only: its first slide, of the default layout, holds an Agenda
// (on the slide at place 0) that lists its sections, before the first of them: none current,
// every one upcoming, in its window and in the list's thumbnail, where the sections draw nothing
// but their titles (OUTLINE_ITEMS); its second a hand-written ol.agenda, which looks like it,
// with no state; then two of its three sections, each with an Agenda too, as a talk shows its
// progress on each (the second one's, done, current and upcoming, and its muted line, legible in
// every built-in theme: OUTLINE_SECTION). A section recolours no component (its title and its
// text only; its accent is its second one): an Agenda on it is drawn as on any slide, its parts
// already given in the theme's muted colour, made for --ar-bg-color, which on a section's
// background does not read, so the deck gives its sections the Agenda's tokens, in their text
// colour, as the docs say (SECTION_AGENDA, in each one's style); after
// them, an Agenda on a slide after the second section (done, current, upcoming), one whose current is forced by its title and one by its
// place as Pug writes it (current="1", a string), one with :highlight="false" (no state); then
// the third section; then a slide that looks like a section (layout="section") and is none,
// with no kind: no Agenda lists it. A section is its kind, kind="section", whatever its look. Each
// Agenda's states, in order, are OUTLINE_STATES. And last its end (kind="end") and a backup slide
// after it: the jump menu and the PDF's bookmarks have them at the top, in no section, as they
// have its first two slides; its first section has no slide, its second four, its third the one
// that only looks like a section (OUTLINE_TREE). No theme listed: it offers every built-in one
const SECTION_AGENDA = '--ar-agenda-number-color: currentColor; --ar-agenda-current-color: currentColor; --ar-agenda-done-color: color-mix(in srgb, currentColor 80%, transparent); --ar-agenda-done-number-color: currentColor'
const OUTLINE = ['Outline.vue', `<template lang="pug">
Deck
  Slide
    h2 An outline first
    Agenda
  Slide
    h2 Written by hand
    ol.agenda
      li Part one
      li Part two
  Slide(kind="section" style="${SECTION_AGENDA}")
    h1 Part one
    Agenda
  Slide(kind="section" style="${SECTION_AGENDA}")
    h1 #[Icon(name="lucide:rocket")] Part two
    p.muted The middle of the talk
    Agenda
  Slide
    h2 Where we are
    Agenda
  Slide
    h2 Coming up
    Agenda(current="Part three")
  Slide
    h2 Back to the start
    Agenda(current="1")
  Slide
    h2 The plain list
    Agenda(:highlight="false")
  Slide(kind="section" style="${SECTION_AGENDA}")
    h1 Part three
    Agenda
  Slide(layout="section")
    h1 Questions?
  Slide(kind="end")
    h1 Thank you
  Slide
    h2 Backup numbers
</template>
`]
// the outline's slides as the jump menu nests them, and the PDF's bookmarks too: each top entry by
// its number and title, a section's slides in brackets (a section with none: [])
const OUTLINE_TREE = '1 An outline first; 2 Written by hand; 3 Part one []; 4 Part two [5 Where we are, 6 Coming up, 7 Back to the start, 8 The plain list]; 9 Part three [10 Questions?]; 11 Thank you; 12 Backup numbers'
const OUTLINE_ITEMS = 'Part one:upcoming, Part two:upcoming, Part three:upcoming'
// the states of the outline's Agendas, in order ('-' for an item with none)
const OUTLINE_STATES = [
  'upcoming upcoming upcoming', 'current upcoming upcoming', 'done current upcoming', 'done current upcoming',
  'done done current', 'current upcoming upcoming', '- - -', 'done done current',
]
// the outline's section whose Agenda shows the three states (its number), and the contrast each
// item's text and number, and its muted line, must keep on it, against the background beside
// them: 3:1, large text's
const OUTLINE_SECTION = 4
const SECTION_CONTRAST = 3
// a badge's words in its middle (4j): the gap over its words' ink (the top of
// its short letters; in capitals, of its capitals) and the one under their baseline, in px at
// 1920x1080, each the mean of the element drawn at BADGE_SHIFTS (moved down by a fraction of a
// pixel: its edges and its baseline are each rounded to whole pixels, which at one position alone
// puts the two gaps up to 2px apart, measured, in a theme whose words are in the middle), apart by
// no more than this, for words in capitals and for words of short letters. Laid out, the two gaps
// are equal (within 0.02px, measured: the pill's height and its line's place are worked out
// from the font's own x-height and capitals' height); what is left on the pixels, on average
// over the eight positions, is a font's letters against those metrics: in capitals up to 1.12px,
// measured; in short letters up to 1.5px in a sans, and 2px in folio's serif (Source Serif 4:
// its short letters, their serifs and their arches, drawn above its x-height a little more than
// its round ones dip under the baseline, in a kicker's badge and a table's); with a capital or
// tall letters over short ones, up to 1.7px (folio's, in a heading: its round letters dip under
// the baseline, which the gap under them counts). A quarter of a pixel more, so that a font's or
// a browser's own rounding does not fail it. Before their ink was measured (a capital or a tall
// letter rising from the x-height's middle into the padding above), 3.9 to 11.4px
const BADGE_CENTRING = { cap: 1.5, ex: 2.25, rise: 2 }
const BADGE_SHIFTS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875]
// the badges measured (4j): each look, in a heading, a table's cell, a kicker and pinned on a Card;
// their words, of short letters only (no tall letter, no descender: their ink is the x-height),
// and in capitals (typed so, or .upper on the second: in capitals as drawn)
const BADGE_LOOKS = ['', ' look="solid"', ' look="outlined"', ' dot']
const BADGE_WORDS = [['ex', ['success', 'neuva', 'renew', 'access']], ['cap', ['NEW', 'hot', 'TOP', 'LIVE']]]
// … and with a capital (Beta, New) or tall letters (neutral; Hold, its tall letters above its
// capital in most fonts) over short ones, no descender (their ink's bottom the baseline): centred
// on the height their ink rises to, its capitals' or its tall letters', not on the x-height
const BADGE_RISEN = ['Beta', 'New', 'neutral', 'Hold']
// … and on the same slide, in a line: a descender (Shipped: the gap below measured under its
// baseline, not under its ink, its descender hanging into the padding), an accented capital
// (Éxito: its accent the top of its ink), and in a line its step 2 shows (collapsed, display:
// none, when its slide is entered), Beta: measured shown, at that step
const BADGE_RISEN_MORE = ['Shipped', 'Éxito', 'Beta']
// one height for every Badge, in short letters or in capitals (4j): their heights in each look and
// place, and in a row of both their top and bottom edges, within this, in px
const BADGE_HEIGHTS = 0.5
// a row of both (4j): short letters, capitals, a capital and small letters (on the x-height: it
// has small ones), figures (no small letter: on the capitals' height)
const BADGE_MIXED = ['renew', 'NEW', 'Beta', '42']
// a pinned badge's middle on its surface's edge (4j): within this, in px
const PIN_PLACED = 1
// the status colours a palette is commonly given (4j), a solid badge's words read on each: the
// tones' colours, and a violet accent
const STANDARD_FILLS = { info: '#2563eb', success: '#16a34a', warning: '#d97706', danger: '#dc2626', accent: '#7c3aed', neutral: '#6b7280' }
// the second accent and the Callout (4l): a section's second accent when the theme sets none, its
// background's lightness flipped (layouts/section.css), as oklch(from <background> …)'s channels;
// each Callout type's colour, a name of the palette (Callout.vue); the colour the playground's
// .own-colour class gives its Callout (--ar-callout-color); and how far, in px at 1920x1080, a
// Callout's icon's middle may be from the middle of its first line's capitals
// the section's second accent on what is drawn behind it, at least; a Callout's title on its fill
// (large text, bold: every palette colour but the accent, which no theme changes for it); the
// theme's muted text and its footer on its page
const ALT_CONTRAST = 4.5
// a table's head on a section (4.5:1: small text) on what is drawn behind it, whatever its colour
const HEAD_CONTRAST = 4.5
const CALLOUT_TITLE_CONTRAST = 3
const MUTED_CONTRAST = 4.5
const FOOTER_CONTRAST = 3
const CALLOUT_TYPE_TONES = { note: 'neutral', tip: 'info', important: 'important', warning: 'warning', caution: 'danger' }
const OWN_CALLOUT_COLOR = '#0b7285'
const CALLOUT_ICON_CENTRING = 1

// a seventh deck of the smoke project only, crowded slides that must fit (DENSE_SLIDES, by title):
// grids of 11, 12 and 13 blocks (an icon, a title and a one-line description each: the grid's
// own sizes step down with the count), a Slide(fit) whose list does not fit at the body's size
// (fitted), a Slide(scale="80") and a Slide(scale="120"), a Slide(fit) holding an Agenda of its
// ten sections (DENSE_SECTIONS, each kind="section": its rows are sized from the title's tokens,
// not from the body's text) and a Slide(fit) of grid whose pictures are given a size in px
// (layout-icon-size, DENSE_ICON): neither fits whole, and fit shrinks them too; a span.highlight
// on the body's first line, on the text's lines and on lines of 1 (its marker painted over its
// font's box, taller than its line, so past the body's top: not overflow); a figure .elevated
// beside a Card, and a list and a p .elevated beside one (no margin in columns: they line up);
// two figures .elevated one under the other (their margin between them kept); and a quote on each
// of QUOTE_SLIDES, each a Slide(fit) (4n): the default, one of two paragraphs, one hanging (the
// set on its slide, QUOTE_HANGING), one with its marks above and a watermark (on the Quote's
// style); one written as HTML (a space at each end of its words: a line of HTML in the Pug); one
// of a list, one of a p and a pre, one of an Img, a list over a watermark; and one with its marks
// above under a spacer of no height that does not shrink (flex: none, in the body's column),
// which the smoke sets (data-smoke-spacer). No theme listed:
// it is checked in every built-in one (4f, 4n)
const DENSE_BLOCKS = [
  ['lucide:file-code', 'One Vue file', 'Slides as components'], ['lucide:monitor', 'Any screen', 'One canvas, scaled'],
  ['lucide:printer', 'And a PDF', 'Every step a page'], ['lucide:palette', 'Themes', 'Tokens, not CSS'],
  ['lucide:presentation', 'Presenter', 'Notes and timer'], ['lucide:code', 'Snippets', 'Lit up by step'],
  ['lucide:image', 'Pictures', 'Fitted to their box'], ['lucide:layout-grid', 'Layouts', 'One CSS file each'],
  ['lucide:footprints', 'Steps', 'Reveal one by one'], ['lucide:keyboard', 'Shortcuts', 'Keys of your own'],
  ['lucide:languages', 'Languages', 'The UI in yours'], ['lucide:share-2', 'Sync', 'Windows in step'],
  ['lucide:timer', 'Timer', 'The talk on time'],
]
const DENSE_SLIDES = {
  grids: ['11 blocks', '12 blocks', '13 blocks'], fit: 'Fitted to the slide', scaled: 'A step down', enlarged: 'A step up',
  agenda: 'The whole talk', icons: 'Pictures given a size', marked: 'A word marked', tight: 'Marked on lines of 1',
  raised: 'Raised beside a card', blocks: 'Lists and lines raised', stacked: 'Raised one under another',
}
const DENSE_SECTIONS = ['Why we started', 'The first prototype', 'What broke', 'Rewriting the core', 'Themes as tokens',
  'Layouts in CSS', 'Measuring overflow', 'Exporting to PDF', 'What users asked for', 'What comes next']
const DENSE_ICON = 300
const QUOTE_SLIDES = {
  keynote: 'A quote', paragraphs: 'A quote of two paragraphs', hanging: 'A quote hung', above: 'A quote, its marks above',
  behind: 'A quote over its mark', html: 'A quote written as HTML', nbsp: 'A quote that keeps its spaces',
  list: 'A quote of a list', code: 'A quote with code',
  picture: 'A quote of a picture', listBehind: 'A list over its mark', foot: 'A quote at the foot',
}
// the quote slides whose words are blocks (a list, a pre, an Img): their marks above and under them
const QUOTE_BLOCKS = ['list', 'code', 'picture', 'listBehind']
const QUOTE_HANGING = '--ar-quote-mark-place: hang; --ar-quote-marks: open; --ar-quote-align: start; --ar-quote-author-align: start; --ar-quote-weight: 400'
// the least contrast of a quote's marks (the accent) on the theme's background: large text's
const QUOTE_MARK_CONTRAST = 3
const DENSE = ['Dense.vue', `<template lang="pug">
Deck
  Slide(v-for="n in [11, 12, 13]" :key="n" layout="grid")
    h2 {{ n }} blocks
    div(v-for="b in blocks.slice(0, n)" :key="b[1]")
      Icon(:name="b[0]")
      h3 {{ b[1] }}
      p {{ b[2] }}
  Slide(fit)
    h2 ${DENSE_SLIDES.fit}
    ul
      li(v-for="i in 15" :key="i") Item {{ i }}, on a line of its own
  Slide(scale="80")
    h2 ${DENSE_SLIDES.scaled}
    p Its body at 80% of its size
  Slide(scale="120")
    h2 ${DENSE_SLIDES.enlarged}
    p Its body at 120% of its size
  Slide(fit)
    h2 ${DENSE_SLIDES.agenda}
    Agenda
  Slide(fit layout="grid" layout-icon-size="${DENSE_ICON}px")
    h2 ${DENSE_SLIDES.icons}
    div(v-for="b in blocks.slice(0, 8)" :key="b[1]")
      Icon(:name="b[0]")
      h3 {{ b[1] }}
      p {{ b[2] }}
  Slide
    h2 ${DENSE_SLIDES.marked}
    p Ship #[span.highlight on Fridays], with one command.
  Slide
    h2 ${DENSE_SLIDES.tight}
    p(style="line-height: 1") Ship #[span.highlight on Fridays], with one command.
  Slide
    h2 ${DENSE_SLIDES.raised}
    .cols-2
      Card
        h3 Raised
      figure.elevated
        Img(file="shapes.svg")
  Slide
    h2 ${DENSE_SLIDES.blocks}
    .cols-3
      Card
        h3 Raised
      ul.elevated
        li One
        li Two
      p.elevated A line raised
  Slide
    h2 ${DENSE_SLIDES.stacked}
    div
      figure.elevated A figure raised
      figure.elevated And one under it
  Slide(fit)
    h2 ${QUOTE_SLIDES.keynote}
    Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.
  Slide(fit)
    h2 ${QUOTE_SLIDES.paragraphs}
    Quote(author="The smoke test" mark="«")
      p The first paragraph of it, a line or two long.
      p And the second, from a line of its own.
  Slide(fit style="${QUOTE_HANGING}")
    h2 ${QUOTE_SLIDES.hanging}
    Quote(author="Edsger W. Dijkstra") Simplicity is prerequisite for reliability.
  Slide(fit)
    h2 ${QUOTE_SLIDES.above}
    Quote(author="Edsger W. Dijkstra" style="--ar-quote-mark-place: above") Simplicity is prerequisite for reliability.
  Slide(fit)
    h2 ${QUOTE_SLIDES.behind}
    Quote(author="Edsger W. Dijkstra" style="--ar-quote-mark-place: behind; --ar-quote-marks: open; --ar-quote-weight: 600") Simplicity is prerequisite for reliability.
  Slide(fit)
    h2 ${QUOTE_SLIDES.html}
    <Quote author="The smoke test"> Words written as HTML writes them, a space at each end. </Quote>
  Slide(fit)
    h2 ${QUOTE_SLIDES.nbsp}
    <Quote author="The smoke test"> &nbsp;Words kept a space from their marks.&nbsp; </Quote>
  Slide(fit)
    h2 ${QUOTE_SLIDES.list}
    Quote(author="The smoke test")
      ul
        li One thing said
        li And another one
  Slide(fit)
    h2 ${QUOTE_SLIDES.code}
    Quote
      p The words, then code:
      pre
        code int x = 1;
  Slide(fit)
    h2 ${QUOTE_SLIDES.picture}
    Quote(author="The smoke test")
      Img(file="shapes.svg" alt="Shapes" style="width: 240px")
  Slide(fit)
    h2 ${QUOTE_SLIDES.listBehind}
    Quote(style="--ar-quote-mark-place: behind; --ar-quote-marks: open")
      ul
        li One thing said
        li And another one
  Slide(fit)
    h2 ${QUOTE_SLIDES.foot}
    div(data-smoke-spacer style="flex: none")
    Quote(style="--ar-quote-mark-place: above") Simplicity is prerequisite for reliability.
  Slide(v-for="t in sections" :key="t" kind="section")
    h1 {{ t }}
</template>

<script setup>
const blocks = ${JSON.stringify(DENSE_BLOCKS).replace(/"/g, "'")}
const sections = ${JSON.stringify(DENSE_SECTIONS).replace(/"/g, "'")}
</script>
`]

// an eighth deck of the smoke project only, for Slide's own props (4e): a cover that shows the
// deck's footer (which the cover layout hides); a slide at each of align's nine points (PLACES), a
// title and a short line; a cover whose group align="center" centres, its .bar with it (and no
// footer: the layout's); a slide of the default layout with :footer="false"; and a slide of the full
// layout, a picture edge to edge, its title (FULL_TITLE) naming it and not drawn. Then an Img with
// its caption (4e'), on slides named by CAPTIONED: in the body, its caption prop; the first side of
// split, its #caption template (a strong, a link and an icon) and the prop, which the template wins
// over; the full layout's body and image-left's zone; a grid's blocks, one two wrappers deep (a div,
// a link), one first in its block, by an Icon's block whose text stretches the row; a grid's Card,
// an Img in a div after its heading (no leading picture: the grid neither sizes nor aligns it), and
// the same Card out of a grid (CARD); caption
// templates that write nothing (blank text, a v-if's comment), with and without the prop, and
// caption=""; and an Img whose src and caption the smoke sets (smokeSlow, smokeCaption: nothing
// drawn until then), for its load across its caption coming and going
const PLACES = ['top-start', 'top', 'top-end', 'start', 'center', 'end', 'bottom-start', 'bottom', 'bottom-end']
const FULL_TITLE = 'Edge to edge'
const CAPTIONED = {
  body: 'A captioned picture', split: 'A captioned side', full: 'A captioned full slide', zone: 'A captioned zone',
  grid: 'A captioned team', card: 'A captioned picture in a card', cardPlain: 'The same card, out of a grid', blank: 'Blank caption templates', toggle: 'A caption that comes and goes',
  prop: 'Three shapes, the caption prop',
}
// that Card, the same in a grid and out of one: its own box, as wide, padded and laid out, so that
// the grid's rules for a block (its share of the row, its padding, its alignment) leave it as it is
const CARD = `    Card(style="flex: none; box-sizing: border-box; width: 480px; padding: 24px; display: flex; flex-direction: column; align-items: stretch")
      h3 A card
      div
        Img(file="shapes.svg" alt="Shapes" caption="After the card's heading")`
const PLACED = ['Placed.vue', `<template lang="pug">
Deck
  template(#footer)
    span Placed
  Slide(kind="cover" footer)
    h1 Placed
  Slide(v-for="p in places" :key="p" :align="p")
    h2 {{ p }}
    p A short line
  Slide(kind="cover" align="center")
    .bar
    h1 A centred cover
  Slide(:footer="false")
    h2 No footer
    p The layout shows it; the prop hides it.
  Slide(layout="full")
    h2 ${FULL_TITLE}
    Img(file="shapes.svg" alt="Shapes")
  Slide
    h2 ${CAPTIONED.body}
    Img(file="shapes.svg" alt="Shapes" caption="${CAPTIONED.prop}")
  Slide(layout="split")
    h2 ${CAPTIONED.split}
    Img(file="shapes.svg" alt="Shapes" caption="${CAPTIONED.prop}")
      template(#caption) #[Icon(name="lucide:shapes")] #[strong Three shapes], the #[a(href="https://example.com") caption template]
    p The other side
  Slide(layout="full")
    h2 ${CAPTIONED.full}
    Img(file="shapes.svg" alt="Shapes" caption="${CAPTIONED.prop}")
  Slide(layout="image-left")
    template(#image)
      Img(file="shapes.svg" alt="Shapes" caption="${CAPTIONED.prop}")
    h2 ${CAPTIONED.zone}
    p The text side
  Slide(layout="grid")
    h2 ${CAPTIONED.grid}
    div
      div
        a(href="#")
          Img(file="shapes.svg" alt="Ana" caption="Ana, two wrappers in")
      h3 Ana
      p Short
    div
      Img(file="shapes.svg" alt="Bo" caption="Bo, first in its block")
      h3 Bo
      p Short
    div
      Icon(name="lucide:shapes")
      h3 An icon
      p A longer line, long enough to wrap two or three times in its block, so that the row is as tall as this block and the other two are stretched to it
  Slide(layout="grid")
    h2 ${CAPTIONED.card}
${CARD}
  Slide
    h2 ${CAPTIONED.cardPlain}
${CARD}
  Slide
    h2 ${CAPTIONED.blank}
    .cols.grow
      Img(file="shapes.svg" alt="Blank text" caption="${CAPTIONED.prop}")
        template(#caption) {{ ' ' }}
      Img(file="shapes.svg" alt="A comment" caption="${CAPTIONED.prop}")
        template(#caption)
          span(v-if="false") Not drawn
      Img(file="shapes.svg" alt="Blank text alone")
        template(#caption) {{ ' ' }}
      Img(file="shapes.svg" alt="A comment alone")
        template(#caption)
          span(v-if="false") Not drawn
      Img(file="shapes.svg" alt="An empty prop" caption="")
  Slide
    h2 ${CAPTIONED.toggle}
    Img(v-if="slow" :src="slow" :caption="cap" alt="Slow")
</template>

<script setup>
import { nextTick, ref } from 'vue'
const places = ${JSON.stringify(PLACES).replace(/"/g, "'")}
// the smoke's hands on the last slide's Img: each resolves once the page has drawn the change
const slow = ref('')
const cap = ref('')
window.smokeSlow = async (src) => { slow.value = src; await nextTick() }
window.smokeCaption = async (text) => { cap.value = text; await nextTick() }
</script>
`]

// a ninth deck of the smoke project only: its cover (kind="cover", LATE_HEADING) after a first
// slide, as a talk that opens on a notice; its card in the list draws that cover and shows its
// heading, not its first slide (a deck with no cover, OUTLINE, shows its first), and never mounts
// what is in that first slide, not even for a moment (its Probe counts its mounts on the window)
const LATE_HEADING = 'The cover after a notice'
const LATE = ['LateCover.vue', `<template lang="pug">
Deck
  Slide
    h2 Phones on silent
    Probe
  Slide(kind="cover")
    h1 ${LATE_HEADING}
</template>

<script setup>
import { defineComponent, h, onMounted } from 'vue'
const Probe = defineComponent({ setup() {
  onMounted(() => { window.smokeLateMounts = (window.smokeLateMounts ?? 0) + 1 })
  return () => h('p', 'Thank you')
} })
</script>
`]

// a tenth deck of the smoke project only, Badge components (4j). Its first slide: a solid badge
// of each tone in the theme's colours and in STANDARD_FILLS (data-smoke-solid: their words read on
// their fill); its second, a section, the same solid
// badges; its third, a pinned Badge in each surface (data-smoke-pin, on the surface: a Card, a
// StatCard's caption, a Callout's text, a block .elevated, a table's header cell); its fourth, one
// written in a box the library positions inside a surface (a ruled table's header cell, a pro's
// item, a Timeline's item and a Process's step in a Card): each on its surface's edge, not on that
// box's; its fifth, two Stats whose delta went up, one with the default mark, one with
// --ar-stat-icon-up set to STAT_ICON (a square): the two marks drawn differ; its sixth and its
// seventh, BADGE_WORDS (data-smoke-band: ex, cap), a Badge in each look in a heading, a table's
// cell, a kicker and pinned on a Card, each in a box marked
// data-smoke-centred (their words in their middle, the box moved down a fraction of a pixel to
// measure them), the sixth in short letters (and two Badges whose words change,
// data-smoke-word: one by its slot, on a click, one by its text node), the seventh in capitals
// (and a line whose Badges are in capitals by --ar-badge-case); its eighth, rows of BADGE_MIXED
// (data-smoke-row), Badges in short letters and in capitals side by side, in a heading and in a
// line in each look: one height, their edges on one line; and a line in capitals by
// --ar-badge-case (data-smoke-own), one Badge in it with --ar-badge-case: none of its own; its
// ninth, four Cards (data-smoke-glide) whose step 2 brings a collapsed line, each with a pinned
// Badge: in a heading the line pushes down (data-smoke-holds: it lands at once, it does not
// glide), in a sticky one, on the bottom edge of a Card it grows, on the top edge of one; in
// each, a line after it that glides (data-smoke-witness); its tenth, BADGE_RISEN
// (data-smoke-band: rise), as its sixth, words with a capital or tall letters over short ones,
// and BADGE_RISEN_MORE: a line of a descender (data-smoke-baseline) and an accented capital, and
// a line its step 2 shows
// a slide of BADGE_WORDS or BADGE_RISEN (4j): a Badge in each look in a heading, a table's cell, a
// kicker and pinned on a Card, each in a box marked data-smoke-centred; in short letters, two
// Badges whose words change (data-smoke-word); in capitals, .upper on the second word, and a line
// whose Badges are in capitals by --ar-badge-case; with a capital or tall letters, BADGE_RISEN_MORE
const centred = (band, words) => {
  const upper = (i) => (band === 'cap' && i === 1 ? '.upper' : '')
  return `  Slide(data-smoke-band="${band}")
    h2(data-smoke-centred="a heading") ${{ ex: 'In short letters', cap: 'In capitals', rise: 'A capital, tall letters' }[band]} ${BADGE_LOOKS.map((look, i) => `#[Badge${upper(i)}(tone="accent"${look}) ${words[i]}]`).join(' ')}
    Table(data-smoke-centred="a table's cell" style="margin-bottom: 1.2em")
      tbody
        tr
${BADGE_LOOKS.map((look, i) => `          td: Badge${upper(i)}(tone="success"${look}) ${words[i]}`).join('\n')}
    p.kicker(data-smoke-centred="a kicker") Its kicker ${BADGE_LOOKS.map((look, i) => `#[Badge${upper(i)}(tone="info"${look}) ${words[i]}]`).join(' ')}
    .cols(data-smoke-centred="a Card, pinned" style="margin-block: 1.6em 1em")
${BADGE_LOOKS.map((look, i) => `      Card
        Badge${upper(i)}(tone="warning"${look} pin="top") ${words[i]}
        p Pinned`).join('\n')}${band === 'ex' ? `
    p(data-smoke-word)
      Badge(@click="flip") {{ word }}
      | &nbsp;
      Badge neuva` : band === 'cap' ? `
    p(data-smoke-centred="a line in capitals by --ar-badge-case" style="--ar-badge-case: uppercase")
${BADGE_LOOKS.map((look, i) => `      Badge(tone="danger"${look}) ${words[i].toLowerCase()}`).join('\n      | &nbsp;\n')}` : `
    p(data-smoke-centred="a line")
      Badge(tone="neutral" data-smoke-baseline) ${BADGE_RISEN_MORE[0]}
      | &nbsp;
      Badge(tone="danger" look="solid") ${BADGE_RISEN_MORE[1]}
    p(data-smoke-centred="a line its step 2 shows" v-step.collapse="2")
      Badge(tone="info" look="outlined") ${BADGE_RISEN_MORE[2]}`}`
}
const STAT_ICON = `url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 10 10%22%3E%3Crect width=%2210%22 height=%2210%22/%3E%3C/svg%3E')`
const STANDARD_STYLE = Object.entries(STANDARD_FILLS).map(([t, c]) => `--ar-${t}-color: ${c}`).join('; ')
const BADGES = ['Badges.vue', `<template lang="pug">
Deck
  Slide
    h2 Badges
    p(data-smoke-solid="its theme's colours")
      Badge(v-for="t in tones" :key="t" :tone="t" look="solid" style="margin-inline-end: .4em") {{ t }}
    p(data-smoke-solid="the standard colours" style="${STANDARD_STYLE}")
      Badge(v-for="t in tones" :key="t" :tone="t" look="solid" style="margin-inline-end: .4em") {{ t }}
  Slide(kind="section")
    h2 On a section
    p(data-smoke-solid="its theme's colours")
      Badge(v-for="t in tones" :key="t" :tone="t" look="solid" style="margin-inline-end: .4em") {{ t }}
    p(data-smoke-solid="the standard colours" style="${STANDARD_STYLE}")
      Badge(v-for="t in tones" :key="t" :tone="t" look="solid" style="margin-inline-end: .4em") {{ t }}
  Slide
    h2 Pinned
    .cols
      Card(data-smoke-pin="a Card")
        Badge(pin="top") New
        h3 Straight in it
      StatCard(value="42" label="Deploys" data-smoke-pin="a StatCard's caption")
        Badge(pin="top") Hot
      Callout(data-smoke-pin="a Callout's text")
        p #[Badge(pin="top") Tip] In its text
      .elevated(data-smoke-pin="a block .elevated" style="padding: .6em 1em")
        p #[Badge(pin="top") Up] Raised
      div
        Table(data-smoke-pin="a table's header cell")
          thead
            tr
              th Plan #[Badge(pin="top") Top]
          tbody
            tr
              td Pro
  Slide
    h2 Through what is positioned
    .cols-2(style="row-gap: 1.4em")
      div
        Table.rule-start(data-smoke-pin="a ruled table's header cell")
          thead
            tr
              th Plan #[Badge(pin="top") Ruled]
          tbody
            tr
              td Pro
      Card(data-smoke-pin="a pro's item in a Card")
        ul.pros
          li Fast #[Badge(pin="top") Pro]
      Card(data-smoke-pin="a Timeline's item in a Card")
        Timeline
          TimelineItem(label="Q1") Started #[Badge(pin="top") Now]
      Card(data-smoke-pin="a Process's step in a Card")
        Process
          ProcessStep(title="Plan") #[Badge(pin="top") Here]
          ProcessStep(title="Ship") Then
  Slide
    h2 Trend marks
    .cols-2
      Stat(value="12" label="Its theme's" delta="+3" data-smoke-icon="the default")
      Stat(value="12" label="Its own" delta="+3" data-smoke-icon="its own" style="--ar-stat-icon-up: ${STAT_ICON}")
${BADGE_WORDS.map(([band, words]) => centred(band, words)).join('\n')}
  Slide
    h2(data-smoke-row="a heading") One height ${BADGE_MIXED.map((w) => `#[Badge(tone="accent") ${w}]`).join(' ')}
${BADGE_LOOKS.map((look) => `    p(data-smoke-row="a line, ${/"(\w+)"/.exec(look)?.[1] ?? (look ? 'soft, with a dot' : 'soft')}") A row ${BADGE_MIXED.map((w) => `#[Badge(tone="success"${look}) ${w}]`).join(' ')}`).join('\n')}
    p(data-smoke-own style="--ar-badge-case: uppercase")
      Badge(style="--ar-badge-case: none") renew
      | &nbsp;
      Badge renew
  Slide
    h2 Gliding
    .cols
      Card(data-smoke-glide="a Card, in a heading that holds it")
        p(v-step.collapse="2") A new line
        h3(data-smoke-holds) Heading #[Badge(pin) Held]
        p(data-smoke-witness) Its text
      Card(data-smoke-glide="a Card, in a sticky heading that holds it")
        p(v-step.collapse="2") A new line
        h3(data-smoke-holds style="position: sticky; top: 0") Sticky #[Badge(pin) Stuck]
        p(data-smoke-witness) Its text
      Card(data-smoke-glide="a Card, on its bottom edge, as it grows")
        Badge(pin="bottom") Grows
        p First
        p(v-step.collapse="2") A new line
        p(data-smoke-witness) Last
      Card(data-smoke-glide="a Card, on its top edge")
        Badge(pin) Stays
        p(v-step.collapse="2") A new line
        p(data-smoke-witness) Last
${centred('rise', BADGE_RISEN)}
</template>

<script setup>
import { ref } from 'vue'
const tones = ['neutral', 'accent', 'info', 'success', 'warning', 'danger']
// a Badge's words changed (data-smoke-word): its case read again
const word = ref('neuva')
const flip = () => { word.value = word.value === 'neuva' ? 'NEUVA' : 'neuva' }
</script>
`]

// the eleventh deck, AVATARS (4m): Avatars stacked and inline, each in a grid (a photo, initials
// with a role, initials alone); initials worked out of a name (two words and more, one word, the
// initials prop, accented capitals, in a tone) and none (a silhouette, named by its alt); logos (a
// picture in its tile, initials in one) beside a face; who each picture says it is (a name, an
// alt, alt="", an alt over initials); a Quote's author template holding one. Then, at the end: the
// six tones in a row at the top of a slide (AVATAR_TONES), where a theme's glow is; the colour
// tokens set around Avatars of a tone and of none, and on one (AVATAR_OWN); an Avatar whose src
// the smoke sets (smokeAvatarSrc; its first one window.smokeAvatarStart, when a page sets it
// before the deck runs); initials that are graphemes of more than one code point
// (AVATAR_GRAPHEMES: a letter and a combining accent; an emoji of two joined by U+200D, a name of
// one word, which fits its circle drawn as two glyphs too, where no font has it whole). Its
// picture: the playground's shapes.svg
const AVATAR_INITIALS = [['av-two', 'AF'], ['av-one', 'C'], ['av-given', 'CNG'], ['av-accent', 'ÉÜ'], ['av-info', 'LP'], ['av-none', '']]
const AVATAR_TONES = [['neutral', 'Ana Ruiz'], ['accent', 'Luis Gil'], ['info', 'Eva Paz'], ['success', 'Tom Lee'], ['warning', 'Ida Roe'], ['danger', 'Max Kay']]
const AVATAR_GRAPHEMES = [['av-decomposed', 'E\u0301mile Zola', 'E\u0301Z'], ['av-emoji', '\u{1F469}\u200D\u{1F4BB}', '\u{1F469}\u200D\u{1F4BB}']]
// the lowest contrast of an Avatar's initials on their tile, WCAG 2's for large text (they are
// bold, 1.26em of the text around them)
const AVATAR_CONTRAST = 3
// what the smoke sets as the colour tokens, around Avatars and on one
const AVATAR_OWN = { color: 'rgb(10, 20, 30)', tint: 'rgb(200, 210, 220)', self: 'rgb(30, 20, 10)' }
// the picture the smoke answers for an Avatar (smoke-avatar.svg)
const AVATAR_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="teal"/></svg>'
const AVATARS = ['Avatars.vue', `<template lang="pug">
Deck
  Slide(layout="grid" layout-columns="3")
    h2 Stacked
    Avatar(file="shapes.svg" name="Ana García" role="Staff engineer") @anagarcia
    Avatar(name="Luis Pardo" role="Site reliability")
    Avatar(name="Marta Ruiz")
  Slide(layout="grid" layout-columns="3")
    h2 Inline
    Avatar(inline file="shapes.svg" name="Ana García" role="Staff engineer") @anagarcia
    Avatar(inline name="Luis Pardo" role="Site reliability")
    Avatar(inline name="Marta Ruiz")
  Slide
    h2 Initials
    .row
      Avatar.av-two(name="Ana de la Fuente")
      Avatar.av-one(name="Cher")
      Avatar.av-given(name="Cloud Native Guild" initials="CNG")
      Avatar.av-accent(name="Élise Ünal" tone="accent")
      Avatar.av-info(name="Luis Pardo" tone="info")
      Avatar.av-none(alt="Someone")
  Slide
    h2 Logos
    .row
      Avatar.av-logo-pic(logo file="shapes.svg" name="Shapes Inc." role="Design partner")
      Avatar.av-logo-ini(logo name="Northwind Traders" role="Gold sponsor")
      Avatar.av-face(file="shapes.svg" name="Ana García")
  Slide(align="center")
    h2 Who it is
    .row
      Avatar.av-named(file="shapes.svg" name="Ana García" role="Staff engineer")
      Avatar.av-alt(file="shapes.svg" alt="Ben Okafor")
      Avatar.av-deco(file="shapes.svg" alt="")
      Avatar.av-initials-alt(alt="Chen Wei")
  Slide(align="center")
    h2.visually-hidden A quote
    Quote Simplicity is prerequisite for reliability.
      template(#author)
        Avatar(inline name="Edsger W. Dijkstra" role="Computer scientist")
  Slide
    h2.visually-hidden Tones
    .row
${AVATAR_TONES.map(([tone, name]) => `      Avatar.av-tone(name="${name}" tone="${tone}")`).join('\n')}
  Slide
    h2 Own colours
    .row(style="--ar-avatar-color: ${AVATAR_OWN.color}; --ar-avatar-tint: ${AVATAR_OWN.tint}")
      Avatar.av-own-warning(name="Ana Ruiz" tone="warning")
      Avatar.av-own-neutral(name="Luis Gil")
      Avatar.av-own-none(alt="Eva Paz" tone="danger")
    .row
      Avatar.av-own-self(name="Tom Lee" tone="info" style="--ar-avatar-color: ${AVATAR_OWN.self}")
  Slide
    h2 Loading
    Avatar.av-slow(:src="slow" name="Ana Ruiz")
  Slide
    h2 Graphemes
    .row
${AVATAR_GRAPHEMES.map(([cls, name]) => `      Avatar.${cls}(name="${name}")`).join('\n')}
</template>

<script setup>
import { nextTick, ref } from 'vue'
// the smoke's hand on the Loading slide's Avatar: it resolves once the page has drawn the change
const slow = ref(window.smokeAvatarStart)
window.smokeAvatarSrc = async (src) => { slow.value = src; await nextTick() }
</script>
`]

// a deck of a decks folder of its own (src/overflowing, 9), for a Quote's ornaments (4n): on the
// full layout (no padding: the quote at the slide's start), a watermark whose ink reaches past the
// slide's top, a mark of two characters hung past its start (a room for one), and one of one
// character hung in its room. The two hung under a line of text: at the slide's very top, a mark
// whose ink rises over the words' capitals (a serif theme's “) is cut off there, and said. Then
// a tall mark (|) above, at the slide's foot: its closing glyph, in the lines, reaches far under
// its box (trimmed at its top only), past the slide's edge; two watermarks side by side at the
// top, each cut; and a watermark at the top of a body pulled up past the slide's top (a negative
// margin), the body's overflow and the mark's cut both there
const QUOTE_CUT = ['A watermark at the top', 'A long mark hung at the start', 'A mark hung in its room',
  'A tall mark at the foot', 'Two watermarks at the top', 'A watermark on a body pulled up']
const QUOTE_BEHIND = '--ar-quote-mark-place: behind; --ar-quote-marks: open'
const QUOTED = ['Quoted.vue', `<template lang="pug">
Deck
  Slide(layout="full")
    h2 ${QUOTE_CUT[0]}
    Quote(style="${QUOTE_BEHIND}") Words of a quote at the top of the slide.
  Slide(layout="full")
    h2 ${QUOTE_CUT[1]}
    p A line over it.
    Quote(mark="<<" style="--ar-quote-mark-place: hang; --ar-quote-marks: open; --ar-quote-align: start") Words of a quote at the start of the slide.
  Slide(layout="full")
    h2 ${QUOTE_CUT[2]}
    p A line over it.
    Quote(style="--ar-quote-mark-place: hang; --ar-quote-marks: open; --ar-quote-align: start") Words of a quote at the start of the slide.
  Slide(layout="full" align="bottom")
    h2 ${QUOTE_CUT[3]}
    Quote(mark="|" style="--ar-quote-mark-place: above") Words of a quote at the foot of the slide.
  Slide(layout="full")
    h2 ${QUOTE_CUT[4]}
    div(style="display: flex; gap: 2em")
      Quote(style="${QUOTE_BEHIND}") One quote.
      Quote(style="${QUOTE_BEHIND}; --ar-quote-mark-size: 6") Another one.
  Slide(layout="full")
    h2 ${QUOTE_CUT[5]}
    p(style="margin-top: -40px") A line pulled up past the top.
    Quote(style="${QUOTE_BEHIND}") Words of a quote under it.
</template>
`]

// a deck of a decks folder of its own (src/overflowing, 9), for the picture lint: a face with no
// name and no alt, said once; three of them (two faces, a role with no name), said once with how
// many; a name, an alt and alt="", none; an alt of blanks alone, said once; an alt the smoke sets
// (smokeAlt: "" at first, none, "" again, none again), said each time it goes, on its slide, with
// nothing else changing
const UNNAMED = ['Unnamed.vue', `<template lang="pug">
Deck
  Slide
    h2 One face
    Avatar(file="shapes.svg")
  Slide
    h2 Three faces
    .row
      Avatar(file="shapes.svg")
      Avatar(file="shapes.svg")
      Avatar(role="Speaker")
  Slide
    h2 Named
    .row
      Avatar(file="shapes.svg" name="Ana García")
      Avatar(file="shapes.svg" alt="Ben Okafor")
      Avatar(file="shapes.svg" alt="")
  Slide
    h2 Blank alt
    Avatar(file="shapes.svg" alt=" ")
  Slide
    h2 Toggled
    Avatar(file="shapes.svg" :alt="alt")
</template>

<script setup>
import { nextTick, ref } from 'vue'
// the smoke's hand on the last slide's alt (undefined: none): it resolves once the page has drawn it
const alt = ref('')
window.smokeAlt = async (value) => { alt.value = value; await nextTick() }
</script>
`]
// a text as a regular expression that matches it alone
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const ONE_UNNAMED = 'a picture in the body (div.ar-avatar) has no name and no alt: a screen reader passes it by, as decoration (give it alt="…", who it is, or alt="" where it is decoration)'
const UNNAMED_SAID = [
  [1, 'One face', ONE_UNNAMED],
  [2, 'Three faces', '3 pictures in the body (div.ar-avatar) have no name and no alt: a screen reader passes them by, as decoration (give each alt="…", who it is, or alt="" where it is decoration)'],
  [4, 'Blank alt', ONE_UNNAMED],
]

// a deck of a decks folder of its own (src/changing), for advancing lists that change while shown
// (9; a folder of its own: a deck more in src/decks would be a card more in the list), through refs
// the page reaches (window.__arChanging, one set for every drawing of the deck): two lists of a
// keyed v-for (order, reversed without remounting them; and advancing, turned off and on again), a
// list that starts empty (filled), and one that loses its only item and gets it back (kept), each
// followed by another; and, still, an advancing list in an item of another (the outer first)
const CHANGING = ['Changing.vue', `<template lang="pug">
Deck
  Slide
    h2 Reordered
    .stack
      template(v-for="l in order" :key="l")
        Process(v-if="l === 'a'" :advance="advancing" data-list="a")
          ProcessStep(title="A1") One
          ProcessStep(title="A2") Two
        Timeline(v-else :advance="advancing" data-list="b")
          TimelineItem(label="B1") One
          TimelineItem(label="B2") Two
  Slide
    h2 Filled
    Process(advance data-list="filled")
      ProcessStep(v-for="s in filled" :key="s" :title="s") {{ s }}
    Timeline(advance data-list="after")
      TimelineItem(label="C1") One
      TimelineItem(label="C2") Two
  Slide
    h2 Emptied
    Process(advance data-list="kept")
      ProcessStep(v-for="s in kept" :key="s" :title="s") {{ s }}
    Timeline(advance data-list="after")
      TimelineItem(label="D1") One
      TimelineItem(label="D2") Two
  Slide
    h2 Nested
    Timeline(advance data-list="outer")
      TimelineItem(label="O1")
        Process(advance data-list="inner")
          ProcessStep(title="I1") One
          ProcessStep(title="I2") Two
      TimelineItem(label="O2") Two
</template>

<script setup>
import { ref } from 'vue'
const { order, advancing, filled, kept } = (window.__arChanging ??= { order: ref(['a', 'b']), advancing: ref(true), filled: ref([]), kept: ref(['E1']) })
</script>
`]

// a deck of a decks folder of its own (src/tints), for the Backgrounds the playground's deck
// Backgrounds does not show (4k), each marked data-smoke-tint: two of the deck's and two of its
// second slide's in keyed v-fors, which the deck moves once mounted (the same elements, none
// mounted again: before, how many were drawn by then) and the page moves back (window.__tints);
// a bare tint whose opacity is the theme's, a class's (.smoke-faint) and a prop's over the class's;
// a gradient from the start in a dir="rtl" element; an empty Background; one a step reveals
const TINTS = ['Tints.vue', `<template lang="pug">
Deck
  Background(v-for="k in tints.deck" :key="k" :data-smoke-tint="k")
  Slide
    h2 The deck's, moved
  Slide
    h2 Its own, moved
    Background(v-for="k in tints.slide" :key="k" :data-smoke-tint="k")
  Slide
    h2 Theme, class, prop
    Background(data-smoke-tint="theme" tint)
    Background.smoke-faint(data-smoke-tint="class" tint)
    Background.smoke-faint(data-smoke-tint="prop" tint tint-opacity=".8")
  Slide
    h2 Right to left
    div(dir="rtl")
      Background(data-smoke-tint="rtl" tint tint-from="start")
  Slide
    h2 An empty one
    Background
  Slide
    h2 By a step
    Background(v-step="2" data-smoke-tint="step" tint)
</template>

<script setup>
import { onMounted, reactive } from 'vue'
const tints = (window.__tints = reactive({ deck: ['a', 'b'], slide: ['x', 'y'], before: 0 }))
onMounted(() => {
  tints.before = document.querySelectorAll('.ar-background-anchor').length
  tints.deck = ['b', 'a']
  tints.slide = ['y', 'x']
})
</script>

<style>
.smoke-faint { --ar-background-tint-opacity: .2; }
</style>
`]
// what each slide of TINTS draws, bottom to top (as DECK_BACKGROUNDS), its Backgrounds by their
// data-smoke-tint, once the deck has moved them; hidden: by a step (its slide at its step 1)
const TINTS_DRAWN = [
  'b a',
  'y x',
  'theme+tint(flat 0.5 bg) class+tint(flat 0.2 bg) prop+tint(flat 0.8 bg)',
  'rtl+tint(start to left 0 34 59.5 85 0.5 bg)',
  'empty',
  'step hidden+tint(flat 0.5 bg)',
]

// a deck of a decks folder of its own (src/overflowing), for the overflow warnings: a footer, and
// a list too long for its slide from step 2 on, alike at step 3 (what step 3 brings changes no
// size: a word inside the first item); its second slide reaches past its box only by design (a
// Background, an element positioned absolutely, one marked data-ar-bleed), and is no overflow; its
// third, a Slide(fit), holds a block too wide in px (shrinking the text does not help: fit leaves it
// whole, and says so); its fourth, a Slide(fit) too, a paragraph pulled past the left edge (placed,
// not pushed: fit does nothing, the fix is to mark it or move it); its fifth to seventh
// (OVERFLOW_BELOW), what is drawn past the bottom however its text is measured (core/overflow.ts:
// by its lines, or by its box inside what is transformed): a marked word in an inline-block turned
// on its side from its top (as tall as it is long, far past the bottom: its lines, as tall as its
// line, would end above it), an inline code whose padding reaches far below its line, and a
// marked text wrapped over more lines than the body holds
const OVERFLOW_BELOW = ['A word turned on its side', 'Code padded past the bottom', 'A marked text wrapped past the bottom']
const OVERFLOWING = ['Overflowing.vue', `<template lang="pug">
Deck
  template(#footer)
    span Overflowing
  Slide
    h2 Too long from step 2
    ul
      li Item 1 #[span(v-step="3") and a word at step 3]
      li(v-for="i in 5" :key="i") Item {{ i + 1 }}
      li(v-for="i in 9" :key="'more' + i" v-step="2") More {{ i }}
  Slide
    Background(src="shapes.svg" opacity="0.2")
    h2 Past its box by design
    div(style="position: absolute; right: -300px; top: -200px; width: 600px; height: 600px; border-radius: 50%; background: currentColor; opacity: .1")
    div(data-ar-bleed style="margin: 0 -400px; height: 40px; background: currentColor; opacity: .2")
    p A decoration reaches past the edge on purpose.
  Slide(fit)
    h2 Too wide for fit
    div(style="width: 2200px; height: 40px; background: currentColor; opacity: .2")
  Slide(fit)
    h2 Pulled to the left
    p(style="margin-left: -300px") Past the left edge
  Slide
    h2 ${OVERFLOW_BELOW[0]}
    p Turned: #[span(style="display: inline-block; transform: rotate(90deg); transform-origin: 0 0") #[span.highlight on its side, a phrase long enough to reach past the end]]
  Slide
    h2 ${OVERFLOW_BELOW[1]}
    p Run #[code(style="padding-bottom: 900px; background: rgb(128 128 128 / .2)") npm test] to check.
  Slide
    h2 ${OVERFLOW_BELOW[2]}
    p #[span.highlight ${'Marked words, wrapped line after line. '.repeat(50)}]
</template>
`]
const OVERFLOW_TITLE = 'Too long from step 2'

// a deck for the layout lint (core/lint.ts), in the same decks folder: everything fits, but its
// first slide has a title on more than two lines and an element marked data-ar-nowrap on more than
// one (and one marked as meant, data-ar-wrap-ok: not said); its second, cards stretched side by
// side, one 22px shorter (its own margin); its third, a line 2px short of its box (a box as wide as
// its text and an empty span padded 2px after it, which the lint does not count: tight, in any
// font, and no overflow); its fourth, a rule on what is no surface (a kicker and a pro, whose
// ::before is a mark of their own, which the modifier lint does not take for the rule), and one
// on a Card, which draws it, and a Badge pinned in no surface (drawn where it is written), one in
// a filtered box in a Card (placed against that box) and one on a Card whose own overflow clips
// it (cut); its fifth, all of that again, on a slide marked data-ar-wrap-ok: no layout finding
// said, the misplaced rule still (a modifier's finding is no wrapping); its sixth, marked too, a
// rule on a Snippet (what the layout lint does not go into) and on a CompareOption made
// .elevated (its ::before its Compare's marker, which the rule leaves alone: drawn as the marker
// of a Compare beside it whose options have no rule), and a rule's colour with no rule
const LINT_TITLE = 'A title long enough to go on and on, line after line, well past the two lines a slide title is allowed by default here, in any theme, whatever the size its headings are drawn at, and then some more words again'
const LINTING = ['Linting.vue', `<template lang="pug">
Deck
  Slide
    h2 ${LINT_TITLE}
    p
      span(data-ar-nowrap style="display: inline-block; width: 5em") a badge that wraps
    p(data-ar-wrap-ok data-ar-lines="1" style="width: 6em") this one wraps on purpose
  Slide
    h2 Cards
    .cols-3
      div(style="background: currentColor; opacity: .2") one
      div(style="background: currentColor; opacity: .2; margin-bottom: 22px") two
      div(style="background: currentColor; opacity: .2") three
  Slide
    h2 Tight
    div(style="width: max-content")
      p a tight line#[span(style="padding-right: 2px")]
  Slide
    h2 Rules
    p.kicker.rule-top Part 2
    ul.pros
      li.rule Faster builds
    Card.rule-start
      p A card draws it
    p #[Badge(pin) Loose] pinned in no surface
    .cols-2
      Card
        div(style="filter: saturate(1)")
          p #[Badge(pin) Caught] in a filtered box
      Card(style="overflow: hidden")
        p #[Badge(pin) Cut] on a card that clips
  Slide(data-ar-wrap-ok)
    h2 ${LINT_TITLE}
    p
      span(data-ar-nowrap style="display: inline-block; width: 5em") a badge that wraps
    .cols-3
      div(style="background: currentColor; opacity: .2") one
      div(style="background: currentColor; opacity: .2; margin-bottom: 22px") two
    div(style="width: max-content")
      p a tight line#[span(style="padding-right: 2px")]
    p.kicker.rule-top Part 2
  Slide(data-ar-wrap-ok)
    h2 Modifiers
    Snippet.rule-start(code="let a = 1" lang="js" fit)
    Card.rule-info
      p A colour, no rule
    Compare(marker="vs")
      CompareOption
        h3 One
      CompareOption.elevated.rule
        h3 Two
    Compare(marker="vs")
      CompareOption
        h3 Three
      CompareOption
        h3 Four
</template>
`]
// what the lint says of each of LINTING's first four slides (the dev warning's and the export's words)
const LINT_SAID = [
  /the title wraps onto \d+ lines \(2 allowed: a title; data-ar-title-lines changes it\); a span in the body wraps onto \d+ lines \(1 allowed: data-ar-nowrap\)/,
  /a div\.cols-3 in the body stretches its children to one height, but child 2 \(div\) ends 22px above the row's bottom: their boxes do not line up/,
  /a p in the body fills its line to within 2\.0px of its box: another font or engine may wrap it \(fragile\)/,
  /a span\.ar-badge in the body is pinned, but in no surface \([^)]*\): it is drawn where it is written \([^)]*\); a span\.ar-badge in the body is pinned, but to a div between it and its surface \(a div\.ar-card\), not to that surface's edge: [^;]*; a span\.ar-badge in the body is pinned on a div\.ar-card that clips what overflows it \([^)]*\), so the half of the badge outside its edge is cut \([^)]*\)/,
]
// what the modifier lint says of its fourth, fifth and sixth slides (a finding says what to do)
const NO_SURFACE = 'a rule, which is drawn on a surface only \\([^)]*\\): here nothing is drawn \\([^)]*\\)'
const MOD_SAID = [
  [4, 'Rules', new RegExp(`a p\\.kicker in the body has rule-top, ${NO_SURFACE}; a li\\.rule in the body has rule, ${NO_SURFACE}`)],
  [5, LINT_TITLE, new RegExp(`a p\\.kicker in the body has rule-top, ${NO_SURFACE}`)],
  [6, 'Modifiers', new RegExp(`a div\\.[\\w-]+ in the body has rule-start, ${NO_SURFACE}; a div\\.rule-info in the body has rule-info, the colour of a rule, but no rule: nothing is drawn \\(add rule or a side, rule-start, rule-end, rule-top, rule-bottom, or drop the colour\\); a div\\.elevated in the body has rule, ${NO_SURFACE}`)],
]
const LINT_FIX = / Fix the slide \(shorter text, more room, a smaller size\), or, if it is meant, mark it data-ar-wrap-ok\./
// a deck whose only finding is a modifier's (a rule's colour with no rule): no layout warning, nothing
// that does not fit, so that --strict-layout is seen to fail on the modifier lint alone
const MODIFIED = ['Modified.vue', `<template lang="pug">
Deck
  Slide
    h2 Only a colour
    Card.rule-info
      p A colour, no rule
</template>
`]
// a deck whose only finding is a Quote's keyword token set to a word it does not take (a modifier
// warning): --strict-layout is seen to fail on it alone
const WORDED = ['Worded.vue', `<template lang="pug">
Deck
  Slide
    h2 A word a quote does not take
    Quote(style="--ar-quote-mark-place: middle") Words.
</template>
`]
// a deck whose only finding is a Quote's watermark cut off at the slide's top (an ornament, on the
// full layout): overflow, so --strict fails on it, and --strict-layout alone does not
const CUT = ['Cut.vue', `<template lang="pug">
Deck
  Slide(layout="full")
    h2 A watermark cut off
    Quote(style="--ar-quote-mark-place: behind; --ar-quote-marks: open") Words of a quote at the top of the slide.
</template>
`]
// a deck of a decks folder of its own (src/ruled): a rule on a block .elevated that is a track,
// a side of split, then a column of cols-2, holding a picture wider than itself (RULED_WIDE's
// colour, as wide as two sides: it reaches the one beside it; data-ar-bleed, the overflow lint
// leaves it out), its rule a band RULED_RULE px wide in RULED_BAR's colour; the block beside it
// holds a line, the rest of it empty
const RULED_WIDE = [255, 0, 255]
const RULED_BAR = [0, 200, 80]
const RULED_RULE = 12
const RULED_BLOCK = `.elevated.rule(data-smoke-ruled style="--ar-rule-width: ${RULED_RULE}px; --ar-rule-look: band; --ar-rule-color: rgb(${RULED_BAR.join(', ')})")`
const RULED_PICTURE = 'img(data-smoke-wide data-ar-bleed :src="wide" alt="" style="display: block; width: 2400px; max-width: none; height: 60px")'
const RULED = ['Ruled.vue', `<template lang="pug">
Deck
  Slide(layout="split")
    h2 A ruled side
    ${RULED_BLOCK}
      p Wider than its side
      ${RULED_PICTURE}
    div
      p The other side
  Slide
    h2 A ruled column
    .cols-2
      ${RULED_BLOCK}
        p Wider than its column
        ${RULED_PICTURE}
      div
        p The other column
</template>

<script setup>
const wide = \`data:image/svg+xml,\${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="60"><rect width="2400" height="60" fill="rgb(${RULED_WIDE.join(',')})"/></svg>')}\`
</script>
`]
const MODIFIED_SAID = /^  Modified, slide 1 "Only a colour": a div\.rule-info in the body has rule-info, the colour of a rule, but no rule: nothing is drawn \(add rule or a side, rule-start, rule-end, rule-top, rule-bottom, or drop the colour\)$/m
const WORDED_SAID = /^  Worded, slide 1 "A word a quote does not take": a div\.ar-quote in the body has --ar-quote-mark-place: middle, none of the words it takes \(inline, hang, above, behind\): it is drawn inline, its default \(write one of them, or drop it\)$/m
const CUT_SAID = /^  Cut, slide 1 "A watermark cut off": a span\.ar-quote-glyph in the body overflows by \d+px at the top, past the slide's edge \(cut off\)\. An ornament its component draws out of its lines \(a Quote's hanging mark, its watermark\) is cut off: give it room \(move the component in from the edge\), or make it smaller \(--ar-quote-mark-size, a one-character mark\)$/m

// the twelfth deck, QR_CODES (4o): a closing slide as the docs place a code (split: the words,
// then the code, its own size), a code raised with a logo on its plate (the playground's
// shapes.svg) beside one in dots, and the eyes' shape as a prop, then under a token; a code on a
// section (its colour, or a theme's gradient, as meridian's), one over a Background's picture
// (QR_PICTURE), one with a logo from public/ (smoke-qr-first.svg), one in a gradient whose edge
// colour a step changes (QR_EDGES, step 1 then step 2) beside an SVG of the deck's own, filled
// from its stylesheet (QR_AUTHOR), and another with a logo from public/
// (smoke-qr-second.svg): the export's late logos (4o) are those two, which the smoke can hold back
// (a picture of the images folder this small is in the build as a data: URL). What each code
// says, by its class: QR_VALUES
const QR_VALUES = {
  'smoke-qr-plain': 'https://example.com/talk',
  'smoke-qr-logo': 'https://example.com/slides/2026/arao',
  'smoke-qr-dots': 'https://example.com/dots',
  'smoke-qr-prop': 'https://example.com/leaf',
  'smoke-qr-token': 'https://example.com/square',
  'smoke-qr-section': 'https://example.com/section',
  'smoke-qr-picture': 'https://example.com/picture',
  'smoke-qr-logo2': 'https://example.com/another-logo',
  'smoke-qr-grad': 'https://example.com/gradient',
  'smoke-qr-logo3': 'https://example.com/a-third-logo',
}
// the logos in public/: copies of the playground's pictures
const QR_PUBLIC = { 'smoke-qr-first.svg': 'shapes.svg', 'smoke-qr-second.svg': 'cies.svg' }
// a busy picture, dark and light stripes, a Background's (a data: URL: never held back)
const QR_PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><defs><pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="12" height="24" fill="#1a1a2e"/><rect x="12" width="12" height="24" fill="#e8e3d3"/></pattern></defs><rect width="240" height="240" fill="url(#p)"/></svg>')}`
// the gradient's edge colour at each step (computed: rgb()), set by the deck's CSS
// an SVG of the deck's own beside the gradient code, filled from the deck's stylesheet by a
// url(#…) to a gradient of its own, of this colour: the export leaves its ids as written
const QR_AUTHOR = [200, 30, 30]
const QR_EDGES = ['rgb(10, 92, 10)', 'rgb(139, 0, 0)']
const QR_CODES = ['QrCodes.vue', `<template lang="pug">
Deck
  Slide(layout="split" layout-columns="1fr auto")
    .middle
      h2 Thank you
      p Scan for the slides
    .middle
      Qr.smoke-qr-plain(value="${QR_VALUES['smoke-qr-plain']}" style="--ar-qr-size: 12em")
  Slide
    h2 A logo, raised
    .row
      Qr.smoke-qr-logo.elevated(value="${QR_VALUES['smoke-qr-logo']}" logo="shapes.svg")
      Qr.smoke-qr-dots(value="${QR_VALUES['smoke-qr-dots']}" module="dots" eye-outer="circle" eye-inner="circle")
  Slide
    h2 A token over a prop
    .row
      Qr.smoke-qr-prop(value="${QR_VALUES['smoke-qr-prop']}" eye-outer="leaf" eye-inner="leaf")
      Qr.smoke-qr-token(value="${QR_VALUES['smoke-qr-token']}" eye-outer="leaf" style="--ar-qr-eye-outer: square")
  Slide(kind="section")
    h1 A section
    Qr.smoke-qr-section(value="${QR_VALUES['smoke-qr-section']}")
  Slide
    Background(src="${QR_PICTURE}")
    h2 Over a picture
    Qr.smoke-qr-picture(value="${QR_VALUES['smoke-qr-picture']}")
  Slide
    h2 Another logo
    Qr.smoke-qr-logo2(value="${QR_VALUES['smoke-qr-logo2']}" logo="/smoke-qr-first.svg")
  Slide
    h2 A gradient a step changes
    Qr.smoke-qr-grad(value="${QR_VALUES['smoke-qr-grad']}")
    p.smoke-qr-later(v-step="2") Later
    svg.smoke-qr-author(width="48" height="48" viewBox="0 0 10 10" role="img" aria-labelledby="smoke-qr-author-title")
      title#smoke-qr-author-title A square of the deck's own
      defs
        linearGradient#smoke-qr-author-paint
          stop(offset="0" stop-color="rgb(${QR_AUTHOR.join(', ')})")
          stop(offset="1" stop-color="rgb(${QR_AUTHOR.join(', ')})")
      rect(width="10" height="10")
  Slide
    h2 A third logo
    Qr.smoke-qr-logo3(value="${QR_VALUES['smoke-qr-logo3']}" logo="/smoke-qr-second.svg")
</template>

<style>
.smoke-qr-grad { --ar-qr-edge-color: ${QR_EDGES[0]}; }
.ar-slide:has(.smoke-qr-later:not(.ar-step-hidden)) .smoke-qr-grad { --ar-qr-edge-color: ${QR_EDGES[1]}; }
.smoke-qr-author rect { fill: url(#smoke-qr-author-paint); }
</style>
`]
// its slides, and the codes in its book (slide 7 has two steps)
const QR_SLIDES = 8
const QR_BOOK_CODES = 11
// a deck of a decks folder of its own (src/qr-bad, 9; and the export's cases, 14), for the QR lint:
// a grey code with 2 modules of quiet zone, said once (QR_BAD_SAID, both findings); a code that
// reads, nothing
const QR_BAD = ['QrBad.vue', `<template lang="pug">
Deck
  Slide
    h2 A grey code
    Qr(value="https://example.com/grey" style="--ar-qr-color: #a3adb8; --ar-qr-quiet-zone: 2")
  Slide
    h2 A code that reads
    Qr(value="https://example.com/reads")
</template>
`]
// and beside it (9), a code that changes while its slide is shown (QrLive): its value made long
// enough for its modules to fall under 4px (__qrLive.grow), and a block round it given
// --ar-qr-module: dots by a class (__qrLive.dots); and a code whose module prop names no shape,
// under a token that does (said all the same: QR_PROP_SAID)
const QR_LIVE = ['QrLive.vue', `<template lang="pug">
Deck
  Slide
    h2 A code that changes
    .row
      .smoke-qr-around(:class="{ dotted }")
        Qr.smoke-qr-live(:value="value" style="--ar-qr-size: 165px")
      Qr(value="https://example.com/hearts" module="hearts" style="--ar-qr-module: square; --ar-qr-size: 6em")
</template>

<script setup>
import { ref } from 'vue'
const value = ref('https://example.com/a')
const dotted = ref(false)
window.__qrLive = { grow: () => { value.value = 'https://example.com/' + 'x'.repeat(300) }, dots: () => { dotted.value = true } }
</script>

<style>
.smoke-qr-around.dotted { --ar-qr-module: dots; }
</style>
`]
const QR_PROP_SAID = '[arao] Qr module="hearts" is no shape (there are: rounded, square, dots): drawn as its token says, else rounded'
const QR_BAD_SAID = /a Qr \("example\.com\/grey"\) in the body has its modules at \d+\.\d:1 on its tile \(4\.5:1 at least: a projector washes colours out\): set --ar-qr-color darker or --ar-qr-bg-color lighter \(unset, they are the slide's own two colours, dark on light\); a Qr \("example\.com\/grey"\) in the body has 2 modules of quiet zone \(--ar-qr-quiet-zone: 2; the standard asks for 4\): a reader may take what is around it for part of the code \(4 or more\)/

// the first theme each deck's cover wears in the list, by deck name, and its canvas's background
// (SAMPLE's, HALL's; null: the theme's, whatever it is); a deck not here lists no theme, and wears
// meridian
const COVER_THEMES = { [basename(LONG[0], '.vue')]: [THEME, SAMPLE.bg], Venue: [IMPORTED, HALL.bg], [basename(SECOND[0], '.vue')]: ['base', null] }

// what each slide of the playground's deck Backgrounds draws in its background layer, bottom to
// top (backgroundLayers): its picture (cies, shapes) or content (empty: none), then its tint:
// where it is strongest (flat: none), the way its gradient runs and its stops (%), its opacity,
// its colour (bg: the theme's slide background; accent: its accent; else as computed). The deck's
// Background (a gradient from the start, reaching the whole slide, soft .6: full to 40 %, half at
// 70 %, none at 100 %) on the slides with none of their own: the cover, the second and the eighth.
// The fifth's is a bare tint: the theme's tint colour, its slide background when it sets none
const DECK_BACKGROUND = 'cies+tint(start to right 0 40 70 100 0.9 bg)'
const DECK_BACKGROUNDS = [
  DECK_BACKGROUND,
  DECK_BACKGROUND,
  'cies+tint(flat 0.75 bg)',
  'cies+tint(top to bottom 0 24 42 60 0.9 bg)',
  'cies+tint(top-start to right bottom 0 59.5 72.25 85 0.9 bg)',
  'cies+tint(flat 0.7 rgb(11, 22, 34))',
  'empty+tint(top-end to left bottom 0 24 42 60 0.3 accent)',
  DECK_BACKGROUND,
  'shapes',
]

// the title each deck's card must show, its file name in words, written out (not worked out the
// way the engine does): words split at a lower-to-upper case change and at - and _, the first
// letter upper case
const TITLES = {
  Playground: 'Playground',
  Backgrounds: 'Backgrounds',
  Second: 'Second',
  Untimed: 'Untimed',
  Venue: 'Venue',
  Outline: 'Outline',
  Dense: 'Dense',
  Placed: 'Placed',
  LateCover: 'Late Cover',
  Badges: 'Badges',
  Avatars: 'Avatars',
  QrCodes: 'Qr Codes',
  [basename(LONG[0], '.vue')]: 'The Deck Whose File Name is so long that no card of the list could ever hold it on one line',
}

const log = (msg) => console.log(`\n[smoke] ${msg}`)
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const problems = []
const fail = (msg) => {
  problems.push(msg)
  console.error(`[smoke] FAIL ${msg}`)
}

// runs a command, its output shown as it comes; resolves to { code, out, err } (stdout, stderr)
function exec(cmd, args, cwd) {
  return new Promise((ok, ko) => {
    const child = spawn(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    let err = ''
    child.stdout.on('data', (d) => {
      out += d
      process.stdout.write(d)
    })
    child.stderr.on('data', (d) => {
      err += d
      process.stderr.write(d)
    })
    child.on('error', ko)
    child.on('close', (code) => ok({ code, out, err }))
  })
}
// the same, failing unless it exits with 0; resolves to its stdout
async function run(cmd, args, cwd) {
  const { code, out } = await exec(cmd, args, cwd)
  if (code !== 0) throw new Error(`${cmd} ${args.join(' ')} exited with ${code}`)
  return out
}

const freePort = () => new Promise((ok, ko) => {
  const s = createServer().once('error', ko).listen(0, '127.0.0.1', () => {
    const { port } = s.address()
    s.close(() => ok(port))
  })
})

let project
let server
let browser
async function cleanup() {
  await browser?.close().catch(() => {})
  if (server && server.exitCode == null) server.kill()
  if (project && !process.env.SMOKE_KEEP) await rm(project, { recursive: true, force: true })
  if (project && !process.env.SMOKE_KEEP) await rm(`${project}-linked`, { recursive: true, force: true })
}

try {
  project = await mkdtemp(join(tmpdir(), `${BIN}-smoke-`))
  log(`project: ${project}`)

  // the tarball: the one given, or a fresh one
  let tarball = process.argv[2] && resolve(process.argv[2])
  if (!tarball) {
    log('packing the library')
    await run('npm', ['pack', '--pack-destination', project], repo)
    const packed = (await readdir(project)).find((f) => f.endsWith('.tgz'))
    if (!packed) throw new Error('npm pack made no tarball')
    tarball = join(project, packed)
  }
  await stat(tarball)

  // the slides project, as a user would write it
  const dev = lib.devDependencies ?? {}
  if (!dev.vite || !dev.vue) throw new Error('vite and vue must be devDependencies of the library')
  const files = {
    'package.json': JSON.stringify({
      name: 'smoke-slides',
      private: true,
      type: 'module',
      scripts: { dev: 'vite', build: 'vite build', export: `${BIN} export` },
      dependencies: { [PKG]: `file:${tarball}`, [HALL_PKG]: `file:./vendor/${HALL_PKG}`, vite: dev.vite, vue: dev.vue },
    }, null, 2),
    'vite.config.js': `import { defineConfig } from 'vite'\nimport arao from '${PKG}/vite'\n\nexport default defineConfig({ plugins: [arao({ ${THEME_SOURCES} })] })\n`,
    'index.html': `<!doctype html>\n<html lang="en">\n  <head><meta charset="UTF-8" /><title>smoke</title></head>\n  <body>\n    <div id="app"></div>\n    <script type="module" src="/src/main.js"></script>\n  </body>\n</html>\n`,
    'src/main.js': `import { createDeckApp } from '${PKG}'\n\ncreateDeckApp().mount('#app')\n`,
    'src/shortcuts.ts': SHORTCUTS,
    [`src/themes/${BRAND[0]}`]: BRAND[1],
    [`src/themes/${EXTRA[0]}`]: EXTRA[1],
    [ROOM_FILE[0]]: ROOM_FILE[1],
    ...HALL_FILES,
  }
  for (const [name, text] of Object.entries(files)) {
    await mkdir(dirname(join(project, name)), { recursive: true })
    await writeFile(join(project, name), text)
  }
  for (const dir of CONTENT) {
    const from = join(repo, 'playground', 'src', dir)
    if (await stat(from).catch(() => null)) await cp(from, join(project, 'src', dir), { recursive: true })
  }
  await mkdir(join(project, 'src', 'decks'), { recursive: true })
  await writeFile(join(project, 'src', 'decks', SECOND[0]), SECOND[1])
  await writeFile(join(project, 'src', 'decks', UNTIMED[0]), UNTIMED[1])
  await writeFile(join(project, 'src', 'decks', LONG[0]), LONG[1])
  await writeFile(join(project, 'src', 'decks', VENUE[0]), VENUE[1])
  await writeFile(join(project, 'src', 'decks', OUTLINE[0]), OUTLINE[1])
  await writeFile(join(project, 'src', 'decks', DENSE[0]), DENSE[1])
  await writeFile(join(project, 'src', 'decks', PLACED[0]), PLACED[1])
  await writeFile(join(project, 'src', 'decks', LATE[0]), LATE[1])
  await writeFile(join(project, 'src', 'decks', BADGES[0]), BADGES[1])
  await writeFile(join(project, 'src', 'decks', AVATARS[0]), AVATARS[1])
  await writeFile(join(project, 'src', 'decks', QR_CODES[0]), QR_CODES[1])
  await mkdir(join(project, 'public'), { recursive: true })
  for (const [name, from] of Object.entries(QR_PUBLIC)) await writeFile(join(project, 'public', name), await readFile(join(repo, 'playground', 'src', 'images', from)))
  const decks = (await readdir(join(project, 'src', 'decks'))).filter((f) => f.endsWith('.vue')).map((f) => basename(f, '.vue'))
  if (decks.length < 2) throw new Error('the project needs two decks or more to test the selector')
  log(`decks: ${decks.join(', ')}`)
  // the library's built-in themes, as the installed package ships them (themes/<name>.css, each
  // file naming its theme): 'meridian' leading (the theme a deck that lists none wears), the
  // others by name ('base' among them)
  const builtins = async () => {
    const names = (await readdir(join(project, 'node_modules', PKG, 'themes')).catch(() => []))
      .filter((f) => f.endsWith('.css')).map((f) => basename(f, '.css')).sort()
    return names.includes('meridian') ? ['meridian', ...names.filter((n) => n !== 'meridian')] : names
  }

  log('npm install')
  await run('npm', ['install', '--no-audit', '--no-fund'], project)
  // the linked package: outside the project, symlinked into its node_modules
  const linked = `${project}-linked`
  await mkdir(join(linked, 'themes'), { recursive: true })
  await writeFile(join(linked, 'package.json'), JSON.stringify({ name: LINKED_PKG, version: '1.0.0' }))
  await writeFile(join(linked, 'themes', 'linked.css'), `[data-theme="${LINKED}"] { --ar-accent-color: rgb(121, 85, 72); }\n`)
  await mkdir(join(project, 'node_modules', '@smoke'), { recursive: true })
  await symlink(linked, join(project, 'node_modules', LINKED_PKG), 'dir')

  // the project's own Vite and Playwright, as installed with the package
  const need = createRequire(join(project, 'package.json'))
  const viteJson = need.resolve('vite/package.json')
  const viteBin = join(dirname(viteJson), JSON.parse(await readFile(viteJson, 'utf8')).bin.vite)
  const { chromium } = need('playwright-core')

  // the web font THEME names, and the defaults' (the first family of each --ar-font-* token the
  // engine's CSS names in quotes: tokens.css's Gelasio): their files in the build (assets/_fonts),
  // their @font-face in the CSS (THEME's 400 and 700; the defaults' 400, 600 and 700, upright and
  // italic). Only where the font provider can be reached (an offline machine
  // builds without them: the check says SKIPPED). Then builds of their own (into dist-fonts,
  // removed after): with arao({ fonts: false }), which writes no font files; with a themes folder
  // whose fonts are all system fonts (SYSTEM) and builtinThemes: false, whose CSS has no
  // @font-face but for the defaults' families and meridian's (always loaded: the theme a deck that
  // lists none wears) and which says nothing about fonts (online); with that folder and one
  // built-in theme (builtinThemes: [name]), whose CSS has no @font-face but for that theme's
  // families, meridian's and the defaults'; and with a name that is no built-in theme, which
  // stops
  async function webFonts() {
    const reachable = async () => {
      for (let i = 0; i < 3; i++) {
        const ok = await fetch('https://fonts.google.com/metadata/fonts', { method: 'HEAD', signal: AbortSignal.timeout(10000) }).then((r) => r.ok, () => false)
        if (ok) return true
        await new Promise((r) => setTimeout(r, 2000))
      }
      return false
    }
    const fontFiles = async (dist) => (await readdir(join(project, dist, 'assets', '_fonts')).catch(() => [])).filter((f) => f.endsWith('.woff2'))
    const cssOf = async (dist) => (await Promise.all((await readdir(join(project, dist, 'assets'))).filter((f) => f.endsWith('.css')).map((f) => readFile(join(project, dist, 'assets', f), 'utf8')))).join('\n')
    // the families a build's CSS gives an @font-face (not the fallbacks fontless adds)
    const facesIn = async (dist) => new Set([...(await cssOf(dist)).matchAll(/@font-face\s*{[^}]*?font-family:\s*["']?([^;"']+)["']?\s*;/g)].map((m) => m[1].trim()).filter((f) => !/Fallback/.test(f)))
    const quotedFamilies = (css) => [...css.matchAll(/--ar-font-[a-z]+:\s*"([^"]+)"/g)].map((m) => m[1])
    const defaults = quotedFamilies(await readFile(join(project, 'node_modules', PKG, lib.exports['./style.css']), 'utf8'))
    // meridian's families: always loaded, whatever builtinThemes says
    const always = [...defaults, ...quotedFamilies(await readFile(join(project, 'node_modules', PKG, 'themes', 'meridian.css'), 'utf8'))]
    const online = (await fontFiles('dist')).length > 0 || (await reachable())
    if (!online) log('web fonts: SKIPPED: no network (the font provider cannot be reached from here)')
    else if (!(await fontFiles('dist')).length) fail(`vite build: no web font files for ${[WEB_FONT, ...defaults].join(', ')} in dist/assets/_fonts`)
    else {
      // each @font-face of the build: its family, the weights it covers (one, or a variable
      // font's range) and its style (normal where unset)
      const faces = [...(await cssOf('dist')).matchAll(/@font-face\s*{([^}]*)}/g)].map((m) => {
        const prop = (name) => m[1].match(new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`))?.[1].trim()
        const [lo, hi = lo] = (prop('font-weight') ?? '400').split(/\s+/).map(Number)
        return { family: (prop('font-family') ?? '').replace(/^["']|["']$/g, ''), lo, hi, style: prop('font-style') ?? 'normal' }
      })
      const expect = (family, weights, styles) => {
        if (!faces.some((f) => f.family === family)) return fail(`vite build: no @font-face for "${family}" in the built CSS`)
        for (const weight of weights) {
          for (const style of styles) {
            if (!faces.some((f) => f.family === family && f.lo <= weight && weight <= f.hi && f.style === style)) fail(`vite build: no ${weight} ${style} face of "${family}" (the browser would fake it)`)
          }
        }
      }
      expect(WEB_FONT, [400, 700], ['normal'])
      // the defaults' fonts: every weight and style the plugin fetches (vite/fonts.js)
      for (const family of defaults) expect(family, [400, 600, 700], ['normal', 'italic'])
    }
    const config = (options) => `import { defineConfig } from 'vite'\nimport arao from '${PKG}/vite'\n\nexport default defineConfig({ plugins: [arao(${options})], build: { outDir: 'dist-fonts' } })\n`
    await writeFile(join(project, 'vite.fonts.config.js'), config('{ fonts: false }'))
    await run(process.execPath, [viteBin, 'build', '--config', 'vite.fonts.config.js'], project)
    if ((await fontFiles('dist-fonts')).length) fail('vite build with arao({ fonts: false }): font files in dist-fonts/assets/_fonts')
    await mkdir(join(project, 'src', 'themes-system'), { recursive: true })
    const SYSTEM = ['Arial', 'Helvetica', 'Segoe UI', 'Menlo', 'Consolas']
    await writeFile(join(project, 'src', 'themes-system', 'plain.css'), `[data-theme="plain"] { --ar-font-sans: ${SYSTEM.slice(0, 3).map((f) => JSON.stringify(f)).join(', ')}, sans-serif; --ar-font-mono: ${SYSTEM.slice(3).join(', ')}, monospace; }\n`)
    await writeFile(join(project, 'vite.fonts.config.js'), config(`{ themes: 'src/themes-system', builtinThemes: false }`))
    const { code, out, err } = await exec(process.execPath, [viteBin, 'build', '--config', 'vite.fonts.config.js'], project)
    if (code !== 0) fail(`vite build with system fonts only and builtinThemes: false exited with ${code}`)
    else {
      const others = [...(await facesIn('dist-fonts'))].filter((f) => !always.includes(f))
      if (others.length) fail(`vite build with system fonts only and builtinThemes: false: @font-face for ${others.join(', ')}, which neither the defaults, meridian nor the project's themes name as a web font`)
    }
    if (online && /\[fontless\]|\[arao\] fonts/.test(out + err)) fail(`vite build with system fonts only and builtinThemes: false: something said about fonts:\n${(out + err).split('\n').filter((l) => /\[fontless\]|\[arao\] fonts/.test(l)).join('\n')}`)
    // one built-in theme: no @font-face but for its families (the first of each of its --ar-font-*),
    // meridian's and the defaults'
    const one = (await builtins()).find((n) => n !== 'meridian' && n !== 'base')
    const families = [...quotedFamilies(await readFile(join(project, 'node_modules', PKG, 'themes', `${one}.css`), 'utf8')), ...always]
    await writeFile(join(project, 'vite.fonts.config.js'), config(`{ themes: 'src/themes-system', builtinThemes: [${JSON.stringify(one)}] }`))
    const subset = await exec(process.execPath, [viteBin, 'build', '--config', 'vite.fonts.config.js'], project)
    if (subset.code !== 0) fail(`vite build with builtinThemes: ["${one}"] exited with ${subset.code}`)
    else {
      const faces = await facesIn('dist-fonts')
      const others = [...faces].filter((f) => !families.includes(f))
      if (others.length) fail(`vite build with builtinThemes: ["${one}"]: @font-face for ${others.join(', ')}, which neither ${one}, meridian nor the defaults name`)
      else console.log(`  builtinThemes: ["${one}"]: @font-face for ${[...faces].join(', ') || 'nothing (no network)'} only`)
    }
    await writeFile(join(project, 'vite.fonts.config.js'), config(`{ builtinThemes: ['nosuch'] }`))
    const bad = await exec(process.execPath, [viteBin, 'build', '--config', 'vite.fonts.config.js'], project)
    if (bad.code === 0 || !/\[arao\] builtinThemes: no built-in theme "nosuch"/.test(bad.out + bad.err)) fail(`vite build with builtinThemes: ['nosuch']: exited with ${bad.code}, without saying there is no such built-in theme`)
    await Promise.all(['vite.fonts.config.js', 'dist-fonts', 'src/themes-system'].map((p) => rm(join(project, p), { recursive: true, force: true })))
  }

  // the build's 404.html: a copy of its index.html (static hosts answer a deck's path with it)
  async function notFoundPage(what) {
    const [index, page] = await Promise.all(['index.html', '404.html'].map((f) => readFile(join(project, 'dist', f), 'utf8').catch(() => null)))
    if (page == null) fail(`${what}: no dist/404.html`)
    else if (page !== index) fail(`${what}: dist/404.html is not a copy of dist/index.html`)
  }

  log('vite build')
  await run(process.execPath, [viteBin, 'build'], project)
  await notFoundPage('vite build')
  await webFonts()

  // theme sources the build turns down, or warns about: a package not installed, one that gives no
  // theme, one whose package.json names a folder outside it, a bare name that is a folder at the
  // root (the "./" hint); a name two sources give (one warning, the build passes), and a source
  // named twice ('src/themes' and './src/themes': no warning about its own names)
  {
    const config = files['vite.config.js']
    const fake = async (name, meta, css) => {
      const dir = join(project, 'node_modules', name)
      await mkdir(join(dir, 'themes'), { recursive: true })
      await writeFile(join(dir, 'package.json'), JSON.stringify({ name, version: '1.0.0', ...meta }))
      await writeFile(join(dir, 'themes', 'shared.css'), css)
    }
    await fake('arao-empty-themes', {}, ':root { --x: 1; }\n')
    await fake('arao-escape-themes', { arao: { themes: '../../src/themes' } }, '[data-theme="x"] {}\n')
    await mkdir(join(project, 'src', 'dupes'), { recursive: true })
    await writeFile(join(project, 'src', 'dupes', 'room.css'), `[data-theme="${ROOM}"] { --ar-accent-color: rgb(1, 1, 1); }\n`)
    // a project theme named like a built-in one: it replaces it (the built-in file is not loaded),
    // and a message says so; a project's own base says nothing (the built-in one sets no token)
    const over = (await builtins()).find((n) => n !== 'meridian' && n !== 'base')
    await mkdir(join(project, 'src', 'over'), { recursive: true })
    await writeFile(join(project, 'src', 'over', 'mine.css'), `[data-theme="${over}"] { --ar-accent-color: rgb(2, 2, 2); }\n[data-theme="base"] { --ar-accent-color: rgb(3, 3, 3); }\n`)
    const cases = [
      { add: ['arao-no-such-themes'], says: /\[arao\] themes: no package "arao-no-such-themes" installed/ },
      { add: ['arao-empty-themes'], says: /\[arao\] themes: package "arao-empty-themes" gives no theme/ },
      { add: ['arao-escape-themes'], says: /\[arao\] themes: package "arao-escape-themes" names "\.\.\/\.\.\/src\/themes" .*must be a folder inside the package/ },
      { add: ['vendor'], says: /\[arao\] themes: "vendor" is read as a package's name.*There is a folder "vendor" at the root: write "\.\/vendor"/ },
      { add: ['./src/dupes', './src/themes'], passes: true, says: new RegExp(`\\[arao\\] theme "${ROOM}" is in src/venues and in \\./src/dupes: it is offered once; both apply`), not: /\[arao\] theme "sample/ },
      // and the library's own package named as a source adds nothing (its folder is there already)
      { add: ['./src/over', PKG], passes: true, says: new RegExp(`\\[arao\\] theme "${over}" of \\./src/over replaces the built-in one`), not: new RegExp(`\\[arao\\] theme "(?!${over}")`),
        // the built-in file's own background is nowhere in the built CSS
        check: async () => {
          const bg = (await readFile(join(project, 'node_modules', PKG, 'themes', `${over}.css`), 'utf8')).match(/--ar-bg-color:\s*(#[0-9a-f]+)/i)?.[1]
          const assets = join(project, 'dist', 'assets')
          const css = (await Promise.all((await readdir(assets)).filter((f) => f.endsWith('.css')).map((f) => readFile(join(assets, f), 'utf8')))).join('\n')
          return !bg ? `themes/${over}.css sets no --ar-bg-color to look for` : css.toLowerCase().includes(bg.toLowerCase()) ? `the built-in ${over}'s CSS (--ar-bg-color: ${bg}) is in the build` : null
        } },
    ]
    try {
      let problem
      for (const c of cases) {
        const what = `vite build with the theme sources + ${c.add.join(', ')}`
        await writeFile(join(project, 'vite.config.js'), config.replace(`'${HALL_PKG}'`, `'${HALL_PKG}', ${c.add.map((a) => `'${a}'`).join(', ')}`))
        const { code, out, err } = await exec(process.execPath, [viteBin, 'build'], project)
        const said = out + err
        if (c.passes ? code !== 0 : code === 0) fail(`${what}: exited with ${code}`)
        else if (!c.says.test(said)) fail(`${what}: nothing matching ${c.says}`)
        else if (c.not?.test(said)) fail(`${what}: says ${c.not}`)
        else if (c.check && (problem = await c.check())) fail(`${what}: ${problem}`)
        else console.log(`  theme sources + ${c.add.join(', ')}: ${c.passes ? 'builds, saying so once' : 'the build stops, saying why'}`)
      }
    } finally {
      await writeFile(join(project, 'vite.config.js'), config)
      for (const p of ['arao-empty-themes', 'arao-escape-themes']) await rm(join(project, 'node_modules', p), { recursive: true, force: true })
      await rm(join(project, 'src', 'dupes'), { recursive: true, force: true })
      await rm(join(project, 'src', 'over'), { recursive: true, force: true })
    }
    await run(process.execPath, [viteBin, 'build'], project) // the project's own build back in dist/
  }

  // an interface of the file the plugin wrote for the editor and vue-tsc (src/arao-layouts.d.ts):
  // its body, from its first line to the one closing it; null when there is no such file or no such
  // interface
  const typedInterface = async (name) => {
    const text = await readFile(join(project, 'src', 'arao-layouts.d.ts'), 'utf8').catch(() => '')
    return text.match(new RegExp(`^ {2}interface ${name} \\{\\n([\\s\\S]*?)^ {2}\\}$`, 'm'))?.[1] ?? null
  }
  // a layout's entry in one of its interfaces: the lines of its members; null when it has none
  const typedEntry = (body, name) => body?.match(new RegExp(`^ {4}'${name}': \\{\\n([\\s\\S]*?)^ {4}\\}$`, 'm'))?.[1] ?? null
  // the layouts' names it typed (ProjectLayouts), sorted as the plugin sorts them; null when there
  // is no such file
  const typedLayouts = async () => {
    const body = await typedInterface('ProjectLayouts')
    return body == null ? null : [...body.matchAll(/^ {4}'([^']+)': /gm)].map((m) => m[1]).join(', ')
  }
  // and the parameters it typed for one of them (camelCase, as written there), each followed by
  // its type in brackets when it is not a string (its values: tone ('light' | 'dark')); null when
  // none
  const typedParams = async (name) => {
    const entry = typedEntry(await typedInterface('ProjectLayouts'), name)
    return entry == null ? null : [...entry.matchAll(/^ {6}(\w+)\?: (.+)$/gm)]
      .filter((m) => m[1] !== 'layout').map((m) => (m[2] === 'string' ? m[1] : `${m[1]} (${m[2]})`)).join(', ')
  }
  // and the zones it typed for one of them (ProjectLayoutZones); '' for none, null when not typed
  const typedZones = async (name) => {
    const body = await typedInterface('ProjectLayoutZones')
    if (body?.includes(`\n    '${name}': {}\n`) || body?.startsWith(`    '${name}': {}\n`)) return ''
    const entry = typedEntry(body, name)
    return entry == null ? null : [...entry.matchAll(/^ {6}([\w$]+|'[^']+'): true$/gm)].map((m) => m[1]).join(', ')
  }
  const ownLayouts = async () => (await readdir(join(project, 'src', 'layouts')).catch(() => [])).filter((f) => f.endsWith('.css')).map((f) => basename(f, '.css')).sort()

  // layouts: the library's (the installed package's layouts/) and the project's (src/layouts, the
  // playground's epigraph.css) are in the build; a project file named like a library one replaces it
  // (a message says so, and the library file's CSS is not in the build); a file whose name is no
  // layout's, and one that names no .layout-<name>, are loaded, each with a warning. Each build
  // writes the project's layouts' names (valid ones only) into src/arao-layouts.d.ts
  {
    const builtCss = async () => {
      const assets = join(project, 'dist', 'assets')
      return (await Promise.all((await readdir(assets)).filter((f) => f.endsWith('.css')).map((f) => readFile(join(assets, f), 'utf8')))).join('\n')
    }
    const library = (await readdir(join(project, 'node_modules', PKG, 'layouts'))).filter((f) => f.endsWith('.css')).map((f) => basename(f, '.css'))
    const own = await ownLayouts()
    let css = await builtCss()
    const missing = [...library, ...own].filter((n) => !css.includes(`.layout-${n}`))
    let typed = await typedLayouts()
    if (!library.length || !own.length) fail(`layouts: ${library.length} in the package's layouts/, ${own.length} in src/layouts (the playground's): both are wanted`)
    else if (missing.length) fail(`vite build: no CSS for the layouts ${missing.join(', ')} in the build`)
    else if (typed !== own.join(', ')) fail(`vite build: src/arao-layouts.d.ts ${typed == null ? 'not written' : `lists ${typed || 'no layout'}`}, not ${own.join(', ')}`)
    else console.log(`  layouts: ${library.join(', ')} (the library's) and ${own.join(', ')} (the project's) in the build, and the project's in src/arao-layouts.d.ts`)
    // the playground's epigraph.css reads --ar-layout-epigraph-mark-color and -size: its parameters,
    // the attributes layout-mark-color and layout-size; it places no zone
    const epigraph = await typedParams('epigraph')
    const epigraphZones = await typedZones('epigraph')
    if (epigraph !== 'layoutMarkColor, layoutSize') fail(`vite build: src/arao-layouts.d.ts types epigraph's parameters as ${epigraph ?? 'nothing'}, not layoutMarkColor, layoutSize (layout-mark-color, layout-size)`)
    else if (epigraphZones !== '') fail(`vite build: src/arao-layouts.d.ts types epigraph's zones as ${epigraphZones ?? 'nothing'}, not none`)
    else console.log(`  layout parameters: epigraph's (${epigraph}) in src/arao-layouts.d.ts, and its zones (none)`)
    // the project's cover replaces the library's, its parameters too: layout-pad, not layout-bar-color
    // and layout-title-size; its --ar-layout-cover-titleColor is none (not in
    // kebab-case: no attribute), with a warning.
    // Its doc block, after a licence header, names a zone (aside), and its CSS styles another
    // (badge): its zones are both, not caption (a rule of split's); its example keeps a Pug line
    // starting with @; its @param nope names no token, with a warning, and a /** comment after its
    // code is no doc block, with a problem; a rule of it writes a literal colour, #c0ffee, no theme
    // token (vite/layout-literals.js), with a warning and a problem
    const COVER_DOC = ['The smoke project\'s own cover.', 'Slide(layout="cover" layout-pad="20px")\n  h1 Hello\n  button(\n    @click="next"\n  ) Next', 'a note beside the title', 'the slide\'s padding', 'its colours']
    const added = {
      'cover.css': `/* smoke licence header */
/**
 * ${COVER_DOC[0]}
 * @example
${COVER_DOC[1].split('\n').map((l) => ` * ${l}`).join('\n')}
 * @zone aside  ${COVER_DOC[2]}
 * @param pad   ${COVER_DOC[3]}
 * @param tone  {light|dark} ${COVER_DOC[4]}
 * @param nope  no token of the layout
 */
.layout-cover { --smoke-own-cover: 1; padding: var(--ar-layout-cover-pad, 0); --smoke-tone: var(--ar-layout-cover-tone, light); color: var(--ar-layout-cover-titleColor, inherit); }
.layout-cover > .ar-zone-badge { order: -1; color: #c0ffee; }
.layout-split .ar-zone-caption { order: 1; }
/** not read */
`,
      'bad name.css': '.x { --smoke-bad: 1; }\n',
      'plain.css': ':root { --smoke-plain: 1; }\n',
    }
    try {
      for (const [f, text] of Object.entries(added)) await writeFile(join(project, 'src', 'layouts', f), text)
      const { code, out, err } = await exec(process.execPath, [viteBin, 'build'], project)
      const said = out + err
      css = await builtCss()
      typed = await typedLayouts()
      const named = [...own, 'cover', 'plain'].sort().join(', ') // not "bad name": no slide can name it
      const what = 'vite build with src/layouts/cover.css, "bad name.css" and plain.css'
      if (code !== 0) fail(`${what}: exited with ${code}`)
      else if (typed !== named) fail(`${what}: src/arao-layouts.d.ts lists ${typed ?? 'nothing'}, not ${named}`)
      else if (!/\[arao\] layout "cover" of src\/layouts\/cover\.css replaces the library's one/.test(said)) fail(`${what}: nothing says the project's cover replaces the library's`)
      else if (!/\[arao\] src\/layouts\/bad name\.css: "bad name" is no layout's name/.test(said)) fail(`${what}: no warning about "bad name"`)
      else if (!/\[arao\] src\/layouts\/plain\.css: it names no \.layout-plain/.test(said)) fail(`${what}: no warning about plain.css`)
      else if (!/\[arao\] src\/layouts\/cover\.css: --ar-layout-cover-titleColor is no attribute of Slide\(layout="cover"\): "titleColor" is not written in lower case, kebab-case/.test(said)) fail(`${what}: no warning that --ar-layout-cover-titleColor is no attribute`)
      else if (said.match(/--ar-layout-cover-titleColor is no attribute/g).length !== 1) fail(`${what}: the warning about --ar-layout-cover-titleColor is given ${said.match(/--ar-layout-cover-titleColor is no attribute/g).length} times, not once`)
      else if ((typed = await typedParams('cover')) !== "layoutPad, layoutTone ('light' | 'dark')") fail(`${what}: src/arao-layouts.d.ts types cover's parameters as ${typed ?? 'nothing'}, not layoutPad and layoutTone, 'light' | 'dark' (the project's, which replace the library's; tone's values its doc block's {light|dark})`)
      else if ((typed = await typedZones('cover')) !== 'aside, badge') fail(`${what}: src/arao-layouts.d.ts types cover's zones as ${typed ?? 'nothing'}, not aside, badge (its @zone, then what its CSS styles)`)
      else if (!typedEntry(await typedInterface('ProjectLayouts'), 'cover')?.includes(COVER_DOC[0])) fail(`${what}: src/arao-layouts.d.ts does not carry cover's doc ("${COVER_DOC[0]}")`)
      else if (said.match(/\[arao\] src\/layouts\/cover\.css: line \d+, color: #c0ffee is a literal colour/g)?.length !== 1) fail(`${what}: the warning that cover.css writes a literal colour (#c0ffee) is given ${said.match(/#c0ffee is a literal colour/g)?.length ?? 0} times, not once`)
      else if (said.match(/\[arao\] src\/layouts\/cover\.css: @param nope names no token of the layout/g)?.length !== 1) fail(`${what}: the warning that cover.css's @param nope names no token is given ${said.match(/@param nope names no token/g)?.length ?? 0} times, not once`)
      else if (!['--smoke-own-cover', '--smoke-bad', '--smoke-plain'].every((t) => css.includes(t))) fail(`${what}: the project's files are not all in the build`)
      else if (css.includes('--_ar-layout-cover-bar-color')) fail(`${what}: the library's cover.css is in the build`)
      else console.log('  layouts: a project cover replaces the library\'s, saying so, its parameters too (one typed as its values), its zones and its doc typed; a token not in kebab-case, a @param naming no token and a literal colour warn once; a file with a bad name, and one naming no layout, warn and load; the valid names are typed')

      // arao layouts, with those files: every layout the project has, each with its doc. As JSON
      // (the config printing a line as it loads: on stderr, the JSON alone on stdout), with the
      // araojs version: default, the library's (but cover, which the project's replaces), every
      // file of the project's folder ("bad name" too, which no slide can name); the library's
      // documented in full, the playground's epigraph with its doc block, the project's cover as its
      // doc block says, plain with none and its problem
      log(`${BIN} layouts --json`)
      const viteConfig = join(project, 'vite.config.js')
      const config = await readFile(viteConfig, 'utf8')
      const HELLO = 'smoke: the config says hello as it loads'
      let json
      try {
        await writeFile(viteConfig, `console.log(${JSON.stringify(HELLO)})\n${config}`)
        json = await exec('npx', ['--no-install', BIN, 'layouts', '--json'], project)
      } finally {
        await writeFile(viteConfig, config)
      }
      let printed = null
      try {
        printed = JSON.parse(json.out)
      } catch (e) {
        fail(`${BIN} layouts --json: stdout is no JSON (${e.message}), exit ${json.code}`)
      }
      const got = printed?.layouts
      if (got) {
        const wanted = ['default', ...library.filter((n) => n !== 'cover').sort(), ...[...named.split(', '), 'bad name'].sort()]
        const by = Object.fromEntries(got.map((l) => [l.name, l]))
        const fromLibrary = got.filter((l) => l.source === 'library')
        const names = (list) => list.map((x) => x.name).join(', ')
        const complaints = []
        if (json.code !== 0) complaints.push(`exits with ${json.code}`)
        if (!json.err.includes(HELLO)) complaints.push('what the config printed is not on stderr')
        if (printed.version !== lib.version) complaints.push(`its version is ${printed.version}, not ${lib.version}`)
        if (names(got) !== wanted.join(', ')) complaints.push(`lists ${names(got)}, not ${wanted.join(', ')}`)
        if (by['bad name']?.validName !== false || !by['bad name'].problems.some((p) => /"bad name" is no layout's name/.test(p))) complaints.push('"bad name" is not listed as a file no slide can name, saying so')
        if (got.some((l) => l.name !== 'bad name' && !l.validName)) complaints.push('a layout with a valid name is listed as having none')
        if (by.default?.source !== 'engine' || by.default.file !== null) complaints.push('default is not the engine\'s, with no file')
        for (const l of fromLibrary) {
          // its example a slide of it: Slide(layout="<name>"), or of the kind that gives it (cover, section)
          if (!l.documented || !l.summary || ![`Slide(layout="${l.name}"`, `Slide(kind="${l.name}"`].some((s) => l.example.startsWith(s))) complaints.push(`the library's ${l.name} has no summary or no example of itself`)
          // full has none: it only takes the whole canvas
          if ((l.name !== 'full' && !l.params.length) || l.params.some((p) => !p.description || !p.name.startsWith('layout-') || p.token !== `--ar-layout-${l.name}-${p.name.slice('layout-'.length)}` || !Array.isArray(p.values))) complaints.push(`the library's ${l.name}: its parameters are not each described, named layout-<thing>, with their token and their values`)
        }
        if (names(by.split?.params ?? []) !== 'layout-columns, layout-divider, layout-gap') complaints.push(`split's parameters are ${names(by.split?.params ?? [])}, not layout-columns, layout-divider, layout-gap`)
        if (by.full?.source !== 'library' || (by.full?.params ?? []).length) complaints.push('full is not the library\'s, with no parameter')
        if (names(by['image-right']?.zones ?? []) !== 'image' || !by['image-right'].zones[0].description) complaints.push(`image-right's zones are ${names(by['image-right']?.zones ?? [])}, not image, described`)
        if ((by.split?.zones ?? []).length) complaints.push(`split's zones are ${names(by.split.zones)}, not none (its sides are its body's children)`)
        const q = by.epigraph
        if (!q?.documented || q.source !== 'project' || q.file !== 'src/layouts/epigraph.css' || q.replaces || !q.summary || !q.example.includes('Slide(layout="epigraph"')) complaints.push('the playground\'s epigraph is not the project\'s src/layouts/epigraph.css, with its summary and example')
        else if (names(q.params) !== 'layout-mark-color, layout-size' || q.params.some((p) => !p.description)) complaints.push(`epigraph's parameters are ${names(q.params)}, not layout-mark-color, layout-size, each described`)
        const c = by.cover
        if (c?.source !== 'project' || !c.replaces || c.file !== 'src/layouts/cover.css') complaints.push('cover is not the project\'s src/layouts/cover.css, replacing the library\'s')
        else {
          if (c.summary !== COVER_DOC[0] || c.example !== COVER_DOC[1]) complaints.push(`cover's summary and example are ${JSON.stringify([c.summary, c.example])}, not its doc block's`)
          if (JSON.stringify(c.zones) !== JSON.stringify([{ name: 'aside', description: COVER_DOC[2] }, { name: 'badge', description: '' }])) complaints.push(`cover's zones are ${JSON.stringify(c.zones)}, not aside (described) and badge`)
          if (JSON.stringify(c.params) !== JSON.stringify([{ name: 'layout-pad', token: '--ar-layout-cover-pad', description: COVER_DOC[3], values: [] }, { name: 'layout-tone', token: '--ar-layout-cover-tone', description: COVER_DOC[4], values: ['light', 'dark'] }])) complaints.push(`cover's parameters are ${JSON.stringify(c.params)}, not layout-pad and layout-tone (light or dark), described`)
          if (![/@param nope names no token/, /--ar-layout-cover-titleColor is no attribute/, /the \/\*\* comment at line \d+ is not its doc block/, /^line \d+, color: #c0ffee is a literal colour; /].every((re) => c.problems.some((p) => re.test(p)))) complaints.push(`cover's problems are ${JSON.stringify(c.problems)}: not its @param nope, its title token, its /** comment after its code and its literal colour`)
        }
        if (by.plain?.documented !== false || !by.plain.problems.some((p) => /names no \.layout-plain/.test(p))) complaints.push('plain is not listed with no doc block and its problem (it names no .layout-plain)')
        // the utility classes, from the package's own stylesheet (src/styles/utilities.css, which
        // it must ship): by group, each group with its summary, its example and its classes, each
        // described, no name twice in a group; no flat list beside them
        const groups = printed.classGroups ?? []
        const classes = groups.flatMap((g) => g.classes ?? [])
        const missing = UTILITY_CLASSES.filter((c) => !classes.some((x) => x.name === c))
        if (missing.length) complaints.push(`its classes lack ${missing.join(', ')} (it lists ${classes.map((c) => c.name).join(', ') || 'none'})`)
        if (classes.some((c) => !c.description)) complaints.push('a class is not described')
        if (!groups.length || groups.some((g) => !g.summary || !g.example || !g.classes?.length)) complaints.push('a group of classes has no summary, no example or no class')
        if (groups.some((g) => new Set(g.classes.map((c) => c.name)).size !== g.classes.length)) complaints.push('a group lists a class twice')
        if ('classes' in printed) complaints.push('it has a flat classes list beside classGroups')
        for (const x of complaints) fail(`${BIN} layouts --json: ${x}`)
        if (!complaints.length) console.log(`  ${BIN} layouts --json: version ${printed.version}; ${names(got)}; each library layout described, the project's epigraph and cover as their doc blocks say (cover replacing the library's, its literal colour a problem; after a licence header; its zones its own; its example with an @ line), plain and "bad name" with their problems; the config's own output on stderr; ${classes.length} utility classes in ${groups.length} groups, each described`)
      }
      // and for a person: a block per layout, saying where it comes from
      log(`${BIN} layouts`)
      const text = await exec('npx', ['--no-install', BIN, 'layouts'], project)
      const lines = [
        'cover (project, src/layouts/cover.css, replaces the library\'s)', `  ${COVER_DOC[0]}`, '    #aside  a note beside the title',
        'epigraph (project, src/layouts/epigraph.css)', 'image-right (library)', '    #image ', 'default (the engine\'s: a Slide without a layout)',
        'plain (project, src/layouts/plain.css)', '  No doc block', '  Problems:', '  Example:',
        'bad name (project, src/layouts/bad name.css, no slide can name it)',
        'Utility classes: ', 'Placement: ', '    cols-2 ', '    highlight ', 'Size: ', '    scale-80 ',
      ]
      const absent = lines.filter((l) => !text.out.includes(l))
      if (text.code !== 0 || absent.length) fail(`${BIN} layouts: exit ${text.code}${absent.length ? `; no line with ${absent.map((l) => JSON.stringify(l)).join(', ')}` : ''}`)
      else console.log(`  ${BIN} layouts: a block per layout, where it comes from, its doc, zones, parameters and problems`)
    } finally {
      for (const f of Object.keys(added)) await rm(join(project, 'src', 'layouts', f), { force: true })
    }
    await run(process.execPath, [viteBin, 'build'], project) // the project's own build back in dist/
    if ((typed = await typedLayouts()) !== own.join(', ')) fail(`vite build with the added layouts gone: src/arao-layouts.d.ts lists ${typed ?? 'nothing'}, not ${own.join(', ')}`)
  }

  // a shortcuts file the build turns down (vite/shortcuts.js, checked when Vite starts): a reserved
  // key, a value that is no command, two spellings of one key; each stops vite build naming the file
  {
    const file = join(project, 'src', 'shortcuts.ts')
    const cases = [
      { map: "{ Escape: 'next' }", says: /\[arao\] src\/shortcuts\.ts: "Escape" is reserved/ },
      { map: "{ z: 'nope' }", says: /\[arao\] src\/shortcuts\.ts: "z" → "nope" is no command/ },
      { map: "{ Space: 'next', ' ': 'prev' }", says: /\[arao\] src\/shortcuts\.ts: "Space" and " " are the same key/ },
    ]
    try {
      for (const c of cases) {
        await writeFile(file, `export default ${c.map}\n`)
        const { code, out, err } = await exec(process.execPath, [viteBin, 'build'], project)
        if (code === 0) fail(`vite build with shortcuts ${c.map}: passed`)
        else if (!c.says.test(out + err)) fail(`vite build with shortcuts ${c.map}: nothing matching ${c.says}`)
        else console.log(`  shortcuts ${c.map}: the build stops, naming the file`)
      }
    } finally {
      await writeFile(file, SHORTCUTS)
    }
    await run(process.execPath, [viteBin, 'build'], project)
  }

  browser = await chromium.launch({ executablePath: process.env.ARAO_CHROMIUM || undefined })
  // every page in English (the engine's UI text follows the browser's language, i18n/i18n.ts),
  // whatever the machine's, unless a context asks for another locale (5d)
  const newContext = browser.newContext.bind(browser)
  browser.newContext = (options = {}) => newContext({ locale: 'en-US', ...options })
  browser.newPage = async (options = {}) => {
    const context = await browser.newContext(options)
    const page = await context.newPage()
    page.on('close', () => context.close().catch(() => {}))
    return page
  }

  // starts the dev server or vite preview; resolves to the site's URL (at the base, if the config
  // has one: sub, 'sub/') once it answers
  async function serve(mode, sub = '') {
    const port = await freePort()
    const args = mode === 'dev' ? [] : ['preview']
    server = spawn(process.execPath, [viteBin, ...args, '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { cwd: project, stdio: ['ignore', 'ignore', 'inherit'] })
    const url = `http://127.0.0.1:${port}/${sub}`
    for (let i = 0; i < 300; i++) {
      if (server.exitCode != null) throw new Error(`vite ${mode} exited with ${server.exitCode}`)
      if (await fetch(url).then((r) => r.ok, () => false)) return url
      await pause(100)
    }
    throw new Error(`vite ${mode} did not answer at ${url}`)
  }

  async function stop() {
    if (!server || server.exitCode != null) return
    const gone = new Promise((r) => server.once('exit', r))
    server.kill()
    await gone
  }

  // opens a deck and walks it to its end; reports what it saw, and keeps its counts in walked
  const walked = {} // deck → { slides, steps, each }, the last walk's (each: every slide's steps, in order)
  async function walk(base, deck, mode, query = '') {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
    const page = await context.newPage()
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    try {
      await page.goto(new URL(encodeURIComponent(deck) + query, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 }).catch(() => {})
      const slides = await page.locator('.ar-slide').count()
      if (!slides) complaints.push('no .ar-slide in the page')
      // the hash is #/<slide>/<step>; the walk ends when ArrowRight no longer changes it
      const steps = {}
      const hash = () => page.evaluate(() => location.hash)
      const note = (h) => {
        const [, i, s] = h.match(/^#\/(\d+)\/(\d+)/) || []
        if (i) steps[i] = Math.max(steps[i] ?? 0, Number(s))
      }
      // a deck opened without a hash is at its first slide, first step, and writes no hash until it moves
      await pause(300)
      let at = await hash()
      note(/^#\/\d+\/\d+/.test(at) ? at : '#/1/1')
      for (let presses = 0; presses < 2000; presses++) {
        await page.keyboard.press('ArrowRight')
        const next = await page.waitForFunction((was) => location.hash !== was, at, { timeout: 1500, polling: 25 })
          .then(hash, () => null)
        if (!next) break
        note((at = next))
      }
      const per = Object.entries(steps).map(([i, s]) => `${i}:${s}`).join(' ')
      console.log(`  ${mode} /${deck}${query}: ${slides} slides, ended at ${at}; steps per slide ${per}`)
      if (slides && Object.keys(steps).length !== slides)
        complaints.push(`the walk visited ${Object.keys(steps).length} slides of ${slides}`)
      if (!query) walked[deck] = { slides, steps: Object.values(steps).reduce((a, b) => a + b, 0), each: Object.keys(steps).sort((a, b) => a - b).map((k) => steps[k]) }
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`${mode} /${deck}${query}: ${c}`)
  }

  // the deck selector: / lists every deck, a card each with its cover drawn in it (the page's URL
  // left as it was), and each link opens its deck; on /?<query> each link keeps the query (not the
  // hash) and the covers are still covers; an unknown path shows the list too, with a warning
  // naming it (the only console message expected here).
  // base is the site's URL: / or a sub-path, which every path here is under.
  async function selector(base, mode) {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
    const page = await context.newPage()
    const complaints = []
    let expected = null // the one warning the page may give
    page.on('console', (m) => {
      if (!['warning', 'error'].includes(m.type())) return
      if (expected && m.type() === 'warning' && m.text().includes(expected)) return void (expected = null)
      complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    // each card's link and title as the list first renders them, before the first paint: a cover
    // is drawn later, once its card is seen and its deck loaded (covers counts any that were)
    await context.addInitScript(() => {
      new MutationObserver((_, watch) => {
        const cards = [...document.querySelectorAll('.ar-decks-card')]
        if (!cards.length) return
        watch.disconnect()
        window.__firstRender = {
          covers: document.querySelectorAll('.ar-thumb').length,
          cards: cards.map((c) => [c.querySelector('a')?.getAttribute('href'), c.querySelector('.ar-decks-title')?.textContent.trim() ?? null]),
        }
      }).observe(document, { childList: true, subtree: true })
    })
    const site = new URL(base).pathname
    const links = page.locator('.ar-decks a.ar-decks-link')
    const listed = async (where, query = '') => {
      await links.first().waitFor({ timeout: 30_000 }).catch(() => {})
      const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))
      const want = decks.map((d) => `${site}${encodeURIComponent(d.toLowerCase())}${query}`).sort()
      if (JSON.stringify([...hrefs].sort()) !== JSON.stringify(want))
        complaints.push(`${where}: the list links to ${hrefs.join(', ') || 'nothing'}, not to ${want.join(', ')}`)
      return hrefs
    }
    // every card has its deck's cover drawn in it; its title, the file name in words (TITLES), is
    // there from the list's first render and stays (no title changes under the reader); the second
    // and the long deck's cards show their cover's heading under it; each path shown is its
    // link's, decoded; every card is as tall as the others, its title, cover heading and path on
    // one line each, the long deck's cut; and the page is where it was
    const card = (href) => decks.find((d) => href?.split('?')[0] === `${site}${encodeURIComponent(d.toLowerCase())}`)
    const named = (cards) => cards.map(([, title]) => JSON.stringify(title)).join(', ')
    const covers = async (where) => {
      const was = await page.evaluate(() => location.href)
      const first = await page.evaluate(() => window.__firstRender ?? null)
      if (!first) complaints.push(`${where}: no card in the list's first render`)
      else {
        if (first.covers) complaints.push(`${where}: ${first.covers} covers drawn in the list's first render: its titles were not read before the covers`)
        if (first.cards.length !== decks.length) complaints.push(`${where}: ${first.cards.length} cards in the list's first render, not ${decks.length}`)
        for (const [href, title] of first.cards) {
          const want = TITLES[card(href)]
          if (want == null) complaints.push(`${where}: no title written down for the card of ${href} (TITLES)`)
          else if (title !== want) complaints.push(`${where}: the card of ${href} is titled ${JSON.stringify(title)} in the list's first render, not ${JSON.stringify(want)} (its file name in words)`)
        }
      }
      // a cover is drawn once its card comes near the screen (DeckCover.vue): every card brought
      // into view in turn, as a reader scrolls the list (more decks than a screen holds), then the
      // page back at its top
      await page.evaluate(async () => {
        for (const c of document.querySelectorAll('.ar-decks-card')) {
          c.scrollIntoView({ block: 'center' })
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        }
        window.scrollTo(0, 0)
      })
      const drawn = await page.waitForFunction((n) => {
        const cards = [...document.querySelectorAll('.ar-decks-card')]
        return cards.length === n && cards.every((c) => c.querySelector('.ar-thumb .ar-slide'))
      }, decks.length, { timeout: 30_000 }).then(() => true, () => false)
      if (!drawn) complaints.push(`${where}: not every card has its cover drawn in it (.ar-thumb .ar-slide)`)
      const headings = [MARK, LONG_HEADING, LATE_HEADING]
      const titled = await page.waitForFunction((want) => {
        const shown = [...document.querySelectorAll('.ar-decks-sub')].map((t) => t.textContent.trim())
        return want.every((w) => shown.includes(w))
      }, headings, { timeout: 10_000 }).then(() => true, () => false)
      if (!titled) complaints.push(`${where}: not every cover heading of ${headings.map((h) => `"${h}"`).join(', ')} shows under its card's title (${(await page.locator('.ar-decks-sub').allTextContents()).join(', ')})`)
      // the ninth deck's card draws its slide of kind cover (its second), not its first slide
      const late = await page.evaluate((path) => {
        const c = [...document.querySelectorAll('.ar-decks-card')].find((c) => c.querySelector('a')?.getAttribute('href')?.split('?')[0] === path)
        const slides = [...(c?.querySelectorAll('.ar-thumb .ar-slide') ?? [])]
        return slides.map((s, i) => `${i + 1}${s.querySelector(':scope > .ar-slide-bg') ? ' drawn' : ''}${s.style.display === 'none' ? ' hidden' : ''}`).join(', ')
      }, `${site}${basename(LATE[0], '.vue').toLowerCase()}`)
      if (late !== '1 hidden, 2 drawn') complaints.push(`${where}: the card of ${basename(LATE[0], '.vue')} draws its slides as "${late}", not "1 hidden, 2 drawn" (its cover, the second slide)`)
      const lateMounts = await page.evaluate(() => window.smokeLateMounts ?? 0)
      if (lateMounts) complaints.push(`${where}: the card of ${basename(LATE[0], '.vue')} mounted what is in its first slide (${lateMounts} times), which it never draws`)
      const now = await page.locator('.ar-decks-card').evaluateAll((cs) => cs.map((c) => [c.querySelector('a')?.getAttribute('href'), c.querySelector('.ar-decks-title')?.textContent.trim() ?? null]))
      if (first && JSON.stringify(now) !== JSON.stringify(first.cards)) complaints.push(`${where}: the titles changed once the covers were drawn, from ${named(first.cards)} to ${named(now)}`)
      const long = `${site}${encodeURIComponent(basename(LONG[0], '.vue').toLowerCase())}`
      const shape = await page.evaluate((long) => {
        const cards = [...document.querySelectorAll('.ar-decks-card')]
        const tenth = (n) => Math.round(n * 10) / 10
        const heights = cards.map((c) => tenth(c.getBoundingClientRect().height))
        // what each card's content takes, its top to its path's line: the grid stretches the cards
        // of a row to its tallest, so a taller one shows here even with no other row to differ from
        const inner = cards.map((c) => tenth(c.querySelector('.ar-decks-foot').getBoundingClientRect().bottom - c.getBoundingClientRect().top))
        const paths = cards.map((c) => [c.querySelector('.ar-decks-path').textContent.trim(), decodeURIComponent(c.querySelector('a').getAttribute('href').split('?')[0])])
        // the lines a text is laid out on: the distinct tops of its boxes (cut or not, there they all are)
        const lines = (el) => {
          const r = document.createRange()
          r.selectNodeContents(el)
          return new Set([...r.getClientRects()].filter((b) => b.width && b.height).map((b) => Math.round(b.top))).size
        }
        const parts = ['.ar-decks-title', '.ar-decks-sub', '.ar-decks-path']
        const wrapped = cards.flatMap((c) => parts.map((p) => [c.querySelector('a').getAttribute('href'), p, c.querySelector(p)])
          .filter(([, , el]) => el && lines(el) > 1).map(([href, p, el]) => `${p} of ${href} (${lines(el)} lines)`))
        const longCard = cards.find((c) => c.querySelector('a').getAttribute('href').split('?')[0] === long)
        const whole = longCard && parts.filter((p) => {
          const el = longCard.querySelector(p)
          return !el || el.scrollWidth <= el.clientWidth
        })
        return { heights, inner, wrong: paths.filter(([shown, link]) => shown !== link), wrapped, whole }
      }, long)
      // (a pixel apart at most: the grid's columns round their widths, and so their covers' heights)
      if (Math.max(...shape.heights) - Math.min(...shape.heights) > 1) complaints.push(`${where}: the cards are not as tall as each other (${shape.heights.join(', ')} px)`)
      if (Math.max(...shape.inner) - Math.min(...shape.inner) > 1) complaints.push(`${where}: the cards' contents are not as tall as each other (${shape.inner.join(', ')} px): a gap inside the shorter ones of a row`)
      if (shape.wrapped.length) complaints.push(`${where}: text on more than its one line: ${shape.wrapped.join(', ')}`)
      if (!shape.whole) complaints.push(`${where}: no card links to ${long}, the long deck`)
      else if (shape.whole.length) complaints.push(`${where}: the long deck's card shows ${shape.whole.join(', ')} whole, not cut on its one line`)
      for (const [shown, link] of shape.wrong) complaints.push(`${where}: a card shows the path ${shown}, its link goes to ${link}`)
      if (await page.locator('.ar-decks :is(.ar-presenter, .ar-controls, .ar-export)').count()) complaints.push(`${where}: a cover is drawn as something else than a thumbnail`)
      // each cover wears its deck's first theme (COVER_THEMES, else meridian), on its canvas too
      const worn = await page.locator('.ar-decks-card').evaluateAll((cs) => cs.map((c) => [c.querySelector('a')?.getAttribute('href'),
        c.querySelector('.ar-thumb')?.dataset.theme ?? null, c.querySelector('.ar-thumb .ar-canvas') && getComputedStyle(c.querySelector('.ar-thumb .ar-canvas')).backgroundColor]))
      for (const [href, theme, bg] of worn) {
        const [want, wantBg] = COVER_THEMES[card(href)] ?? ['meridian', null]
        if (theme !== want || (wantBg && bg !== wantBg)) complaints.push(`${where}: the cover of ${href} wears "${theme}" (background ${bg}), not ${want}${wantBg ? ` (${wantBg})` : ''}`)
      }
      await pause(300)
      const is = await page.evaluate(() => location.href)
      if (is !== was) complaints.push(`${where}: the covers moved the page from ${was} to ${is}`)
      return drawn
    }
    // follows a link of the list; the deck must open at its path and query
    const opens = async (href, how) => {
      await page.waitForURL((u) => u.pathname + u.search === href, { timeout: 30_000 }).catch(() => {})
      const slides = await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 }).then(() => true, () => false)
      const at = await page.evaluate(() => location.pathname + location.search)
      if (at !== href || !slides) complaints.push(`${how} ${href}: landed on ${at}${slides ? '' : ', with no slides'}`)
    }
    try {
      await page.goto(base)
      const hrefs = await listed(site)
      const drawn = await covers(site)
      console.log(`  ${mode} ${site}: ${hrefs.length} decks listed (${hrefs.join(' ')})${drawn ? ', every cover drawn' : ''}`)
      for (const [i, href] of hrefs.entries()) {
        if (i) await page.goto(base)
        await links.first().waitFor({ timeout: 30_000 }).catch(() => {})
        if (i === 0) {
          // the keyboard alone: Tab reaches the first link, Enter follows it
          await page.keyboard.press('Tab')
          const focused = await page.evaluate(() => document.activeElement?.getAttribute('href'))
          if (focused !== href) complaints.push(`Tab focuses ${focused ?? 'nothing'}, not the first link (${href})`)
          await page.keyboard.press('Enter')
          await opens(href, 'Enter on')
        } else {
          await page.locator(`.ar-decks a[href="${href}"]`).click()
          await opens(href, 'a click on')
        }
      }
      // the links keep the query, not the hash; the covers stay covers
      const query = `theme=${THEME}&presenter`
      await page.goto(new URL(`?${query}#/2/1`, base).href)
      await listed(`${site}?${query}#/2/1`, `?${query}`)
      await covers(`${site}?${query}#/2/1`)
      // a name that is no deck: the list, with a notice and a warning
      for (const [path, name] of [['no-such-deck', 'no-such-deck']]) {
        expected = `"${name}"`
        await page.goto(new URL(path, base).href)
        await listed(`${site}${path}`)
        const notice = (await page.locator('.ar-decks [role="alert"]').textContent({ timeout: 5_000 }).catch(() => null)) ?? ''
        if (!notice.includes(name)) complaints.push(`${site}${path}: no notice naming it above the list`)
        const at = await page.evaluate(() => location.pathname)
        if (at !== site + name) complaints.push(`${site}${path}: at ${at}, not ${site + name}`)
        await pause(300)
        if (expected) complaints.push(`${site}${path}: no console warning naming it`)
        expected = null
      }
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`${mode} selector: ${c}`)
  }

  // useDeck()'s face, on the second deck (window.__faces): its slides, each with its place, its
  // layout and its kind (the cover's kind cover, its layout its kind's; the other none, default);
  // every write through it is refused
  // (Vue's own warnings about them are expected; any other warning, error or page error fails),
  // setTheme of a name the deck has not gives one [arao] warning and changes nothing, and the
  // preview's functions do nothing (no move, no theme, no fullscreen, no window)
  async function face(base) {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
    const page = await context.newPage()
    const complaints = []
    const arao = []
    page.on('console', (m) => {
      if (!['warning', 'error'].includes(m.type())) return
      if (m.type() === 'warning' && m.text().startsWith('[arao]')) arao.push(m.text())
      else if (!/failed: (target|computed value) is readonly/.test(m.text())) complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    context.on('page', () => complaints.push('the preview opened a window'))
    const open = async (query) => {
      await page.goto(new URL(`${second}${query}`, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(300)
    }
    try {
      await open('')
      const audience = await page.evaluate(() => {
        const d = window.__faces[0]
        const read = () => JSON.stringify([d.theme.value, d.themes.value, d.timer.value, d.duration.value])
        const was = read()
        const writes = [() => (d.go = null), () => d.themes.value.push('x'), () => (d.timer.value.state = 'x'), () => (d.theme.value = 'x'), () => (d.duration.value = 1)]
        for (const write of writes) try { write() } catch {}
        d.setTheme('no-such-theme')
        const slides = d.slides.value.map((s) => `${s.index} ${s.layout} ${s.kind}`).join(', ')
        return { frozen: Object.isFrozen(d), go: typeof d.go, same: was === read(), slides }
      })
      if (audience.slides !== '0 cover cover, 1 default null') complaints.push(`its slides are ${audience.slides}, not "0 cover cover, 1 default null" (place, layout, kind)`)
      if (!audience.frozen || audience.go !== 'function') complaints.push('the face is not frozen')
      if (!audience.same) complaints.push('a write through the face changed the deck')
      if (arao.length !== 1 || !arao[0].includes('no-such-theme')) complaints.push(`setTheme of an unknown name: ${arao.length} [arao] warnings, not 1`)
      await open('?presenter')
      const preview = await page.evaluate(() => {
        const d = window.__faces.find((f) => f.role === 'preview')
        const was = location.href + d.theme.value
        d.go(1), d.next(), d.setTheme(d.themes.value[1]), d.toggleFullscreen(), d.openPresenter()
        return { frozen: Object.isFrozen(d), same: was === location.href + d.theme.value && !document.fullscreenElement }
      })
      await pause(300)
      if (!preview.frozen) complaints.push(`the preview's face is not frozen`)
      if (!preview.same) complaints.push(`a function of the preview's face acted`)
      console.log(`  dev useDeck() face: ${complaints.length ? 'problems below' : 'its slides with their layout and kind; frozen, read-only, inert in the preview'}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev useDeck() face: ${c}`)
  }

  // Background and steps, on the playground's slide "A background": its picture shows from step 1,
  // its tint (Background.tint(v-step="2")) from step 2, its wash (inside a div(v-step="3")) from
  // step 3, in the slide's background layer, stacked in that order; the slide counts the three
  // steps; no warning (a directive on a component whose root is no element warns)
  async function backgrounds(base) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    try {
      await page.goto(new URL('playground#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      const n = await page.evaluate(() => [...document.querySelectorAll('.ar-slide')].findIndex((s) => s.querySelector('h2')?.textContent.trim() === 'A background') + 1)
      if (!n) complaints.push('no slide "A background" in the playground')
      else {
        const layers = async (step) => {
          await page.goto(new URL(`playground#/${n}/${step}`, base).href)
          await page.waitForFunction((h) => location.hash === h, `#/${n}/${step}`, { timeout: 5_000 }).catch(() => {})
          await pause(300)
          // slide n itself (the one before it may still be fading out), its layers bottom to top:
          // by their stacking order (z-index; they mount in no set order in the layer)
          return page.evaluate((i) => {
            const slide = document.querySelectorAll('.ar-slide')[i]
            const layers = [...(slide?.querySelectorAll('.ar-slide-bg > .ar-background') ?? [])]
              .sort((a, b) => Number(getComputedStyle(a).zIndex) - Number(getComputedStyle(b).zIndex))
            return {
              hash: location.hash,
              layers: layers.map((b) => `${b.querySelector('img') ? 'picture' : b.classList.contains('tint') ? 'tint' : b.classList.contains('wash') ? 'wash' : '?'}${b.classList.contains('ar-step-hidden') ? ':hidden' : ''}`).join(' '),
            }
          }, n - 1)
        }
        // each step: the layers in order, hidden ones marked; reaching #/n/3 also says the slide
        // has three steps (a hash past its last step is clamped to it)
        const want = { 1: 'picture tint:hidden wash:hidden', 2: 'picture tint wash:hidden', 3: 'picture tint wash' }
        for (const [step, expected] of Object.entries(want)) {
          const got = await layers(step)
          if (got.hash !== `#/${n}/${step}`) complaints.push(`#/${n}/${step} opened ${got.hash}: the slide does not count step ${step}`)
          else if (got.layers !== expected) complaints.push(`step ${step}: background layers "${got.layers}", not "${expected}"`)
        }
      }
      console.log(`  dev Background steps: ${complaints.length ? 'problems below' : 'on it and around it, in the background layer, three steps counted'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`dev Background steps: ${c}`)
  }

  // The deck's background and the tint, on the playground's deck Backgrounds (src/decks/
  // Backgrounds.vue): a Background written in its Deck, outside every slide, is drawn in the
  // background layer of every slide that holds none of its own (the cover, the second slide and
  // the last but one), and of no other: each slide with one of its own (a flat tint, gradients
  // from a side and a corner, a colour over a blurred picture, a tint alone, a picture with no
  // tint) shows that one alone (DECK_BACKGROUNDS: what each slide's layer draws, bottom to top: its
  // picture, cies or shapes, or content; then its tint, from where, at what opacity). So in the
  // audience view, the presenter view (its slide and its preview), the deck's cover in the list
  // (its other slides draw nothing there) and the export's book (a page per slide, the blurred
  // picture redrawn for the printer: drawn). Each tint is above its picture or content (after it,
  // in the same stacking context), never blurred (no filter on it nor on its Background), at its
  // own opacity (the Background's own opacity is its picture's: the last slide's .15 on its
  // picture, its Background whole), a gradient's stops where tint-reach and tint-soft put them
  // (the full tint to reach × (1 − soft), half of it halfway to reach, none at reach) and away
  // from its side; the theme's default background is drawn on none of them; and nothing warns
  // Every slide of a drawing in the page (scope: a stage, the export's book; list: the card of the
  // deck named card), in order: what its background layer draws, bottom to top, as
  // DECK_BACKGROUNDS and TINTS_DRAWN write it ('' for a slide that draws no layer: a thumbnail's
  // slides but the cover), and its problems. Each Background drawn: its data-smoke-tint, or its
  // picture (cies, shapes; drawn: redrawn by the export, a blob:) or content (empty: none), then
  // hidden while a step hides it, then its tint (DECK_BACKGROUNDS). Its colour: bg or accent when it
  // is the theme's slide background or accent (read in the layer), else as computed
  const backgroundLayers = (page, scope, card = 'backgrounds') => page.evaluate(({ scope, card }) => {
    const root = scope === 'list'
      ? [...document.querySelectorAll('.ar-decks-card')].find((c) => new RegExp(`/${card}$`, 'i').test(c.querySelector('a')?.getAttribute('href') ?? ''))
      : document.querySelector(scope)
    const stops = (image) => [...image.matchAll(/(\d+(?:\.\d+)?)%/g)].map((m) => Number(m[1]))
    return [...(root?.querySelectorAll('.ar-slide') ?? [])].map((s) => {
      const layer = s.querySelector(':scope > .ar-slide-bg')
      if (!layer) return { drawn: '', problems: [] }
      const problems = []
      const theme = layer.querySelector(':scope > .ar-slide-bg-theme')
      if (theme && getComputedStyle(theme).display !== 'none') problems.push("the theme's default background is drawn")
      const probe = layer.appendChild(document.createElement('i'))
      const named = Object.fromEntries(['bg', 'accent'].map((t) => {
        probe.style.color = `var(--ar-${t}-color)`
        return [getComputedStyle(probe).color, t]
      }))
      probe.remove()
      const drawn = [...layer.querySelectorAll(':scope > .ar-background')]
        .sort((a, b) => Number(getComputedStyle(a).zIndex) - Number(getComputedStyle(b).zIndex))
        .map((b) => {
          const content = b.querySelector(':scope > .ar-background-content')
          const tint = b.querySelector(':scope > .ar-background-tint')
          const img = content?.querySelector('img')
          const src = img ? decodeURIComponent(img.getAttribute('src') ?? '') : ''
          const picture = b.dataset.smokeTint ?? (!img ? (content?.childElementCount ? 'content' : 'empty') : /^blob:/.test(src) ? 'drawn' : /cies|1b2a3a/i.test(src) ? 'cies' : /shapes|e63946/i.test(src) ? 'shapes' : `? ${src.slice(0, 40)}`)
          const hidden = b.classList.contains('ar-step-hidden')
          if (!hidden && getComputedStyle(b).opacity !== '1') problems.push(`its Background's opacity is ${getComputedStyle(b).opacity}, not 1 (opacity is its picture's)`)
          if (img && content && picture === 'shapes' && getComputedStyle(content).opacity !== '0.15') problems.push(`its picture's opacity is ${getComputedStyle(content).opacity}, not .15`)
          const what = `${picture}${hidden ? ' hidden' : ''}`
          if (!tint) return what
          const cs = getComputedStyle(tint)
          if (tint.previousElementSibling !== content) problems.push('its tint is not right after its picture or content')
          if (cs.position !== 'absolute' || cs.zIndex !== 'auto' || getComputedStyle(content).zIndex !== 'auto') problems.push(`its tint is not stacked above its picture (${cs.position}, z-index ${cs.zIndex})`)
          if (cs.filter !== 'none' || getComputedStyle(b).filter !== 'none') problems.push(`its tint is blurred (${cs.filter}, its Background's ${getComputedStyle(b).filter})`)
          const image = cs.backgroundImage
          // a gradient: its direction (Chromium leaves out the default, to bottom) and its stops,
          // its colour the first stop's; flat, the tint's background colour
          const way = image === 'none' ? '' : ` ${/^linear-gradient\((to [a-z ]+),/.exec(image)?.[1] ?? 'to bottom'} ${stops(image).join(' ')}`
          const colour = image === 'none' ? cs.backgroundColor : /rgba?\([^)]*\)/.exec(image)?.[0] ?? '?'
          return `${what}+tint(${tint.dataset.arFrom ?? 'flat'}${way} ${Number(cs.opacity)} ${named[colour] ?? colour})`
        })
      return { drawn: drawn.join(' '), problems }
    })
  }, { scope, card })
  // what backgroundLayers read (got) against what each slide must draw (want), as complaints
  const compareLayers = (complaints, what, got, want) => {
    if (got.length !== want.length) return complaints.push(`${what}: ${got.length} slides, not ${want.length}`)
    got.forEach(({ drawn, problems }, i) => {
      if (drawn !== want[i]) complaints.push(`${what}, slide ${i + 1}: draws "${drawn}", not "${want[i]}"`)
      for (const p of problems) complaints.push(`${what}, slide ${i + 1}: ${p}`)
    })
  }

  async function deckBackgrounds(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const read = (scope) => backgroundLayers(page, scope)
    const check = (what, got, want) => compareLayers(complaints, what, got, want)
    const open = async (path, selector = '.ar-slide') => {
      await page.goto(new URL(path, base).href)
      await page.waitForSelector(selector, { state: 'attached', timeout: 60_000 })
      await pause(500)
    }
    try {
      await open('backgrounds#/1/1')
      check('audience', await read('.ar-viewport > .ar-stage'), DECK_BACKGROUNDS)
      await open('backgrounds?presenter#/2/1', '.ar-p-next .ar-slide')
      check('presenter view', await read('.ar-p-current .ar-stage'), DECK_BACKGROUNDS)
      check("presenter view's preview", await read('.ar-p-next .ar-stage'), DECK_BACKGROUNDS)
      await open('backgrounds?export', '.ar-export-done')
      check('export', await read('.ar-book'), DECK_BACKGROUNDS.map((d) => d.replace(/^cies(?=\+tint\(flat 0\.7 )/, 'drawn')))
      await page.goto(base)
      await page.waitForFunction(() => [...document.querySelectorAll('.ar-decks-card')].every((c) => c.querySelector('.ar-thumb .ar-slide')), null, { timeout: 30_000 }).catch(() => {})
      await pause(300)
      check("the list's cover", await read('list'), DECK_BACKGROUNDS.map((d, i) => (i ? '' : d)))
      console.log(`  ${mode} deck background: ${complaints.length ? 'problems below' : `on the ${DECK_BACKGROUNDS.filter((d) => d === DECK_BACKGROUNDS[0]).length} slides with none of their own, and theirs alone on the others, in audience, presenter (slide and preview), the list's cover and the export; each tint above its picture, unblurred, at its own opacity and colour, its gradient's stops where reach and soft put them`}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} deck background: ${c}`)
  }

  // Backgrounds where the playground's deck has none (header, 4k), on the deck TINTS, under the
  // dev server: what each slide draws (TINTS_DRAWN) once the deck has moved its keyed v-fors (each
  // Background drawn by then: none mounted again), in the audience view at the last slide's step
  // 2 (its Background shown), the presenter view at the first (its slide and its preview: hidden)
  // and the export's book (a page per step: hidden, then shown); and in the audience view, moved
  // back from the page: each stack in its order again
  async function tints(base) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const deck = basename(TINTS[0], '.vue').toLowerCase()
    const check = (what, got, want) => compareLayers(complaints, what, got, want)
    const shown = TINTS_DRAWN.at(-1).replace(' hidden', '')
    const open = async (path, selector = '.ar-slide') => {
      await page.goto(new URL(path, base).href)
      await page.waitForSelector(selector, { state: 'attached', timeout: 60_000 })
      await pause(500)
      const before = await page.evaluate(() => window.__tints?.before)
      if (!(before > 0)) complaints.push(`${path}: the deck moved its Backgrounds before any was drawn (${before})`)
    }
    try {
      await open(`${deck}#/6/2`)
      check('audience', await backgroundLayers(page, '.ar-viewport > .ar-stage'), [...TINTS_DRAWN.slice(0, -1), shown])
      await page.evaluate(() => Object.assign(window.__tints, { deck: ['a', 'b'], slide: ['x', 'y'] }))
      await pause(300)
      check('audience, moved back', (await backgroundLayers(page, '.ar-viewport > .ar-stage')).slice(0, 2), ['a b', 'x y'])
      await open(`${deck}?presenter#/1/1`, '.ar-p-next .ar-slide')
      check('presenter view', await backgroundLayers(page, '.ar-p-current .ar-stage'), TINTS_DRAWN)
      check("presenter view's preview", await backgroundLayers(page, '.ar-p-next .ar-stage'), TINTS_DRAWN)
      await open(`${deck}?export`, '.ar-export-done')
      check('export', await backgroundLayers(page, '.ar-book'), [...TINTS_DRAWN, shown])
      console.log(`  dev Backgrounds: ${complaints.length ? 'problems below' : 'moved by a keyed v-for, stacked in their new order and back; the tint opacity of the prop over the class over the theme; start inside dir="rtl" from the right; an empty one drawing nothing, the deck\'s neither; one a step reveals hidden then shown, in the export too'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`dev Backgrounds: ${c}`)
  }

  // a layout's parameters, set as attributes: on the second deck's cover (kind="cover", of the
  // cover layout, its kind's), layout-bar-color (a ref, BAR[0]) is --ar-layout-cover-bar-color in the
  // section's style, which the .bar is painted with, in the audience view, the presenter view (its
  // slide and its preview's copy), export mode and the list's thumbnail; not an attribute of the
  // section, where data-smoke and role="region" (no parameters) are. The ref changed (BAR[1]): the bar follows. On the
  // playground's deck: the library's image-right takes layout-columns="3fr 2fr" (its columns, 3 to
  // 2), the project's epigraph layout-size="48px" (its blockquote's size).
  async function layoutParams(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const token = '--ar-layout-cover-bar-color'
    // every cover of the second deck in the page (in the list, its card's), as found
    const covers = (where) => page.evaluate(({ where, token }) => {
      const scope = where === 'list' ? [...document.querySelectorAll('.ar-decks-card')].find((c) => /\/second$/i.test(c.querySelector('a')?.getAttribute('href') ?? '')) : document
      return [...(scope?.querySelectorAll('.ar-slide.layout-cover') ?? [])].map((s) => ({
        token: s.style.getPropertyValue(token).trim(),
        attr: s.hasAttribute('layout-bar-color') || s.hasAttribute('bar'),
        smoke: s.getAttribute('data-smoke'),
        aria: s.getAttribute('role'),
        bar: s.querySelector('.bar') && getComputedStyle(s.querySelector('.bar')).backgroundColor,
      }))
    }, { where, token })
    const check = async (what, where, color) => {
      const found = await covers(where)
      if (!found.length) return complaints.push(`${what}: no cover of the second deck`)
      for (const c of found) {
        if (c.token !== color) complaints.push(`${what}: the cover's ${token} is "${c.token}", not ${color}`)
        else if (c.bar && c.bar !== color) complaints.push(`${what}: the cover's .bar is ${c.bar}, not ${color}`)
        if (c.attr) complaints.push(`${what}: layout-bar-color is an attribute of the cover's section too`)
        if (c.smoke !== 'kept') complaints.push(`${what}: data-smoke="kept" did not reach the cover's section (${c.smoke})`)
        if (c.aria !== 'region') complaints.push(`${what}: role="region" did not reach the cover's section (${c.aria})`)
      }
    }
    const open = async (path) => {
      await page.goto(new URL(path, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(500)
    }
    try {
      await open(`${second}#/1/1`)
      await check('audience', 'page', BAR[0])
      await page.evaluate((c) => { window.__bar.value = c }, BAR[1])
      await pause(300)
      await check('audience, the ref changed', 'page', BAR[1])
      await open(`${second}?presenter#/1/1`)
      await check('presenter view', 'page', BAR[0])
      await open(`${second}?export`)
      await check('export mode', 'page', BAR[0])
      await page.goto(base)
      await page.waitForFunction(() => document.querySelector('.ar-decks-card .ar-thumb .ar-slide'), null, { timeout: 30_000 }).catch(() => {})
      await page.waitForFunction(() => [...document.querySelectorAll('.ar-decks-card')].every((c) => c.querySelector('.ar-thumb .ar-slide')), null, { timeout: 30_000 }).catch(() => {})
      await check('the list\'s thumbnail', 'list', BAR[0])
      // the playground's: the library's image-right (its columns, once on screen) and the
      // project's epigraph (its blockquote's size)
      await open('playground#/1/1')
      const n = await page.evaluate(() => [...document.querySelectorAll('.ar-slide')].findIndex((s) => s.classList.contains('layout-image-right')) + 1)
      if (!n) complaints.push('no image-right slide in the playground')
      else {
        await open(`playground#/${n}/1`)
        const got = await page.evaluate((i) => {
          const s = document.querySelectorAll('.ar-slide')[i]
          const q = document.querySelector('.ar-slide.layout-epigraph')
          return {
            token: s.style.getPropertyValue('--ar-layout-image-right-columns').trim(),
            columns: getComputedStyle(s).gridTemplateColumns.split(' ').map(parseFloat),
            attr: s.hasAttribute('layout-columns') || s.hasAttribute('columns'),
            epigraph: q?.style.getPropertyValue('--ar-layout-epigraph-size').trim(),
            size: q && getComputedStyle(q.querySelector('blockquote')).fontSize,
          }
        }, n - 1)
        const ratio = got.columns.length === 2 ? got.columns[0] / got.columns[1] : NaN
        if (got.token !== '3fr 2fr' || got.attr) complaints.push(`playground image-right: --ar-layout-image-right-columns "${got.token}"${got.attr ? ', and layout-columns an attribute too' : ''}`)
        else if (Math.abs(ratio - 1.5) > 0.01) complaints.push(`playground image-right: its columns ${got.columns.join(' / ')}, not 3 to 2`)
        if (got.epigraph !== '48px' || got.size !== '48px') complaints.push(`playground epigraph: --ar-layout-epigraph-size "${got.epigraph}", its blockquote ${got.size}, not 48px`)
      }
      console.log(`  ${mode} layout parameters: ${complaints.length ? 'problems below' : 'set as tokens in audience, presenter, export and thumbnail, following a ref; the library\'s and the project\'s'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} layout parameters: ${c}`)
  }

  // The slides of the deck, on the playground's. A slide of the project's own (WrappedSlide,
  // src/slides/WrappedSlide.vue: a component that renders a Slide, the deck's content passed on
  // through its slot) is a slide like the others: in its place (right after the last table slide,
  // "Pipeline by stage", right before "Icons"), its heading the title of its header and its name in
  // the jump list, at its number; its two steps walked (#/n/1, #/n/2, then the next slide); a page
  // per step in the export's book. Its slides with a kind carry it (data-ar-kind), each drawn with
  // its kind's layout but the end, which names the section layout (a look: no section). And Agenda
  // (on the playground's three slides that hold one: two of the default layout, before the first
  // section and after the second, and the look of a section after the second, "On a section") lists the titles of the deck's section slides (kind="section"), in order, each item marked as seen from its slide (done, current with
  // aria-current, upcoming: the current one the last section at or before the slide, none before
  // the first), in the audience view, the presenter view (its slide and the preview's copy) and the
  // export's book; and wears its own look there, with no layout for it (big rows, numbered, the
  // current one bold), as does a hand-written ol.agenda (the sixth deck's). On the sixth deck,
  // every Agenda's states (OUTLINE_STATES): on the opening slide, on its sections, after one,
  // forced by current (a title, a place written as a string) and with no state
  // (:highlight="false").
  async function deckSlides(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const TITLE = 'A slide in a component'
    const SECTIONS = ['Layouts', 'Building blocks', 'Sequences and choices']
    const STATES = ['upcoming upcoming upcoming', 'done current upcoming', 'done current upcoming']
    const KINDS = 'cover:layout-cover, section:layout-section, section:layout-section, section:layout-section, end:layout-section'
    const open = async (path, ms = 500) => {
      await page.goto(new URL(path, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(ms)
    }
    // every Agenda in a part of the page (the stages, one by one, or the export's book): each
    // item's text, its state (the state classes it has), and its aria-current
    const agendas = (scope) => page.evaluate((scope) => [...document.querySelectorAll(scope)].map((root) =>
      [...root.querySelectorAll('.ar-agenda')].map((ol) => [...ol.children].map((li) => ({
        text: li.textContent.trim(),
        state: ['done', 'current', 'upcoming'].filter((s) => li.classList.contains(`ar-agenda-${s}`)).join(' '),
        item: li.classList.contains('ar-agenda-item'),
        aria: li.getAttribute('aria-current'),
      })))), scope)
    // the Agendas found, against the sections each lists and the states of each ('-' for an item
    // with none)
    const checkAgendas = (what, found, sections = SECTIONS, expected = STATES) => {
      if (found.length !== expected.length) return complaints.push(`${what}: ${found.length} Agendas, not ${expected.length}`)
      found.forEach((items, k) => {
        const texts = items.map((i) => i.text).join(', ')
        const states = items.map((i) => i.state || '-').join(' ')
        if (texts !== sections.join(', ')) complaints.push(`${what}: Agenda ${k + 1} lists ${texts}, not ${sections.join(', ')}`)
        else if (states !== expected[k]) complaints.push(`${what}: Agenda ${k + 1}'s states are ${states}, not ${expected[k]}`)
        else if (items.some((i) => !i.item || (i.aria === 'step') !== (i.state === 'current'))) complaints.push(`${what}: Agenda ${k + 1}'s items are not each .ar-agenda-item, aria-current="step" on the current one alone`)
      })
    }
    // the look of every agenda in a part of the page (an Agenda, an ol.agenda), its own CSS
    // (Agenda.vue) whatever the layout: what it lacks of it, '' for one that has it all (rows at
    // 0.65x --ar-title, no list marker, a two-digit number before each item, the current one bold)
    const looks = (scope) => page.evaluate((scope) => [...document.querySelectorAll(scope)]
      .flatMap((root) => [...root.querySelectorAll('ol.ar-agenda, ol.agenda')]).map((ol) => {
        const cs = getComputedStyle(ol)
        const size = parseFloat(cs.fontSize) / parseFloat(cs.getPropertyValue('--ar-title'))
        const number = ol.firstElementChild ? getComputedStyle(ol.firstElementChild, '::before').content : 'none'
        const current = ol.querySelector(':scope > .ar-agenda-current')
        return [
          Math.abs(size - 0.65) > 0.01 && `its rows at ${size.toFixed(2)}x --ar-title`,
          cs.listStyleType !== 'none' && `a ${cs.listStyleType} marker`,
          !number.includes('counter(ar-agenda, decimal-leading-zero)') && `its numbers ${number}`,
          current && Number(getComputedStyle(current).fontWeight) < 700 && 'its current item not bold',
        ].filter(Boolean).join(', ')
      }), scope)
    const checkLooks = (what, found, count) => {
      if (found.length !== count) complaints.push(`${what}: ${found.length} agendas drawn, not ${count}`)
      found.forEach((lacks, k) => lacks && complaints.push(`${what}: agenda ${k + 1} has not its own look: ${lacks}`))
    }
    try {
      await open('playground#/1/1')
      // its slides with a kind, each as kind:layout
      const kinds = await page.evaluate(() => [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide[data-ar-kind]')]
        .map((s) => `${s.dataset.arKind}:${[...s.classList].find((c) => c.startsWith('layout-'))}`).join(', '))
      if (kinds !== KINDS) complaints.push(`the playground's slides with a kind are ${kinds}, not ${KINDS}`)
      const got = await page.evaluate((title) => {
        const slides = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')]
        const at = slides.findIndex((s) => s.querySelector(':scope > .ar-header > .ar-title')?.textContent.trim() === title)
        const heading = (s) => s?.querySelector('h1, h2')?.textContent.trim() ?? null
        return { at, total: slides.length, before: heading(slides[at - 1]), after: heading(slides[at + 1]) }
      }, TITLE)
      const n = got.at + 1
      if (got.at < 0) complaints.push(`no slide whose header's title is "${TITLE}" (WrappedSlide's content)`)
      else if (got.before !== 'Pipeline by stage' || got.after !== 'Icons') complaints.push(`"${TITLE}" is slide ${n}, between "${got.before}" and "${got.after}", not between "Pipeline by stage" and "Icons"`)
      else {
        // its name in the jump list, at its number
        await page.keyboard.press('g')
        await page.waitForSelector('.ar-slides .ar-item', { timeout: 5_000 }).catch(() => {})
        const listed = await page.evaluate(() => [...document.querySelectorAll('.ar-slides .ar-item')].map((b) => [b.querySelector('.n')?.textContent.trim(), b.querySelector('.t')?.textContent.trim()]))
        await page.keyboard.press('Escape')
        const entry = listed.find(([, t]) => t === TITLE)
        if (!entry || entry[0] !== String(n)) complaints.push(`the jump list has "${TITLE}" at ${entry ? entry[0] : 'no number'}, not ${n}`)
        // its steps, walked
        await open(`playground#/${n}/1`, 300)
        const hashes = [await page.evaluate(() => location.hash)]
        for (let k = 0; k < 2; k++) {
          const was = hashes[hashes.length - 1]
          await page.keyboard.press('ArrowRight')
          await page.waitForFunction((w) => location.hash !== w, was, { timeout: 3_000 }).catch(() => {})
          hashes.push(await page.evaluate(() => location.hash))
        }
        const walkedTo = [`#/${n}/1`, `#/${n}/2`, `#/${n + 1}/1`]
        if (hashes.join(' ') !== walkedTo.join(' ')) complaints.push(`"${TITLE}" walked ${hashes.join(' → ')}, not ${walkedTo.join(' → ')}`)
      }
      // a kicker: the p.kicker right before a title is the header's, above the title, and the title
      // (not the kicker) names the slide in the jump list; the cover starts with its .bar, which is
      // no kicker, so it has no header and its .bar is in the body
      const KICKER = ['A kicker above the title', 'Part 2 · Building blocks']
      const kicked = await page.evaluate(([title, line]) => {
        const slides = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')]
        const at = slides.findIndex((s) => s.querySelector(':scope > .ar-header > .ar-title')?.textContent.trim() === title)
        const head = slides[at]?.querySelector(':scope > .ar-header')
        const parts = head ? [...head.children].map((c) => c.localName + ['kicker', 'ar-title', 'ar-subtitle'].filter((k) => c.classList.contains(k)).map((k) => '.' + k).join('')).join(' ') : null
        const kicker = head?.querySelector(':scope > .kicker')?.textContent.trim() ?? null
        const cover = slides[0].querySelector(':scope > .ar-header') ? 'a header' : slides[0].querySelector(':scope > .ar-body > .bar') ? 'its .bar in the body' : 'no .bar in its body'
        return { at, parts, kicker, line, cover }
      }, KICKER)
      await page.keyboard.press('g')
      await page.waitForSelector('.ar-slides .ar-item', { timeout: 5_000 }).catch(() => {})
      const names = await page.evaluate(() => [...document.querySelectorAll('.ar-slides .ar-item .t')].map((t) => t.textContent.trim()))
      await page.keyboard.press('Escape')
      if (kicked.at < 0) complaints.push(`no slide whose header's title is "${KICKER[0]}"`)
      else if (kicked.parts !== 'p.kicker h2.ar-title h3.ar-subtitle' || kicked.kicker !== kicked.line) complaints.push(`"${KICKER[0]}": its header holds ${kicked.parts} (kicker "${kicked.kicker}"), not p.kicker ("${kicked.line}"), its h2 title and its h3 subtitle`)
      else if (names[kicked.at] !== KICKER[0] || names.includes(KICKER[1])) complaints.push(`the jump list names slide ${kicked.at + 1} "${names[kicked.at]}", not its title "${KICKER[0]}"${names.includes(KICKER[1]) ? ', and lists its kicker' : ''}`)
      if (kicked.cover !== 'its .bar in the body') complaints.push(`the cover (a .bar before its h1) has ${kicked.cover}, not its .bar in the body and no header`)
      checkAgendas('audience', (await agendas('.ar-viewport > .ar-stage'))[0] ?? [])
      checkLooks('audience', await looks('.ar-viewport > .ar-stage'), STATES.length)
      await open('playground?presenter#/1/1')
      const drawings = await agendas('.ar-stage')
      if (drawings.length !== 2) complaints.push(`the presenter view draws ${drawings.length} stages, not 2`)
      drawings.forEach((found, k) => checkAgendas(`presenter view, ${k ? 'its preview' : 'its slide'}`, found))
      checkLooks('presenter view (both copies)', await looks('.ar-stage'), 2 * STATES.length)
      // the export's book, once done: two pages for its two steps, and the Agendas as on screen
      await open('playground?export', 300)
      await page.waitForSelector('.ar-export-done', { timeout: 90_000 }).catch(() => complaints.push('export mode: the book was not done within 90 s'))
      const pages = await page.evaluate((title) => [...document.querySelectorAll('.ar-book .ar-page')].filter((p) => p.querySelector('.ar-header > .ar-title')?.textContent.trim() === title).length, TITLE)
      if (pages !== 2) complaints.push(`export mode: ${pages} pages of "${TITLE}", not 2 (one per step)`)
      const book = await agendas('.ar-book')
      // each slide with an Agenda is on one page (one step): the book's Agendas are its three, in order
      checkAgendas('export mode', book[0] ?? [])
      checkLooks('export mode', await looks('.ar-book'), STATES.length)
      // the sixth deck's Agenda, on its first slide: in its window (with the ol.agenda of its
      // second and its other Agendas, OUTLINE_STATES, each with its states, nine agendas with
      // their look), and in its thumbnail in the list (where its sections draw their titles
      // alone, and its other slides nothing). The items of the first Agenda in a part of the page
      const items = (scope) => page.evaluate((scope) => [...(document.querySelector(scope)?.querySelector('.ar-agenda')?.children ?? [])]
        .map((li) => `${li.textContent.trim()}:${['done', 'current', 'upcoming'].filter((s) => li.classList.contains(`ar-agenda-${s}`)).join(' ')}`).join(', '), scope)
      const outline = basename(OUTLINE[0], '.vue').toLowerCase()
      await open(`${outline}#/1/1`)
      let listed = await items('.ar-viewport > .ar-stage')
      if (listed !== OUTLINE_ITEMS) complaints.push(`/${outline}: its Agenda on its first slide lists ${listed || 'nothing'}, not ${OUTLINE_ITEMS}`)
      checkAgendas(`/${outline}`, (await agendas('.ar-viewport > .ar-stage'))[0] ?? [], ['Part one', 'Part two', 'Part three'], OUTLINE_STATES)
      checkLooks(`/${outline}`, await looks('.ar-viewport > .ar-stage'), OUTLINE_STATES.length + 1)
      await page.goto(base)
      const card = `.ar-decks-card:has(a[href$="/${outline}"]) .ar-thumb`
      await page.waitForFunction((card) => document.querySelector(`${card} .ar-agenda li`), card, { timeout: 30_000 }).catch(() => {})
      listed = await items(card)
      if (listed !== OUTLINE_ITEMS) complaints.push(`the list: /${outline}'s thumbnail shows an Agenda of ${listed || 'nothing'}, not ${OUTLINE_ITEMS}`)
      checkLooks(`the list: /${outline}'s thumbnail`, await looks(card), 1)
      console.log(`  ${mode} slides of the deck: ${complaints.length ? 'problems below' : `"${TITLE}" (a component wrapping Slide) is slide ${n}, titled, in the jump list, two steps, two pages; a kicker in its title's header, the title naming the slide; the cover's .bar in its body; Agenda's sections, states and look in audience, presenter (both copies) and export, and on a first slide, in its window and its thumbnail; its states before, on and after a section, forced by current and with no highlight; an ol.agenda's look`}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} slides of the deck: ${c}`)
  }

  // The jump menu by sections (Controls.vue, core/outline.ts), on the sixth deck at its slide 6:
  // its slides nested under their sections as OUTLINE_TREE says (the first two and its end and
  // backup slide at the top), each section's list named by the section's title (aria-labelledby),
  // the slide on screen the one item marked current (aria-current="page"), its end tagged End and
  // no other item tagged. Filtered ("back"): the slides that match, a section that does not match
  // shown as their heading only (no item, no button), the first match selected; ↓ selects the next
  // match, past the heading, and Enter goes to it. On the playground's deck: its cover tagged Cover
  // first, its three sections, each with its slides, and its end tagged End last, every slide once
  async function jumpMenu(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    // the list as it stands: each top entry "n title" (its tag after a slash: "11 Thank you/End"),
    // a section's slides in brackets; what is no item (a heading only) marked with a *; and what
    // the list says of itself (its nested lists' names, its current items, its selected one)
    const read = () => page.evaluate(() => {
      const row = (el) => `${el.querySelector('.n')?.textContent.trim()} ${el.querySelector('.t')?.textContent.trim()}${el.querySelector('.ar-item-kind') ? `/${el.querySelector('.ar-item-kind').textContent.trim()}` : ''}${el.matches('button.ar-item') ? '' : '*'}`
      const entries = [...document.querySelectorAll('.ar-slides .ar-outline > li')].map((li) => {
        const head = row(li.querySelector(':scope > :is(.ar-item, .ar-group-label)'))
        const kids = [...li.querySelectorAll(':scope > ul > li > .ar-item')].map(row)
        return li.classList.contains('ar-group') ? `${head} [${kids.join(', ')}]` : head
      })
      const names = [...document.querySelectorAll('.ar-slides .ar-outline ul')].map((ul) => {
        const title = ul.parentElement.querySelector(':scope > :is(.ar-item, .ar-group-label) .t')?.textContent.trim()
        const named = document.getElementById(ul.getAttribute('aria-labelledby') ?? '')?.textContent.trim()
        return named === title ? null : `the list of "${title}"'s slides is named "${named ?? ''}"`
      }).filter(Boolean)
      const current = [...document.querySelectorAll('.ar-slides [aria-current]')].map((el) => `${el.querySelector('.n')?.textContent.trim()}:${el.getAttribute('aria-current')}${el.classList.contains('current') ? '' : ' (not .current)'}`)
      const marked = document.querySelectorAll('.ar-slides .ar-item.current').length
      const sel = [...document.querySelectorAll('.ar-slides .ar-item.sel')].map((el) => el.querySelector('.n')?.textContent.trim())
      const numbers = [...document.querySelectorAll('.ar-slides .ar-item .n')].map((n) => Number(n.textContent))
      return { tree: entries.join('; '), names, current: current.join(' '), marked, sel: sel.join(' '), numbers }
    })
    const openList = async () => {
      await page.keyboard.press('g')
      await page.waitForSelector('.ar-slides .ar-item', { timeout: 5_000 }).catch(() => {})
    }
    try {
      const outline = basename(OUTLINE[0], '.vue').toLowerCase()
      await page.goto(new URL(`${outline}#/6/1`, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(500)
      await openList()
      let got = await read()
      const tree = OUTLINE_TREE.replace('11 Thank you', '11 Thank you/End')
      if (got.tree !== tree) complaints.push(`/${outline}: the jump menu lists ${got.tree || 'nothing'}, not ${tree}`)
      complaints.push(...got.names.map((n) => `/${outline}: ${n}`))
      if (got.current !== '6:page' || got.marked !== 1) complaints.push(`/${outline} at slide 6: the jump menu's current items are ${got.current || 'none'} (${got.marked} marked .current), not 6 alone (aria-current="page")`)
      if (got.sel !== '6') complaints.push(`/${outline} at slide 6: the jump menu opens with ${got.sel || 'nothing'} selected, not 6`)
      await page.keyboard.type('back')
      await pause(200)
      got = await read()
      const filtered = '4 Part two* [7 Back to the start]; 12 Backup numbers'
      if (got.tree !== filtered) complaints.push(`/${outline}: the jump menu filtered by "back" lists ${got.tree || 'nothing'}, not ${filtered} (* a heading, no item)`)
      if (got.sel !== '7') complaints.push(`/${outline}: filtered by "back", ${got.sel || 'nothing'} is selected, not 7`)
      await page.keyboard.press('ArrowDown')
      got = await read()
      if (got.sel !== '12') complaints.push(`/${outline}: filtered by "back", ↓ selects ${got.sel || 'nothing'}, not 12`)
      await page.keyboard.press('Enter')
      // the menu closes with its transition: gone once that has run
      await page.waitForFunction(() => location.hash === '#/12/1' && !document.querySelector('.ar-slides'), null, { timeout: 3_000 }).catch(() => {})
      const after = await page.evaluate(() => ({ hash: location.hash, open: !!document.querySelector('.ar-slides') }))
      if (after.hash !== '#/12/1' || after.open) complaints.push(`/${outline}: Enter on 12 leaves the deck at ${after.hash}${after.open ? ', the jump menu open' : ''}, not at #/12/1 with the menu closed`)
      // the playground's: its cover first, its end last, its three sections, every slide once
      await page.goto(new URL('playground#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(500)
      const total = await page.locator('.ar-viewport > .ar-stage .ar-slide').count()
      await openList()
      got = await read()
      const entries = got.tree.split('; ')
      const top = entries.map((e) => e.replace(/^\d+ /, '').replace(/ \[.*\]$/, ''))
      const TOP = ['Arao playground/Cover', 'Steps', 'Agenda', 'Layouts', 'Building blocks', 'Sequences and choices', 'The end/End']
      if (top.join(', ') !== TOP.join(', ')) complaints.push(`the playground's jump menu has at its top ${top.join(', ')}, not ${TOP.join(', ')}`)
      else if (entries.slice(3, 6).some((e) => !/\[\d+ .+\]$/.test(e))) complaints.push(`the playground's jump menu has a section with no slides under it: ${entries.slice(3, 6).join('; ')}`)
      if (got.numbers.join() !== Array.from({ length: total }, (_, k) => k + 1).join()) complaints.push(`the playground's jump menu numbers its items ${got.numbers.join(' ')}, not 1 to ${total} in order`)
      console.log(`  ${mode} jump menu: ${complaints.length ? 'problems below' : `/${outline} by its sections (${OUTLINE_TREE}), each section's list named, its end tagged, 6 current; filtered: a heading, the matches, ↓ and Enter; the playground's cover, three sections and end, ${total} slides in order`}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} jump menu: ${c}`)
  }

  // Processes and Timelines that advance (header, 4i), on the playground's slides ADVANCING: the
  // steps the slide counts, walked with the keyboard, and at each of them the state of each item
  // of each list, in the order they are written (* on the one with aria-current="step", the
  // attribute with its value on one that has another: none on any item but the current one;
  // :hidden on one that does not show; " | " between two lists), in each drawing
  const ADVANCING = (() => {
    const D = 'done', C = 'current*', U = 'upcoming'
    const at = (...lists) => lists.map((items) => items.join(' ')).join(' | ')
    return [
      // a Process of four, nothing before it: steps 1 to 4; then a line at step 5, all done
      { title: 'The method, one step at a time', states: [at([C, U, U, U]), at([D, C, U, U]), at([D, D, C, U]), at([D, D, D, C]), at([D, D, D, D])] },
      // a Timeline of four, pinned by v-step-from="2": none current at step 1, its first at step 2
      { title: 'This year, quarter by quarter', states: [at([U, U, U, U]), at([C, U, U, U]), at([D, C, U, U]), at([D, D, C, U]), at([D, D, D, C])] },
      // a line at step 2, then a Timeline of three (steps 3 to 5), then a Process of three (6 to 8)
      { title: 'First the quarters, then the method', states: [
        at([U, U, U], [U, U, U]), at([U, U, U], [U, U, U]),
        at([C, U, U], [U, U, U]), at([D, C, U], [U, U, U]), at([D, D, C], [U, U, U]),
        at([D, D, D], [C, U, U]), at([D, D, D], [D, C, U]), at([D, D, D], [D, D, C]),
      ] },
    ]
  })()
  async function advancing(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const open = async (path, ms = 500) => {
      await page.goto(new URL(path, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(ms)
    }
    // the lists' items on slide i (0-based) of every stage in scope (the audience's one, the
    // presenter view's two: its slide, then its preview), as ADVANCING writes them
    const drawn = (scope, i) => page.evaluate(([scope, i]) => [...document.querySelectorAll(scope)].map((stage) =>
      [...(stage.querySelectorAll('.ar-slide')[i]?.querySelectorAll('.ar-process, .ar-timeline') ?? [])]
        .map((ol) => [...ol.children].map((li) => `${li.dataset.arState ?? '-'}${li.getAttribute('aria-current') === 'step' ? '*' : li.hasAttribute('aria-current') ? `[aria-current=${li.getAttribute('aria-current')}]` : ''}${li.matches('.ar-step-hidden, .ar-step-collapsed, [hidden]') ? ':hidden' : ''}`).join(' ')).join(' | ')), [scope, i])
    // ArrowRight, and the hash it moves to (the same one when it does not move)
    const next = async () => {
      const was = await page.evaluate(() => location.hash)
      await page.keyboard.press('ArrowRight')
      await page.waitForFunction((w) => location.hash !== w, was, { timeout: 3_000 }).catch(() => {})
      await pause(200)
      return page.evaluate(() => location.hash)
    }
    try {
      await open('playground#/1/1')
      const at = await page.evaluate((titles) => {
        const slides = [...document.querySelector('.ar-viewport > .ar-stage').querySelectorAll('.ar-slide')]
        return titles.map((t) => slides.findIndex((s) => s.querySelector(':scope > .ar-header > .ar-title')?.textContent.trim() === t))
      }, ADVANCING.map((a) => a.title))
      for (const [k, { title, states }] of ADVANCING.entries()) {
        const i = at[k]
        const n = i + 1
        const steps = states.length
        if (i < 0) { complaints.push(`no slide titled "${title}"`); continue }
        // the audience: its steps walked, each one's items and the controls' step dots (as many as
        // the slide's steps, those up to this one on)
        await open(`playground#/${n}/1`, 300)
        const hashes = [await page.evaluate(() => location.hash)]
        for (let s = 1; s <= steps; s++) {
          const [got] = await drawn('.ar-viewport > .ar-stage', i)
          if (got !== states[s - 1]) complaints.push(`"${title}", audience, step ${s}: its items are ${got}, not ${states[s - 1]}`)
          const dots = await page.evaluate(() => [document.querySelectorAll('.ar-viewport .ar-dots .ar-dot').length, document.querySelectorAll('.ar-viewport .ar-dots .ar-dot.on').length])
          if (dots.join() !== [steps, s].join()) complaints.push(`"${title}", audience, step ${s}: ${dots[0]} step dots, ${dots[1]} on, not ${steps}, ${s} on`)
          hashes.push(await next())
        }
        const walkedTo = [...states.map((_, s) => `#/${n}/${s + 1}`), `#/${n + 1}/1`]
        if (hashes.join(' ') !== walkedTo.join(' ')) complaints.push(`"${title}" walked ${hashes.join(' → ')}, not ${walkedTo.join(' → ')}`)
        // the presenter view: its slide at each step, its preview at the next one (on the last
        // step, the next slide's first: not these lists)
        await open(`playground?presenter#/${n}/1`, 500)
        for (let s = 1; s <= steps; s++) {
          const [slide, preview] = await drawn('.ar-stage', i)
          if (slide !== states[s - 1]) complaints.push(`"${title}", presenter view, step ${s}: its items are ${slide}, not ${states[s - 1]}`)
          if (s < steps && preview !== states[s]) complaints.push(`"${title}", presenter view, step ${s}: its preview's items are ${preview}, not ${states[s]}`)
          if (s < steps) await next()
        }
      }
      // the export's book: a page per step of each, its items as at that step
      await open('playground?export', 300)
      await page.waitForSelector('.ar-export-done', { timeout: 90_000 }).catch(() => complaints.push('export mode: the book was not done within 90 s'))
      for (const { title, states } of ADVANCING) {
        const pages = await page.evaluate((title) => [...document.querySelectorAll('.ar-book .ar-page')]
          .filter((p) => p.querySelector('.ar-header > .ar-title')?.textContent.trim() === title)
          .map((p) => [...p.querySelectorAll('.ar-process, .ar-timeline')]
            .map((ol) => [...ol.children].map((li) => `${li.dataset.arState ?? '-'}${li.getAttribute('aria-current') === 'step' ? '*' : li.hasAttribute('aria-current') ? `[aria-current=${li.getAttribute('aria-current')}]` : ''}`).join(' ')).join(' | ')), title)
        if (pages.length !== states.length) complaints.push(`"${title}", export: ${pages.length} pages, not ${states.length} (one per step)`)
        else pages.forEach((got, s) => got !== states[s] && complaints.push(`"${title}", export, page ${s + 1}: its items are ${got}, not ${states[s]}`))
      }
      console.log(`  ${mode} Processes and Timelines that advance: ${complaints.length ? 'problems below' : ADVANCING.map((a) => `"${a.title}" ${a.states.length} steps`).join(', ') + ', the current item one further at each, the lists one after the other, every item shown, in audience, presenter (both copies) and export'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} Processes and Timelines that advance: ${c}`)
  }

  // Advancing lists that change while shown (header, 9), on the deck CHANGING: its refs
  // (window.__arChanging) changed from the page, and at each step of the slide the state of each
  // item of each list (data-list), in document order: "<list>: <states>", " | " between two lists,
  // * on the item with aria-current="step", the attribute with its value on one that has another
  async function changing(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const deck = basename(CHANGING[0], '.vue').toLowerCase()
    const D = 'done', C = 'current*', U = 'upcoming'
    const at = (...lists) => lists.map(([name, ...items]) => `${name}: ${items.join(' ')}`).join(' | ')
    // the lists on slide i (0-based) of every stage in scope (the audience's one, the presenter
    // view's two: its slide, then its preview)
    const drawn = (scope, i) => page.evaluate(([scope, i]) => [...document.querySelectorAll(scope)].map((stage) =>
      [...(stage.querySelectorAll('.ar-slide')[i]?.querySelectorAll('[data-list]') ?? [])]
        .map((ol) => `${ol.dataset.list}: ` + [...ol.children].map((li) => `${li.dataset.arState ?? '-'}${li.getAttribute('aria-current') === 'step' ? '*' : li.hasAttribute('aria-current') ? `[aria-current=${li.getAttribute('aria-current')}]` : ''}`).join(' ')).join(' | ')), [scope, i])
    const set = async (key, value) => {
      await page.evaluate(([key, value]) => { window.__arChanging[key].value = value }, [key, value])
      await pause(300)
    }
    // slide n (1-based) in the audience view, from its step 1 to its last (as many as want has):
    // each step's lists, and as many step dots as steps (none for a slide of one step)
    const walk = async (n, want, what) => {
      await page.evaluate((n) => { location.hash = `#/${n}/1` }, n)
      await page.waitForFunction((n) => location.hash === `#/${n}/1`, n, { timeout: 3_000 }).catch(() => {})
      await pause(300)
      for (let s = 1; s <= want.length; s++) {
        const [got] = await drawn('.ar-viewport > .ar-stage', n - 1)
        if (got !== want[s - 1]) complaints.push(`${what}, step ${s}: its lists are ${got}, not ${want[s - 1]}`)
        const dots = await page.evaluate(() => document.querySelectorAll('.ar-viewport .ar-dots .ar-dot').length)
        const steps = want.length > 1 ? want.length : 0
        if (dots !== steps) complaints.push(`${what}, step ${s}: ${dots} step dots, not ${steps}`)
        if (s === want.length) break
        await page.keyboard.press('ArrowRight')
        await page.waitForFunction((h) => location.hash === h, `#/${n}/${s + 1}`, { timeout: 3_000 }).catch(() => {})
        await pause(150)
      }
    }
    // the two lists of slide 1 as drawn, in order (kept, to tell a move from a remount)
    const lists = () => page.evaluate(() => {
      const now = [...document.querySelector('.ar-viewport > .ar-stage').querySelectorAll('.ar-slide')[0].querySelectorAll('[data-list]')]
      const was = window.__arLists ?? []
      window.__arLists = now
      return now.length === 2 && was.length === 2 && now[0] === was[1] && now[1] === was[0]
    })
    const AB = [at(['a', C, U], ['b', U, U]), at(['a', D, C], ['b', U, U]), at(['a', D, D], ['b', C, U]), at(['a', D, D], ['b', D, C])]
    const BA = [at(['b', C, U], ['a', U, U]), at(['b', D, C], ['a', U, U]), at(['b', D, D], ['a', C, U]), at(['b', D, D], ['a', D, C])]
    try {
      await page.goto(new URL(`${deck}#/1/1`, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(500)
      // keyed lists reversed: the same elements moved, the new first one steps 1 and 2
      await walk(1, AB, 'two lists')
      await lists()
      await set('order', ['b', 'a'])
      if (!(await lists())) complaints.push('two lists, reversed: not the same two elements moved (remounted, or not reversed)')
      await walk(1, BA, 'two lists, reversed')
      // advance off (no list advancing: the slide stops watching its order) and on again, then
      // reversed back: still followed
      await set('advancing', false)
      await walk(1, [at(['b', '-', '-'], ['a', '-', '-'])], 'two lists, advance off')
      await set('advancing', true)
      await lists()
      await set('order', ['a', 'b'])
      if (!(await lists())) complaints.push('two lists, advance off and on, reversed back: not the same two elements moved')
      await walk(1, AB, 'two lists, advance off and on, reversed back')
      // a list that starts empty asks for no step; filled, it takes the first ones
      await walk(2, [at(['filled'], ['after', C, U]), at(['filled'], ['after', D, C])], 'an empty list')
      await set('filled', ['F1', 'F2'])
      await walk(2, [at(['filled', C, U], ['after', U, U]), at(['filled', D, C], ['after', U, U]), at(['filled', D, D], ['after', C, U]), at(['filled', D, D], ['after', D, C])], 'the empty list filled')
      // a list that loses its only item: the one after it moves back; the item back, forth again
      const one = [at(['kept', C], ['after', U, U]), at(['kept', D], ['after', C, U]), at(['kept', D], ['after', D, C])]
      await walk(3, one, 'a list of one item')
      await set('kept', [])
      await walk(3, [at(['kept'], ['after', C, U]), at(['kept'], ['after', D, C])], 'the list, its item gone')
      await set('kept', ['E1'])
      await walk(3, one, 'the list, its item back')
      // an advancing list in an item of another: the outer one first
      await walk(4, [at(['outer', C, U], ['inner', U, U]), at(['outer', D, C], ['inner', U, U]), at(['outer', D, D], ['inner', C, U]), at(['outer', D, D], ['inner', D, C])], 'nested lists')
      // the presenter view: its slide and its preview, reversed while shown
      await page.goto(new URL(`${deck}?presenter#/1/1`, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(500)
      await set('order', ['b', 'a'])
      const [slide, preview] = await drawn('.ar-stage', 0)
      if (slide !== BA[0]) complaints.push(`presenter view, reversed, step 1: its lists are ${slide}, not ${BA[0]}`)
      if (preview !== BA[1]) complaints.push(`presenter view, reversed, step 1: its preview's lists are ${preview}, not ${BA[1]}`)
      console.log(`  ${mode} advancing lists that change while shown: ${complaints.length ? 'problems below' : 'two keyed lists reversed without remounting (the new first one steps 1 and 2, in the audience and the presenter view, and again after advance off and on), an empty list filled, a list losing its only item and getting it back (the list after it following), nested lists the outer first'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} advancing lists that change while shown: ${c}`)
  }

  // the utility classes (src/styles/utilities.css, in the package's arao.css), on the playground's
  // slide "Utility classes" at its last step (header, 4d)
  async function utilities(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    try {
      await page.goto(new URL('playground#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      const n = await page.evaluate(() => [...document.querySelectorAll('.ar-slide')].findIndex((s) => s.querySelector('.ar-title')?.textContent.trim() === 'Utility classes') + 1)
      if (!n) complaints.push('no slide "Utility classes" in the playground')
      else {
        await page.goto(new URL(`playground#/${n}/2`, base).href)
        await page.waitForFunction((h) => location.hash === h, `#/${n}/2`, { timeout: 5_000 }).catch(() => {})
        await pause(500)
        const got = await page.evaluate((i) => {
          const s = document.querySelectorAll('.ar-slide')[i]
          const style = (sel) => { const e = s.querySelector(sel); return e ? getComputedStyle(e) : null }
          // a token as a colour, resolved where the slide is
          const resolve = (token) => {
            const probe = document.createElement('span')
            probe.style.color = `var(${token})`
            s.append(probe)
            const color = getComputedStyle(probe).color
            probe.remove()
            return color
          }
          const cols = style('.cols')
          const tracks = cols?.gridTemplateColumns.split(' ').map(parseFloat) ?? []
          const text = parseFloat(getComputedStyle(s).fontSize)
          const row = style('.row')
          const stack = style('.stack.gap-sm')
          const child = s.querySelector('.cols > *')
          return {
            cols: cols ? `${cols.display} ${cols.alignItems} ${cols.flexGrow}` : null,
            ratio: tracks.length === 2 ? tracks[0] / tracks[1] : NaN,
            inherited: child ? getComputedStyle(child).getPropertyValue('--ar-cols').trim() : null,
            row: row ? `${row.display} ${row.flexDirection} ${row.alignItems}` : null,
            stack: stack ? `${stack.display} ${stack.flexDirection} ${stack.rowGap}` : null,
            small: getComputedStyle(s).getPropertyValue('--ar-gap-sm').trim(),
            lg: parseFloat(style('.text-lg')?.fontSize) / text,
            sm: parseFloat(style('p.text-sm')?.fontSize) / text,
            accent: style('span.accent')?.color === resolve('--ar-accent-color'),
            highlight: style('.highlight')?.backgroundColor,
          }
        }, n - 1)
        if (got.cols !== 'grid center 1') complaints.push(`.cols.grow.middle is "${got.cols}" (display, align-items, flex-grow), not "grid center 1"`)
        if (Math.abs(got.ratio - 1.5) > 0.01) complaints.push(`.cols with --ar-cols: 3fr 2fr has columns of ${got.ratio.toFixed(2)} to 1, not 3 to 2`)
        if (got.inherited) complaints.push(`a child of .cols inherits --ar-cols (${got.inherited})`)
        if (got.row !== 'flex row center') complaints.push(`.row is "${got.row}", not "flex row center"`)
        if (got.stack !== `flex column ${got.small}`) complaints.push(`.stack.gap-sm is "${got.stack}", not "flex column ${got.small}"`)
        if (Math.abs(got.lg - 1.25) > 0.01 || Math.abs(got.sm - 0.75) > 0.01) complaints.push(`.text-lg and .text-sm are ${got.lg} and ${got.sm} times the text, not 1.25 and .75`)
        if (!got.accent) complaints.push('.accent is not the accent')
        if (!got.highlight || /rgba\(0, 0, 0, 0\)|transparent/.test(got.highlight)) complaints.push(`.highlight has no background (${got.highlight})`)
      }
      console.log(`  ${mode} utility classes: ${complaints.length ? 'problems below' : 'columns of 3 to 2 not inherited, middle, grow, row, stack and its gap, text sizes, accent and highlight'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} utility classes: ${c}`)
  }

  // an Agenda and a muted line on a section slide (header, 4g), whose background is not the
  // --ar-bg-color the theme's --ar-muted-color is made for (so the deck sets the Agenda's tokens
  // there, SECTION_AGENDA: a section recolours no component): on the
  // outline's second section (done, current, upcoming, and its p.muted), in every built-in theme,
  // each item's text and its number, and the muted line, keep SECTION_CONTRAST against the
  // background beside them. Measured on the pixels of a screenshot (the section's background may
  // be a gradient the theme draws over the accent): a glyph's colour is the pixel of its box
  // farthest from the background, the background the middle one of a strip beside the text, on
  // both sides (the gap after the number, or before the line's start; past the text's end), the
  // lower of the two counting
  async function sectionContrast(base, mode, themes) {
    const complaints = []
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const outline = basename(OUTLINE[0], '.vue').toLowerCase()
    const worst = {}
    const muted = {}
    try {
      for (const theme of themes) {
        await page.goto(new URL(`${outline}?theme=${theme}#/${OUTLINE_SECTION}/1`, base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        await page.waitForFunction(() => !document.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded', null, { timeout: 15_000 }).catch(() => {})
        await pause(1200) // the slide's fade
        // on the slide on screen, each item of the Agenda (its state, and the boxes of its text,
        // its number and the background beside the text) and each muted line (state muted: the
        // box of its text and the background on both sides of it), in screen px
        const boxes = await page.evaluate(() => {
          const slide = [...document.querySelectorAll('.ar-viewport .ar-slide')].find((s) => getComputedStyle(s).display !== 'none')
          const textBox = (el) => {
            const range = document.createRange()
            range.selectNodeContents(el)
            return range.getBoundingClientRect()
          }
          const items = [...(slide?.querySelectorAll('.ar-agenda > li') ?? [])].map((li) => {
            const t = textBox(li)
            const l = li.getBoundingClientRect()
            const gap = parseFloat(getComputedStyle(li).columnGap)
            return {
              state: ['done', 'current', 'upcoming'].filter((s) => li.classList.contains(`ar-agenda-${s}`)).join(' '),
              text: [t.left, t.top, t.width, t.height],
              number: [l.left, t.top, t.left - gap - l.left, t.height],
              backs: [[t.left - gap + 4, t.top, gap - 8, t.height], [t.right + 8, t.top, 24, t.height]],
            }
          })
          const lines = [...(slide?.querySelectorAll('.muted') ?? [])].map((el) => {
            const t = textBox(el)
            return { state: 'muted', text: [t.left, t.top, t.width, t.height], backs: [[t.left - 32, t.top, 24, t.height], [t.right + 8, t.top, 24, t.height]] }
          })
          return { items, lines }
        })
        const states = boxes.items.map((b) => b.state).join(' ')
        if (states !== 'done current upcoming') {
          complaints.push(`${theme}: the Agenda on /${outline}'s slide ${OUTLINE_SECTION} has the states ${states || 'none'}, not done current upcoming`)
          continue
        }
        if (boxes.lines.length !== 1) {
          complaints.push(`${theme}: /${outline}'s slide ${OUTLINE_SECTION} shows ${boxes.lines.length} .muted lines, not 1`)
          continue
        }
        const png = await page.screenshot()
        const got = await page.evaluate(async ({ b64, boxes }) => {
          const img = new Image()
          img.src = `data:image/png;base64,${b64}`
          await img.decode()
          const canvas = document.createElement('canvas')
          canvas.width = img.width
          canvas.height = img.height
          // read back many times: a context kept for it (else Chrome warns, a console warning
          // that fails the smoke test)
          const g = canvas.getContext('2d', { willReadFrequently: true })
          g.drawImage(img, 0, 0)
          const pixels = ([x, y, w, h]) => {
            const d = g.getImageData(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))).data
            const out = []
            for (let i = 0; i < d.length; i += 4) out.push([d[i], d[i + 1], d[i + 2]])
            return out
          }
          const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
          const lum = ([r, gr, b]) => 0.2126 * lin(r) + 0.7152 * lin(gr) + 0.0722 * lin(b)
          const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
          const middle = (px) => px.sort((a, b) => lum(a) - lum(b))[px.length >> 1]
          const glyph = (box, backs) => Math.min(...backs.map((back) => Math.max(...pixels(box).map((p) => ratio(p, back)))))
          return [...boxes.items, ...boxes.lines].map(({ state, text, number, backs }) => {
            const bs = backs.map((b) => middle(pixels(b)))
            return { state, text: glyph(text, bs), number: number && glyph(number, bs) }
          })
        }, { b64: png.toString('base64'), boxes })
        for (const { state, text, number } of got) {
          for (const [part, r] of [['text', text], ['number', number]]) {
            if (r == null) continue
            const what = state === 'muted' ? 'its muted line' : `its Agenda's ${state} item's ${part}`
            if (!(r >= SECTION_CONTRAST)) complaints.push(`${theme}: ${what} at ${r.toFixed(2)}:1, not ${SECTION_CONTRAST}:1`)
            worst[state] = Math.min(worst[state] ?? Infinity, r)
            if (state === 'muted') muted[theme] = r
          }
        }
      }
    } finally {
      await page.context().close()
    }
    const lowest = Object.entries(worst).map(([s, r]) => `${s} ${r.toFixed(1)}`).join(', ')
    const mutedBy = Object.entries(muted).map(([t, r]) => `${t} ${r.toFixed(1)}`).join(', ')
    console.log(`  ${mode} a section's Agenda and muted text: ${complaints.length ? 'problems below' : `done, current and upcoming, text and numbers, and .muted, ${SECTION_CONTRAST}:1 at least in ${themes.join(', ')} (lowest: ${lowest}; .muted: ${mutedBy})`}`)
    for (const c of complaints) fail(`${mode} a section's Agenda and muted text: ${c}`)
  }

  // badges (header, 4j), on the tenth deck (BADGES), in every built-in theme: Badge components.
  // Each slide opened once its fonts are loaded: the theme's own faces, the badges' and the
  // kicker's (not loaded in time: said, and that theme not measured; a fallback font's metrics are
  // not the theme's). Its words in its middle (data-smoke-centred): two screenshots of the
  // slide at each position, one as drawn and one with each measured one painted over in one flat
  // colour (inline, !important: over a pinned one's fill too; its dot and its lift hidden): its
  // edges, against what is around it (a tint gives none), each where its row is covered, on the
  // middle column of its words; its ink read on the columns of its words only. A solid one's words on its fill
  // (data-smoke-solid): its fill over what is under it, and its words, as computed, 4.5:1 at least,
  // on a slide and on a section, in the theme's colours and in STANDARD_FILLS (which it must wear:
  // the test is of those). A pinned one (data-smoke-pin): on its nearest surface, which carries
  // the mark, its middle on that surface's top edge (its padding box's) and in the middle across,
  // at the surface's badge size (--_ar-pin-size, worked out there)
  async function badges(base, mode, themes) {
    const complaints = []
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const deck = basename(BADGES[0], '.vue').toLowerCase()
    const worstGap = { ex: 0, cap: 0, rise: 0 }
    const worstShifted = { ex: 0, cap: 0, rise: 0 }
    const measured = { ex: 0, cap: 0, rise: 0 }
    let worstHeight = 0, worstRow = 0, heightsCompared = 0, rowsMeasured = 0
    let worstContrast = Infinity
    let pinsPlaced = 0, pinsGliding = 0, glideFrames = 0
    let casedAround = 0
    const fallbackContrast = { slide: Infinity, section: Infinity }
    let marksApart = 1
    const visible = () => [...document.querySelectorAll('.ar-viewport .ar-slide')].find((s) => getComputedStyle(s).display !== 'none')
    // the slide on screen, the faces its badges and kickers are drawn in loaded: a face of their
    // family (the first in their font-family), weight (in its range) and style, registered and
    // loaded (any of them: a family's faces for other scripts are not); false (said) when not
    const open = async (theme, n) => {
      await page.goto(new URL(`${deck}?theme=${theme}#/${n}/1`, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      const settled = await page.waitForFunction(() => !document.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded', null, { timeout: 15_000 }).then(() => true, () => false)
      await pause(1200) // the slide's fade
      const missing = await page.evaluate(async (visible) => {
        const slide = new Function(`return (${visible})()`)()
        const unquoted = (v) => v.trim().replace(/^["']|["']$/g, '')
        const weight = (v) => (v === 'normal' ? 400 : v === 'bold' ? 700 : Number(v))
        const styled = (v) => (v.startsWith('oblique') ? 'oblique' : v)
        const out = new Set()
        for (const e of slide.querySelectorAll('.ar-badge, .kicker')) {
          const cs = getComputedStyle(e)
          const family = unquoted(cs.fontFamily.split(',')[0])
          const w = weight(cs.fontWeight), style = styled(cs.fontStyle)
          const faces = [...document.fonts].filter((f) => {
            const [from, to = from] = f.weight.trim().split(/\s+/).map(weight)
            return unquoted(f.family) === family && w >= from && w <= to && styled(f.style) === style
          })
          const face = `${family} ${cs.fontWeight}${style === 'normal' ? '' : ` ${style}`}`
          if (!faces.length) out.add(`${face}: no face registered`)
          else if (!faces.some((f) => f.status === 'loaded')) out.add(`${face}: not loaded`)
        }
        return [...out]
      }, visible.toString())
      if (!settled || missing.length) {
        complaints.push(`${theme}: slide ${n}'s fonts ${missing.length ? `are not there (${missing.join(', ')})` : 'did not load in 15 s'}: not measured`)
        return false
      }
      return true
    }
    const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
    const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
    try {
      for (const theme of themes) {
        // 1. words in the middle: of short letters on their x-height (slide 6), in capitals on
        // their capitals' height (slide 7), with a capital or tall letters on the height their
        // ink rises to (slide 10); each Badge saying its case, read again when its words change
        // (slide 6)
        const heights = { ex: new Map(), cap: new Map(), rise: new Map() }
        const CENTRED_ON = { ex: 'its short letters', cap: 'its capitals', rise: 'its capitals and tall letters' }
        for (const [n, band] of [[6, 'ex'], [7, 'cap'], [10, 'rise']]) {
          if (!(await open(theme, n))) continue
          if (band === 'rise') {
            // the line its step 2 shows (collapsed when the slide is entered): shown, then measured
            await page.keyboard.press('ArrowRight')
            await pause(1300)
            const hash = await page.evaluate(() => location.hash)
            if (!hash.startsWith(`#/${n}/2`)) { complaints.push(`${theme}: ArrowRight on slide ${n} went to ${hash}, not #/${n}/2: its badges not measured`); continue }
          }
          await page.addStyleTag({ content: '[data-smoke-flat]::before, [data-smoke-flat]::after { visibility: hidden !important }' })
          const marked = await page.evaluate((visible) => {
            const slide = new Function(`return (${visible})()`)()
            const where = (e) => e.closest('[data-smoke-centred]').getAttribute('data-smoke-centred')
            return [...slide.querySelectorAll('[data-smoke-centred] .ar-badge')].map((e) => ({
              name: e.classList.contains('kicker') ? where(e) : `${[...e.classList].find((c) => /^ar-badge-(soft|solid|outlined)$/.test(c)).slice(9)}${e.classList.contains('ar-badge-dot') ? ' with a dot' : ''} badge "${e.textContent.trim()}" in ${where(e)}`,
              badge: e.classList.contains('ar-badge'), said: e.getAttribute('data-ar-case'),
              edge: getComputedStyle(e).textBoxEdge ?? null,
              key: e.classList.contains('ar-badge') ? `${[...e.classList].find((c) => /^ar-badge-(soft|solid|outlined)$/.test(c)).slice(9)}${e.classList.contains('ar-badge-dot') ? ' with a dot' : ''} badge in ${where(e)}` : null,
              box: e.getBoundingClientRect().height,
            }))
          }, visible.toString())
          const want = band === 'cap' ? 20 : band === 'rise' ? 16 + BADGE_RISEN_MORE.length : 16
          if (marked.length !== want) complaints.push(`${theme}: ${marked.length} badges to measure on slide ${n}, not ${want}`)
          for (const m of marked) {
            if (m.badge && m.said !== (band === 'cap' ? 'upper' : 'lower')) complaints.push(`${theme}: the ${m.name} says data-ar-case="${m.said}", not "${band === 'cap' ? 'upper' : 'lower'}"`)
            if (m.edge != null && !m.edge.startsWith(band === 'cap' ? 'cap' : 'ex')) complaints.push(`${theme}: the ${m.name}'s line is trimmed to ${m.edge}, not to ${band === 'cap' ? 'its capitals (cap)' : 'its short letters (ex)'}`)
          }
          if (band === 'ex') {
            const flips = await page.evaluate(async (visible) => {
              const slide = new Function(`return (${visible})()`)()
              const [clicked, typed] = slide.querySelectorAll('[data-smoke-word] .ar-badge')
              const said = () => [clicked, typed].map((e) => e.getAttribute('data-ar-case'))
              const before = said()
              clicked.dispatchEvent(new MouseEvent('click'))
              const texts = document.createTreeWalker(typed, NodeFilter.SHOW_TEXT)
              for (let t = texts.nextNode(); t; t = texts.nextNode()) if (t.nodeValue.includes('neuva')) t.nodeValue = 'NEUVA'
              for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r))
              return { before, after: said(), words: [clicked.textContent, typed.textContent] }
            }, visible.toString())
            if (flips.before.some((v) => v !== 'lower') || flips.words[0] !== 'NEUVA' || flips.after.some((v) => v !== 'upper'))
              complaints.push(`${theme}: a Badge's case is not read again when its words change: "neuva" ${flips.before.join('/')}, then ${flips.words.map((w) => `"${w}"`).join(' and ')} (its slot's, then its text node's) ${flips.after.join('/')}`)
          }
          const at = marked.map(() => [])
          for (const shift of BADGE_SHIFTS) {
            const move = (flat) => page.evaluate(([visible, shift, flat]) => {
              const slide = new Function(`return (${visible})()`)()
              for (const c of slide.querySelectorAll('[data-smoke-centred]')) { c.style.position = 'relative'; c.style.top = `${shift}px` }
              for (const e of slide.querySelectorAll('[data-smoke-centred] .ar-badge')) {
                for (const p of ['background', 'border-color', '-webkit-text-fill-color', 'box-shadow']) {
                  if (flat) e.style.setProperty(p, p === 'box-shadow' ? 'none' : '#f0f', 'important')
                  else e.style.removeProperty(p)
                }
                e.toggleAttribute('data-smoke-flat', flat)
              }
            }, [visible.toString(), shift, flat])
            await move(false)
            const drawn = (await page.screenshot()).toString('base64')
            await move(true)
            const flat = (await page.screenshot()).toString('base64')
            await move(false)
            const got = await page.evaluate(async ([visible, drawn, flat]) => {
              const slide = new Function(`return (${visible})()`)()
              const load = async (b64) => {
                const img = new Image()
                img.src = `data:image/png;base64,${b64}`
                await img.decode()
                const canvas = document.createElement('canvas')
                canvas.width = img.width
                canvas.height = img.height
                const g = canvas.getContext('2d', { willReadFrequently: true })
                g.drawImage(img, 0, 0)
                const d = g.getImageData(0, 0, img.width, img.height).data
                return { w: img.width, h: img.height, at: (x, y) => { const i = (y * img.width + x) * 4; return [d[i], d[i + 1], d[i + 2]] } }
              }
              const A = await load(drawn), B = await load(flat)
              const dpr = A.w / innerWidth
              const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
              const pink = [255, 0, 255]
              const cover = (p, out) => Math.min(1, Math.max(0, dist(p, out) / (dist(pink, out) || 1)))
              const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
              return [...slide.querySelectorAll('[data-smoke-centred] .ar-badge')].map((e) => {
                // around it, at whole px: its edges on the flat shot's middle column of its words
                const r = e.getBoundingClientRect()
                const ox = Math.floor(r.left * dpr) - 2, oy = Math.floor(r.top * dpr) - 2
                const h = Math.ceil(r.bottom * dpr) + 2 - oy
                const range = document.createRange()
                range.selectNodeContents(e)
                const t = range.getBoundingClientRect()
                const x0 = Math.max(0, Math.floor(t.left * dpr)), x1 = Math.min(A.w, Math.ceil(t.right * dpr))
                const cx = (x0 + x1) >> 1
                const above = B.at(cx, oy), below = B.at(cx, oy + h - 1)
                let et = 0, eb = h - 1
                while (et < h - 1 && cover(B.at(cx, oy + et), above) <= 0.05) et++
                while (eb > 0 && cover(B.at(cx, oy + eb), below) <= 0.05) eb--
                const top = et + 1 - cover(B.at(cx, oy + et), above)
                const bottom = eb + cover(B.at(cx, oy + eb), below)
                // its ink, on the columns of its words, against its fill (in its padding, over them):
                // its words' colour as painted (any colour syntax: a canvas resolves it)
                c.fillStyle = '#000'
                c.fillStyle = getComputedStyle(e).webkitTextFillColor
                c.fillRect(0, 0, 1, 1)
                const ink = [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)]
                const fill = A.at(cx, oy + Math.round(top + (bottom - top) * 0.12))
                const full = dist(ink, fill) || 1
                const inked = (y) => { let m = 0; for (let x = x0; x < x1; x++) m = Math.max(m, dist(A.at(x, oy + y), fill)); return Math.min(1, m / full) }
                const border = parseFloat(getComputedStyle(e).borderTopWidth) * dpr
                let first = -1, last = -1
                for (let y = Math.ceil(top + border) + 1; y < Math.floor(bottom - border) - 1; y++) if (inked(y) > 0.05) { if (first < 0) first = y; last = y }
                if (first < 0) return null
                // a descender's (data-smoke-baseline): the gap under its baseline, where an empty
                // inline-block put at its end sits, not under its ink
                let base = last + inked(last)
                if (e.hasAttribute('data-smoke-baseline')) {
                  const probe = document.createElement('span')
                  probe.style.cssText = 'display: inline-block; width: 0; height: 0'
                  e.append(probe)
                  base = probe.getBoundingClientRect().bottom * dpr - oy
                  probe.remove()
                }
                return { over: (first + 1 - inked(first) - top) / dpr, under: (bottom - base) / dpr, height: (bottom - top) / dpr }
              })
            }, [visible.toString(), drawn, flat])
            got.forEach((g, i) => at[i]?.push(g))
          }
          await page.evaluate((visible) => {
            for (const c of new Function(`return (${visible})()`)().querySelectorAll('[data-smoke-centred]')) { c.style.position = ''; c.style.top = '' }
          }, visible.toString())
          marked.forEach(({ name }, i) => {
            if (at[i].some((got) => !got)) { complaints.push(`${theme}: the ${name} shows no words`); return }
            const mean = (k) => at[i].reduce((sum, got) => sum + got[k], 0) / at[i].length
            const over = mean('over'), under = mean('under')
            const gap = Math.abs(over - under)
            worstGap[band] = Math.max(worstGap[band], gap)
            worstShifted[band] = Math.max(worstShifted[band], ...at[i].map((got) => Math.abs(got.over - got.under)))
            measured[band]++
            if (gap > BADGE_CENTRING[band]) complaints.push(`${theme}: the ${name}: its words are not in its middle: ${over.toFixed(1)}px over ${CENTRED_ON[band]}, ${under.toFixed(1)}px under their baseline (the mean of ${BADGE_SHIFTS.length} positions a fraction of a pixel apart)`)
            if (marked[i].key) heights[band].set(marked[i].key, { box: marked[i].box, drawn: mean('height') })
          })
        }
        // one height: a Badge in short letters, and one with a capital over short letters, as tall
        // as one in capitals, in each look and place, its box and its edges as drawn
        for (const [band, says] of [['ex', 'in short letters'], ['rise', 'with a capital or tall letters']]) {
          let pairs = 0
          for (const [key, ex] of heights[band]) {
            const cap = heights.cap.get(key)
            if (!cap) continue
            pairs++
            heightsCompared++
            const apart = Math.max(Math.abs(ex.box - cap.box), Math.abs(ex.drawn - cap.drawn))
            worstHeight = Math.max(worstHeight, apart)
            if (apart > BADGE_HEIGHTS) complaints.push(`${theme}: a ${key} is ${ex.box.toFixed(2)}px tall ${says} (${ex.drawn.toFixed(2)}px drawn), ${cap.box.toFixed(2)}px in capitals (${cap.drawn.toFixed(2)}px drawn): not one height, within ${BADGE_HEIGHTS}px`)
          }
          if (heights[band].size && heights.cap.size && pairs === 0) complaints.push(`${theme}: no badge ${says} and in capitals in the same look and place to compare their heights`)
        }
        // a row of both (slide 8): its Badges' top and bottom edges on one line
        if (await open(theme, 8)) {
          const rows = await page.evaluate((visible) => {
            const slide = new Function(`return (${visible})()`)()
            return [...slide.querySelectorAll('[data-smoke-row]')].map((row) => ({
              name: row.getAttribute('data-smoke-row'),
              badges: [...row.querySelectorAll('.ar-badge')].map((e) => { const r = e.getBoundingClientRect(); return { words: e.textContent.trim(), said: e.getAttribute('data-ar-case'), top: r.top, bottom: r.bottom } }),
            }))
          }, visible.toString())
          if (rows.length !== BADGE_LOOKS.length + 1) complaints.push(`${theme}: ${rows.length} rows of badges in short letters and capitals on slide 8, not ${BADGE_LOOKS.length + 1}`)
          for (const { name, badges } of rows) {
            const said = badges.map((b) => b.said).join()
            if (badges.length !== BADGE_MIXED.length || said !== 'lower,upper,lower,upper') { complaints.push(`${theme}: the row in ${name}: its badges ${badges.map((b) => `"${b.words}" (${b.said})`).join(', ')}, not ${BADGE_MIXED.join(', ')} with NEW and 42 in capitals (upper), the others not (lower)`); continue }
            rowsMeasured++
            const spread = (k) => Math.max(...badges.map((b) => b[k])) - Math.min(...badges.map((b) => b[k]))
            const apart = Math.max(spread('top'), spread('bottom'))
            worstRow = Math.max(worstRow, apart)
            if (apart > BADGE_HEIGHTS) complaints.push(`${theme}: the row in ${name}: its badges' edges are not on one line: tops ${badges.map((b) => b.top.toFixed(2)).join(', ')}, bottoms ${badges.map((b) => b.bottom.toFixed(2)).join(', ')} (${badges.map((b) => b.words).join(', ')}), more than ${BADGE_HEIGHTS}px apart`)
          }
          // in a line in capitals by --ar-badge-case: a Badge with --ar-badge-case: none of its own
          // in short letters, the other in capitals; that line's token set to none, then back, on
          // the page (nothing in the Badges changes): the other one read again each time
          const cased = await page.evaluate(async (visible) => {
            const slide = new Function(`return (${visible})()`)()
            const line = slide.querySelector('[data-smoke-own]')
            const badges = [...line.querySelectorAll('.ar-badge')]
            const read = () => badges.map((e) => { const cs = getComputedStyle(e); return `${e.getAttribute('data-ar-case')}/${cs.textTransform}/${cs.getPropertyValue('--_ar-badge-edge').trim()}` })
            const settle = async () => { await new Promise((r) => setTimeout(r, 150)); for (let i = 0; i < 2; i++) await new Promise((r) => requestAnimationFrame(r)) }
            const first = read()
            line.style.setProperty('--ar-badge-case', 'none')
            await settle()
            const unset = read()
            line.style.setProperty('--ar-badge-case', 'uppercase')
            await settle()
            const reset = read()
            // with no transition on it: none around it, read again on entering its slide (below)
            badges[1].style.transition = 'none'
            await settle()
            line.style.setProperty('--ar-badge-case', 'none')
            await settle()
            return { first, unset, reset }
          }, visible.toString())
          const enter = async (key, slide) => {
            await page.keyboard.press(key)
            return page.waitForFunction((n) => location.hash.startsWith(`#/${n}/`), slide, { timeout: 3000 }).then(() => true, () => false)
          }
          const entered = (await enter('ArrowLeft', 7)) && (await enter('ArrowRight', 8))
          await pause(600)
          cased.entered = entered ? await page.evaluate((visible) => {
            const slide = new Function(`return (${visible})()`)()
            const e = slide.querySelectorAll('[data-smoke-own] .ar-badge')[1]
            const cs = getComputedStyle(e)
            return `${e.getAttribute('data-ar-case')}/${cs.textTransform}/${cs.getPropertyValue('--_ar-badge-edge').trim()}`
          }, visible.toString()) : null
          const lower = 'lower/none/ex', upper = 'upper/uppercase/cap'
          const shown = (v) => v.map((c) => c.replace(/\//g, ', ')).join(' and ')
          if (cased.first[0] !== lower || cased.first[1] !== upper) complaints.push(`${theme}: in a line in capitals by --ar-badge-case, a Badge with --ar-badge-case: none of its own and one without (case said, text-transform, line trimmed to) are ${shown(cased.first)}, not ${lower.replace(/\//g, ', ')} and ${upper.replace(/\//g, ', ')}`)
          else if (cased.unset[1] !== lower || cased.reset[1] !== upper) complaints.push(`${theme}: a Badge's case is not read again when --ar-badge-case around it changes: none, then uppercase again, and it is ${cased.unset[1].replace(/\//g, ', ')}, then ${cased.reset[1].replace(/\//g, ', ')}`)
          else if (cased.entered !== lower) complaints.push(`${theme}: a Badge with no transition, --ar-badge-case around it set to none, is ${cased.entered?.replace(/\//g, ', ') ?? 'not reached'} once its slide is entered again (slide 7, then 8), not ${lower.replace(/\//g, ', ')}`)
          else casedAround++
        }
        // 2. a solid one's words on its fill, on a slide and on a section
        for (const n of [1, 2]) {
          if (!(await open(theme, n))) continue
          const solid = await page.evaluate((visible) => {
            const slide = new Function(`return (${visible})()`)()
            const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
            const rgba = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = '#000'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
            const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3]))
            const under = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const b = rgba(getComputedStyle(p).backgroundColor); if (b[3] > 0.99) return b } return [255, 255, 255, 1] }
            return {
              section: slide.classList.contains('layout-section'),
              badges: [...slide.querySelectorAll('[data-smoke-solid] > .ar-badge')].map((e) => {
                const cs = getComputedStyle(e)
                return { set: e.parentElement.getAttribute('data-smoke-solid'), tone: e.textContent.trim(), fill: over(rgba(cs.backgroundColor), under(e)), words: rgba(cs.webkitTextFillColor) }
              }),
            }
          }, visible.toString())
          const where = n === 2 ? 'on a section' : 'on a slide'
          if (n === 2 && !solid.section) complaints.push(`${theme}: /${deck}'s slide 2 is not a section`)
          if (solid.badges.length !== 12) complaints.push(`${theme}: ${solid.badges.length} solid badges ${where}, not 12`)
          for (const { set, tone, fill, words } of solid.badges) {
            if (set === 'the standard colours' && !fill.every((v, i) => Math.abs(v - hex(STANDARD_FILLS[tone])[i]) <= 1))
              complaints.push(`${theme}: a solid ${tone} badge ${where} in the standard colours is filled rgb(${fill.map(Math.round).join(', ')}), not ${STANDARD_FILLS[tone]}`)
            const r = ratio(fill, words)
            worstContrast = Math.min(worstContrast, r)
            if (!(r >= 4.5)) complaints.push(`${theme}: a solid ${tone} badge ${where} in ${set} has its words, rgb(${words.slice(0, 3).join(', ')}), at ${r.toFixed(2)}:1 on its fill, rgb(${fill.map(Math.round).join(', ')}), not 4.5:1`)
          }
          // in a browser without relative colour syntax (the rules under its @supports not, the
          // tokens' and the Badge's, lifted out of it on this page): the words the theme's
          // background where they are drawn, the accent's the theme's --ar-accent-foreground
          const lifted = await page.evaluate((visible) => {
            const slide = new Function(`return (${visible})()`)()
            const sheet = new CSSStyleSheet()
            const lift = (rules) => {
              for (const r of rules) {
                if (r instanceof CSSSupportsRule && /^not\b/.test(r.conditionText.trim()) && r.conditionText.includes('color(from currentColor')) for (const x of r.cssRules) sheet.insertRule(x.cssText, sheet.cssRules.length)
                else if (r.cssRules) lift(r.cssRules)
              }
            }
            for (const s of document.styleSheets) { try { lift(s.cssRules) } catch { /* another origin's */ } }
            document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
            const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
            const rgba = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = '#000'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
            const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3]))
            const under = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const b = rgba(getComputedStyle(p).backgroundColor); if (b[3] > 0.99) return b } return [255, 255, 255, 1] }
            const out = {
              rules: sheet.cssRules.length,
              badges: [...slide.querySelectorAll('[data-smoke-solid] > .ar-badge')].map((e) => {
                const cs = getComputedStyle(e), tone = e.textContent.trim()
                return { set: e.parentElement.getAttribute('data-smoke-solid'), tone, fill: over(rgba(cs.backgroundColor), under(e)), words: rgba(cs.webkitTextFillColor), want: rgba(cs.getPropertyValue(tone === 'accent' ? '--ar-accent-foreground' : '--ar-bg-color')) }
              }),
            }
            document.adoptedStyleSheets = document.adoptedStyleSheets.filter((x) => x !== sheet)
            return out
          }, visible.toString())
          if (lifted.rules < 2) complaints.push(`${theme}: ${lifted.rules} rules for a browser without relative colour syntax (@supports not), not 2 at least (the tokens', the Badge's)`)
          for (const { set, tone, fill, words, want } of lifted.badges) {
            if (words.some((v, i) => Math.abs(v - want[i]) > 1)) complaints.push(`${theme}: without relative colour syntax, a solid ${tone} badge ${where} in ${set} has its words rgba(${words.join(', ')}), not ${tone === 'accent' ? "the theme's --ar-accent-foreground" : "the theme's background"}, rgba(${want.join(', ')})`)
            else if (set === "its theme's colours") fallbackContrast[n === 2 ? 'section' : 'slide'] = Math.min(fallbackContrast[n === 2 ? 'section' : 'slide'], ratio(fill, words))
          }
        }
        // 3. pinned: on its surface's edge, through what is positioned in it
        for (const n of [3, 4]) {
          if (!(await open(theme, n))) continue
          const pins = await page.evaluate((visible) => {
            const slide = new Function(`return (${visible})()`)()
            return [...slide.querySelectorAll('.ar-badge-pin')].map((b) => {
              let s = b.parentElement
              while (s && !getComputedStyle(s).getPropertyValue('--_ar-surface').trim()) s = s.parentElement
              const label = b.closest('[data-smoke-pin]')?.getAttribute('data-smoke-pin') ?? `the badge "${b.textContent}"`
              if (!s || !s.hasAttribute('data-smoke-pin')) return { label, lost: true }
              const r = b.getBoundingClientRect(), t = s.getBoundingClientRect()
              const k = t.width / s.offsetWidth // the stage's scale: canvas px
              return {
                label,
                dy: (r.top + r.height / 2 - t.top) / k - s.clientTop,
                dx: (r.left + r.width / 2 - t.left) / k - s.clientLeft - s.clientWidth / 2,
                size: parseFloat(getComputedStyle(b).fontSize), want: parseFloat(getComputedStyle(s).getPropertyValue('--_ar-pin-size')),
              }
            })
          }, visible.toString())
          if (pins.length !== (n === 3 ? 5 : 4)) complaints.push(`${theme}: ${pins.length} pinned badges on slide ${n}, not ${n === 3 ? 5 : 4}`)
          for (const pin of pins) {
            if (pin.lost) { complaints.push(`${theme}: the pinned badge in ${pin.label} has another surface around it than the one marked`); continue }
            if (Math.abs(pin.dy) > PIN_PLACED || Math.abs(pin.dx) > PIN_PLACED)
              complaints.push(`${theme}: the pinned badge in ${pin.label} is not on its surface's top edge, in the middle: its middle ${pin.dx.toFixed(1)}px across and ${pin.dy.toFixed(1)}px down from there`)
            else if (Math.abs(pin.size - pin.want) > 0.5)
              complaints.push(`${theme}: the pinned badge in ${pin.label} is ${pin.size}px, not its surface's badge size, ${pin.want}px`)
            else pinsPlaced++
          }
        }
        // 4. a Stat's trend mark, its token's: the default and one set on a Stat are drawn apart
        if (await open(theme, 5)) {
          const marks = page.locator('[data-smoke-icon] .ar-stat-mark')
          if ((await marks.count()) !== 2) complaints.push(`${theme}: ${await marks.count()} trend marks on slide 5, not 2`)
          else {
            const boxes = await marks.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, mask: getComputedStyle(e).maskImage || getComputedStyle(e).webkitMaskImage } }))
            const w = Math.max(1, Math.round(boxes[0].w)), h = Math.max(1, Math.round(boxes[0].h))
            const shots = []
            for (const b of boxes) shots.push((await page.screenshot({ clip: { x: Math.round(b.x), y: Math.round(b.y), width: w, height: h } })).toString('base64'))
            const apart = await page.evaluate(async (shots) => {
              const px = []
              for (const b64 of shots) {
                const img = new Image()
                img.src = `data:image/png;base64,${b64}`
                await img.decode()
                const c = document.createElement('canvas')
                c.width = img.width
                c.height = img.height
                const g = c.getContext('2d', { willReadFrequently: true })
                g.drawImage(img, 0, 0)
                px.push(g.getImageData(0, 0, img.width, img.height).data)
              }
              let differ = 0
              for (let i = 0; i < px[0].length; i += 4) if (Math.hypot(px[0][i] - px[1][i], px[0][i + 1] - px[1][i + 1], px[0][i + 2] - px[1][i + 2]) > 60) differ++
              return differ / (px[0].length / 4)
            }, shots)
            if (!boxes[1].mask.includes('rect')) complaints.push(`${theme}: a Stat's --ar-stat-icon-up is not its mark's mask (${boxes[1].mask.slice(0, 60)}…)`)
            if (!(apart > 0.25)) complaints.push(`${theme}: a Stat's mark with --ar-stat-icon-up set is drawn as the default one (${Math.round(apart * 100)} % of its pixels apart)`)
            else marksApart = Math.min(marksApart, apart)
          }
        }
        // 5. pinned, while a collapse step glides (slide 9): forward to step 2 and back, each pin's
        // middle on its surface's edge, in the middle across, within PIN_PLACED, at every frame;
        // the lines after them gliding for 3 frames at least each way, the headings that hold a
        // pin not gliding at all (they land in their new place at once, moved by the step)
        if (await open(theme, 9)) {
          for (const [key, want] of [['ArrowRight', '#/9/2'], ['ArrowLeft', '#/9/1']]) {
            await page.evaluate((visible) => {
              const slide = new Function(`return (${visible})()`)()
              const cards = [...slide.querySelectorAll('[data-smoke-glide]')]
              const holders = [...slide.querySelectorAll('[data-smoke-holds]')]
              const witnesses = [...slide.querySelectorAll('[data-smoke-witness]')]
              const running = (e) => e.getAnimations().some((a) => a.playState === 'running')
              const placed = () => holders.map((h) => h.getBoundingClientRect().top - h.closest('[data-smoke-glide]').getBoundingClientRect().top)
              // where the headings are before the key (now: a first frame may come after it)
              window.__smokeHeld = placed()
              const frames = (window.__smokeGlide = [])
              const t0 = performance.now()
              const tick = () => {
                frames.push({
                  t: performance.now() - t0,
                  gliding: witnesses.some(running),
                  holding: holders.filter(running).map((h) => h.closest('[data-smoke-glide]').getAttribute('data-smoke-glide')),
                  at: placed(),
                  pins: cards.map((card) => {
                    const b = card.querySelector('.ar-badge-pin')
                    let s = b?.parentElement
                    while (s && !getComputedStyle(s).getPropertyValue('--_ar-surface').trim()) s = s.parentElement
                    if (!b || s !== card) return { label: card.getAttribute('data-smoke-glide'), lost: true }
                    const r = b.getBoundingClientRect(), c = card.getBoundingClientRect()
                    const k = c.width / card.offsetWidth
                    const bottom = b.classList.contains('ar-badge-pin-bottom')
                    return {
                      label: card.getAttribute('data-smoke-glide'), edge: bottom ? 'bottom' : 'top',
                      dy: (r.top + r.height / 2 - c.top) / k - card.clientTop - (bottom ? card.clientHeight : 0),
                      dx: (r.left + r.width / 2 - c.left) / k - card.clientLeft - card.clientWidth / 2,
                    }
                  }),
                })
                if (performance.now() - t0 < 1000) requestAnimationFrame(tick)
              }
              requestAnimationFrame(tick)
            }, visible.toString())
            await page.keyboard.press(key)
            await pause(1300)
            const { frames, before, at } = await page.evaluate(() => ({ frames: window.__smokeGlide, before: window.__smokeHeld, at: location.hash }))
            const way = key === 'ArrowRight' ? 'forward' : 'back'
            if (!at.startsWith(want)) { complaints.push(`${theme}: ${key} on slide 9 went to ${at}, not ${want}`); break }
            const glided = frames.filter((f) => f.gliding).length
            const held = frames.filter((f) => f.holding.length)
            const still = frames.length ? before.filter((v, i) => Math.abs(frames.at(-1).at[i] - v) < 5).length : 0
            if (frames[0]?.pins.length !== 4 || frames[0]?.at.length !== 2) complaints.push(`${theme}: ${frames[0]?.pins.length ?? 0} Cards with a pinned badge and ${frames[0]?.at.length ?? 0} headings holding one on slide 9, not 4 and 2`)
            else if (glided < 3) complaints.push(`${theme}: the lines on slide 9 glide ${glided} frames going ${way} a step, not 3 at least: the pins not measured while the step glides`)
            else if (still) complaints.push(`${theme}: ${still} of the headings holding a pinned badge on slide 9 did not move going ${way} a step: what they do then not seen`)
            else if (held.length) complaints.push(`${theme}: a heading holding a pinned badge glides going ${way} a step (in ${[...new Set(held.flatMap((f) => f.holding))].join(', ')}: ${held.length} frames): it lands in its new place at once, as a glide would catch the pin`)
            else {
              glideFrames += glided
              for (let i = 0; i < 4; i++) {
                const off = frames.map((f) => ({ t: f.t, ...f.pins[i] })).filter((p) => p.lost || Math.abs(p.dy) > PIN_PLACED || Math.abs(p.dx) > PIN_PLACED)
                const p = off[0]
                if (!p) { pinsGliding++; continue }
                if (p.lost) complaints.push(`${theme}: the pinned badge in ${p.label} on slide 9 has another surface around it than its Card, ${Math.round(p.t)}ms after going ${way} a step`)
                else complaints.push(`${theme}: the pinned badge in ${p.label} leaves its ${p.edge} edge while a collapse step glides, going ${way}: ${off.length} of ${frames.length} frames, the first ${Math.round(p.t)}ms in, its middle ${p.dx.toFixed(1)}px across and ${p.dy.toFixed(1)}px down from there`)
              }
            }
          }
        }
      }
    } finally {
      await page.context().close()
    }
    console.log(`  ${mode} badges: ${complaints.length ? 'problems below' : `words in the middle, each look in a heading, a table's cell, a kicker and pinned on a Card: ${measured.ex} of short letters on their x-height (within ${BADGE_CENTRING.ex}px: at most ${worstGap.ex.toFixed(1)}px apart on average, ${worstShifted.ex.toFixed(1)}px at one position), ${measured.cap} in capitals on their capitals' height (within ${BADGE_CENTRING.cap}px: ${worstGap.cap.toFixed(1)}px, ${worstShifted.cap.toFixed(1)}px), typed so, by .upper and by --ar-badge-case, ${measured.rise} with a capital or tall letters on the height their ink rises to (a descender hanging below, an accented capital, one a step shows; within ${BADGE_CENTRING.rise}px: ${worstGap.rise.toFixed(1)}px, ${worstShifted.rise.toFixed(1)}px); one height in all three (${heightsCompared} pairs, within ${BADGE_HEIGHTS}px: at most ${worstHeight.toFixed(2)}px apart), and ${rowsMeasured} rows of both on one line (${worstRow.toFixed(2)}px at most); a Badge's case read again when its words change, and when --ar-badge-case around it does (none, then uppercase; with no transition on it, on entering its slide again: in ${casedAround} themes), its own --ar-badge-case: none winning over a line in capitals; solid ones' words at 4.5:1 at least on their fill (lowest ${worstContrast.toFixed(2)}:1) in every tone, the accent's too, on a slide and on a section, in the theme's colours and the standard ones, and without relative colour syntax the theme's background (the accent's: its --ar-accent-foreground), in the theme's colours at ${fallbackContrast.slide.toFixed(2)}:1 at least on a slide, ${fallbackContrast.section.toFixed(2)}:1 on a section (not checked against 4.5:1); ${pinsPlaced} pins on their surface's edge, at its badge size, through a ruled table's rows, a pro, a Timeline's item and a Process's step, and ${pinsGliding} at every frame while a collapse step glides, forward and back (in a heading that holds it, a sticky one too, which lands at once and does not glide; on a growing Card's bottom edge; on a Card's top edge: ${glideFrames} frames of the step gliding); a Stat's trend mark its token's (set, ${Math.round(marksApart * 100)} % of its pixels apart from the default at least), in ${themes.join(', ')}`}`)
    for (const c of complaints) fail(`${mode} badges: ${c}`)
  }

  // Avatars (header, 4m), on the eleventh deck (AVATARS), at 1600x900, in canvas px: stacked and
  // inline, each in a grid; the initials, worked out or given, in a tone, and the silhouette; a
  // logo's tile and a face; what each picture says it is, in its attributes and in the
  // accessibility tree (Playwright's roles, which leave out what is aria-hidden); a Quote's author;
  // the colour tokens; a picture that arrives late or fails, live and in the export (its pictures
  // answered here: smoke-avatar.svg, held until let go, or a 500); initials of graphemes; and the
  // initials' contrast on their tile in every built-in theme (themes)
  async function avatars(base, mode, themes) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    const complaints = []
    // (what a picture the smoke fails on purpose says, in development, is no complaint)
    const failing = (m) => m.text().includes('smoke-avatar') || (m.location()?.url ?? '').includes('smoke-avatar')
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && !failing(m) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const gates = {}
    const gate = (key) => (gates[key] ??= (() => { let open; const held = new Promise((r) => { open = r }); return { held, open } })())
    await page.route((url) => url.pathname.endsWith('/smoke-avatar.svg'), async (route) => {
      const key = new URL(route.request().url()).search.slice(1)
      // (a request let go once the page is closing is no one's to answer)
      if (key.startsWith('fail')) return route.fulfill({ status: 500, body: 'not now' }).catch(() => {})
      if (key.startsWith('held')) await gate(key).held
      await route.fulfill({ status: 200, contentType: 'image/svg+xml', headers: { 'cache-control': 'no-store' }, body: AVATAR_SVG }).catch(() => {})
    })
    const at = async (n) => {
      await page.evaluate((h) => { location.hash = h }, `#/${n}/1`)
      await page.waitForFunction((h) => location.hash === h, `#/${n}/1`, { timeout: 5_000 }).catch(() => {})
      await page.waitForFunction(() => !document.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded', null, { timeout: 15_000 }).catch(() => {})
      await pause(700)
    }
    // the n-th slide's Avatars: each one's boxes (its root, its box, its picture, its text, its
    // name, its role, its slot: from the slide's corner), its picture's look, its initials and what
    // it says; and the colours the palette's accent and info resolve to on that slide, as the
    // initials draw them (with 15 % of the slide's text colour: Avatar.vue)
    const read = (n) => page.evaluate((i) => {
      const s = document.querySelector('.ar-stage').querySelectorAll('.ar-slide')[i]
      const k = s.getBoundingClientRect().width / s.offsetWidth
      const sr = s.getBoundingClientRect()
      const box = (el) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { l: (r.left - sr.left) / k, r: (r.right - sr.left) / k, t: (r.top - sr.top) / k, b: (r.bottom - sr.top) / k, w: r.width / k, h: r.height / k }
      }
      const probe = (v) => {
        const p = document.createElement('span')
        p.style.color = `color-mix(in oklab, var(${v}) 85%, currentColor)`
        s.append(p)
        const c = getComputedStyle(p).color
        p.remove()
        return c
      }
      const figcaption = s.querySelector('.ar-quote-author')
      return {
        accent: probe('--ar-accent-color'), info: probe('--ar-info-color'),
        dash: figcaption ? getComputedStyle(figcaption, '::before').content : null,
        authored: !!figcaption?.querySelector(':scope > .ar-avatar.ar-avatar-inline'),
        avatars: [...s.querySelectorAll('.ar-avatar')].map((a) => {
          const pic = a.querySelector('.ar-avatar-picture')
          const pcs = getComputedStyle(pic)
          const ini = pic.querySelector('.ar-avatar-initials')
          const ics = getComputedStyle(ini)
          const img = pic.querySelector('.ar-img img')
          return {
            cls: [...a.classList].filter((c) => c.startsWith('av-')).join(' ') || `#${[...s.querySelectorAll('.ar-avatar')].indexOf(a) + 1}`,
            root: box(a), box: box(a.querySelector('.ar-avatar-box')), pic: box(pic), text: box(a.querySelector('.ar-avatar-text')),
            name: box(a.querySelector('.ar-avatar-name')), role: box(a.querySelector('.ar-avatar-role')), more: box(a.querySelector('.ar-avatar-more')),
            names: a.querySelectorAll('.ar-avatar-name').length,
            radius: parseFloat(pcs.borderTopLeftRadius), bg: pcs.backgroundColor, color: pcs.color,
            letters: ini.textContent, shown: ics.visibility, lettersHidden: ini.getAttribute('aria-hidden'), ink: ics.backgroundColor,
            mask: `${ics.maskImage || ''}${ics.webkitMaskImage || ''}`, size: parseFloat(ics.fontSize),
            img: img && { fit: getComputedStyle(img).objectFit, alt: img.getAttribute('alt'), ...box(img) },
            aria: pic.getAttribute('role'), label: pic.getAttribute('aria-label'), hidden: pic.getAttribute('aria-hidden'),
            unnamed: a.hasAttribute('data-ar-unnamed'),
          }
        }),
      }
    }, n - 1)
    const near = (a, b, by = 1.5) => Math.abs(a - b) <= by
    const mid = (b) => (b.l + b.r) / 2
    const midY = (b) => (b.t + b.b) / 2
    const clear = 'rgba(0, 0, 0, 0)'
    try {
      await page.goto(new URL('avatars#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(500)
      // 1, stacked in a grid: the picture over the text, the name, the role and the slot centred
      // under it, the Avatar's box in the middle of its block; its picture a circle
      await at(1)
      let got = await read(1)
      if (got.avatars.length !== 3) complaints.push(`stacked: ${got.avatars.length} Avatars, not 3`)
      for (const a of got.avatars) {
        const where = `stacked ${a.cls}`
        if (!(a.pic.b <= a.text.t + 0.5)) complaints.push(`${where}: its picture (to ${a.pic.b.toFixed(1)}) is not over its text (from ${a.text.t.toFixed(1)})`)
        for (const [part, b] of [['text', a.text], ['name', a.name], ['role', a.role], ['slot', a.more]])
          if (b && !near(mid(b), mid(a.pic))) complaints.push(`${where}: its ${part} is centred at ${mid(b).toFixed(1)}, not under its picture (${mid(a.pic).toFixed(1)})`)
        if (!near(mid(a.box), mid(a.root))) complaints.push(`${where}: its box is centred at ${mid(a.box).toFixed(1)}, not in the middle of its block (${mid(a.root).toFixed(1)})`)
        if (!near(a.pic.w, a.pic.h, 0.5) || a.radius < a.pic.w / 2 - 0.5) complaints.push(`${where}: its picture is ${a.pic.w.toFixed(1)}x${a.pic.h.toFixed(1)}, its corners ${a.radius}px, not a circle`)
      }
      // 2, inline in a grid: the picture at the start, the text beside it, in the middle of its
      // height, its lines at its start; the Avatar's box in the middle of its block
      await at(2)
      got = await read(2)
      if (got.avatars.length !== 3) complaints.push(`inline: ${got.avatars.length} Avatars, not 3`)
      for (const a of got.avatars) {
        const where = `inline ${a.cls}`
        if (!(a.pic.r < a.text.l)) complaints.push(`${where}: its picture (to ${a.pic.r.toFixed(1)}) is not before its text (from ${a.text.l.toFixed(1)})`)
        if (!near(midY(a.pic), midY(a.text))) complaints.push(`${where}: its text's middle is at ${midY(a.text).toFixed(1)}, not its picture's (${midY(a.pic).toFixed(1)})`)
        for (const [part, b] of [['name', a.name], ['role', a.role], ['slot', a.more]])
          if (b && !near(b.l, a.text.l, 0.5)) complaints.push(`${where}: its ${part} starts at ${b.l.toFixed(1)}, not at its text's start (${a.text.l.toFixed(1)})`)
        if (!near(mid(a.box), mid(a.root))) complaints.push(`${where}: its box is centred at ${mid(a.box).toFixed(1)}, not in the middle of its block (${mid(a.root).toFixed(1)})`)
      }
      // 3, the initials: worked out of the name (first and last word; one word, its letter; the
      // accented capitals of another script's case), given, in a tone (the palette's colour) or
      // neutral, drawn and hidden from a screen reader; three letters smaller; none, a silhouette
      await at(3)
      got = await read(3)
      const by = Object.fromEntries(got.avatars.map((a) => [a.cls, a]))
      for (const [cls, letters] of AVATAR_INITIALS) {
        const a = by[cls]
        if (!a) { complaints.push(`initials: no Avatar.${cls}`); continue }
        if (a.letters !== letters) complaints.push(`initials ${cls}: "${a.letters}", not "${letters}"`)
        if (a.shown !== 'visible') complaints.push(`initials ${cls}: ${a.shown}, not shown (no picture)`)
        if (a.lettersHidden !== 'true') complaints.push(`initials ${cls}: not aria-hidden (the picture says who it is, not its letters)`)
        if (!letters && !/url\(/.test(a.mask)) complaints.push(`initials ${cls}: no letters and no silhouette (mask ${a.mask || 'none'})`)
        if (a.img) complaints.push(`initials ${cls}: a picture drawn where none was given`)
      }
      if (by['av-given'] && by['av-two'] && !(by['av-given'].size < by['av-two'].size)) complaints.push(`initials: three letters at ${by['av-given'].size}px, not smaller than two (${by['av-two'].size}px)`)
      if (by['av-accent'] && by['av-accent'].color !== got.accent) complaints.push(`initials av-accent: in ${by['av-accent'].color}, not the accent (${got.accent})`)
      if (by['av-info'] && by['av-info'].color !== got.info) complaints.push(`initials av-info: in ${by['av-info'].color}, not info\'s colour (${got.info})`)
      if (by['av-two'] && [got.accent, got.info].includes(by['av-two'].color)) complaints.push(`initials av-two: neutral by default, but in ${by['av-two'].color}`)
      if (by['av-two'] && by['av-two'].bg === clear) complaints.push('initials av-two: no tint behind them')
      // 4, logos: a tile half as wide again as it is tall, its corners short of a capsule's, on
      // the tint; its picture whole (contain) and inside it, with room around, the initials under
      // it hidden; or its initials, shown; beside a face: a circle its picture covers (cover), on
      // no tint, its initials hidden
      await at(4)
      got = await read(4)
      const logos = Object.fromEntries(got.avatars.map((a) => [a.cls, a]))
      for (const cls of ['av-logo-pic', 'av-logo-ini']) {
        const a = logos[cls]
        if (!a) { complaints.push(`logo: no Avatar.${cls}`); continue }
        if (!near(a.pic.w, a.pic.h * 1.5, 1)) complaints.push(`logo ${cls}: its tile is ${a.pic.w.toFixed(1)}x${a.pic.h.toFixed(1)}, not 3:2`)
        if (!(a.radius < a.pic.h / 2)) complaints.push(`logo ${cls}: its corners are ${a.radius}px, a capsule\'s, not a tile\'s`)
        if (a.bg === clear) complaints.push(`logo ${cls}: no tint behind it`)
      }
      const lp = logos['av-logo-pic']
      if (lp) {
        if (lp.img?.fit !== 'contain') complaints.push(`logo av-logo-pic: its picture is ${lp.img?.fit ?? 'not drawn'}, not contain`)
        else if (!(lp.img.l > lp.pic.l + 1 && lp.img.r < lp.pic.r - 1 && lp.img.t > lp.pic.t + 1 && lp.img.b < lp.pic.b - 1)) complaints.push('logo av-logo-pic: its picture is not inside its tile with room around it')
        if (lp.shown !== 'hidden') complaints.push('logo av-logo-pic: its initials show over its picture')
      }
      if (logos['av-logo-ini'] && (logos['av-logo-ini'].letters !== 'NT' || logos['av-logo-ini'].shown !== 'visible')) complaints.push(`logo av-logo-ini: its initials are "${logos['av-logo-ini'].letters}", ${logos['av-logo-ini'].shown}, not "NT", shown`)
      const face = logos['av-face']
      if (face) {
        if (!near(face.pic.w, face.pic.h, 0.5) || face.radius < face.pic.w / 2 - 0.5) complaints.push(`a face: its picture is ${face.pic.w.toFixed(1)}x${face.pic.h.toFixed(1)}, its corners ${face.radius}px, not a circle`)
        if (face.img?.fit !== 'cover' || !near(face.img.w, face.pic.w, 1)) complaints.push(`a face: its picture is ${face.img?.fit ?? 'not drawn'}, ${face.img?.w.toFixed(1)}px wide, not cover, as wide as its circle`)
        if (face.bg !== clear || face.shown !== 'hidden') complaints.push(`a face: ${face.bg} behind its picture, its initials ${face.shown}, not none and hidden`)
      } else complaints.push('logo: no Avatar.av-face')
      // 5, who it is: with a name drawn, its picture is decoration (the name read once, as text);
      // alone, its alt names it (over its initials too); alt="" is decoration; none of them marked
      // for the lint. Then the accessibility tree: the two named by their alt, and nothing more
      await at(5)
      got = await read(5)
      const said = Object.fromEntries(got.avatars.map((a) => [a.cls, a]))
      const wantSaid = {
        'av-named': { aria: null, label: null, hidden: 'true', names: 1 },
        'av-alt': { aria: 'img', label: 'Ben Okafor', hidden: null, names: 0 },
        'av-deco': { aria: null, label: null, hidden: 'true', names: 0 },
        'av-initials-alt': { aria: 'img', label: 'Chen Wei', hidden: null, names: 0 },
      }
      for (const [cls, want] of Object.entries(wantSaid)) {
        const a = said[cls]
        if (!a) { complaints.push(`who it is: no Avatar.${cls}`); continue }
        const is = { aria: a.aria, label: a.label, hidden: a.hidden, names: a.names }
        if (JSON.stringify(is) !== JSON.stringify(want)) complaints.push(`who it is ${cls}: ${JSON.stringify(is)}, not ${JSON.stringify(want)}`)
        if (a.unnamed) complaints.push(`who it is ${cls}: marked data-ar-unnamed`)
        if (a.img && a.img.alt !== '') complaints.push(`who it is ${cls}: its <img> has alt "${a.img.alt}", not "" (the picture\'s box says it)`)
      }
      const tree = await page.locator('.ar-stage .ar-slide').nth(4).getByRole('img').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))
      if (JSON.stringify(tree) !== JSON.stringify(['Ben Okafor', 'Chen Wei'])) complaints.push(`who it is: the accessibility tree has the images ${JSON.stringify(tree)}, not ["Ben Okafor","Chen Wei"]`)
      // 6, a Quote's author template holding an inline Avatar: no dash before it
      await at(6)
      got = await read(6)
      if (!got.authored) complaints.push('a quote\'s author: no inline Avatar as its figcaption\'s')
      if (got.dash !== 'none') complaints.push(`a quote\'s author: a dash before the Avatar (${got.dash})`)
      // 8, the colour tokens: --ar-avatar-color and --ar-avatar-tint set around Avatars of a tone,
      // of none (neutral) and with no letters (a silhouette) win over their tone, as given; set on
      // one, its colour too
      await at(8)
      got = await read(8)
      const own = Object.fromEntries(got.avatars.map((a) => [a.cls, a]))
      for (const cls of ['av-own-warning', 'av-own-neutral', 'av-own-none']) {
        const a = own[cls]
        if (!a) { complaints.push(`own colours: no Avatar.${cls}`); continue }
        if (a.color !== AVATAR_OWN.color || a.bg !== AVATAR_OWN.tint) complaints.push(`own colours ${cls}: its initials in ${a.color} on ${a.bg}, not --ar-avatar-color (${AVATAR_OWN.color}) on --ar-avatar-tint (${AVATAR_OWN.tint}), set around it, over its tone`)
      }
      if (own['av-own-none'] && own['av-own-none'].ink !== AVATAR_OWN.color) complaints.push(`own colours av-own-none: its silhouette in ${own['av-own-none'].ink}, not ${AVATAR_OWN.color}`)
      if (!own['av-own-self']) complaints.push('own colours: no Avatar.av-own-self')
      else if (own['av-own-self'].color !== AVATAR_OWN.self || own['av-own-self'].bg === clear) complaints.push(`own colours av-own-self: its initials in ${own['av-own-self'].color} on ${own['av-own-self'].bg}, not ${AVATAR_OWN.self} (--ar-avatar-color on it) on its tone's tint`)
      // 9, a picture that arrives late (its src set from here, answered by the route above): its
      // initials, on their tint, until it has loaded, the picture unseen meanwhile and its Img busy;
      // then the picture alone; one that fails, its initials; a src after a failure and one after a
      // loaded picture, the initials again until the new one is in. Its box the same throughout
      await at(9)
      const loading = () => page.evaluate(() => {
        const pic = document.querySelector('.ar-stage').querySelector('.av-slow .ar-avatar-picture')
        const img = pic.querySelector(':scope > .ar-img')
        const r = pic.getBoundingClientRect()
        return {
          img: !!img, busy: img?.getAttribute('data-ar-busy') ?? null, missing: !!img?.classList.contains('ar-img-missing'),
          loaded: (img?.querySelector('img')?.naturalWidth ?? 0) > 0, picture: img ? getComputedStyle(img).visibility : null,
          initials: getComputedStyle(pic.querySelector('.ar-avatar-initials')).visibility, tint: getComputedStyle(pic).backgroundColor, w: r.width, h: r.height,
        }
      })
      const state = (g) => `${!g.img ? 'no picture' : g.busy ? 'busy' : g.missing ? 'missing' : g.loaded ? 'loaded' : 'neither busy nor loaded'}, the picture ${g.picture ?? 'none'}, its initials ${g.initials}, ${g.tint === clear ? 'no tint' : 'on their tint'}`
      const first = await loading()
      const sameBox = (g, what) => (near(g.w, first.w, 0.5) && near(g.h, first.h, 0.5)) || complaints.push(`${what}: its picture is ${g.w.toFixed(1)}x${g.h.toFixed(1)}, not ${first.w.toFixed(1)}x${first.h.toFixed(1)} as with none`)
      const given = async (src) => {
        await page.evaluate((v) => window.smokeAvatarSrc(v), src)
        await pause(300)
        return loading()
      }
      const settled = (what) => page.waitForFunction(() => {
        const img = document.querySelector('.ar-stage').querySelector('.av-slow .ar-img')
        return !!img && !img.hasAttribute('data-ar-busy')
      }, null, { timeout: 10_000 }).then(() => true, () => { complaints.push(`${what}: still busy after 10 s`); return false })
      const waiting = (g, what) => {
        if (!g.busy || g.picture !== 'hidden' || g.initials !== 'visible' || g.tint === clear) complaints.push(`${what}: ${state(g)}, not busy, its initials on their tint, the picture unseen`)
        sameBox(g, what)
      }
      const shown = async (what) => {
        if (!(await settled(what))) return
        const g = await loading()
        if (!g.loaded || g.picture !== 'visible' || g.initials !== 'hidden' || g.tint !== clear) complaints.push(`${what}: ${state(g)}, not loaded, the picture alone`)
        sameBox(g, what)
      }
      if (first.img || first.initials !== 'visible') complaints.push(`loading, no src yet: ${state(first)}, not its initials`)
      waiting(await given('/smoke-avatar.svg?held-1'), 'a picture loading')
      gate('held-1').open()
      await shown('the picture, let go')
      await given('/smoke-avatar.svg?fail-1')
      if (await settled('a picture that fails')) {
        const g = await loading()
        if (!g.missing || g.initials !== 'visible' || g.tint === clear) complaints.push(`a picture that fails: ${state(g)}, not missing, its initials on their tint`)
        sameBox(g, 'a picture that fails')
      }
      waiting(await given('/smoke-avatar.svg?held-2'), 'another src, after a failure, loading')
      gate('held-2').open()
      await shown('the other picture, let go')
      waiting(await given('/smoke-avatar.svg?held-3'), 'another src, after a loaded picture, loading')
      gate('held-3').open()
      await shown('the third picture, let go')
      // 10, initials that are graphemes of more than one code point: a letter and a combining
      // accent, an emoji of several joined, whole; two of them, at two letters' size
      await at(10)
      got = await read(10)
      const marks = Object.fromEntries(got.avatars.map((a) => [a.cls, a]))
      for (const [cls, , letters] of AVATAR_GRAPHEMES) {
        const a = marks[cls]
        if (!a) { complaints.push(`graphemes: no Avatar.${cls}`); continue }
        if (a.letters !== letters) complaints.push(`graphemes ${cls}: ${JSON.stringify(a.letters)}, not ${JSON.stringify(letters)}`)
        if (by['av-two'] && !near(a.size, by['av-two'].size, 0.01)) complaints.push(`graphemes ${cls}: at ${a.size}px, not two letters' ${by['av-two'].size}px`)
      }
      // 7, the initials' contrast on their tile, in every built-in theme, every tone, at the top
      // of a slide (where a theme's glow is: aurora's): each tile's pixels, its letters hidden,
      // against its letters' colour, AVATAR_CONTRAST at least
      const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
      const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
      const lowest = {}
      for (const theme of themes) {
        await page.goto(new URL(`avatars?theme=${encodeURIComponent(theme)}#/7/1`, base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        await page.waitForFunction(() => !document.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded', null, { timeout: 15_000 }).catch(() => {})
        await pause(900)
        const tiles = await page.evaluate(() => {
          const worn = document.querySelector('.ar-viewport[data-theme]')?.getAttribute('data-theme')
          const s = document.querySelector('.ar-stage').querySelectorAll('.ar-slide')[6]
          const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
          const rgba = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = '#000'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data] }
          return { worn, tiles: [...s.querySelectorAll('.av-tone .ar-avatar-picture')].map((pic) => {
            pic.querySelector('.ar-avatar-initials').style.visibility = 'hidden'
            const r = pic.getBoundingClientRect()
            return { color: rgba(getComputedStyle(pic).color), x: r.x, y: r.y, w: r.width, h: r.height }
          }) }
        })
        if (tiles.worn !== theme) { complaints.push(`contrast: ?theme=${theme} wears ${tiles.worn}`); continue }
        if (tiles.tiles.length !== AVATAR_TONES.length) { complaints.push(`contrast in ${theme}: ${tiles.tiles.length} tiles, not ${AVATAR_TONES.length}`); continue }
        const shot = (await page.screenshot()).toString('base64')
        // each tile's pixels inside 60 % of its circle, every other one
        const pixels = await page.evaluate(async ([shot, tiles]) => {
          const img = new Image()
          img.src = 'data:image/png;base64,' + shot
          await img.decode()
          const c = document.createElement('canvas')
          c.width = img.width
          c.height = img.height
          const x = c.getContext('2d', { willReadFrequently: true })
          x.drawImage(img, 0, 0)
          return tiles.map((t) => {
            const out = []
            const cx = t.x + t.w / 2, cy = t.y + t.h / 2, r = Math.min(t.w, t.h) * 0.3
            for (let j = Math.ceil(cy - r); j <= cy + r; j += 2) for (let i = Math.ceil(cx - r); i <= cx + r; i += 2) {
              if ((i - cx) ** 2 + (j - cy) ** 2 > r * r) continue
              const d = x.getImageData(i, j, 1, 1).data
              out.push([d[0], d[1], d[2]])
            }
            return out
          })
        }, [shot, tiles.tiles])
        for (const [i, t] of tiles.tiles.entries()) {
          if (t.color[3] !== 255) complaints.push(`contrast in ${theme}, ${AVATAR_TONES[i][0]}: its initials' colour is translucent (${t.color.join(', ')})`)
          const worst = Math.min(...pixels[i].map((p) => ratio(t.color, p)))
          if (!(worst >= AVATAR_CONTRAST)) complaints.push(`contrast in ${theme}, ${AVATAR_TONES[i][0]}: its initials rgb(${t.color.slice(0, 3).join(', ')}) at ${worst.toFixed(2)}:1 on their tile, not ${AVATAR_CONTRAST}:1`)
          if (!(lowest[theme]?.[1] <= worst)) lowest[theme] = [AVATAR_TONES[i][0], worst]
        }
      }
      // the export: the Loading Avatar given a picture from its start (smokeAvatarStart), answered
      // late: its page has the picture, its initials hidden, nothing stalled; answered with a 500:
      // its initials, the picture in Ready's missing
      for (const key of ['late', 'fail']) {
        const context = await browser.newContext({ viewport: { width: 1600, height: 900 } })
        try {
          const book = await context.newPage()
          await context.addInitScript((src) => { window.smokeAvatarStart = src }, `/smoke-avatar.svg?${key}`)
          await book.route((url) => url.pathname.endsWith('/smoke-avatar.svg'), async (route) => {
            if (key === 'fail') return route.fulfill({ status: 500, body: 'not now' }).catch(() => {})
            await pause(1500)
            await route.fulfill({ status: 200, contentType: 'image/svg+xml', headers: { 'cache-control': 'no-store' }, body: AVATAR_SVG }).catch(() => {})
          })
          await book.goto(new URL('avatars?export', base).href)
          await book.waitForSelector('.ar-export-done', { state: 'attached', timeout: 60_000 })
          const out = await book.evaluate(() => ({
            stalled: window.__araoReady?.stalled ?? null, missing: window.__araoReady?.missing ?? null,
            pages: [...document.querySelectorAll('.ar-book .av-slow .ar-avatar-picture')].map((pic) => {
              const img = pic.querySelector(':scope > .ar-img')
              return { img: !!img, busy: !!img?.hasAttribute('data-ar-busy'), missing: !!img?.classList.contains('ar-img-missing'), picture: img ? getComputedStyle(img).visibility : null, initials: getComputedStyle(pic.querySelector('.ar-avatar-initials')).visibility }
            }),
          }))
          const what = `the export, its Avatar's picture ${key === 'late' ? 'answered late' : 'failing'}`
          if (out.pages.length !== 1) complaints.push(`${what}: ${out.pages.length} pages with it, not 1`)
          for (const p of out.pages) {
            const ok = key === 'late' ? p.img && !p.busy && !p.missing && p.picture === 'visible' && p.initials === 'hidden' : p.img && !p.busy && p.missing && p.initials === 'visible'
            if (!ok) complaints.push(`${what}: its page has ${JSON.stringify(p)}, not ${key === 'late' ? 'the picture alone' : 'its initials'}`)
          }
          if (out.stalled?.length) complaints.push(`${what}: stalled ${out.stalled.join(', ')}`)
          if (key === 'fail' && !out.missing?.includes('smoke-avatar.svg')) complaints.push(`${what}: missing is ${JSON.stringify(out.missing)}, without smoke-avatar.svg`)
          if (key === 'late' && out.missing?.length) complaints.push(`${what}: missing ${out.missing.join(', ')}`)
        } finally {
          await context.close()
        }
      }
      console.log(`  ${mode} avatars: ${complaints.length ? 'problems below' : `stacked and inline in a grid, centred in their blocks; initials worked out, given, toned, a silhouette, a letter with a combining accent and an emoji of several joined whole; a logo\'s tile and a face; a name drawn leaves the picture as decoration, an alt names it; a quote\'s author; --ar-avatar-color and -tint over the tone, around them and on one; a picture's initials until it has loaded (held, failed, another src after either), in the export too; the initials at ${AVATAR_CONTRAST}:1 at least on their tile in every tone (lowest ${Object.entries(lowest).map(([t, [tone, r]]) => `${t} ${tone} ${r.toFixed(2)}`).join(', ')})`}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} avatars: ${c}`)
  }

  // QR codes (header, 4o), on the twelfth deck (QR_CODES), at 1920x1080. 1. The code's chunk:
  // fetched by no deck without a QR (the second deck), and by this one: under preview the one
  // asset of the build that holds the encoder (uqr; QR_MARK, a message of its own), which the
  // entry does not; under dev the library's Qr chunk (dist/Qr-*.js), and the encoder from the dev
  // server's prebundled dependencies (.vite/deps: optimized as it starts, not when a deck first
  // draws a code, which would reload the page). 2. In every built-in theme, each slide's codes
  // drawn and decoded as drawn to their values (QR_VALUES), with jsQR (dark on light: never
  // inverted), then paulmillr's qr where jsQR reads nothing (the one in dots), as check-deck
  // does; the one in dots, its eyes hidden, read by neither; their tiles and inks (a light
  // theme: none, the slide's text; a dark one: its text colour, its background the ink; on a
  // section and over a Background's picture, in every theme, the lighter of the theme's colours
  // the tile and the darker the ink, or no tile on a section light enough, as carbon's;
  // Qr.elevated a surface); a logo's plate clear of every module
  // (with the plate hidden, its box the tile's colour); the shapes their props and tokens give.
  // Any console message fails (the QR lint says nothing of these). 3. The export's book, the
  // chunk held back on its way: ready only once every code is drawn, nothing stalled, no QR
  // finding, each copy of the gradient code its own gradient, the deck's own SVG beside it its ids
  // as written and drawn in its colour. 4. Under preview, two logos held
  // back in the export: the one past the wait stalls its own code's busy name, and only that
  const jsqr = createRequire(join(repo, 'package.json'))('jsqr')
  const jsQR = jsqr.default ?? jsqr
  // and paulmillr's qr, tried where jsQR reads nothing (it reads the codes drawn in dots, which
  // jsQR misses): what check-deck does
  const { decodeQR } = await import(pathToFileURL(createRequire(join(repo, 'package.json')).resolve('qr/decode.js')).href)
  const decoded = (px) => {
    try { const said = jsQR(px.data, px.width, px.height, { inversionAttempts: 'dontInvert' })?.data; if (said != null) return said } catch {}
    try { return decodeQR({ width: px.width, height: px.height, data: px.data }) ?? null } catch { return null }
  }
  const QR_MARK = 'Version value out of range'
  // a screenshot's pixels (PNG, as page.screenshot gives it), read in the page: { width, height, data }
  const pixelsOf = async (page, png) => {
    const got = await page.evaluate(async (b64) => {
      const img = new Image()
      img.src = `data:image/png;base64,${b64}`
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0)
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      let bytes = ''
      for (let at = 0; at < data.length; at += 0x8000) bytes += String.fromCharCode.apply(null, data.subarray(at, at + 0x8000))
      return { width: canvas.width, height: canvas.height, data: btoa(bytes) }
    }, png.toString('base64'))
    return { width: got.width, height: got.height, data: new Uint8ClampedArray(Buffer.from(got.data, 'base64')) }
  }
  // WCAG's luminance and contrast, of [r, g, b] or a computed rgb()/rgba()
  const rgbIn = (c) => (typeof c === 'string' ? (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) : c)
  const lum = (c) => {
    const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    const [r, g, b] = rgbIn(c)
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  }
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
  }
  async function qrCodes(base, mode, themes) {
    const deck = basename(QR_CODES[0], '.vue').toLowerCase()
    const complaints = []
    const listen = (page) => {
      page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
      page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    }
    // 1. the chunk: under preview, the asset that holds the encoder
    let chunk = null
    if (mode === 'preview') {
      const assets = join(project, 'dist', 'assets')
      const holding = []
      for (const f of (await readdir(assets)).filter((f) => f.endsWith('.js')))
        if ((await readFile(join(assets, f), 'utf8')).includes(QR_MARK)) holding.push(f)
      const entry = (await readFile(join(project, 'dist', 'index.html'), 'utf8')).match(/<script[^>]+src="[^"]*\/assets\/([^"]+\.js)"/)?.[1]
      if (holding.length !== 1) complaints.push(`the build has ${holding.length} assets holding the QR encoder (${holding.join(', ') || 'none'}), not one chunk of its own`)
      else if (holding[0] === entry) complaints.push(`the QR encoder is in the entry chunk (${entry}), not in a chunk of its own`)
      else chunk = holding[0]
    }
    const asks = mode === 'preview'
      ? (url) => !!chunk && new URL(url).pathname.endsWith(`/assets/${chunk}`)
      : (url) => /\/dist\/Qr-[^/]*\.js$|uqr/.test(new URL(url).pathname)
    const fetched = async (path) => {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
      listen(page)
      const urls = []
      page.on('request', (r) => urls.push(r.url()))
      try {
        await page.goto(new URL(path, base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        await page.waitForLoadState('networkidle').catch(() => {})
        await pause(500)
        return urls.filter(asks)
      } finally {
        await page.close()
      }
    }
    const without = await fetched(`${second}#/1/1`)
    if (without.length) complaints.push(`the second deck, with no QR, fetched the QR's code: ${without.join(', ')}`)
    const withQr = await fetched(`${deck}#/1/1`)
    if (!withQr.length) complaints.push('the deck with QR codes did not fetch the QR chunk')
    if (mode === 'dev' && !withQr.some((u) => /\/\.vite\/deps\/[^?]*uqr/.test(u))) complaints.push(`the encoder is not the dev server's prebundled uqr (.vite/deps): ${withQr.join(', ') || 'none fetched'}`)

    // 2. every theme, every slide, every code
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    listen(page)
    const seen = { light: 0, dark: 0, read: 0 }
    try {
      for (const theme of themes) {
        await page.goto(new URL(`${deck}?theme=${encodeURIComponent(theme)}#/1/1`, base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        for (let n = 1; n <= QR_SLIDES; n++) {
          const where = `${theme}, slide ${n}`
          await page.evaluate((h) => { location.hash = h }, `#/${n}/1`)
          const drawn = await page.waitForFunction((i) => {
            const s = document.querySelector('.ar-viewport > .ar-stage')?.querySelectorAll('.ar-slide')[i]
            const codes = s ? [...s.querySelectorAll('.ar-qr')] : []
            return location.hash.startsWith(`#/${i + 1}/`) && codes.length > 0 && codes.every((c) => c.dataset.arQrVersion)
              && !s.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded'
          }, n - 1, { timeout: 30_000 }).then(() => true, () => false)
          if (!drawn) { complaints.push(`${where}: its codes are not drawn`); continue }
          await pause(500) // the slide's transition
          const got = await page.evaluate((i) => {
            const s = document.querySelector('.ar-viewport > .ar-stage').querySelectorAll('.ar-slide')[i]
            const probe = (v) => {
              const p = document.createElement('span')
              p.style.color = `var(${v})`
              s.append(p)
              const c = getComputedStyle(p).color
              p.remove()
              return c
            }
            const rect = (el) => {
              const r = el.getBoundingClientRect()
              return { x: r.x, y: r.y, width: r.width, height: r.height }
            }
            return {
              fg: probe('--ar-fg-color'), bg: probe('--ar-bg-color'),
              codes: [...s.querySelectorAll('.ar-qr')].map((q, k) => {
                const cs = getComputedStyle(q)
                const plate = q.querySelector('.ar-qr-logo')
                return {
                  k, cls: [...q.classList].find((c) => c.startsWith('smoke-qr-')) ?? '?', value: q.dataset.arQrValue,
                  box: rect(q), side: 17 + 4 * Number(q.dataset.arQrVersion) + 2 * parseFloat(cs.getPropertyValue('--_ar-qr-quiet-zone')),
                  tile: cs.backgroundColor, border: cs.borderTopStyle, shadow: cs.boxShadow,
                  ink: cs.color,
                  modules: q.querySelector('.ar-qr-modules').getAttribute('d') ?? '',
                  eyeOuter: cs.getPropertyValue('--_ar-qr-eye-outer').trim(),
                  frame: q.querySelector('.ar-qr-eye-outer')?.getAttribute('d') ?? '',
                  plate: plate && rect(plate),
                }
              }),
            }
          }, n - 1)
          const dark = lum(got.fg) > lum(got.bg)
          seen[dark ? 'dark' : 'light']++
          const clear = 'rgba(0, 0, 0, 0)'
          const [lighter, darker] = dark ? [got.fg, got.bg] : [got.bg, got.fg]
          for (const c of got.codes) {
            const what = `${where}, ${c.cls}`
            if (QR_VALUES[c.cls] !== c.value) complaints.push(`${what}: says "${c.value}", not "${QR_VALUES[c.cls]}"`)
            // its tile and its ink: on a section (its colour, a gradient) and over a picture, in
            // every theme, the light tile, the lighter of the theme's two colours, the darker the ink
            const raised = c.cls === 'smoke-qr-logo'
            if (c.cls === 'smoke-qr-section' || c.cls === 'smoke-qr-picture') {
              // a section light enough to be drawn on (carbon's) has none; meridian's, dark, has one
              const bare = c.cls === 'smoke-qr-section' && theme !== 'meridian' && c.tile === clear
              if ((!bare && c.tile !== lighter) || c.ink !== darker) complaints.push(`${what}: its tile ${c.tile} and its ink ${c.ink}, not the theme's lighter colour (${lighter}) and its darker (${darker}): dark on light on what is behind it`)
            } else if (dark) {
              if (c.tile !== got.fg || c.ink !== got.bg) complaints.push(`${what}: its tile ${c.tile} and its ink ${c.ink}, not the theme's text colour (${got.fg}) and its background (${got.bg}): dark on light`)
            } else if (!raised && (c.tile !== clear || c.ink !== got.fg)) complaints.push(`${what}: its tile ${c.tile} and its ink ${c.ink}, not none and the theme's text colour (${got.fg})`)
            if (raised) {
              if (c.tile === clear || c.shadow === 'none') complaints.push(`${what}: Qr.elevated has the tile ${c.tile} and the shadow ${c.shadow}: not a raised surface`)
              if (!dark && c.border === 'none') complaints.push(`${what}: Qr.elevated in a light theme has no edge (its tile ${c.tile} on the slide's ${got.bg})`)
              if (!c.plate) complaints.push(`${what}: no logo plate`)
            }
            // its shapes: dots; a leaf by its prop; square by the token over the prop
            if (c.cls === 'smoke-qr-dots' && !c.modules.includes('a.45 .45')) complaints.push(`${what}: module="dots" not drawn in dots`)
            if (c.cls === 'smoke-qr-prop' && (c.eyeOuter !== 'leaf' || !c.frame.includes('a3.5 3.5'))) complaints.push(`${what}: eye-outer="leaf" drawn ${c.eyeOuter}, not a leaf`)
            if (c.cls === 'smoke-qr-token' && (c.eyeOuter !== 'square' || c.frame.includes('a3.5'))) complaints.push(`${what}: --ar-qr-eye-outer: square over eye-outer="leaf" drawn ${c.eyeOuter}, not square`)
            // decoded as drawn: the code and a margin of what is around it, as a camera sees it,
            // by jsQR, then by qr where jsQR reads nothing (the one in dots: jsQR misses most codes
            // drawn in dots, sharp as they are drawn, which qr reads)
            const m = c.box.width * 0.08
            const x = Math.max(0, c.box.x - m)
            const y = Math.max(0, c.box.y - m)
            const clip = { x, y, width: Math.min(1920, c.box.x + c.box.width + m) - x, height: Math.min(1080, c.box.y + c.box.height + m) - y }
            const said = decoded(await pixelsOf(page, await page.screenshot({ clip })))
            if (said === c.value) seen.read++
            else complaints.push(`${what}: decoded as drawn ${said == null ? 'to nothing' : `to "${said}"`}, not "${c.value}"`)
            // the one in dots, its eyes hidden: no reader reads it (the second reader is no rubber
            // stamp: a code without its finders is read by none)
            if (c.cls === 'smoke-qr-dots') {
              const eyes = (hidden) => page.evaluate(([i, k, h]) => {
                const q = document.querySelector('.ar-viewport > .ar-stage').querySelectorAll('.ar-slide')[i].querySelectorAll('.ar-qr')[k]
                for (const e of q.querySelectorAll('.ar-qr-eye-outer, .ar-qr-eye-inner')) e.style.visibility = h ? 'hidden' : ''
              }, [n - 1, c.k, hidden])
              await eyes(true)
              const broken = decoded(await pixelsOf(page, await page.screenshot({ clip })))
              await eyes(false)
              if (broken != null) complaints.push(`${what}: its eyes hidden, still decoded, to "${broken}": a reader that reads what has no finders proves nothing`)
            }
            // a logo's plate, hidden: every pixel of its box (less 1.5px, the edge's smoothing) the
            // tile's (the top quiet zone's middle), none 2:1 from it (a module the knock-out left)
            if (c.plate) {
              const hide = (on) => page.evaluate(([i, k, hidden]) => {
                const q = document.querySelector('.ar-viewport > .ar-stage').querySelectorAll('.ar-slide')[i].querySelectorAll('.ar-qr')[k]
                q.querySelector('.ar-qr-logo').style.visibility = hidden ? 'hidden' : ''
              }, [n - 1, c.k, on])
              await hide(true)
              const shot = await pixelsOf(page, await page.screenshot({ clip: c.box }))
              await hide(false)
              const at = (px, py) => {
                const i = (Math.round(py) * shot.width + Math.round(px)) * 4
                return [shot.data[i], shot.data[i + 1], shot.data[i + 2]]
              }
              const unit = shot.width / c.side
              const tile = at(shot.width / 2, unit * 1.5)
              let inked = 0
              const p = c.plate
              for (let py = p.y - c.box.y + 1.5; py <= p.y - c.box.y + p.height - 1.5; py++)
                for (let qx = p.x - c.box.x + 1.5; qx <= p.x - c.box.x + p.width - 1.5; qx++)
                  if (ratio(at(qx, py), tile) >= 2) inked++
              if (inked) complaints.push(`${what}: ${inked} pixels of ink inside its logo plate's box (rgb(${tile.join(', ')}) its tile): a module the knock-out did not clear`)
            }
          }
        }
      }
    } finally {
      await page.close()
    }
    if (!seen.light || !seen.dark) complaints.push(`the built-in themes walked (${themes.join(', ')}) are not both light and dark`)

    // 3. the export's book, the chunk held back 2s on its way
    const book = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    listen(book)
    let held = 0
    await book.route((url) => asks(url.href), async (route) => {
      held++
      await pause(2000)
      await route.continue()
    })
    try {
      await book.goto(new URL(`${deck}?export`, base).href)
      const ready = await book.waitForFunction(() => window.__araoReady, null, { timeout: 60_000 }).then((h) => h.jsonValue(), () => null)
      const codes = await book.evaluate(() => [...document.querySelectorAll('.ar-book .ar-qr')].map((q) => {
        // a gradient's code: the gradient its modules' fill refers to, found from the page's
        // copy, and its edge's colour
        const ref = q.querySelector('.ar-qr-modules')?.getAttribute('style')?.match(/url\(["']?#([^"')]+)/)?.[1]
        const grad = ref ? document.getElementById(ref) : null
        return {
          cls: [...q.classList].find((c) => c.startsWith('smoke-qr-')) ?? '?',
          drawn: !!q.dataset.arQrVersion && !!q.querySelector('.ar-qr-modules')?.getAttribute('d'), busy: q.hasAttribute('data-ar-busy'),
          grad: ref ? { own: !!grad && grad.closest('.ar-page') === q.closest('.ar-page'), edge: grad ? getComputedStyle(grad.querySelector('.ar-qr-stop-edge')).stopColor : null } : null,
        }
      }))
      if (!held) complaints.push('export: the QR chunk was never fetched, so never held back')
      if (!ready) complaints.push('export: the book was never ready')
      else {
        if (ready.error) complaints.push(`export: ${ready.error}`)
        if (ready.stalled?.length) complaints.push(`export: stalled ${ready.stalled.join(', ')}`)
        if (ready.qr?.length) complaints.push(`export: QR findings on ${ready.qr.map((p) => `slide ${p.slide}: ${p.what}`).join(' | ')}`)
      }
      const undrawn = codes.filter((c) => !c.drawn || c.busy).length
      if (codes.length !== QR_BOOK_CODES || undrawn) complaints.push(`export: the book has ${codes.length} codes (not ${QR_BOOK_CODES}), ${undrawn} of them not drawn when it was ready`)
      // the gradient a step changes: each page's copy refers to its own gradient, in its step's
      // colour (ids made each copy's own: one id in every copy would print the first step's)
      const grads = codes.filter((c) => c.cls === 'smoke-qr-grad').map((c) => c.grad)
      if (grads.length !== 2 || grads.some((g, i) => !g?.own || g.edge !== QR_EDGES[i])) complaints.push(`export: the gradient's two pages refer to ${JSON.stringify(grads)}, not each its own gradient, ${QR_EDGES.join(' then ')}`)
      // the deck's own SVG on those two pages: its ids as written (its stylesheet's url(#…) and its
      // aria-labelledby find them), and drawn in its gradient's colour (QR_AUTHOR), not unfilled
      const authors = await book.evaluate(() => [...document.querySelectorAll('.ar-book .smoke-qr-author')].map((svg) => ({
        paint: !!svg.querySelector('#smoke-qr-author-paint'), title: !!svg.querySelector('#smoke-qr-author-title'),
      })))
      if (authors.length !== 2 || authors.some((a) => !a.paint || !a.title)) complaints.push(`export: the deck's own SVG on the gradient's pages has its ids ${JSON.stringify(authors)}, not as written (#smoke-qr-author-paint, #smoke-qr-author-title)`)
      for (let k = 0; k < authors.length; k++) {
        const shot = await pixelsOf(book, await book.locator('.ar-book .smoke-qr-author').nth(k).screenshot())
        const i = (Math.floor(shot.height / 2) * shot.width + Math.floor(shot.width / 2)) * 4
        const got = [shot.data[i], shot.data[i + 1], shot.data[i + 2]]
        if (got.some((v, c) => Math.abs(v - QR_AUTHOR[c]) > 12)) complaints.push(`export: the deck's own SVG, page ${k + 1} of the gradient's, drawn rgb(${got.join(', ')}) in its middle, not its gradient's rgb(${QR_AUTHOR.join(', ')}): its stylesheet's url(#…) finds nothing`)
      }
    } finally {
      await book.close()
    }

    // 4. (under preview) the export, one code's logo never answered (smoke-qr-first.svg, slide 6)
    // and another's answered after 20 s (smoke-qr-second.svg, slide 8): the first is given up on
    // after the export's 15 s, by its own name, and the second still waited for on its page, drawn
    // with its logo when copied (one busy name for every code would let it go with the first)
    let stalls = ''
    if (mode === 'preview') {
      const late = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
      const given = []
      late.on('console', (m) => {
        if (!['warning', 'error'].includes(m.type())) return
        if (m.type() === 'warning' && /^\[arao\] export: slide 6, step 1 still loading after 15 s \(qr [^)]*smoke-qr-first\.svg: not waited for again\)/.test(m.text())) given.push(m.text())
        else complaints.push(`export, a logo late: console ${m.type()}: ${m.text()}`)
      })
      late.on('pageerror', (e) => complaints.push(`export, a logo late: page error: ${e.message}`))
      await late.route(/\/smoke-qr-first\.svg(\?|$)/, async (route) => { await pause(60_000); await route.continue().catch(() => {}) })
      await late.route(/\/smoke-qr-second\.svg(\?|$)/, async (route) => { await pause(20_000); await route.continue().catch(() => {}) })
      try {
        await late.goto(new URL(`${deck}?export`, base).href)
        const ready = await late.waitForFunction(() => window.__araoReady, null, { timeout: 90_000, polling: 250 }).then((h) => h.jsonValue(), () => null)
        const copies = await late.evaluate(() => [...document.querySelectorAll('.ar-book .ar-qr.smoke-qr-logo3')].map((q) => ({
          busy: q.getAttribute('data-ar-busy'), logo: q.querySelector('.ar-qr-logo img')?.getAttribute('src') ?? null,
        })))
        if (!ready) complaints.push('export, a logo late: the book was never ready')
        else {
          // the code given up on by its own name, and its logo's copy in the book by its URL (the
          // book's pictures, waited for before it is printed): nothing of the other code
          const named = (ready.stalled ?? []).filter((n) => /^qr /.test(n))
          const others = (ready.stalled ?? []).filter((n) => !/^qr /.test(n) && !/^(?:.*\/)?smoke-qr-first\.svg$/.test(n))
          if (named.length !== 1 || !/^qr .*smoke-qr-first\.svg$/.test(named[0]) || others.length) complaints.push(`export, a logo late: stalled ${JSON.stringify(ready.stalled)}, not the one code whose logo never came (smoke-qr-first.svg), by its own name`)
          if (copies.length !== 1 || copies[0].busy || !copies[0].logo) complaints.push(`export, a logo late: the other code's copy ${JSON.stringify(copies)}: not waited for (busy when copied), its name given up on with the first's`)
          stalls = `; a code whose logo never came given up on by its own name (${named[0]}), another's late logo still waited for`
        }
        if (given.length !== 1) complaints.push(`export, a logo late: ${given.length} warnings of the stalled logo, not one`)
      } finally {
        await late.close()
      }
    }
    console.log(`  ${mode} qr codes: ${complaints.length ? 'problems below' : `its chunk fetched by the deck with codes alone${mode === 'dev' ? ' (the encoder prebundled)' : ` (${chunk})`}; ${seen.read} codes decoded as drawn in ${themes.length} themes (the one in dots too, by qr, and not with its eyes hidden) (${seen.light} light slides, ${seen.dark} dark): no tile in a light theme, the colours swapped in a dark one, on a dark section and over a picture the light tile, elevated a surface, the plate clear, the shapes their props' and tokens'; the export waits for the chunk, and each page's gradient is its own, the deck's own SVG beside it untouched${stalls}`}`)
    for (const c of complaints) fail(`${mode} qr codes: ${c}`)
  }

  // the second accent and the Callout (header, 4l), on the playground's slides, in every built-in
  // theme. 1. On "On a section" (the section layout): the accent inside it is the section's
  // second one, not the theme's accent, which the slide itself keeps (its background); the kicker
  // in its header, an accent Badge (soft: its words; solid: its fill), a highlight, the current
  // item of the Agenda, the Process (its title) and the Timeline (its label), and the smoke's own
  // probes in its body, a table's head and a block .elevated.rule-start's rule, are all in it.
  // Measured, not worked out again: it has ALT_CONTRAST at least on the pixels behind the kicker
  // and the current items (the slide drawn with its content hidden: its background, and a
  // gradient over it); with no --ar-accent-alt-color of the theme's, it is of the background's
  // hue (oklch, within ALT_HUE degrees, where both have a hue); the Process's current number is
  // in the text on it, the theme's --ar-accent-alt-foreground, else black or white, whichever has
  // the higher contrast with it (WCAG), and a solid accent Badge's words black or white so. A
  // table's head there, whatever colour the theme gives it (the accent's, the text's, a colour of
  // its own), at HEAD_CONTRAST at least on the pixels behind it, its row's and its own fills over
  // them (a colour a theme fixed at its root to its page's would not read). 2. On
  // "Five types", "Tones, and a colour of your own", "Plans" (one in a card, no title) and
  // "Sequences and choices" (a section): each Callout in its colour, its type's tone
  // (CALLOUT_TYPE_TONES), its tone prop's (the palette's name, its title) or, with the class
  // .own-colour, --ar-callout-color's (OWN_CALLOUT_COLOR): its title and its icon in it, its
  // fill opaque, that colour at 18 % in the theme's background, the same on the section, its
  // text the theme's text colour (the section's is not); a rule on it (rule-start) in its
  // colour; and its icon's middle on the middle of its first line's capitals (its title's, else
  // its text's), within CALLOUT_ICON_CENTRING px; its title at CALLOUT_TITLE_CONTRAST at least on
  // its fill (but the accent's, tone="accent": the theme's accent, untouched). On "Tones, and a
  // colour of your own", a Callout whose parent sets --ar-callout-color (OWN_CALLOUT_COLOR) is in
  // it, its title and its fill. On each slide of the default layout, the theme's muted colour at
  // MUTED_CONTRAST on the page and its footer at FOOTER_CONTRAST. Colours compared once resolved
  // by the browser (rgb), within 1 of 255 per channel
  async function accents(base, mode, themes) {
    const complaints = []
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    let callouts = 0, worstIcon = 0
    const swapped = {}
    const heads = {} // the lowest contrast of a table's head on a section, by theme
    try {
      await page.goto(new URL('playground#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      const titles = ['On a section', 'Five types', 'Tones, and a colour of your own', 'Plans', 'Sequences and choices']
      // each slide by its title (the first with a Callout, but the section's: another is titled Plans)
      const at = await page.evaluate((titles) => titles.map((t, i) => [...document.querySelectorAll('.ar-viewport .ar-slide')].findIndex((s) => s.querySelector('h1, h2')?.textContent.trim() === t && (!i || s.querySelector('.ar-callout'))) + 1), titles)
      for (const [i, t] of titles.entries()) if (!at[i]) complaints.push(`no slide "${t}" in the playground`)
      const open = async (theme, n) => {
        await page.goto(new URL(`playground?theme=${theme}#/${n}/1`, base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        await page.waitForFunction(() => !document.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded', null, { timeout: 15_000 }).catch(() => {})
        await pause(900) // the slide's fade
      }
      // in the page: a colour as the browser resolves it where `at` is (a probe appended there),
      // as [r, g, b, a] (0-255, alpha 0-1); the slide on screen. A token's value on a section
      // itself is read off it (getPropertyValue) and resolved apart: a probe appended to it is a
      // child, which the section's accent reaches
      const helpers = `
        const shown = () => [...document.querySelectorAll('.ar-viewport .ar-slide')].find((s) => getComputedStyle(s).display !== 'none')
        const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
        const rgba = (v) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = '#000'; canvas.fillStyle = v; canvas.fillRect(0, 0, 1, 1); const d = canvas.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], +(d[3] / 255).toFixed(3)] }
        const resolve = (at, value, prop = 'color') => { const p = document.createElement('span'); p.style.setProperty(prop, value); at.append(p); const v = getComputedStyle(p)[prop === 'color' ? 'color' : 'backgroundColor']; p.remove(); return rgba(v) }
      `
      const same = (a, b) => a && b && a.every((v, i) => Math.abs(v - b[i]) <= (i === 3 ? 0.01 : 1))
      const show = (c) => (c ? `rgba(${c.join(', ')})` : 'none')
      const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
      const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
      // oklch's chroma and hue (degrees) of an rgb colour
      const hue = (c) => {
        const [r, g, b] = c.slice(0, 3).map(lin)
        const [l, m, s] = [0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b].map(Math.cbrt)
        const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
        return [Math.hypot(A, B), (Math.atan2(B, A) * 180) / Math.PI]
      }
      const ALT_HUE = 10
      const legible = {}
      for (const theme of themes) {
        // 1. the section's second accent
        if (at[0]) {
          await open(theme, at[0])
          const got = await page.evaluate(`(() => { ${helpers}
            const slide = shown(), head = slide.querySelector(':scope > .ar-header'), body = slide.querySelector(':scope > .ar-body')
            const own = (token) => getComputedStyle(slide).getPropertyValue(token).trim()
            const q = (s) => slide.querySelector(s)
            const color = (el, prop = 'color') => (el ? rgba(getComputedStyle(el)[prop]) : null)
            // a token as an element works it out, resolved apart (a probe in it would work it out again)
            const token = (el, name) => (el ? resolve(document.body, getComputedStyle(el).getPropertyValue(name).trim()) : null)
            const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }
            const probe = document.createElement('div')
            probe.innerHTML = '<table><thead><tr><th>Head</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table><div class="elevated rule-start">Ruled</div>'
            body.append(probe)
            const step = q('.ar-process-step[data-ar-state="current"]'), item = q('.ar-timeline-item[data-ar-state="current"]')
            const kicker = head.querySelector('.kicker'), title = step?.querySelector(':scope > .ar-process-title'), label = item?.querySelector(':scope > .ar-timeline-label')
            const out = {
              section: slide.classList.contains('layout-section'),
              set: own('--ar-accent-alt-color'),
              setFg: own('--ar-accent-alt-foreground') ? resolve(document.body, own('--ar-accent-alt-foreground')) : null,
              headSet: own('--ar-table-head-color') ? resolve(document.body, own('--ar-table-head-color')) : null,
              accent: resolve(document.body, own('--ar-accent-color')),
              bg: rgba(getComputedStyle(slide).backgroundColor),
              sectionBg: resolve(document.body, own('--_ar-layout-section-bg-color')),
              inside: resolve(head, 'var(--ar-accent-color)'),
              fg: resolve(head, 'var(--ar-accent-foreground)'),
              kicker: color(kicker),
              soft: color(q('.ar-badge-accent.ar-badge-soft')),
              solid: color(q('.ar-badge-accent.ar-badge-solid'), 'backgroundColor'),
              solidWords: color(q('.ar-badge-accent.ar-badge-solid'), 'webkitTextFillColor'),
              highlight: token(q('.highlight'), '--_ar-highlight-color'),
              agenda: color(q('.ar-agenda-current')),
              step: color(title),
              number: token(step, '--_ar-process-numeral'),
              timeline: color(label),
              head: color(probe.querySelector('th')),
              headBox: box(probe.querySelector('th')),
              headFills: ['table', 'thead', 'tr', 'th'].map((s) => color(probe.querySelector(s), 'backgroundColor')),
              rule: token(probe.lastElementChild, '--_ar-rule-color'),
              boxes: [kicker, q('.ar-agenda-current'), title, label].map(box),
              slide: box(slide),
            }
            probe.remove()
            return out
          })()`)
          if (!got.section) complaints.push(`${theme}: "On a section" is not of the section layout`)
          else {
            // what is drawn behind it: the slide with its content hidden (all but its background,
            // .ar-slide-bg), its pixels at its kicker and its current items (a grid of points in
            // each), the lowest contrast with it
            const hide = (v) => page.evaluate((v) => { for (const c of [...document.querySelectorAll('.ar-viewport .ar-slide')].find((s) => getComputedStyle(s).display !== 'none').children) if (!c.matches('.ar-slide-bg')) c.style.visibility = v }, v)
            await hide('hidden')
            const [x, y, width, height] = got.slide
            const shot = (await page.screenshot({ clip: { x, y, width, height } })).toString('base64')
            await hide('')
            const sample = async ([shot, boxes, [x0, y0]]) => {
              const img = new Image()
              img.src = 'data:image/png;base64,' + shot
              await img.decode()
              const c = document.createElement('canvas')
              c.width = img.width; c.height = img.height
              const g = c.getContext('2d', { willReadFrequently: true })
              g.drawImage(img, 0, 0)
              const px = []
              for (const b of boxes) {
                if (!b) continue
                for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) {
                  const d = g.getImageData(Math.min(c.width - 1, Math.round(b[0] - x0 + (b[2] * i) / 4)), Math.min(c.height - 1, Math.round(b[1] - y0 + (b[3] * j) / 2)), 1, 1).data
                  px.push([d[0], d[1], d[2]])
                }
              }
              return px
            }
            const behind = await page.evaluate(sample, [shot, got.boxes, got.slide])
            // the table's head: its words on the pixels behind its box, its table's, row's and own
            // fills laid over them in order (a translucent one, a theme's head tint, mixes in)
            const over = (top, under) => under.map((v, i) => top[i] * top[3] + v * (1 - top[3]))
            const headOn = (await page.evaluate(sample, [shot, [got.headBox], got.slide])).map((p) => got.headFills.reduce((u, f) => (f ? over(f, u) : u), p))
            const headWorst = Math.min(...headOn.map((p) => contrast(over(got.head, p), p)))
            if (!(headWorst >= HEAD_CONTRAST)) complaints.push(`${theme}: on a section, a table's head ${show(got.head)} has ${headWorst.toFixed(2)}:1 at least on what is drawn behind it, not ${HEAD_CONTRAST}:1`)
            heads[theme] = headWorst
            const worst = Math.min(...behind.map((p) => contrast(p, got.inside)))
            const auto = contrast(got.inside, [0, 0, 0]) >= contrast(got.inside, [255, 255, 255]) ? [0, 0, 0, 1] : [255, 255, 255, 1]
            const wantFg = got.setFg ?? auto
            if (!same(got.bg, got.sectionBg)) complaints.push(`${theme}: the section's background is ${show(got.bg)}, not its own (the theme's accent, else the theme's section colour) ${show(got.sectionBg)}`)
            if (same(got.inside, got.accent)) complaints.push(`${theme}: the accent inside the section is the theme's own, ${show(got.accent)}`)
            if (got.boxes.some((b) => !b)) complaints.push(`${theme}: on "On a section", no ${['kicker', 'current Agenda item', 'current Process step', 'current Timeline item'].filter((_, k) => !got.boxes[k]).join(', ')}`)
            if (!(worst >= ALT_CONTRAST)) complaints.push(`${theme}: on a section, its second accent ${show(got.inside)} has ${worst.toFixed(2)}:1 at least on what is drawn behind its kicker and current items, not ${ALT_CONTRAST}:1`)
            const [ca, ha] = hue(got.inside), [cb, hb] = hue(got.bg)
            const turn = Math.abs(((ha - hb + 540) % 360) - 180)
            if (!got.set && ca > 0.02 && cb > 0.02 && turn > ALT_HUE) complaints.push(`${theme}: on a section, its second accent ${show(got.inside)} (no --ar-accent-alt-color) is ${turn.toFixed(1)}° from its background's hue, ${show(got.bg)}, not within ${ALT_HUE}°`)
            if (!same(got.fg, wantFg)) complaints.push(`${theme}: the text on the second accent is ${show(got.fg)}, not ${show(wantFg)}`)
            for (const [what, c] of [['its kicker', got.kicker], ['a soft accent Badge\'s words', got.soft], ['a solid accent Badge\'s fill', got.solid], ['a highlight', got.highlight], ['the Agenda\'s current item', got.agenda], ['the Process\'s current step\'s title', got.step], ['the Timeline\'s current item\'s label', got.timeline], ['a table\'s head (in the accent: the theme sets no colour of its own)', got.headSet && !same(got.headSet, got.accent) ? got.inside : got.head], ['a rule on a block', got.rule]])
              if (!same(c, got.inside)) complaints.push(`${theme}: on a section, ${what} is ${show(c)}, not the second accent ${show(got.inside)}`)
            // a solid Badge's words are black or white by its fill, the accent's too (a tone's foreground); the Process's numbers the accent's foreground
            if (!same(got.solidWords, auto)) complaints.push(`${theme}: on a section, a solid accent Badge's words are ${show(got.solidWords)}, not ${show(auto)}, black or white by the second accent`)
            if (!same(got.number, wantFg)) complaints.push(`${theme}: on a section, the Process's current number is ${show(got.number)}, not the text on the second accent ${show(wantFg)}`)
            swapped[theme] = `${show(got.inside)} ${worst.toFixed(1)}:1`
          }
        }
        // 2. Callouts
        for (const n of at.slice(1)) {
          if (!n) continue
          await open(theme, n)
          const got = await page.evaluate(`(() => { ${helpers}
            const slide = shown()
            const tones = ${JSON.stringify(CALLOUT_TYPE_TONES)}
            const palette = { neutral: 'var(--ar-neutral-color, var(--ar-muted-color))', accent: 'var(--ar-accent-color)', info: 'var(--ar-info-color)', success: 'var(--ar-success-color)', warning: 'var(--ar-warning-color)', danger: 'var(--ar-danger-color)', important: 'var(--ar-important-color)' }
            const footer = slide.querySelector('.ar-footer')
            const page = slide.classList.contains('layout-section') ? null : {
              bg: resolve(slide, 'var(--ar-bg-color)'),
              muted: resolve(slide, 'var(--ar-muted-color)'),
              footer: footer && rgba(getComputedStyle(footer).color),
            }
            // a Callout whose parent sets its colour (on the slide of tones: the first of no class of the deck's)
            const plain = ${JSON.stringify(n === at[2])} && [...slide.querySelectorAll('.ar-callout')].find((c) => !c.classList.contains('own-colour'))
            let over = null
            if (plain) {
              plain.parentElement.style.setProperty('--ar-callout-color', '${OWN_CALLOUT_COLOR}')
              over = { title: rgba(getComputedStyle(plain.querySelector('.ar-callout-title')).color), fill: rgba(getComputedStyle(plain).backgroundColor), want: resolve(plain.parentElement, '${OWN_CALLOUT_COLOR}'), wantFill: resolve(plain.parentElement, 'color-mix(in srgb, ${OWN_CALLOUT_COLOR} 18%, var(--ar-bg-color))', 'background-color') }
              plain.parentElement.style.removeProperty('--ar-callout-color')
            }
            return { page, over, callouts: [...slide.querySelectorAll('.ar-callout')].map((c) => {
              const title = c.querySelector('.ar-callout-title'), icon = c.querySelector('.ar-callout-icon')
              const type = [...c.classList].find((k) => /^ar-callout-(note|tip|important|warning|caution)$/.test(k)).slice(11)
              const own = c.classList.contains('own-colour')
              const tone = own ? null : (palette[title?.textContent.trim()] ? title.textContent.trim() : tones[type])
              const value = own ? '${OWN_CALLOUT_COLOR}' : palette[tone]
              const at = c.parentElement
              // its first line's baseline (a probe at its start), and the capitals' height in its font
              const first = title ?? c.querySelector('.ar-callout-content > :is(p, li, ul, ol)') ?? c.querySelector('.ar-callout-content')
              const host = first.matches('ul, ol') ? first.querySelector('li') : first
              const probe = document.createElement('span')
              probe.style.cssText = 'display: inline-block; width: 0; height: 0; vertical-align: baseline'
              host.prepend(probe)
              const baseline = probe.getBoundingClientRect().bottom
              probe.remove()
              const cs = getComputedStyle(host)
              canvas.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily
              const cap = canvas.measureText('H').actualBoundingBoxAscent
              const r = icon.getBoundingClientRect()
              const rule = c.matches('.rule, .rule-start, .rule-end, .rule-top, .rule-bottom') ? getComputedStyle(c).getPropertyValue('--_ar-rule-color').trim() : null
              return {
                name: (own ? 'own-colour' : tone) + ' ' + type + (title ? ' "' + title.textContent.trim() + '"' : ''),
                want: resolve(at, value),
                fill: rgba(getComputedStyle(c).backgroundColor),
                wantFill: resolve(at, 'color-mix(in srgb, ' + value + ' 18%, var(--ar-bg-color))', 'background-color'),
                title: title && rgba(getComputedStyle(title).color),
                icon: rgba(getComputedStyle(icon).color),
                text: rgba(getComputedStyle(c.querySelector('.ar-callout-content')).color),
                fg: resolve(at, 'var(--ar-fg-color)'),
                rule: rule && resolve(c, rule),
                off: (r.top + r.height / 2) - (baseline - cap / 2),
                section: slide.classList.contains('layout-section'),
                tone,
              }
            }) }
          })()`)
          if (!got.callouts.length) complaints.push(`${theme}: no Callout on the playground's slide ${n}`)
          if (got.page && !(theme in legible)) {
            const m = contrast(got.page.muted, got.page.bg), f = got.page.footer && contrast(got.page.footer, got.page.bg)
            if (m < MUTED_CONTRAST) complaints.push(`${theme}: its muted colour ${show(got.page.muted)} has ${m.toFixed(2)}:1 on its page ${show(got.page.bg)}, not ${MUTED_CONTRAST}:1`)
            if (!got.page.footer) complaints.push(`${theme}: no footer on the playground's slide ${n}`)
            else if (f < FOOTER_CONTRAST) complaints.push(`${theme}: its footer ${show(got.page.footer)} has ${f.toFixed(2)}:1 on its page ${show(got.page.bg)}, not ${FOOTER_CONTRAST}:1`)
            legible[theme] = Math.min(legible[theme] ?? Infinity, m)
          }
          if (got.over) {
            if (!same(got.over.title, got.over.want) || !same(got.over.fill, got.over.wantFill)) complaints.push(`${theme}: a Callout whose parent sets --ar-callout-color: ${OWN_CALLOUT_COLOR} has its title ${show(got.over.title)} and its fill ${show(got.over.fill)}, not ${show(got.over.want)} and ${show(got.over.wantFill)}`)
          } else if (n === at[2]) complaints.push(`${theme}: no Callout of no class of the deck's on the slide of tones`)
          for (const c of got.callouts) {
            callouts++
            const where = `the ${c.name} Callout${c.section ? ' on a section' : ''}`
            if (c.fill[3] !== 1) complaints.push(`${theme}: ${where} has a fill of alpha ${c.fill[3]}, not opaque`)
            if (!same(c.fill, c.wantFill)) complaints.push(`${theme}: ${where} is filled ${show(c.fill)}, not its colour at 18 % in the theme's background, ${show(c.wantFill)}`)
            if (c.title && !same(c.title, c.want)) complaints.push(`${theme}: ${where}'s title is ${show(c.title)}, not its colour ${show(c.want)}`)
            if (!same(c.icon, c.want)) complaints.push(`${theme}: ${where}'s icon is ${show(c.icon)}, not its colour ${show(c.want)}`)
            if (!same(c.text, c.fg)) complaints.push(`${theme}: ${where}'s text is ${show(c.text)}, not the theme's text colour ${show(c.fg)}`)
            if (c.rule && !same(c.rule, c.want)) complaints.push(`${theme}: ${where}'s rule is ${show(c.rule)}, not its colour ${show(c.want)}`)
            if (c.title && c.tone && c.tone !== 'accent' && contrast(c.title, c.fill) < CALLOUT_TITLE_CONTRAST) complaints.push(`${theme}: ${where}'s title has ${contrast(c.title, c.fill).toFixed(2)}:1 on its fill, not ${CALLOUT_TITLE_CONTRAST}:1`)
            worstIcon = Math.max(worstIcon, Math.abs(c.off))
            if (!(Math.abs(c.off) <= CALLOUT_ICON_CENTRING)) complaints.push(`${theme}: ${where}'s icon's middle is ${c.off.toFixed(2)}px from its first line's capitals' middle, not within ${CALLOUT_ICON_CENTRING}px`)
          }
        }
      }
      console.log(`  ${mode} second accent and callouts: ${complaints.length ? 'problems below' : `on a section, its kicker, accent Badges (soft and solid, their words on it), a highlight, the current items of an Agenda, a Process (its number on it) and a Timeline, a table's head and a rule in its second accent (${Object.entries(swapped).map(([t, c]) => `${t} ${c}`).join(', ')} at least on what is behind them), not the theme's, which its background keeps; a table's head there, in the theme's colour for it or the accent, at ${HEAD_CONTRAST}:1 at least on what is behind it (${Object.entries(heads).map(([t, c]) => `${t} ${c.toFixed(1)}:1`).join(', ')}); ${callouts} Callouts in their colour (their type's, their tone's, a class's or a parent's --ar-callout-color), title and icon, their fill opaque (18 % in the theme's background, on a section too), their text the theme's, their title at ${CALLOUT_TITLE_CONTRAST}:1 at least on it (the accent's aside), a rule in their colour, their icon on their first line's capitals within ${CALLOUT_ICON_CENTRING}px (at most ${worstIcon.toFixed(2)}px); the muted text at ${MUTED_CONTRAST}:1 at least (${Object.entries(legible).map(([t, m]) => `${t} ${m.toFixed(2)}`).join(', ')}) and the footer at ${FOOTER_CONTRAST}:1, in ${themes.join(', ')}`}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} second accent and callouts: ${c}`)
  }

  // crowded slides that fit (header, 4f), on the dense deck, in every built-in theme: each slide
  // stayed on long enough for the engine to measure it (in dev it would warn, "[arao] overflow",
  // and nothing may warn), and measured here too, on its own terms: the text of its body (each
  // h3, p and li, each icon) inside the slide's padding, the safe area. The grids of 11, 12 and 13
  // blocks fit as they are; Slide(fit)'s list does not at its body's size (seen with its
  // data-ar-fit taken off for a moment) and fits fitted (--_ar-fit on its body, from .6 to 1);
  // Slide(scale="80")'s body is .8 of the slide's text, Slide(scale="120")'s 1.2. The Slide(fit)
  // of an Agenda of ten sections and the Slide(fit) of grid whose pictures are DENSE_ICON px do not fit whole either, and fit fitted, everything in
  // them shrunk by the same factor: the Agenda's rows (sized from the title's tokens) and the
  // pictures (given in px) are --_ar-fit of their whole size. Fitted, a grid's text goes as far
  // as fit lets it, the safe area grown by the body's negative margin (core/overflow.ts): that
  // one is measured against it. A word marked on the body's first line: its marker is painted
  // over its font's box, taller than its line, and so past the body's top (on lines of 1, by more
  // than the engine's 2px of rounding in every theme: else the slide tests nothing), and no
  // overflow is said (in dev; the export says none either, 10). Blocks .elevated beside a Card in
  // columns (a figure, a list, a p): no margin, their box the Card's from top to bottom and as
  // wide (the columns are equal), a list's indent for its markers the browser's, 40px, kept; and
  // the layout lint, which says when boxes in a row do not line up, says nothing (in dev). Two
  // figures .elevated one under the other in a div: the browser's 1em between them kept (its
  // margin against a block beside it), none across, none above the first nor under the last
  // (against their container's edge)
  async function fits(base, mode, themes) {
    const complaints = []
    let reach = Infinity // the least a marker on lines of 1 reaches past the body's top, px
    for (const theme of themes) {
      const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
      page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`${theme}: console ${m.type()}: ${m.text()}`))
      page.on('pageerror', (e) => complaints.push(`${theme}: page error: ${e.message}`))
      try {
        await page.goto(new URL(`dense?theme=${theme}#/1/1`, base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        const titles = await page.evaluate(() => [...document.querySelectorAll('.ar-slide')].map((s) => s.querySelector('.ar-title')?.textContent.trim()))
        const fittedTitles = [DENSE_SLIDES.fit, DENSE_SLIDES.agenda, DENSE_SLIDES.icons]
        for (const title of [...DENSE_SLIDES.grids, DENSE_SLIDES.fit, DENSE_SLIDES.scaled, DENSE_SLIDES.enlarged, DENSE_SLIDES.agenda, DENSE_SLIDES.icons, DENSE_SLIDES.marked, DENSE_SLIDES.tight, DENSE_SLIDES.raised, DENSE_SLIDES.blocks, DENSE_SLIDES.stacked]) {
          const n = titles.indexOf(title) + 1
          if (!n) {
            complaints.push(`${theme}: no slide "${title}"`)
            continue
          }
          await page.evaluate((h) => { location.hash = h }, `#/${n}/1`)
          await page.waitForFunction((h) => location.hash === h, `#/${n}/1`, { timeout: 5_000 }).catch(() => {})
          await page.waitForFunction(() => !document.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded', null, { timeout: 15_000 }).catch(() => {})
          await pause(1200) // the slide's fade, then the engine's own measure, a moment after
          const got = await page.evaluate(([i, room]) => {
            const s = document.querySelectorAll('.ar-slide')[i]
            const body = s.querySelector(':scope > .ar-body')
            const k = s.getBoundingClientRect().width / s.offsetWidth
            const sr = s.getBoundingClientRect()
            const cs = getComputedStyle(s)
            // the safe area; with room, grown by as much as a negative margin pulls the body out (a
            // grid's: what fit measures against, core/overflow.ts, and fills up to it)
            const bcs = getComputedStyle(body)
            const pull = (side) => (room ? Math.max(0, -parseFloat(bcs[`margin${side}`])) * k : 0)
            const area = {
              t: sr.top + parseFloat(cs.paddingTop) * k - pull('Top'), r: sr.right - parseFloat(cs.paddingRight) * k + pull('Right'),
              b: sr.bottom - parseFloat(cs.paddingBottom) * k + pull('Bottom'), l: sr.left + parseFloat(cs.paddingLeft) * k - pull('Left'),
            }
            // how far the body's text reaches past the safe area, canvas px (0: inside)
            const out = () => Math.max(0, ...[...body.querySelectorAll('h3, p, li, .ar-icon')].map((e) => {
              const r = e.getBoundingClientRect()
              return Math.max(r.bottom - area.b, r.right - area.r, area.l - r.left, area.t - r.top) / k
            }))
            // the size of the Agenda's rows, and the height of the first picture (canvas px)
            const sizes = () => ({
              agenda: parseFloat(getComputedStyle(body.querySelector('.ar-agenda') ?? body).fontSize),
              icon: (body.querySelector('.ar-icon')?.getBoundingClientRect().height ?? 0) / k,
            })
            const fitted = s.hasAttribute('data-ar-fit')
            let unfitted = null
            let whole = null
            if (fitted) {
              s.removeAttribute('data-ar-fit')
              unfitted = out()
              whole = sizes()
              s.setAttribute('data-ar-fit', '')
            }
            // how far a marker reaches past the top of the body's content box, canvas px (null: none)
            const marker = body.querySelector('.highlight')
            const top = body.getBoundingClientRect().top + (parseFloat(bcs.borderTopWidth) + parseFloat(bcs.paddingTop)) * k
            // each block .elevated: its margins (all, and each side), its edges (canvas px), against
            // the Card's beside it when there is one, its text's size and its indent at the start
            const card = body.querySelector('.ar-card')?.getBoundingClientRect()
            const raised = [...body.querySelectorAll('.elevated')].map((e) => {
              const r = e.getBoundingClientRect()
              const ecs = getComputedStyle(e)
              return {
                what: `${e.localName}.elevated`,
                margin: ecs.margin,
                margins: [ecs.marginTop, ecs.marginRight, ecs.marginBottom, ecs.marginLeft],
                edges: [r.top / k, r.bottom / k],
                em: parseFloat(ecs.fontSize),
                ...(card && { top: (r.top - card.top) / k, bottom: (card.bottom - r.bottom) / k, width: (r.width - card.width) / k }),
                indent: ecs.paddingInlineStart,
              }
            })
            return {
              out: out(),
              unfitted,
              whole,
              sizes: sizes(),
              fit: parseFloat(body.style.getPropertyValue('--_ar-fit')) || 1,
              scale: parseFloat(getComputedStyle(body).fontSize) / parseFloat(getComputedStyle(s).fontSize),
              reach: marker ? (top - marker.getBoundingClientRect().top) / k : null,
              raised,
            }
          }, [n - 1, title === DENSE_SLIDES.icons])
          if (got.out > 2) complaints.push(`${theme}: "${title}" reaches ${got.out.toFixed(1)}px past the slide's padding${title === DENSE_SLIDES.icons ? ', and the body\'s margin' : ''}`)
          if (fittedTitles.includes(title)) {
            if (!(got.unfitted > 2)) complaints.push(`${theme}: "${title}" fits without Slide(fit) (${got.unfitted?.toFixed(1)}px past): it tests nothing`)
            if (!(got.fit >= 0.6 && got.fit < 1)) complaints.push(`${theme}: "${title}" has --_ar-fit ${got.fit}, not from .6 to 1`)
          } else if (got.fit !== 1) complaints.push(`${theme}: "${title}", no fit, has --_ar-fit ${got.fit}`)
          if (title === DENSE_SLIDES.scaled && Math.abs(got.scale - 0.8) > 0.005) complaints.push(`${theme}: "${title}"'s body is ${got.scale.toFixed(3)} of the slide's text, not .8`)
          if (title === DENSE_SLIDES.enlarged && Math.abs(got.scale - 1.2) > 0.005) complaints.push(`${theme}: "${title}"'s body is ${got.scale.toFixed(3)} of the slide's text, not 1.2`)
          if (title === DENSE_SLIDES.agenda && got.whole && Math.abs(got.sizes.agenda / got.whole.agenda - got.fit) > 0.005)
            complaints.push(`${theme}: "${title}"'s Agenda is ${(got.sizes.agenda / got.whole.agenda).toFixed(3)} of its size, not --_ar-fit (${got.fit})`)
          if (title === DENSE_SLIDES.icons && got.whole) {
            if (Math.abs(got.whole.icon - DENSE_ICON) > 1) complaints.push(`${theme}: "${title}"'s pictures are ${got.whole.icon.toFixed(1)}px whole, not layout-icon-size, ${DENSE_ICON}px`)
            if (Math.abs(got.sizes.icon - DENSE_ICON * got.fit) > 1) complaints.push(`${theme}: "${title}"'s pictures are ${got.sizes.icon.toFixed(1)}px fitted, not ${DENSE_ICON}px x --_ar-fit (${got.fit})`)
          }
          if (title === DENSE_SLIDES.marked || title === DENSE_SLIDES.tight) {
            if (got.reach == null) complaints.push(`${theme}: "${title}" has no span.highlight`)
            else if (title === DENSE_SLIDES.tight) {
              reach = Math.min(reach, got.reach)
              if (!(got.reach > 2)) complaints.push(`${theme}: "${title}"'s marker reaches ${got.reach.toFixed(1)}px past the body's top, not more than 2px: it tests nothing`)
            }
          }
          if (title === DENSE_SLIDES.raised || title === DENSE_SLIDES.blocks) {
            const want = title === DENSE_SLIDES.raised ? ['figure.elevated'] : ['ul.elevated', 'p.elevated']
            if (got.raised.map((b) => b.what).join() !== want.join()) complaints.push(`${theme}: "${title}" holds ${got.raised.map((b) => b.what).join(', ') || 'nothing .elevated'}, not ${want.join(', ')}`)
            for (const b of got.raised) {
              if (b.margin !== '0px') complaints.push(`${theme}: "${title}"'s ${b.what} keeps a margin (${b.margin}): a block .elevated makes a surface has none, as a Card`)
              if (Math.abs(b.top) > 1 || Math.abs(b.bottom) > 1) complaints.push(`${theme}: "${title}"'s ${b.what} starts ${b.top.toFixed(1)}px below the Card beside it and ends ${b.bottom.toFixed(1)}px above it: they do not line up`)
              if (Math.abs(b.width) > 1) complaints.push(`${theme}: "${title}"'s ${b.what} is ${b.width.toFixed(1)}px wider than the Card beside it, in columns of one width`)
              if (b.what === 'ul.elevated' && b.indent !== '40px') complaints.push(`${theme}: "${title}"'s ${b.what} is indented ${b.indent} at its start, not the browser's 40px for its markers`)
            }
          }
          if (title === DENSE_SLIDES.stacked) {
            const [first, last] = got.raised
            if (got.raised.map((b) => b.what).join() !== 'figure.elevated,figure.elevated') complaints.push(`${theme}: "${title}" holds ${got.raised.map((b) => b.what).join(', ') || 'nothing .elevated'}, not two figure.elevated`)
            else {
              const gap = last.edges[0] - first.edges[1]
              if (!(gap >= 0.9 * first.em)) complaints.push(`${theme}: "${title}"'s two figures .elevated, one under the other, are ${gap.toFixed(1)}px apart, not the browser's 1em (${first.em}px): a block .elevated keeps its margin against a block beside it`)
              if (first.margins[0] !== '0px' || last.margins[2] !== '0px') complaints.push(`${theme}: "${title}"'s first figure .elevated has ${first.margins[0]} above it and the last ${last.margins[2]} under it, not 0: none against its container's edge`)
              for (const b of got.raised) if (b.margins[1] !== '0px' || b.margins[3] !== '0px') complaints.push(`${theme}: "${title}"'s ${b.what} keeps a margin across (${b.margins[3]}, ${b.margins[1]}): a block .elevated has none, as a Card`)
            }
          }
        }
      } finally {
        await page.context().close()
      }
    }
    console.log(`  ${mode} crowded slides: ${complaints.length ? 'problems below' : `grids of 11, 12 and 13 blocks, Slide(fit), Slide(scale="80") and (scale="120"), an Agenda of ten sections and pictures of ${DENSE_ICON}px on Slide(fit) fit; a word marked on the body's first line fits (its marker past the body's top on lines of 1: ${reach.toFixed(1)}px at least); a figure, a list and a p .elevated beside a Card in columns line up with it, no margin, the list's indent kept; two figures .elevated one under the other 1em apart, none above or under them; in ${themes.join(', ')}`}`)
    for (const c of complaints) fail(`${mode} crowded slides: ${c}`)
  }

  // quotes (header, 4n), on the dense deck's quote slides, in every built-in theme, each a
  // Slide(fit) that fits as it is: its body never shrunk (--_ar-fit 1: a quote's marks in its
  // lines are measured as its words, the closing mark above included, by its box, trimmed to its
  // ink; a mark hung or a watermark is an ornament, counted only where it is cut off). Measured on
  // the canvas (px over its scale): where each mark's glyph is against the words' lines (a Range's
  // rects of their text: the blockquote's own, or each paragraph's), or against its blocks, and
  // the quote's box; its colour against the accent and the theme's background, as the browser
  // resolves them in the quote. The quote at the foot: its spacer set so that its closing mark
  // starts just above the body's foot (its words end over it, with the mark's gap), then its
  // closing mark taken away (--ar-quote-marks: open), each time Slide(fit) read again
  async function quotes(base, mode, themes) {
    const complaints = []
    const contrasts = {}
    const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
    const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
    for (const theme of themes) {
      const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
      page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`${theme}: console ${m.type()}: ${m.text()}`))
      page.on('pageerror', (e) => complaints.push(`${theme}: page error: ${e.message}`))
      try {
        await page.goto(new URL(`dense?theme=${theme}#/1/1`, base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        const titles = await page.evaluate(() => [...document.querySelectorAll('.ar-slide')].map((s) => s.querySelector('.ar-title')?.textContent.trim()))
        for (const [kind, title] of Object.entries(QUOTE_SLIDES)) {
          const n = titles.indexOf(title) + 1
          if (!n) {
            complaints.push(`${theme}: no slide "${title}"`)
            continue
          }
          await page.evaluate((h) => { location.hash = h }, `#/${n}/1`)
          await page.waitForFunction((h) => location.hash === h, `#/${n}/1`, { timeout: 5_000 }).catch(() => {})
          await page.waitForFunction(() => !document.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded', null, { timeout: 15_000 }).catch(() => {})
          await pause(1200) // the slide's fade, then fit's measure
          const got = await page.evaluate((i) => {
            const s = document.querySelectorAll('.ar-slide')[i]
            const body = s.querySelector(':scope > .ar-body')
            const q = s.querySelector('.ar-quote')
            if (!q) return null
            const k = s.getBoundingClientRect().width / s.offsetWidth
            const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left / k, r: r.right / k, t: r.top / k, b: r.bottom / k } }
            const rects = (list) => [...list].filter((r) => r.width > 0.5).map((r) => ({ l: r.left / k, r: r.right / k, t: r.top / k, b: r.bottom / k }))
            const text = q.querySelector('.ar-quote-text')
            // the words' lines: each paragraph's text's (a Range's rects), or the blockquote's own
            // text's. Not a paragraph's own rects: the block that breaks the line before the second
            // one is one of them, and so is its start, empty, on the line the first ends on
            const words = (el) => [...el.childNodes].filter((t) => t.nodeType === Node.TEXT_NODE && t.textContent.trim()).flatMap((t) => {
              const range = document.createRange()
              range.selectNodeContents(t)
              return rects(range.getClientRects())
            })
            const ps = [...text.querySelectorAll(':scope > p')]
            const lines = ps.length ? ps.map(words) : [words(text)]
            // its blocks (words that are more than text and paragraphs): each one's box, display
            // and bottom margin
            const blocks = [...text.children].filter((c) => !c.matches('.ar-quote-mark, .ar-quote-close')).map((c) => {
              const ccs = getComputedStyle(c)
              return { tag: c.localName, box: box(c), display: ccs.display, mb: parseFloat(ccs.marginBottom) }
            })
            const mark = (sel) => {
              const a = q.querySelector(sel)
              if (!a || getComputedStyle(a).display === 'none') return null
              const g = a.querySelector('.ar-quote-glyph')
              const gcs = getComputedStyle(g)
              const acs = getComputedStyle(a)
              return { box: box(g), sign: g.textContent, color: gcs.color, position: gcs.position, z: gcs.zIndex,
                bleed: a.hasAttribute('data-ar-bleed') || g.hasAttribute('data-ar-bleed'), ornament: g.hasAttribute('data-ar-ornament'),
                anchor: { display: acs.display, height: a.getBoundingClientRect().height / k } }
            }
            // the gap between the opening mark and the first letter of the words, and between the
            // last letter and the closing mark (canvas px); the text's first and last characters
            const texts = [...text.querySelectorAll('*'), text].flatMap((e) => e.closest('.ar-quote-mark, .ar-quote-close') ? [] : [...e.childNodes])
              .filter((t) => t.nodeType === Node.TEXT_NODE && t.textContent.trim())
              .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
            const letter = (t, i) => { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); return box(r) }
            const firstText = texts[0], lastText = texts.at(-1)
            const ends = firstText && {
              first: firstText.textContent[0], last: lastText.textContent.at(-1),
              open: letter(firstText, firstText.textContent.search(/\S/)),
              close: letter(lastText, lastText.textContent.trimEnd().length - 1),
            }
            // a colour as the browser resolves it in the quote, as [r, g, b, a]
            const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
            const rgba = (v) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = '#000'; canvas.fillStyle = v; canvas.fillRect(0, 0, 1, 1); const d = canvas.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], +(d[3] / 255).toFixed(3)] }
            const resolve = (value) => { const p = document.createElement('span'); p.style.color = value; q.append(p); const c = getComputedStyle(p).color; p.remove(); return rgba(c) }
            const open = mark('.ar-quote-mark'), close = mark('.ar-quote-close')
            return {
              fit: parseFloat(body.style.getPropertyValue('--_ar-fit')) || 1,
              box: box(q.querySelector('.ar-quote-box')),
              size: parseFloat(getComputedStyle(text).fontSize),
              flow: getComputedStyle(q).getPropertyValue('--_ar-quote-flow').trim(),
              lines, blocks, ends,
              open: open && { ...open, color: rgba(open.color) },
              close: close && { ...close, color: rgba(close.color) },
              accent: resolve('var(--ar-accent-color)'),
              faint: resolve('color-mix(in srgb, var(--ar-accent-color) 18%, transparent)'),
              bg: resolve('var(--ar-bg-color)'),
              weight: getComputedStyle(text).fontWeight,
              align: getComputedStyle(q.querySelector('.ar-quote-box')).textAlign,
              author: ((a) => a && getComputedStyle(a).textAlign)(q.querySelector('.ar-quote-author')),
            }
          }, n - 1)
          const where = `${theme}: "${title}"`
          if (!got) {
            complaints.push(`${where} holds no Quote`)
            continue
          }
          const mid = (b) => (b.t + b.b) / 2
          const on = (g, line) => mid(g) >= line.t - 1 && mid(g) <= line.b + 1
          const inside = (g) => g.l >= got.box.l - 1 && g.r <= got.box.r + 1
          const same = (a, b) => a && b && a.every((v, i) => Math.abs(v - b[i]) <= (i === 3 ? 0.02 : 1))
          const show = (c) => (c ? `rgba(${c.join(', ')})` : 'none')
          if (got.fit !== 1) complaints.push(`${where} is shrunk by fit (--_ar-fit ${got.fit}): it fits as it is, its marks counted where they are`)
          if (got.open?.bleed || got.close?.bleed) complaints.push(`${where}'s marks are data-ar-bleed: what does not fit would never count them`)
          const loose = [got.open, got.close].filter((g) => g && g.position === 'absolute' && !g.ornament)
          if (loose.length) complaints.push(`${where}: ${loose.length} of its glyphs placed out of the lines (position absolute) not data-ar-ornament: what of them is cut off would not count`)
          const blocky = QUOTE_BLOCKS.includes(kind)
          if (got.flow !== (blocky ? 'blocks' : 'lines')) complaints.push(`${where}: its words are ${got.flow || 'nothing'} (--_ar-quote-flow), not ${blocky ? 'blocks' : 'lines'}`)
          if (blocky) {
            const [top, end] = [got.blocks[0], got.blocks.at(-1)]
            if (!top || !got.open) {
              complaints.push(`${where}: ${top ? 'no opening mark' : 'no blocks in its words'}`)
              continue
            }
            if (end.mb > 0.5) complaints.push(`${where}: its last block (${end.tag}) keeps ${end.mb}px under it, not 0`)
            if (kind === 'listBehind') {
              if (got.open.z !== '-1' || got.open.position !== 'absolute') complaints.push(`${where}'s mark is not behind the list (z-index ${got.open.z}, ${got.open.position})`)
              if (got.open.anchor.display !== 'block' || got.open.anchor.height > 0.5) complaints.push(`${where}'s opening anchor is ${got.open.anchor.display}, ${got.open.anchor.height.toFixed(1)}px tall: not a block of no height, the list on the quote's first line`)
              if (!inside(got.open.box)) complaints.push(`${where}'s mark reaches out of the quote's box`)
              if (!(got.open.box.t <= top.box.t + got.size)) complaints.push(`${where}'s mark is not by the list's first item (its top at ${got.open.box.t.toFixed(1)}px, the list's at ${top.box.t.toFixed(1)}px)`)
            } else {
              if (got.open.position !== 'static' || !(got.open.box.b <= top.box.t + 1)) complaints.push(`${where}'s opening mark is not over its first block (${got.open.position}, its foot at ${got.open.box.b.toFixed(1)}px, the ${top.tag} from ${top.box.t.toFixed(1)}px)`)
              if (!got.close || got.close.position !== 'static' || !(got.close.box.t >= end.box.b - 1)) complaints.push(`${where}'s closing mark is not under its last block (${got.close ? `its top at ${got.close.box.t.toFixed(1)}px` : 'none'}, the ${end.tag} to ${end.box.b.toFixed(1)}px)`)
              if (got.blocks.some((b) => b.tag === 'p' && b.display !== 'block')) complaints.push(`${where}: a p among its blocks is ${got.blocks.find((b) => b.tag === 'p').display}, not a block`)
            }
            continue
          }
          if (kind === 'foot') {
            const fitAt = () => page.evaluate((i) => parseFloat(document.querySelectorAll('.ar-slide')[i].querySelector(':scope > .ar-body').style.getPropertyValue('--_ar-fit')) || 1, n - 1)
            await page.evaluate((i) => {
              const s = document.querySelectorAll('.ar-slide')[i]
              const body = s.querySelector(':scope > .ar-body')
              const k = s.getBoundingClientRect().width / s.offsetWidth
              const bcs = getComputedStyle(body)
              const foot = (body.getBoundingClientRect().bottom - (parseFloat(bcs.paddingBottom) + parseFloat(bcs.borderBottomWidth)) * k) / k
              // the closing mark's anchor: under the words' last line by its own gap
              const close = s.querySelector('.ar-quote-close').getBoundingClientRect().top / k
              const spacer = s.querySelector('[data-smoke-spacer]')
              spacer.style.height = `${Math.max(0, spacer.offsetHeight + foot - close - 4)}px`
            }, n - 1)
            await pause(1500)
            const shrunk = await fitAt()
            await page.evaluate((i) => document.querySelectorAll('.ar-slide')[i].querySelector('.ar-quote').style.setProperty('--ar-quote-marks', 'open'), n - 1)
            await pause(1500)
            const whole = await fitAt()
            if (!(shrunk < 1)) complaints.push(`${where}: its closing mark starts just above the body's foot and ends past it, and Slide(fit) leaves it whole (--_ar-fit ${shrunk}): the mark is not counted`)
            if (whole !== 1) complaints.push(`${where}: its closing mark gone (--ar-quote-marks: open), its words fit, and Slide(fit) still shrinks it (--_ar-fit ${whole})`)
            continue
          }
          const first = got.lines[0]?.[0], last = got.lines.at(-1)?.at(-1)
          if (!first || !last) {
            complaints.push(`${where}: its words have no lines`)
            continue
          }
          if (!got.open) {
            complaints.push(`${where} draws no opening mark`)
            continue
          }
          if (kind === 'html') {
            const e = got.ends
            const gap = (a, b) => (b - a) / got.size
            if (!e || /\s/.test(e.first) || /\s/.test(e.last)) complaints.push(`${where}: its words start or end with a blank (${JSON.stringify(e?.first)} … ${JSON.stringify(e?.last)}): the slot's ends are not trimmed`)
            else if (!got.close || gap(got.open.box.r, e.open.l) > 0.12 || gap(e.close.r, got.close.box.l) > 0.12) complaints.push(`${where}: a space between a mark and its word (${gap(got.open.box.r, e.open.l).toFixed(2)}em after the opening one, ${got.close ? gap(e.close.r, got.close.box.l).toFixed(2) : '-'}em before the closing one)`)
          }
          if (kind === 'nbsp') {
            const e = got.ends
            if (!e || e.first !== '\u00a0' || e.last !== '\u00a0') complaints.push(`${where}: its words start with ${JSON.stringify(e?.first)} and end with ${JSON.stringify(e?.last)}, not the &nbsp; written at each end: a space written on purpose was taken off`)
          }
          if (kind === 'keynote' || kind === 'paragraphs') {
            const pair = kind === 'keynote' ? ['“', '”'] : ['«', '»']
            if (!got.close) complaints.push(`${where} draws no closing mark: the default draws both`)
            else if (got.open.sign !== pair[0] || got.close.sign !== pair[1]) complaints.push(`${where}'s marks are ${got.open.sign} and ${got.close.sign}, not ${pair.join(' and ')}: the closing one the pair of mark`)
            if (got.open.position !== 'static' || !on(got.open.box, first)) complaints.push(`${where}'s opening mark is not set in its first line (${got.open.position})`)
            if (got.close && (got.close.position !== 'static' || !on(got.close.box, last))) complaints.push(`${where}'s closing mark is not set in its last line (${got.close.position})`)
            if (kind === 'paragraphs' && got.lines.length === 2 && !(got.lines[1][0].t >= got.lines[0].at(-1).b - 1)) complaints.push(`${where}'s second paragraph does not start on a line of its own`)
            if (kind === 'keynote') {
              if (!same(got.open.color, got.accent)) complaints.push(`${where}'s marks are ${show(got.open.color)}, not the accent ${show(got.accent)}`)
              const c = contrast(got.open.color, got.bg)
              contrasts[theme] = c
              if (!(c >= QUOTE_MARK_CONTRAST)) complaints.push(`${where}'s marks have ${c.toFixed(2)}:1 on the theme's background, not ${QUOTE_MARK_CONTRAST}:1`)
              if (got.weight !== '700' || got.align !== 'center' || got.author !== 'center') complaints.push(`${where}: its words ${got.weight}, its lines ${got.align}, its author ${got.author}: not the default's 700, center, center`)
            }
          }
          if (kind === 'hanging') {
            if (got.close) complaints.push(`${where} draws a closing mark: the set asks for the opening one alone`)
            if (got.open.position !== 'absolute' || !(got.open.box.r <= first.l + 1) || !(got.open.box.t >= first.t - 1 && got.open.box.t <= mid(first))) complaints.push(`${where}'s opening mark is not hung out of its first line, at its start (${got.open.position}, its end at ${got.open.box.r.toFixed(1)}px and its top at ${got.open.box.t.toFixed(1)}px, the line from ${first.l.toFixed(1)}px and from ${first.t.toFixed(1)}px to ${first.b.toFixed(1)}px)`)
            if (!inside(got.open.box)) complaints.push(`${where}'s opening mark reaches out of the quote's box (${got.open.box.l.toFixed(1)}px, the box from ${got.box.l.toFixed(1)}px)`)
            if (got.weight !== '400' || got.align !== 'start' || got.author !== 'start') complaints.push(`${where}: its words ${got.weight}, its lines ${got.align}, its author ${got.author}: not the slide's 400, start, start`)
          }
          if (kind === 'above') {
            if (!(got.open.box.b <= mid(first))) complaints.push(`${where}'s opening mark is not over its first line (its foot at ${got.open.box.b.toFixed(1)}px, the line's middle at ${mid(first).toFixed(1)}px)`)
            if (!got.close || !(got.close.box.t >= mid(last))) complaints.push(`${where}'s closing mark is not under its last line`)
          }
          if (kind === 'behind') {
            if (got.close) complaints.push(`${where} draws a closing mark: its style asks for the opening one alone`)
            if (got.open.z !== '-1' || got.open.position !== 'absolute') complaints.push(`${where}'s mark is not behind the words (z-index ${got.open.z}, ${got.open.position})`)
            if (!same(got.open.color, got.faint)) complaints.push(`${where}'s mark is ${show(got.open.color)}, not the accent at 18 %`)
            if (!inside(got.open.box)) complaints.push(`${where}'s mark reaches out of the quote's box`)
          }
        }
      } finally {
        await page.context().close()
      }
    }
    console.log(`  ${mode} quotes: ${complaints.length ? 'problems below' : `none shrunk by Slide(fit); the default's marks both in the words (” the pair of “, » of «, in a quote of two paragraphs too), in the accent (${Object.entries(contrasts).map(([t, c]) => `${t} ${c.toFixed(1)}:1`).join(', ')} on the background), the words bold and centred; the hanging set on a slide hangs the opening mark alone inside the box, the lines at the start; marks above over the first line and under the last; a watermark behind the words, the accent at 18 %; written as HTML, no space between a mark and its word, a &nbsp; written at each end kept; a glyph out of the lines an ornament; a list, code and a picture between marks above and under them, the last block with no room under it, a list over a watermark; at the foot, its closing mark counted (fit shrinks it), and whole without it; in ${themes.join(', ')}`}`)
    for (const c of complaints) fail(`${mode} quotes: ${c}`)
  }

  // Slide's own props, on the placed deck (header, 4e). align: at each of its nine points
  // (PLACES), the section carries data-ar-align-y and -x, the title's text and the line's sit
  // across at the start, the centre or the end of the slide's padding box, and the line top to
  // bottom at the start, the middle or the end of the body (the header stays above it, on a slide
  // of the default layout); on a cover, the group (its .bar, its title) centred both ways. footer:
  // shown on the cover that asks for it, hidden on the cover that does not (the layout's) and on
  // the slide that asks for none (data-ar-footer on or off). full: no padding, the picture as big
  // as the slide, the title read (it names the slide) and not drawn, no footer
  async function placement(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    // where a slide's things sit: each one's text (a Range around it: what is drawn, not the box)
    // across the padding box (start, center, end, or how far from its start, canvas px), and top
    // to bottom in its own box (the body's, the slide's), with its margins
    const read = (i) => page.evaluate((i) => {
      const s = document.querySelector('.ar-stage').querySelectorAll('.ar-slide')[i]
      const k = s.getBoundingClientRect().width / s.offsetWidth
      const cs = getComputedStyle(s)
      const sr = s.getBoundingClientRect()
      const pad = { l: sr.left + parseFloat(cs.paddingLeft) * k, r: sr.right - parseFloat(cs.paddingRight) * k, t: sr.top + parseFloat(cs.paddingTop) * k, b: sr.bottom - parseFloat(cs.paddingBottom) * k }
      const near = (a, b) => Math.abs(a - b) < 2 * k + 0.5
      const drawn = (el) => {
        if (!el) return null
        const range = document.createRange()
        range.selectNodeContents(el)
        const r = range.getBoundingClientRect()
        return r.width ? r : el.getBoundingClientRect()
      }
      const across = (r, box = pad) => !r ? 'none' : near(r.left, box.l) ? 'start' : near(r.right, box.r) ? 'end'
        : near(r.left + r.right, box.l + box.r) ? 'center' : `at ${Math.round((r.left - box.l) / k)}px`
      const down = (r, box) => !r || !box ? 'none' : near(r.top, box.t) ? 'start' : near(r.bottom, box.b) ? 'end'
        : near(r.top + r.bottom, box.t + box.b) ? 'center' : `at ${Math.round((r.top - box.t) / k)}px`
      // no body on a slide that holds its title alone
      const body = s.querySelector(':scope > .ar-body')
      const br = body?.getBoundingClientRect()
      const bodyBox = br && { l: br.left, r: br.right, t: br.top, b: br.bottom }
      // the title: the header's, or a cover's h1 in its body (a cover that starts with its .bar has no header)
      const title = s.querySelector('.ar-title') ?? body?.querySelector(':scope > :is(h1, h2)')
      const line = body?.querySelector(':scope > p')
      // an element's box with its margins, as the body places it
      const outer = (el) => {
        if (!el) return null
        const r = el.getBoundingClientRect()
        const m = getComputedStyle(el)
        return { top: r.top - parseFloat(m.marginTop) * k, bottom: r.bottom + parseFloat(m.marginBottom) * k }
      }
      const bar = body?.querySelector(':scope > .bar')
      // the group a cover places as one: its header and its body, from the first to the last
      const header = s.querySelector(':scope > .ar-header')
      const first = header ?? body
      const last = body ?? header
      const group = first && last && { top: first.getBoundingClientRect().top, bottom: last.getBoundingClientRect().bottom }
      const footer = s.querySelector(':scope > .ar-footer')
      const img = body?.querySelector('img')
      const ir = img?.getBoundingClientRect()
      return {
        y: s.getAttribute('data-ar-align-y'), x: s.getAttribute('data-ar-align-x'), footerAttr: s.getAttribute('data-ar-footer'),
        title: across(drawn(title)), line: across(drawn(line)), lineDown: down(outer(line), bodyBox),
        bar: across(bar?.getBoundingClientRect()), group: down(group, pad),
        footer: footer ? getComputedStyle(footer).display !== 'none' : false,
        padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(' '),
        img: ir && [ir.left - sr.left, ir.top - sr.top, sr.right - ir.right, sr.bottom - ir.bottom].every((d) => Math.abs(d) < 2 * k + 0.5),
        titleText: title?.textContent.trim() ?? null,
        titleDrawn: !!header && getComputedStyle(header).clipPath === 'none' && header.getBoundingClientRect().height > 2,
      }
    }, i)
    const at = async (n) => {
      await page.evaluate((h) => { location.hash = h }, `#/${n}/1`)
      await page.waitForFunction((h) => location.hash === h, `#/${n}/1`, { timeout: 5_000 }).catch(() => {})
      await page.waitForFunction(() => !document.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded', null, { timeout: 15_000 }).catch(() => {})
      await pause(700)
      return read(n - 1)
    }
    try {
      await page.goto(new URL('placed#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(500)
      // the cover that asks for the footer, which its layout hides
      let got = await at(1)
      if (!got.footer || got.footerAttr !== 'on') complaints.push(`Slide(kind="cover" footer): its footer is ${got.footer ? 'shown' : 'hidden'}, data-ar-footer "${got.footerAttr}", not shown, on`)
      // the nine points: the first word top to bottom (none: the middle), the last across (none: the centre)
      for (const [k, place] of PLACES.entries()) {
        got = await at(k + 2)
        const [first, last] = place.split('-')
        const y = first === 'top' ? 'start' : first === 'bottom' ? 'end' : 'center'
        const x = last ? last : ['top', 'bottom', 'center'].includes(first) ? 'center' : first
        const where = `${got.y}/${got.x}: the title ${got.title}, the line ${got.line} across and ${got.lineDown} down`
        const want = `${y}/${x}: the title ${x}, the line ${x} across and ${y} down`
        if (where !== want) complaints.push(`align="${place}": ${where}, not ${want}`)
        if (!got.footer) complaints.push(`align="${place}": no footer (the default layout shows it)`)
      }
      // the cover, centred: its group in the middle, its title and its .bar in the centre; its
      // footer hidden (the layout's, no prop)
      got = await at(PLACES.length + 2)
      if (`${got.group} ${got.title} ${got.bar}` !== 'center center center') complaints.push(`Slide(kind="cover" align="center"): its group ${got.group} down, its title ${got.title} and its .bar ${got.bar} across, not center center center`)
      if (got.footer || got.footerAttr != null) complaints.push(`the cover with no footer prop: its footer ${got.footer ? 'shown' : 'hidden'}, data-ar-footer "${got.footerAttr}", not hidden and none`)
      // :footer="false" on a slide of the default layout
      got = await at(PLACES.length + 3)
      if (got.footer || got.footerAttr !== 'off') complaints.push(`Slide(:footer="false"): its footer is ${got.footer ? 'shown' : 'hidden'}, data-ar-footer "${got.footerAttr}", not hidden, off`)
      // full: no padding, the picture edge to edge, the title read and not drawn, no footer
      got = await at(PLACES.length + 4)
      if (got.padding !== '0px 0px 0px 0px') complaints.push(`Slide(layout="full"): its padding is ${got.padding}, not 0`)
      if (!got.img) complaints.push('Slide(layout="full"): its picture is not as big as the slide')
      if (got.titleText !== FULL_TITLE || got.titleDrawn) complaints.push(`Slide(layout="full"): its title is "${got.titleText}", ${got.titleDrawn ? 'drawn' : 'not drawn'}, not "${FULL_TITLE}", not drawn`)
      if (got.footer) complaints.push('Slide(layout="full"): its footer is shown')
      console.log(`  ${mode} Slide's props: ${complaints.length ? 'problems below' : 'align at its nine points, on a cover too; footer shown and hidden over the layout; full edge to edge, its title read and not drawn'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} Slide's props: ${c}`)
  }

  // an Img with its caption (header, 4e'), on PLACED's slides CAPTIONED names: the figure, its
  // picture and its caption (canvas px), the box it fills (the body; split's first column: the
  // body's start to its middle, less half the gap; full's body, the whole slide; image-left's
  // zone), and what its caption holds; a grid's blocks; the blank caption templates
  async function captions(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const read = (title) => page.evaluate((title) => {
      const s = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].find((el) => el.querySelector('.ar-title')?.textContent.trim() === title)
      const figure = s?.querySelector('.ar-img-figure')
      if (!figure) return null
      const k = s.getBoundingClientRect().width / s.offsetWidth
      const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left / k, t: r.top / k, r: r.right / k, b: r.bottom / k } }
      // the content box of what holds it (the body, a zone)
      const holder = figure.parentElement
      const hs = getComputedStyle(holder)
      const h = box(holder)
      const inner = { l: h.l + parseFloat(hs.paddingLeft), t: h.t + parseFloat(hs.paddingTop), r: h.r - parseFloat(hs.paddingRight), b: h.b - parseFloat(hs.paddingBottom) }
      const gap = parseFloat(hs.columnGap) || 0
      const picture = figure.firstElementChild
      const caption = figure.lastElementChild
      return {
        tag: figure.tagName.toLowerCase(), parent: holder.classList.contains('ar-body') ? 'the body' : holder.className,
        figure: box(figure), picture: box(picture), caption: box(caption), holder: inner, slide: box(s), gap,
        pictureIsImg: picture.matches('.ar-img') && !!picture.querySelector(':scope > img'),
        fit: getComputedStyle(picture.querySelector(':scope > img') ?? picture).objectFit,
        captionTag: caption.tagName.toLowerCase(), captionClass: caption.className,
        text: caption.textContent.replace(/\s+/g, ' ').trim(),
        marks: ['strong', 'a', '.ar-icon'].filter((sel) => caption.querySelector(sel)),
        color: getComputedStyle(caption).color, muted: (() => {
          // the muted colour where the figure is: --ar-caption-color's default
          const probe = document.createElement('span')
          probe.style.color = 'var(--ar-muted-color)'
          figure.append(probe)
          const color = getComputedStyle(probe).color
          probe.remove()
          return color
        })(),
      }
    }, title)
    const near = (a, b) => Math.abs(a - b) <= 1.5
    const check = (what, got, column) => {
      if (!got) { complaints.push(`${what}: no captioned Img (.ar-img-figure) in it`); return }
      if (got.tag !== 'figure' || got.captionTag !== 'figcaption' || !got.pictureIsImg) complaints.push(`${what}: a ${got.tag} holding a ${got.pictureIsImg ? 'picture' : 'no picture'} and a ${got.captionTag}, not a figure, its Img, its figcaption`)
      const f = got.figure, p = got.picture, c = got.caption
      const fills = near(f.l, column.l) && near(f.r, column.r) && near(f.t, column.t) && near(f.b, column.b)
      if (!fills) complaints.push(`${what}: the figure is ${[f.l, f.t, f.r, f.b].map(Math.round)} (left, top, right, bottom), not its column's ${[column.l, column.t, column.r, column.b].map(Math.round)}`)
      if (!near(p.l, f.l) || !near(p.r, f.r) || !near(p.t, f.t)) complaints.push(`${what}: the picture is ${[p.l, p.t, p.r].map(Math.round)} (left, top, right), not the figure's ${[f.l, f.t, f.r].map(Math.round)}`)
      if (p.b - p.t < (f.b - f.t) / 2) complaints.push(`${what}: the picture is ${Math.round(p.b - p.t)}px tall, less than half its figure's ${Math.round(f.b - f.t)}px`)
      if (c.t < p.b - 0.5 || !near(c.b, f.b) || !near(c.l, f.l) || !near(c.r, f.r)) complaints.push(`${what}: the caption is ${[c.l, c.t, c.r, c.b].map(Math.round)}, not under the picture (its bottom ${Math.round(p.b)}), as wide as the figure and at its foot (${Math.round(f.b)})`)
    }
    // a grid's blocks, in canvas px: each one's picture (the Img's, in its figure; the Icon), its
    // figure and caption, its h3
    const blocks = () => page.evaluate((title) => {
      const s = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].find((el) => el.querySelector('.ar-title')?.textContent.trim() === title)
      if (!s) return null
      const k = s.getBoundingClientRect().width / s.offsetWidth
      const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { l: r.left / k, t: r.top / k, r: r.right / k, b: r.bottom / k } }
      return [...s.querySelectorAll(':scope > .ar-body > *')].map((b) => ({
        block: box(b), picture: box(b.querySelector('.ar-img-figure > .ar-img, .ar-icon')), figure: box(b.querySelector('.ar-img-figure')),
        caption: box(b.querySelector('figcaption')), h3: box(b.querySelector('h3')),
      }))
    }, CAPTIONED.grid)
    // the blank caption templates' Imgs, in order: what each one is, and its caption's text
    const blanks = () => page.evaluate((title) => {
      const s = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].find((el) => el.querySelector('.ar-title')?.textContent.trim() === title)
      return s && [...s.querySelectorAll('.ar-body .cols > *')].map((el) => ({
        tag: el.tagName.toLowerCase(), plain: el.matches('.ar-img'),
        caption: el.querySelector('figcaption')?.textContent.replace(/\s+/g, ' ').trim() ?? null,
      }))
    }, CAPTIONED.blank)
    try {
      await page.goto(new URL('placed#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      let plain = null // the Card's figure out of a grid, to hold the grid's against
      for (const title of [CAPTIONED.body, CAPTIONED.split, CAPTIONED.full, CAPTIONED.zone, CAPTIONED.grid, CAPTIONED.cardPlain, CAPTIONED.card, CAPTIONED.blank]) {
        const n = await page.evaluate((t) => [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].findIndex((el) => el.querySelector('.ar-title')?.textContent.trim() === t) + 1, title)
        if (!n) { complaints.push(`no slide "${title}" in /placed`); continue }
        await page.evaluate((h) => { location.hash = h }, `#/${n}/1`)
        await page.waitForFunction((h) => location.hash === h, `#/${n}/1`, { timeout: 5_000 }).catch(() => {})
        await page.waitForFunction(() => !document.querySelector('[data-ar-busy]') && document.fonts.status === 'loaded', null, { timeout: 15_000 }).catch(() => {})
        await pause(700)
        if (title === CAPTIONED.grid) {
          // the pictures at the Icon's size, in the middle of their blocks, the h3 right under
          // the caption, in a row the Icon's block stretches
          const got = await blocks()
          if (!got || got.length !== 3 || !got[0].figure || !got[1].figure || !got[2].picture) { complaints.push(`a grid: its blocks are ${JSON.stringify(got)}, not two captioned Imgs and an Icon`); continue }
          const icon = got[2].picture
          if (!near(got[0].block.b, got[2].block.b) || !near(got[1].block.b, got[2].block.b)) complaints.push(`a grid: its blocks end at ${got.map((g) => Math.round(g.block.b))}, not one row's foot`)
          for (const [i, what] of [[0, 'two wrappers in'], [1, 'first in its block']]) {
            const g = got[i], p = g.picture
            if (!near(p.r - p.l, icon.r - icon.l) || !near(p.b - p.t, icon.b - icon.t)) complaints.push(`a grid, its Img ${what}: the picture is ${Math.round(p.r - p.l)}x${Math.round(p.b - p.t)}, not the Icon's ${Math.round(icon.r - icon.l)}x${Math.round(icon.b - icon.t)}`)
            if (!near(p.l + p.r, g.block.l + g.block.r)) complaints.push(`a grid, its Img ${what}: the picture's middle is at ${Math.round((p.l + p.r) / 2)}, not its block's ${Math.round((g.block.l + g.block.r) / 2)}`)
            if (g.caption.t < p.b - 0.5 || !near(g.h3.t, g.caption.b)) complaints.push(`a grid, its Img ${what}: the caption is ${Math.round(g.caption.t)} to ${Math.round(g.caption.b)} and the h3 at ${Math.round(g.h3.t)}: not the caption under the picture (its bottom ${Math.round(p.b)}) and the h3 right under it`)
          }
          continue
        }
        if (title === CAPTIONED.card || title === CAPTIONED.cardPlain) {
          // no leading picture: its figure neither aligning its picture (align-items) nor sized,
          // its figure and picture (canvas px) those of the same Card out of a grid
          const got = await page.evaluate((title) => {
            const s = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].find((el) => el.querySelector('.ar-title')?.textContent.trim() === title)
            const figure = s?.querySelector('.ar-card .ar-img-figure')
            if (!figure) return null
            const k = s.getBoundingClientRect().width / s.offsetWidth
            const picture = figure.querySelector(':scope > .ar-img')
            const size = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.width / k), Math.round(r.height / k)] }
            return { align: getComputedStyle(figure).alignItems, self: getComputedStyle(picture).alignSelf, figure: size(figure), picture: size(picture) }
          }, title)
          const where = title === CAPTIONED.card ? 'a grid\'s Card' : 'the Card out of a grid'
          if (!got) { complaints.push(`${where}: no captioned Img in it`); continue }
          if (title === CAPTIONED.cardPlain) { plain = got; continue }
          if (got.align !== 'normal' || got.self !== 'auto') complaints.push(`a grid's Card, its Img after its heading: the figure's align-items ${got.align}, the picture's align-self ${got.self}: aligned as a block's leading picture`)
          const same = (a, b) => a && b && Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1
          if (!plain || !same(got.figure, plain.figure) || !same(got.picture, plain.picture)) complaints.push(`a grid's Card, its Img after its heading: the figure ${got.figure.join('x')}, the picture ${got.picture.join('x')}, not the same Card's out of a grid (${plain ? `${plain.figure.join('x')}, ${plain.picture.join('x')}` : 'not measured'}): sized as a block's leading picture`)
          continue
        }
        if (title === CAPTIONED.blank) {
          // with the prop, the prop's text; without, no figure (and caption="", none either)
          const got = await blanks()
          const want = [CAPTIONED.prop, CAPTIONED.prop, null, null, null]
          const said = (g) => (g.plain ? 'a plain Img' : `a ${g.tag} saying "${g.caption}"`)
          if (!got || got.length !== want.length) { complaints.push(`blank caption templates: ${got ? got.length : 'no'} Imgs, not ${want.length}`); continue }
          got.forEach((g, i) => {
            const ok = want[i] == null ? g.plain : g.tag === 'figure' && g.caption === want[i]
            if (!ok) complaints.push(`blank caption templates, Img ${i + 1}: ${said(g)}, not ${want[i] == null ? 'a plain Img' : `a figure saying the prop's "${want[i]}"`}`)
          })
          continue
        }
        const got = await read(title)
        if (title === CAPTIONED.body) {
          check('in the body', got, got?.holder)
          if (got && got.text !== CAPTIONED.prop) complaints.push(`in the body: the caption says "${got.text}", not the prop's "${CAPTIONED.prop}"`)
          if (got && got.color !== got.muted) complaints.push(`in the body: the caption is ${got.color}, not --ar-caption-color's default ${got.muted}`)
        } else if (title === CAPTIONED.split) {
          check('a side of split', got, got && { ...got.holder, r: (got.holder.l + got.holder.r - got.gap) / 2 })
          if (got && got.parent !== 'the body') complaints.push(`a side of split: the figure is in ${got.parent}, not the body (a side itself)`)
          if (got && (got.marks.length !== 3 || got.text.includes(CAPTIONED.prop))) complaints.push(`a side of split: the caption holds ${got.marks.join(', ') || 'no markup'} and says "${got.text}": not the template's strong, a and icon, nor without the prop's text`)
        } else {
          // full's body, the whole slide; image-left's zone; the picture covering it, in both
          const what = title === CAPTIONED.full ? 'Slide(layout="full")' : 'image-left\'s zone'
          check(what, got, title === CAPTIONED.full ? got?.slide : got?.holder)
          if (got && title === CAPTIONED.zone && !got.parent.split(' ').includes('ar-zone-image')) complaints.push(`${what}: the figure is in ${got.parent}, not the zone (.ar-zone-image)`)
          if (got && got.fit !== 'cover') complaints.push(`${what}: the picture is object-fit: ${got.fit}, not cover`)
        }
      }
      console.log(`  ${mode} Img's caption: ${complaints.length ? 'problems below' : 'a figure filling the body, a side of split, full\'s slide and image-left\'s zone (covered there), the picture over the caption, the prop and the template (which wins, with its markup); in a grid, at the Icon\'s size two wrappers in too, the h3 under the caption in a stretched row, and not in a Card after its heading; a template that writes nothing is none'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} Img's caption: ${c}`)
  }

  // an Img's load across its caption coming and going and its src changing (header, 4e'), on
  // PLACED's last slide: its src and caption set from here (smokeSlow, smokeCaption: each resolves
  // once drawn), its picture answered from here (a route, by its ?key: "fail…" a 500 the first
  // time; "held…" held until let go; "again…" answered the first time, held after; "cached…"
  // answered at once, cacheable). Its data-ar-busy (what the export waits on) and its failure are
  // its drawn <img>'s, for its src now:
  //   a failure, its caption on (the figure's picture asks again, held) and off: busy, no
  //     placeholder, and the picture once let go
  //   a loaded picture, its caption on and off: busy until its new <img> has loaded (or that one
  //     has it at once)
  //   the <img> taken out (its caption on) while loading, its src changed, the caption off: that
  //     <img> loading later, and an error from it, leave the one drawn busy, until it loads
  //   a cached picture, its caption on and off: not left busy
  //   A, B (held), A again: loaded A asked again (held), busy until it answers; and, captioned,
  //     a failed A asked again (held): busy, no placeholder, then loaded
  //   a new <img> complete with no width ("zero…": the page told so, its decode() held): A, B, A
  //     again (held), then that first decode() answers, resolved or rejected: still busy, no
  //     placeholder, until the A asked again loads
  async function captionLoad(base, mode) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    const complaints = []
    const slowly = (m) => m.text().includes('smoke-slow') || (m.location()?.url ?? '').includes('smoke-slow')
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && !slowly(m) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const gates = {}
    const gate = (key) => (gates[key] ??= (() => { let open; const held = new Promise((r) => { open = r }); return { held, open, asked: 0 } })())
    await page.route((url) => url.pathname.endsWith('/smoke-slow.svg'), async (route) => {
      const key = new URL(route.request().url()).search.slice(1)
      const g = gate(key)
      const n = g.asked++
      // (a request let go once the page is closing, or given up by the page, is no one's to answer)
      if (key.startsWith('fail') && n === 0) return route.fulfill({ status: 500, body: 'not now' }).catch(() => {})
      if (key.startsWith('held') || key.startsWith('zero') || (key.startsWith('fail') || key.startsWith('again')) && n > 0) await g.held
      await route.fulfill({
        status: 200, contentType: 'image/svg+xml',
        headers: { 'cache-control': key.startsWith('cached') ? 'max-age=3600' : 'no-store' },
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><rect width="40" height="20" fill="teal"/></svg>',
      }).catch(() => {})
    })
    // a change (a hand of the deck and its value), then what the slide draws, in the same task: a
    // figure or not, the picture's busy flag (the figure's picture's when captioned), placeholder
    // or not, its <img>: loaded (complete, with a width), the one the smoke kept or another
    const after = (hand, value) => page.evaluate(async ([title, hand, value]) => {
      if (hand) await window[hand](value)
      const s = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].find((el) => el.querySelector('.ar-title')?.textContent.trim() === title)
      const img = s.querySelector('.ar-img')
      const el = img?.querySelector(':scope > img')
      return {
        figure: !!s.querySelector('.ar-img-figure'), busy: img?.getAttribute('data-ar-busy') ?? null, missing: !!img?.classList.contains('ar-img-missing'),
        loaded: !!el && el.complete && el.naturalWidth > 0, kept: !!el && el === window.smokeKept,
      }
    }, [CAPTIONED.toggle, hand, value])
    const settled = (what) => page.waitForFunction((title) => {
      const s = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].find((el) => el.querySelector('.ar-title')?.textContent.trim() === title)
      const img = s.querySelector('.ar-img')
      return img && !img.hasAttribute('data-ar-busy') && (img.classList.contains('ar-img-missing') || img.querySelector('img')?.naturalWidth > 0)
    }, CAPTIONED.toggle, { timeout: 10_000 }).then(() => true, () => { complaints.push(`${what}: still busy after 10 s`); return false })
    const say = (g) => `${g.figure ? 'captioned' : 'plain'}, ${g.busy ? `busy (${g.busy})` : 'not busy'}, ${g.missing ? 'a placeholder' : g.loaded ? 'loaded' : 'not loaded'}`
    try {
      await page.goto(new URL('placed#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      const n = await page.evaluate((t) => [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].findIndex((el) => el.querySelector('.ar-title')?.textContent.trim() === t) + 1, CAPTIONED.toggle)
      if (!n) throw new Error(`no slide "${CAPTIONED.toggle}" in /placed`)
      await page.evaluate((h) => { location.hash = h }, `#/${n}/1`)
      await page.waitForFunction(() => typeof window.smokeSlow === 'function', null, { timeout: 10_000 })
      // a failure, then its caption on and off while the picture is held
      await after('smokeSlow', '/smoke-slow.svg?fail-toggle')
      await settled('the picture that fails')
      let got = await after()
      if (!got.missing) complaints.push(`a picture answered 500: ${say(got)}, not a placeholder`)
      got = await after('smokeCaption', 'Now with a caption')
      if (!got.figure || !got.busy) complaints.push(`the caption on, the picture held: ${say(got)}, not captioned and busy`)
      got = await after('smokeCaption', '')
      if (got.figure || !got.busy || got.missing) complaints.push(`a failed picture, its caption on and off while held: ${say(got)}, not plain, busy and no placeholder (its failure was another <img>'s)`)
      await pause(300)
      got = await after()
      if (!got.busy || got.missing) complaints.push(`a failed picture, its caption on and off while held, 300 ms on: ${say(got)}, not busy and no placeholder`)
      gate('fail-toggle').open()
      if (await settled('the picture let go')) {
        got = await after()
        if (got.missing || !got.loaded) complaints.push(`the picture let go: ${say(got)}, not loaded`)
      }
      // a loaded picture, its caption on and off: its new <img> busy until it has loaded
      await after('smokeCaption', 'Again')
      await settled('the loaded picture, captioned')
      got = await after('smokeCaption', '')
      if (!got.busy && !got.loaded) complaints.push(`a loaded picture, its caption on and off: ${say(got)} at once: its new <img> has not loaded`)
      await settled('the loaded picture, its caption off')
      // the <img> taken out while loading: kept here, its load let go after the one drawn is
      // another, and an error sent from it; the one drawn stays busy until its own answer
      await after('smokeSlow', '/smoke-slow.svg?held-out')
      await page.evaluate((title) => {
        const s = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].find((el) => el.querySelector('.ar-title')?.textContent.trim() === title)
        window.smokeKept = s.querySelector('.ar-img > img')
        window.smokeKept?.addEventListener('load', () => { window.smokeKeptLoaded = true })
      }, CAPTIONED.toggle)
      await after('smokeCaption', 'Taken out')
      await after('smokeSlow', '/smoke-slow.svg?held-drawn')
      got = await after('smokeCaption', '')
      const out = await page.evaluate(() => ({ kept: !!window.smokeKept, connected: !!window.smokeKept?.isConnected, complete: !!window.smokeKept?.complete }))
      if (!out.kept || out.connected || out.complete || got.kept) complaints.push(`the <img> taken out: ${out.kept ? `${out.connected ? 'still in the page' : 'out of the page'}, ${out.complete ? 'complete' : 'loading'}, ${got.kept ? 'the one drawn' : 'not the one drawn'}` : 'none kept'}: not out of the page, loading, another than the one drawn`)
      gate('held-out').open()
      const late = await page.waitForFunction(() => window.smokeKeptLoaded === true, null, { timeout: 10_000 }).then(() => true, () => false)
      if (!late) complaints.push('the <img> taken out: its load, let go, did not come')
      await pause(200)
      got = await after()
      if (!got.busy || got.loaded || got.missing) complaints.push(`the <img> taken out loaded, the one drawn held: ${say(got)}, not busy`)
      await page.evaluate(() => window.smokeKept.dispatchEvent(new Event('error')))
      got = await after()
      if (!got.busy || got.missing) complaints.push(`an error from the <img> taken out, the one drawn held: ${say(got)}, not busy and no placeholder`)
      gate('held-drawn').open()
      await settled('the picture drawn, let go')
      // a cached picture, its caption on and off: its new <img> has it at hand, not left busy
      await after('smokeSlow', '/smoke-slow.svg?cached')
      await settled('the cached picture')
      await after('smokeCaption', 'Cached')
      await settled('the cached picture, captioned')
      await after('smokeCaption', '')
      if (await settled('the cached picture, its caption on and off')) {
        got = await after()
        if (!got.loaded) complaints.push(`the cached picture, its caption on and off: ${say(got)}, not loaded`)
      }
      // A loaded, B (held), A again: busy until its <img> has A. The browser may draw A again
      // from what it holds, asking nothing (its <img> complete: not busy, rightly), as it does on
      // screen; off its slide (as the export finds most of them), a moment after A loaded, it asks
      // again (held): then busy, until A answers
      await page.evaluate(() => { location.hash = '#/1/1' })
      await page.waitForFunction(() => location.hash === '#/1/1', null, { timeout: 5_000 }).catch(() => {})
      await after('smokeSlow', '/smoke-slow.svg?again-a')
      await settled('A')
      await pause(600)
      await after('smokeSlow', '/smoke-slow.svg?held-b1')
      await after('smokeSlow', '/smoke-slow.svg?again-a')
      await pause(300)
      got = await after()
      const asked = gate('again-a').asked > 1 ? 'asked again' : 'drawn again from memory'
      if (!got.busy && !got.loaded) complaints.push(`A loaded, B, A again (${asked}): ${say(got)}: not busy, and its <img> has not loaded`)
      gate('again-a').open()
      await settled('A again, let go')
      // captioned: A failed, B (held), A again: asked again (held), busy, no placeholder; loaded
      await after('smokeCaption', 'Captioned, from A to B and back')
      await after('smokeSlow', '/smoke-slow.svg?fail-back')
      await settled('a failed A, captioned')
      got = await after()
      if (!got.missing) complaints.push(`captioned, A answered 500: ${say(got)}, not a placeholder`)
      await after('smokeSlow', '/smoke-slow.svg?held-b2')
      await after('smokeSlow', '/smoke-slow.svg?fail-back')
      await pause(300)
      got = await after()
      if (!got.figure || !got.busy || got.missing) complaints.push(`captioned, A failed, B, A again (held): ${say(got)}, not captioned, busy and no placeholder (asked again)`)
      gate('fail-back').open()
      if (await settled('a failed A again, let go')) {
        got = await after()
        if (got.missing || !got.loaded) complaints.push(`captioned, a failed A again, let go: ${say(got)}, not loaded`)
      }
      // an old decode(): the page made to say that a "zero…" picture is complete with no width,
      // and to hold its decode() until the smoke answers it
      await after('smokeCaption', '')
      await page.evaluate(() => {
        const proto = HTMLImageElement.prototype
        const zero = (img) => img.src.includes('?zero-')
        const was = { complete: Object.getOwnPropertyDescriptor(proto, 'complete').get, width: Object.getOwnPropertyDescriptor(proto, 'naturalWidth').get, decode: proto.decode }
        Object.defineProperty(proto, 'complete', { configurable: true, get() { return zero(this) || was.complete.call(this) } })
        Object.defineProperty(proto, 'naturalWidth', { configurable: true, get() { return zero(this) ? 0 : was.width.call(this) } })
        proto.decode = function () { return zero(this) ? new Promise((resolve, reject) => window.smokeDecodes.push({ resolve, reject })) : was.decode.call(this) }
        window.smokeDecodes = []
      })
      for (const how of ['resolve', 'reject']) {
        const a = `/smoke-slow.svg?zero-${how}`
        await after('smokeSlow', '')
        await after('smokeSlow', a)
        const decodes = await page.evaluate(() => window.smokeDecodes.length)
        await after('smokeSlow', `/smoke-slow.svg?held-zero-${how}`)
        await after('smokeSlow', a)
        await page.evaluate((how) => window.smokeDecodes.pop()?.[how](new DOMException('broken', 'EncodingError')), how)
        await pause(100)
        got = await after()
        if (decodes !== 1 || !got.busy || got.missing) complaints.push(`A's first decode() ${how === 'resolve' ? 'resolved' : 'rejected'} after A, B, A again (held): ${decodes !== 1 ? `${decodes} decode() asked, not 1; ` : ''}${say(got)}, not busy and no placeholder (it answers for the first A)`)
        gate(`zero-${how}`).open()
        const done = await page.waitForFunction((title) => {
          const s = [...document.querySelector('.ar-stage').querySelectorAll('.ar-slide')].find((el) => el.querySelector('.ar-title')?.textContent.trim() === title)
          return !s.querySelector('.ar-img')?.hasAttribute('data-ar-busy')
        }, CAPTIONED.toggle, { timeout: 10_000 }).then(() => true, () => false)
        got = await after()
        if (!done || got.missing) complaints.push(`A asked again, let go after the first decode() ${how === 'resolve' ? 'resolved' : 'rejected'}: ${say(got)}, not loaded`)
      }
      console.log(`  ${mode} Img's load across its caption and its src: ${complaints.length ? 'problems below' : `busy and no placeholder after a failure and the caption on and off, loaded once let go; busy until a new <img> has loaded; an <img> taken out, loading and failing later, says nothing of the one drawn; a cached picture not left busy; A, B, A again, busy until A answers (A loaded before: ${asked}; failed before, captioned: asked again), whatever the first A's decode() says, resolved or rejected`}`)
    } catch (e) {
      complaints.push(e.message)
    } finally {
      for (const g of Object.values(gates)) g.open()
      await page.context().close()
    }
    for (const c of complaints) fail(`${mode} Img's load across its caption and its src: ${c}`)
  }

  // the layouts' names while the dev server runs (src/arao-layouts.d.ts): a layout file added is
  // in it, one removed is out again; an edit that leaves its tokens as they were leaves the file
  // untouched, one that reads a token more adds that parameter, to the file and to the tokens
  // module the dev server serves (virtual:arao/layout-tokens: what the page reloads with), one
  // that writes a doc block adds its doc and its zone to the file, written as an editor that
  // empties the file first and writes it a moment later does: the watcher reports the emptied
  // file and drops the events of the write (they come within its throttle), and the file must
  // still follow (the plugin reads a layout file once its changes have settled). What changes is
  // polled for (until), up to 10 s; only that an edit of no token leaves it untouched is a wait,
  // of many times the plugin's settling
  async function layoutNames(base) {
    const complaints = []
    const file = join(project, 'src', 'layouts', 'smoke-live.css')
    const dts = join(project, 'src', 'arao-layouts.d.ts')
    const own = await ownLayouts()
    const until = async (read, want) => {
      for (let i = 0; i < 100 && (await read()) !== want; i++) await pause(100)
      return read()
    }
    // emptied, then written 20 ms later (two writes: what fs.writeFile does in one go, slowed)
    const emptiedThenWritten = async (text) => {
      const handle = await open(file, 'w')
      try {
        await pause(20)
        await handle.writeFile(text)
      } finally {
        await handle.close()
      }
    }
    try {
      let got = await typedLayouts()
      if (got !== own.join(', ')) complaints.push(`at start it lists ${got ?? 'nothing (no file)'}, not ${own.join(', ')}`)
      const added = [...own, 'smoke-live'].sort().join(', ')
      await writeFile(file, '.layout-smoke-live { --smoke-live: 1; }\n')
      if ((got = await until(typedLayouts, added)) !== added) complaints.push(`with src/layouts/smoke-live.css added it lists ${got}, not ${added}`)
      const before = (await stat(dts)).mtimeMs
      await writeFile(file, '.layout-smoke-live { --smoke-live: 2; }\n')
      await pause(1000)
      if ((await stat(dts)).mtimeMs !== before) complaints.push('an edit of a layout file that changes no token rewrote it')
      await writeFile(file, '.layout-smoke-live { --smoke-live: 2; gap: var(--ar-layout-smoke-live-row-gap, 0); }\n')
      if ((got = await until(() => typedParams('smoke-live'), 'layoutRowGap')) !== 'layoutRowGap') complaints.push(`with a token added to src/layouts/smoke-live.css it types its parameters as ${got}, not layoutRowGap`)
      const served = async () => {
        const code = await fetch(new URL('@id/__x00__virtual:arao/layout-tokens', base)).then((r) => r.text(), () => '')
        return /\\"smoke-live\\":\[\\"row-gap\\"\]/.test(code)
      }
      if (!(await until(served, true))) complaints.push('with a token added to src/layouts/smoke-live.css, virtual:arao/layout-tokens does not have it')
      // a doc block written, by a writer that empties the file first: the file carries it, and
      // the zone it names
      await emptiedThenWritten('/**\n * Live and documented.\n * @zone side  the side\n */\n.layout-smoke-live { --smoke-live: 2; gap: var(--ar-layout-smoke-live-row-gap, 0); }\n')
      const documented = async () => !!typedEntry(await typedInterface('ProjectLayouts'), 'smoke-live')?.includes('Live and documented.') && (await typedZones('smoke-live')) === 'side'
      if (!(await until(documented, true))) complaints.push('with a doc block written in src/layouts/smoke-live.css, it does not carry its doc and its zone')
    } finally {
      await rm(file, { force: true })
    }
    const got = await until(typedLayouts, own.join(', '))
    if (got !== own.join(', ')) complaints.push(`with src/layouts/smoke-live.css removed it lists ${got}, not ${own.join(', ')}`)
    console.log(`  dev layouts' names: ${complaints.length ? 'problems below' : 'a layout file added and removed, src/arao-layouts.d.ts follows, its parameters, its doc and zones too (written emptied first), and the tokens module; an edit of no token leaves it'}`)
    for (const c of complaints) fail(`dev src/arao-layouts.d.ts: ${c}`)
  }

  // the controls (components/internal/Controls.vue), in the audience view of the playground's deck:
  // their keys open and close the jump list (g, Escape) and move the deck; a typed slide number
  // jumps with no list; the project's src/shortcuts.ts remaps, adds and turns off keys; auto-hide: hidden
  // until the mouse moves, shown on a move, hidden again 2.5 s later; a tap in the middle (touch)
  // shows them, another hides them; a tap on a side quarter moves the deck without showing them;
  // the cursor hides after hideCursorAfter. Any console warning, error or page error fails.
  async function controls(base) {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, hasTouch: true })
    const page = await context.newPage()
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const state = () => page.evaluate(() => ({
      hash: location.hash,
      visible: !!document.querySelector('.ar-controls.visible'),
      list: !!document.querySelector('.ar-slides'),
      query: document.querySelector('.ar-slides .ar-search')?.value ?? null,
    }))
    try {
      await page.goto(new URL('playground', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(500)
      let s = await state()
      if (s.visible) complaints.push('the controls show before the mouse moves')
      await page.keyboard.press('g')
      await pause(300)
      s = await state()
      if (!s.list) complaints.push('g opens no jump list')
      await page.keyboard.press('Escape')
      await pause(300)
      if ((await state()).list) complaints.push('Escape leaves the jump list open')
      // typing a slide number jumps with nothing on screen (composables/useSlideNumber.ts)
      await page.keyboard.press('3')
      await pause(300)
      s = await state()
      if (s.list) complaints.push('a digit opens the jump list (the jump by number is invisible)')
      await page.keyboard.press('Enter')
      await page.waitForFunction(() => location.hash.startsWith('#/3/'), null, { timeout: 5_000 }).catch(() => {})
      await pause(200)
      s = await state()
      if (s.hash !== '#/3/1' || s.list) complaints.push(`3 then Enter: ${s.hash}, list ${s.list ? 'open' : 'closed'}, not #/3/1 and closed (Enter must not also move on)`)
      // a number that is no slide does nothing
      await page.keyboard.press('9'); await page.keyboard.press('9'); await page.keyboard.press('Enter')
      await pause(300)
      if ((await state()).hash !== '#/3/1') complaints.push(`99 then Enter moved the deck to ${(await state()).hash}`)
      // Backspace deletes a digit: 4, Backspace, 2, Enter → slide 2
      for (const k of ['4', 'Backspace', '2', 'Enter']) await page.keyboard.press(k)
      await page.waitForFunction(() => location.hash === '#/2/1', null, { timeout: 5_000 }).catch(() => {})
      if ((await state()).hash !== '#/2/1') complaints.push(`4, Backspace, 2, Enter: ${(await state()).hash}, not #/2/1`)
      // Escape clears a typed number: 5, Escape, Enter is a plain next (one step on, not slide 5)
      await page.keyboard.press('5'); await page.keyboard.press('Escape'); await page.keyboard.press('Enter')
      await pause(300)
      s = await state()
      if (s.hash === '#/2/1' || s.hash.startsWith('#/5/')) complaints.push(`5, Escape, Enter: ${s.hash}, not one step past #/2/1`)
      // the project's src/shortcuts.ts (SHORTCUTS): x and X add next, the code KeyQ (q) prev,
      // End remapped to first, PageUp turned off (the browser's: not prevented, no move)
      await page.keyboard.press('Home')
      await page.waitForFunction(() => location.hash === '#/1/1', null, { timeout: 5_000 }).catch(() => {})
      const at = async () => (await state()).hash
      await page.keyboard.press('x')
      await pause(250)
      const afterX = await at()
      if (afterX === '#/1/1') complaints.push('shortcuts file: x (added → next) does not move the deck')
      await page.keyboard.press('Shift+X')
      await pause(250)
      if ((await at()) === afterX) complaints.push('shortcuts file: X (Shift+x, letters match either case) does not move the deck')
      await page.keyboard.press('q')
      await pause(250)
      if ((await at()) !== afterX) complaints.push(`shortcuts file: q (code KeyQ → prev, over q → next) leaves ${await at()}, not ${afterX}`)
      await page.keyboard.press('End')
      await page.waitForFunction(() => location.hash === '#/1/1', null, { timeout: 5_000 }).catch(() => {})
      if ((await at()) !== '#/1/1') complaints.push(`shortcuts file: End (remapped → first) leaves ${await at()}, not #/1/1`)
      await page.evaluate(() => {
        window.__arPrevented = null
        window.addEventListener('keydown', (e) => { if (e.key === 'PageUp') setTimeout(() => (window.__arPrevented = e.defaultPrevented)) })
      })
      await page.keyboard.press('ArrowRight')
      await pause(250)
      const beforeUp = await at()
      await page.keyboard.press('PageUp')
      await pause(250)
      if ((await at()) !== beforeUp) complaints.push('shortcuts file: PageUp (turned off) still moves the deck')
      if (await page.evaluate(() => window.__arPrevented) !== false) complaints.push('shortcuts file: PageUp (turned off) is not left to the browser')
      await page.keyboard.press('Home')
      await page.keyboard.press('ArrowRight')
      await pause(200)
      await page.keyboard.press('Home')
      await page.waitForFunction(() => location.hash === '#/1/1', null, { timeout: 5_000 }).catch(() => {})
      if ((await state()).hash !== '#/1/1') complaints.push('Home does not go back to #/1/1')
      if ((await state()).visible) complaints.push('keys showed the controls')
      // auto-hide
      await page.mouse.move(400, 400)
      await page.mouse.move(420, 410)
      await pause(300)
      if (!(await state()).visible) complaints.push('a mouse move does not show the controls')
      await pause(2800)
      if ((await state()).visible) complaints.push('the controls stay shown 2.5 s after the mouse stopped')
      // a tap in the middle shows them, another hides them (the tap's echo mousemove is not the mouse)
      await page.touchscreen.tap(960, 400)
      await pause(400)
      if (!(await state()).visible) complaints.push('a tap in the middle does not show the controls')
      await page.touchscreen.tap(960, 400)
      await pause(400)
      if ((await state()).visible) complaints.push('a second tap in the middle does not hide the controls')
      if ((await state()).hash !== '#/1/1') complaints.push('a tap in the middle moved the deck')
      // a tap on the right quarter moves on, one on the left goes back; neither shows the controls
      await page.touchscreen.tap(1800, 400)
      await page.waitForFunction(() => location.hash !== '#/1/1', null, { timeout: 5_000 }).catch(() => {})
      s = await state()
      if (s.hash === '#/1/1') complaints.push('a tap on the right quarter does not move the deck')
      if (s.visible) complaints.push('a tap on the right quarter showed the controls')
      await page.touchscreen.tap(120, 400)
      await page.waitForFunction(() => location.hash === '#/1/1', null, { timeout: 5_000 }).catch(() => {})
      s = await state()
      if (s.hash !== '#/1/1') complaints.push(`a tap on the left quarter leaves ${s.hash}, not #/1/1`)
      if (s.visible) complaints.push('a tap on the left quarter showed the controls')
      // the cursor: shown on a move, hidden after hideCursorAfter (5 s by default) without one
      const cursorHidden = () => page.evaluate(() => !!document.querySelector('.ar-viewport.ar-nocursor'))
      await page.mouse.move(600, 600)
      await pause(300)
      if (await cursorHidden()) complaints.push('the cursor is hidden right after a mouse move')
      await pause(5400)
      if (!(await cursorHidden())) complaints.push('the cursor is still shown 5 s after the mouse stopped')
      console.log(`  dev controls: ${complaints.length ? 'problems below' : 'keys, jump list, auto-hide, taps and cursor as expected'}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev controls: ${c}`)
  }

  // speaker notes, on the third deck (5c above); any console warning, error or page error fails
  async function notes(base) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } })
    const page = await context.newPage()
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const open = async (query) => {
      await page.goto(new URL(`${untimed}${query}`, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(400)
    }
    const panel = () => page.evaluate(() => {
      const out = document.querySelector('.ar-notes-target')
      const shown = (c) => { const el = out?.querySelector(c); return !!el && !el.closest('.ar-step-hidden, .ar-step-collapsed') }
      return {
        notes: out?.querySelectorAll('.ar-note').length ?? -1,
        n1: shown('.n1'), n2: shown('.n2'), n3: shown('.n3'),
        fresh: [...(out?.querySelectorAll('.ar-note-fresh') ?? [])].map((e) => e.className.split(' ')[0]),
        empty: getComputedStyle(document.querySelector('.ar-p-empty')).display !== 'none',
        steps: document.querySelector('.ar-p-notes .ar-p-detail')?.textContent.trim() ?? '',
      }
    })
    try {
      // the audience: two steps on the second slide
      await open('#/2/1')
      await page.keyboard.press('ArrowRight'); await pause(200)
      await page.keyboard.press('ArrowRight'); await pause(200)
      const after = await page.evaluate(() => location.hash)
      if (after !== '#/2/2') complaints.push(`audience: two presses from #/2/1 lead to ${after}, not #/2/2 (a v-step in Notes added a step?)`)
      await open('?presenter#/2/1')
      const one = await panel()
      if (one.notes !== 1) complaints.push(`presenter #/2/1: ${one.notes} notes in the panel, not 1 (the preview's?)`)
      if (!one.n1 || one.n2 || one.n3) complaints.push(`presenter #/2/1: shown n1 ${one.n1}, n2 ${one.n2}, n3 ${one.n3}; want only n1`)
      if (one.steps !== 'Step 1 of 2') complaints.push(`presenter #/2/1: the panel says "${one.steps}", not "Step 1 of 2"`)
      await page.keyboard.press('ArrowRight'); await pause(400)
      const two = await panel()
      if (!two.n1 || !two.n2 || two.n3) complaints.push(`presenter #/2/2: shown n1 ${two.n1}, n2 ${two.n2}, n3 ${two.n3}; want n1 and n2`)
      if (two.fresh.join() !== 'n2') complaints.push(`presenter #/2/2: marked as new: [${two.fresh}], not [n2]`)
      await open('?presenter#/1/1')
      const cover = await panel()
      if (cover.notes !== 0 || !cover.empty) complaints.push(`presenter on the cover (no notes): ${cover.notes} notes, empty notice ${cover.empty}`)
      // the export's notes pages: one, for the second slide, every step of its notes, labelled
      await open('?export&notes')
      await page.waitForSelector('.ar-export-done', { timeout: 60_000 })
      const pages = await page.evaluate(() => [...document.querySelectorAll('.ar-notes-page')].map((pg) => ({
        head: pg.querySelector('.ar-notes-head')?.textContent ?? '',
        shown: ['.n1', '.n2', '.n3'].map((c) => { const el = pg.querySelector(c); return !!el && getComputedStyle(el).display !== 'none' && getComputedStyle(el).opacity === '1' }),
        label: getComputedStyle(pg.querySelector('.n2'), '::before').content,
      })))
      if (pages.length !== 1 || !pages[0].head.startsWith('Slide 2')) complaints.push(`export: notes pages [${pages.map((p) => p.head)}], want one for slide 2`)
      else {
        if (pages[0].shown.some((v) => !v)) complaints.push(`export: notes shown [${pages[0].shown}], want every step`)
        if (!pages[0].label.includes('From step')) complaints.push(`export: the step-2 note is labelled ${pages[0].label}`)
      }
      console.log(`  dev speaker notes: ${complaints.length ? 'problems below' : 'their steps follow the slide, drawn in the presenter and the notes pages'}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev speaker notes: ${c}`)
  }

  // the engine's UI text in the browser's language (5d above), each language in a context of its
  // own: the controls, the presenter view, the list of decks and the notes pages; any console
  // warning, error or page error fails
  async function languages(base) {
    const complaints = []
    const LANGS = [
      // locale, the lang the UI says, the first button's title, the "next" panel, the presenter's
      // window title, the list's heading, a step's label on the notes pages (its two halves)
      { locale: 'de-DE', lang: 'de', first: 'Erste (Pos1)', next: 'Als Nächstes', window: 'Referent · ', heading: 'Präsentationen', head: 'Folie 2', label: ['Ab Schritt ', ''] },
      { locale: 'ja-JP', lang: 'ja', first: '最初へ (Home)', next: '次', window: '発表者 · ', heading: 'プレゼンテーション', head: 'スライド 2', label: ['ステップ ', ' から'] },
      { locale: 'zh-CN', lang: 'zh-Hans', first: '第一页 (Home)', next: '下一步', window: '演讲者 · ', heading: '演示文稿', head: '第 2 张幻灯片', label: ['从第 ', ' 步起'] },
      // no catalogue: English
      { locale: 'pt-BR', lang: 'en', first: 'First (Home)', next: 'Next', window: 'Presenter · ', heading: 'Decks', head: 'Slide 2', label: ['From step ', ''] },
    ]
    for (const want of LANGS) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: want.locale })
      const page = await context.newPage()
      const said = (what) => `${want.locale}: ${what}`
      page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(said(`console ${m.type()}: ${m.text()}`)))
      page.on('pageerror', (e) => complaints.push(said(`page error: ${e.message}`)))
      const open = async (path) => {
        await page.goto(new URL(path, base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        await pause(400)
      }
      try {
        await open(untimed)
        const audience = await page.evaluate(() => ({
          lang: document.querySelector('.ar-controls')?.lang,
          first: document.querySelector('.ar-controls .ar-btn')?.title,
        }))
        if (audience.lang !== want.lang || audience.first !== want.first)
          complaints.push(said(`the controls say lang "${audience.lang}", first button "${audience.first}"; want "${want.lang}", "${want.first}"`))
        await open(`${untimed}?presenter`)
        const presenter = await page.evaluate(() => ({
          lang: document.querySelector('.ar-presenter')?.lang,
          next: document.querySelector('.ar-p-next .ar-p-label span')?.textContent.trim(),
          title: document.title,
        }))
        if (presenter.lang !== want.lang || presenter.next !== want.next || !presenter.title.startsWith(want.window))
          complaints.push(said(`the presenter view says lang "${presenter.lang}", "${presenter.next}", window "${presenter.title}"; want "${want.lang}", "${want.next}", "${want.window}…"`))
        await open(`${untimed}?export&notes`)
        await page.waitForSelector('.ar-export-done', { timeout: 60_000 })
        const notes = await page.evaluate(() => {
          const pg = document.querySelector('.ar-notes-page')
          return { head: pg?.querySelector('.ar-notes-head')?.textContent ?? '', label: pg ? getComputedStyle(pg.querySelector('.n2'), '::before').content : '' }
        })
        // the label of the note at step 2, as drawn (its computed content: one string)
        const label = JSON.stringify(want.label.join('2'))
        if (!notes.head.startsWith(want.head) || notes.label !== label)
          complaints.push(said(`the notes page heads "${notes.head}", labels a step ${notes.label}; want "${want.head}…", ${label}`))
        await page.goto(base)
        const list = await page.locator('.ar-decks-heading').textContent({ timeout: 30_000 }).catch(() => null)
        const listLang = await page.evaluate(() => document.querySelector('.ar-decks')?.lang)
        if (list?.trim() !== want.heading || listLang !== want.lang)
          complaints.push(said(`the list of decks is headed "${list}", lang "${listLang}"; want "${want.heading}", "${want.lang}"`))
      } finally {
        await context.close()
      }
    }
    console.log(`  dev UI language: ${complaints.length ? 'problems below' : `${LANGS.map((l) => `${l.locale} → ${l.lang}`).join(', ')}`}`)
    for (const c of complaints) fail(`dev UI language: ${c}`)
  }

  // themes, on the third deck (no themes listed) and the fifth (IMPORTED first), each check in a
  // page of its own; any console warning, error or page error fails
  async function themes(base) {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    // said: an array to collect the page's warnings and errors in, instead of complaining of them
    const open = async (query, style, deck = untimed, said = null) => {
      const page = await context.newPage()
      page.on('console', (m) => ['warning', 'error'].includes(m.type()) && (said ? said.push(m.text()) : complaints.push(`${deck}${query}: console ${m.type()}: ${m.text()}`)))
      page.on('pageerror', (e) => complaints.push(`${deck}${query}: page error: ${e.message}`))
      await page.goto(new URL(`${deck}${query.replace(/^&/, '?')}`, base).href)
      if (style) await page.addStyleTag({ content: style })
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(300)
      return page
    }
    // the theme worn (the viewport's), the canvas's background, the title colour of slide 2 (an
    // h2: its default is the accent), and the root's --ar-bg-color (a default)
    const look = (page) => page.evaluate(() => {
      const css = (el, p) => (el ? getComputedStyle(el).getPropertyValue(p).trim() : null)
      const title = document.querySelectorAll('.ar-slide')[1]?.querySelector('h2')
      return {
        theme: document.querySelector('.ar-viewport')?.dataset.theme,
        bg: css(document.querySelector('.ar-canvas'), 'background-color'),
        title: css(title, 'color'),
        root: css(document.documentElement, '--ar-bg-color'),
        picker: document.querySelectorAll('.ar-controls .ar-btn[title^="Theme"]').length,
      }
    })
    // the theme picker, opened: each theme's name and its swatch (its painted gradient)
    const picker = async (page) => {
      await page.evaluate(() => document.querySelector('.ar-controls .ar-btn[title^="Theme"]')?.click())
      await page.waitForSelector('.ar-themes .swatch', { timeout: 5_000 }).catch(() => {})
      return page.evaluate(() => [...document.querySelectorAll('.ar-themes .ar-item')].map((item) => ({
        name: item.querySelector('.t')?.textContent.trim(),
        swatch: getComputedStyle(item.querySelector('.swatch')).backgroundImage,
      })))
    }
    try {
      let page = await open('')
      const plain = await look(page)
      if (plain.theme !== 'meridian') complaints.push(`no ?theme=: wears "${plain.theme}", not meridian`)
      if (!plain.root) complaints.push('no default --ar-bg-color at the root')
      if (!plain.picker) complaints.push('no theme picker in the controls: the deck has one theme, not meridian, ' + THEME + ' and more')
      // every theme there is: THEME-extra comes from a partial of brand.css (the plugin follows it)
      const offered = (await picker(page)).map((t) => t.name)
      const builtin = await builtins()
      const all = ['meridian', THEME, `${THEME}-extra`, ROOM, IMPORTED, LINKED, ...builtin.slice(1)]
      if (JSON.stringify(offered) !== JSON.stringify(all)) complaints.push(`the picker offers ${offered.join(', ') || 'nothing'}, not ${all.join(', ')}`)
      await page.keyboard.press('Escape')
      await page.keyboard.press('t')
      await page.waitForFunction((t) => document.querySelector('.ar-viewport')?.dataset.theme === t, THEME, { timeout: 5_000 }).catch(() => {})
      const cycled = await look(page)
      if (cycled.theme !== THEME || cycled.bg !== SAMPLE.bg) complaints.push(`t: wears "${cycled.theme}" (background ${cycled.bg}), not ${THEME} (${SAMPLE.bg})`)
      await page.close()

      // each built-in theme, asked for: worn, its background its own (base's is the defaults')
      const backgrounds = new Map([[plain.bg, 'meridian']])
      for (const name of builtin.slice(1)) {
        page = await open(`&theme=${encodeURIComponent(name)}`)
        const worn = await look(page)
        if (worn.theme !== name) complaints.push(`?theme=${name}: wears "${worn.theme}"`)
        else if (backgrounds.has(worn.bg)) complaints.push(`?theme=${name}: its background ${worn.bg} is ${backgrounds.get(worn.bg)}'s`)
        backgrounds.set(worn.bg, name)
        await page.close()
      }

      page = await open(`&theme=${THEME}`)
      const asked = await look(page)
      if (asked.theme !== THEME || asked.bg !== SAMPLE.bg || asked.title !== SAMPLE.accent)
        complaints.push(`?theme=${THEME}: wears "${asked.theme}" (background ${asked.bg}, h2 ${asked.title}), not ${THEME} (${SAMPLE.bg}, ${SAMPLE.accent})`)
      await page.close()

      // outside every theme: the presenter view (its notes, its controls) still reads the defaults;
      // on slide 2 (two steps), its docked controls show the step dots, the first one in their accent
      const presenter = (page) => page.evaluate(() => {
        const box = document.querySelector('.ar-p-notes-body') ?? document.querySelector('.ar-presenter')
        const css = (p) => getComputedStyle(box).getPropertyValue(p).trim()
        const dot = document.querySelector('.ar-controls.docked .ar-dot.on')
        const root = getComputedStyle(document.documentElement)
        return { placeholder: css('--ar-placeholder-color'), bg: css('--ar-bg-color'), root: root.getPropertyValue('--ar-bg-color').trim(),
          dot: dot && getComputedStyle(dot).backgroundColor, shadow: root.getPropertyValue('--ar-presenter-shadow') }
      })
      page = await open('&presenter#/2/1')
      const outside = await presenter(page)
      if (outside.placeholder !== 'currentColor' || !outside.bg || outside.bg !== outside.root)
        complaints.push(`presenter view, outside every theme: --ar-placeholder-color "${outside.placeholder}", --ar-bg-color "${outside.bg}" (the root's: "${outside.root}")`)
      const FG = 'rgba(255, 255, 255, 0.94)' // --ar-controls-fg-color, the docked controls' accent unless set
      if (outside.dot !== FG) complaints.push(`presenter view: the docked controls' step dot is ${outside.dot}, not their text colour ${FG}`)
      await page.close()
      // :root rules reach the presenter view: the docked controls' accent, and the length editor's
      // shadow, which follows the presenter's background
      const ACCENT = 'rgb(4, 5, 6)'
      const PBG = 'rgb(7, 8, 9)'
      page = await open('&presenter#/2/1', `:root { --ar-controls-accent-color: ${ACCENT}; --ar-presenter-bg-color: ${PBG}; }`)
      const set = await presenter(page)
      if (set.dot !== ACCENT) complaints.push(`:root { --ar-controls-accent-color: ${ACCENT} }: the docked controls' step dot is ${set.dot}`)
      if (!set.shadow.includes(PBG)) complaints.push(`:root { --ar-presenter-bg-color: ${PBG} }: --ar-presenter-shadow is "${set.shadow.trim()}", not drawn from it`)
      await page.close()

      // ?theme=nosuch is a name that is no theme: one [arao] warning naming it, and the deck wears
      // its first theme, meridian
      const said = []
      page = await open('&theme=nosuch', null, untimed, said)
      const none = await look(page)
      if (none.theme !== 'meridian') complaints.push(`?theme=nosuch: wears "${none.theme}", not meridian`)
      if (said.length !== 1 || !/^\[arao\] \?theme=nosuch: no theme "nosuch" .*the deck wears meridian$/.test(said[0]))
        complaints.push(`?theme=nosuch: said ${said.length ? said.join(' | ') : 'nothing'}, not one [arao] warning that there is no theme "nosuch"`)
      await page.close()

      // a :root rule of the project's own wins over a default, and the h2 title (whose default is
      // the accent) follows it, in base (the defaults as they are); a theme's own value wins
      // over the rule: meridian's, which the deck wears with no ?theme=, and THEME's
      const MINE = 'rgb(1, 2, 3)'
      page = await open('&theme=base', `:root { --ar-accent-color: ${MINE}; }`)
      const mine = await look(page)
      if (mine.theme !== 'base' || mine.title !== MINE) complaints.push(`:root { --ar-accent-color: ${MINE} } and ?theme=base: wears "${mine.theme}", the h2 title ${mine.title}, not ${MINE}`)
      // the picker's swatches: base's shows the rule (what base wears), THEME's and
      // meridian's their own accent
      const swatches = Object.fromEntries((await picker(page)).map((t) => [t.name, t.swatch]))
      if (!swatches.base?.includes(MINE)) complaints.push(`:root { --ar-accent-color: ${MINE} }: the swatch of base is ${swatches.base}`)
      if (!swatches[THEME]?.includes(SAMPLE.accent)) complaints.push(`:root { --ar-accent-color: ${MINE} }: the swatch of ${THEME} is ${swatches[THEME]}, not its own accent ${SAMPLE.accent}`)
      if (!swatches.meridian || swatches.meridian.includes(MINE)) complaints.push(`:root { --ar-accent-color: ${MINE} }: the swatch of meridian is ${swatches.meridian}, not its own accent`)
      await page.close()
      page = await open('', `:root { --ar-accent-color: ${MINE}; }`)
      const kept = await look(page)
      if (kept.theme !== 'meridian' || kept.title === MINE) complaints.push(`:root { --ar-accent-color: ${MINE} } and no ?theme=: wears "${kept.theme}", the h2 title ${kept.title}, not meridian's own`)
      await page.close()
      page = await open(`&theme=${THEME}`, `:root { --ar-accent-color: ${MINE}; }`)
      const over = await look(page)
      if (over.title !== SAMPLE.accent) complaints.push(`:root { --ar-accent-color } and ?theme=${THEME}: the h2 title is ${over.title}, not the theme's ${SAMPLE.accent}`)
      await page.close()

      // a theme added to the linked package (outside the root) while the dev server runs: offered
      // by the next page (the plugin watches the package where its files are)
      const LATE = 'late'
      await writeFile(join(`${project}-linked`, 'themes', 'late.css'), `[data-theme="${LATE}"] { --ar-accent-color: rgb(2, 2, 2); }\n`)
      try {
        let offeredLate = []
        for (let i = 0; i < 20 && !offeredLate.includes(LATE); i++) {
          await pause(500)
          page = await open('')
          offeredLate = (await picker(page)).map((t) => t.name)
          await page.close()
        }
        if (!offeredLate.includes(LATE)) complaints.push(`a theme added to the linked package (${LATE}) is not offered: ${offeredLate.join(', ')}`)
      } finally {
        await rm(join(`${project}-linked`, 'themes', 'late.css'), { force: true })
        await pause(1500)
      }

      // a theme of the theme package, and listed: worn, with no warning
      page = await open('', null, venue)
      const hall = await look(page)
      if (hall.theme !== IMPORTED || hall.bg !== HALL.bg) complaints.push(`/${venue}: wears "${hall.theme}" (background ${hall.bg}), not ${IMPORTED} (${HALL.bg})`)
      await page.close()
      console.log(`  dev themes: ${complaints.length ? 'problems below' : `meridian worn, ${all.join(', ')} listed, t and ?theme= wear ${THEME}, ?theme= each built-in theme, ?theme=nosuch warns and wears meridian, defaults outside themes, :root wins over defaults (and reaches the docked controls and base's swatch), themes (meridian too) over :root, ${IMPORTED} (a theme package's) worn`}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev themes: ${c}`)
  }

  // the talk's length, on the second deck (duration="15m") and the third (none): edited in the
  // presenter view's bar, in a browser context of its own (its windows share a channel and
  // sessionStorage like the tabs of one browser); any console warning, error or page error fails
  async function duration(base) {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    const open = async (query, who, deck = second) => {
      const page = await context.newPage()
      page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`${who}: console ${m.type()}: ${m.text()}`))
      page.on('pageerror', (e) => complaints.push(`${who}: page error: ${e.message}`))
      await page.goto(new URL(`${deck}${query.replace(/^&/, '?')}`, base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(300)
      return page
    }
    // ms as the bar writes it (state/timer.ts clock): 1:30:00, 20:00
    const clock = (ms) => {
      const t = Math.floor(ms / 1000)
      const [h, m, sec] = [Math.floor(t / 3600), Math.floor(t / 60) % 60, String(t % 60).padStart(2, '0')]
      return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
    }
    // the presenter's bar shows the length on its button, the time left under the timer, and
    // marks a length that is not the deck's (.changed); no length (ms null): "length" and no
    // time left. Waits for it, says what it saw otherwise
    const shows = async (page, ms, changed, when) => {
      const want = { button: ms ? clock(ms) : 'length', left: ms ? `${clock(ms)} left` : null, changed }
      const read = () => page.evaluate(() => ({
        button: document.querySelector('.ar-p-dur')?.textContent.trim(),
        left: document.querySelector('.ar-p-sub')?.textContent.match(/[\d:]+ left/)?.[0] ?? null,
        changed: !!document.querySelector('.ar-p-dur.changed'),
      }))
      const ok = await page.waitForFunction((w) => {
        const b = document.querySelector('.ar-p-dur')
        const sub = document.querySelector('.ar-p-sub')?.textContent ?? ''
        return b?.textContent.trim() === w.button && (w.left ? sub.includes(w.left) : !sub.includes(' left'))
          && b.classList.contains('changed') === w.changed
      }, want, { timeout: 5_000 }).then(() => true, () => false)
      if (!ok) complaints.push(`${when}: the bar shows ${JSON.stringify(await read())}, not ${JSON.stringify(want)}`)
    }
    // every face of the audience window reads the length (useDeck().duration)
    const hears = async (page, ms, when) => {
      const ok = await page.waitForFunction((w) => window.__faces?.length && window.__faces.every((f) => f.duration.value === w), ms, { timeout: 5_000 }).then(() => true, () => false)
      if (!ok) complaints.push(`${when}: the audience reads ${await page.evaluate(() => JSON.stringify(window.__faces?.map((f) => f.duration.value)))}, not ${ms}`)
    }
    const editor = (page) => page.locator('.ar-p-edit')
    const input = (page) => page.locator('.ar-p-edit input')
    const isOpen = async (page) => (await editor(page).count()) > 0
    const focusOn = (page, selector) => page.evaluate((s) => !!document.activeElement?.matches(s), selector)
    const hash = (page) => page.evaluate(() => location.hash)
    // a key that must move the slides (the hash changes); the timer is then put back to idle, so
    // the time left reads the whole length again
    const moves = async (page, key, when) => {
      const was = await hash(page)
      await page.keyboard.press(key)
      const ok = await page.waitForFunction((h) => location.hash !== h, was, { timeout: 2_000 }).then(() => true, () => false)
      if (!ok) complaints.push(`${when}: ${key} did not move the slides (still at ${was || '#/1/1'})`)
      const rewind = page.locator('.ar-p-timer > button').nth(1)
      if (await rewind.isEnabled()) await rewind.click()
    }
    // keys that must move nothing: the hash stays, and no jump menu opens
    const still = async (page, keys, when) => {
      const was = await hash(page)
      await keys()
      await pause(200)
      const at = await hash(page)
      if (at !== was) complaints.push(`${when}: the slides moved (${was || '#/1/1'} → ${at})`)
      if (await page.locator('.ar-slides').count()) complaints.push(`${when}: the jump menu opened`)
    }
    const error = async (page, has, when) => {
      const msg = await page.locator('.ar-p-edit-msg.bad').textContent({ timeout: 2_000 }).catch(() => '')
      const invalid = await page.locator('.ar-p-edit input[aria-invalid="true"]').count()
      if (!has.every((h) => msg.includes(h)) || !invalid) complaints.push(`${when}: no inline error with ${has.join(', ')} (${JSON.stringify(msg)})`)
    }
    try {
      const presenter = await open('&presenter', 'presenter')
      let audience = await open('', 'audience')
      await shows(presenter, DURATION, false, 'opened')
      await hears(audience, DURATION, 'opened')

      // with the mouse, then real keys: 1h30 types into the field (its digits open no jump menu,
      // nothing moves), Enter applies
      await presenter.click('.ar-p-dur')
      await still(presenter, () => presenter.keyboard.type('1h30'), 'typing 1h30')
      const typed = await input(presenter).inputValue().catch(() => null)
      if (typed !== '1h30') complaints.push(`typing 1h30: the field holds ${JSON.stringify(typed)}`)
      await still(presenter, () => presenter.keyboard.press('Enter'), 'Enter on 1h30')
      await shows(presenter, 90 * 60000, true, 'set to 1h30')
      if (await isOpen(presenter)) complaints.push('set to 1h30: the editor is still open')
      await hears(audience, 90 * 60000, 'set to 1h30')

      // with the keyboard alone: focus the button, Enter opens with the input focused; 20m, Enter
      // applies, and the focus rests next to the button (not on it): Space moves the slides
      const set = 20 * 60000
      await presenter.locator('.ar-p-dur').focus()
      await presenter.keyboard.press('Enter')
      if (!(await focusOn(presenter, '.ar-p-edit input'))) complaints.push('Enter on the length button: the input does not have the focus')
      await presenter.keyboard.type('20m')
      await presenter.keyboard.press('Enter')
      await shows(presenter, set, true, 'set to 20m from the keyboard')
      if (!(await focusOn(presenter, '.ar-p-length'))) complaints.push('an apply from the keyboard: the focus is not on the length group')
      await moves(presenter, ' ', 'Space after an apply from the keyboard')
      if (await isOpen(presenter)) complaints.push('Space after an apply from the keyboard: the editor opened again')

      // an invalid length shows its error and keeps the editor; Escape cancels, the focus on the
      // length group again, and ArrowRight moves the slides
      await presenter.locator('.ar-p-dur').focus()
      await presenter.keyboard.press('Enter')
      await presenter.keyboard.type('abc')
      await presenter.keyboard.press('Enter')
      await error(presenter, ['abc'], 'an invalid length')
      await presenter.keyboard.press('Escape')
      if (await isOpen(presenter)) complaints.push('Escape: the editor is still open')
      if (!(await focusOn(presenter, '.ar-p-length'))) complaints.push('Escape: the focus is not on the length group')
      await shows(presenter, set, true, 'after an invalid length and Escape')
      await moves(presenter, 'ArrowRight', 'ArrowRight after Escape')
      await moves(presenter, 'Home', 'Home') // back to the start: the keys below would move it

      // out of bounds (1 min – 24 h): an error each, nothing changes
      await presenter.click('.ar-p-dur')
      await input(presenter).fill('30s')
      await presenter.keyboard.press('Enter')
      await error(presenter, ['30s', '1 minute'], 'a length under a minute')
      await input(presenter).fill('25h')
      await presenter.keyboard.press('Enter')
      await error(presenter, ['25h', '24 hours'], 'a length over 24 hours')
      if (!(await isOpen(presenter))) complaints.push('a length out of bounds: the editor closed')

      // the focus on the editor's button (Tab from the field): no key moves the slides; Tab past
      // its last button closes it, applying nothing
      await input(presenter).focus()
      await presenter.keyboard.press('Tab')
      if (!(await focusOn(presenter, '.ar-p-edit button'))) complaints.push('Tab from the field: the focus is not on a button of the editor')
      await still(presenter, () => presenter.keyboard.press('ArrowRight'), 'ArrowRight on the editor\'s button')
      if (!(await isOpen(presenter))) complaints.push('ArrowRight on the editor\'s button: the editor closed')
      for (let i = 0; i < 4 && (await presenter.evaluate(() => !!document.activeElement?.closest('.ar-p-edit'))); i++) await presenter.keyboard.press('Tab')
      await pause(100)
      if (await isOpen(presenter)) complaints.push('Tab out of the editor: it is still open')
      await shows(presenter, set, true, 'after Tab out of the editor')

      // a change from another presenter window while the editor is open: the field follows it
      // while nothing was typed, typed text stays; a notice says so either way
      const other = await open('&presenter', 'presenter 2')
      const elsewhere = async (text) => {
        await other.click('.ar-p-dur')
        await input(other).fill(text)
        await other.keyboard.press('Enter')
      }
      await presenter.click('.ar-p-dur')
      await elsewhere('25m')
      const follows = await presenter.waitForFunction(() => document.querySelector('.ar-p-edit input')?.value === '25:00'
        && document.querySelector('.ar-p-edit-note')?.textContent.includes('25:00'), null, { timeout: 5_000 }).then(() => true, () => false)
      if (!follows) complaints.push('a change elsewhere, nothing typed: the open field does not follow it with a notice')
      await input(presenter).fill('40m')
      await elsewhere('30m')
      const keeps = await presenter.waitForFunction(() => document.querySelector('.ar-p-edit input')?.value === '40m'
        && document.querySelector('.ar-p-edit-note')?.textContent.includes('30:00'), null, { timeout: 5_000 }).then(() => true, () => false)
      if (!keeps) complaints.push('a change elsewhere over typed text: the field does not keep it with a notice')
      await presenter.keyboard.press('Escape')
      await other.close()
      const later = 30 * 60000
      await shows(presenter, later, true, 'set to 30m in another window')

      // a reload with no other window open keeps it; a new audience window takes it
      await audience.close()
      await presenter.reload()
      await presenter.waitForSelector('.ar-p-dur', { timeout: 30_000 })
      await shows(presenter, later, true, 'reloaded alone')
      audience = await open('', 'audience')
      await hears(audience, later, 'a new audience window')

      // back to the deck's
      await presenter.click('.ar-p-dur')
      await presenter.click('.ar-p-reset')
      await shows(presenter, DURATION, false, 'reset')
      await hears(audience, DURATION, 'reset')
      await presenter.close()
      await audience.close()

      // a deck with no duration: none shown; one set adds the countdown, the reset removes it
      const plain = await open('&presenter', 'presenter (no duration)', untimed)
      await shows(plain, null, false, 'no duration: opened')
      await plain.click('.ar-p-dur')
      await input(plain).fill('10m')
      await plain.keyboard.press('Enter')
      await shows(plain, 10 * 60000, true, 'no duration: set to 10m')
      await plain.click('.ar-p-dur')
      const offer = (await plain.locator('.ar-p-reset').textContent({ timeout: 2_000 }).catch(() => '')).trim()
      if (!offer.includes('Remove')) complaints.push(`no duration: the reset offers ${JSON.stringify(offer)}`)
      await plain.click('.ar-p-reset')
      await shows(plain, null, false, 'no duration: reset')
      console.log(`  dev duration: ${complaints.length ? 'problems below' : '15:00 → 1h30, 20m (keys), 30m (another window) in every window, kept on reload, reset to 15:00; none → 10m → none'}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev duration: ${c}`)
  }


  // the presenter window: "p" in the audience's window opens the deck's path with ?presenter, and
  // the two move together, either way; a window of another deck stays where it is
  async function presenter(base) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const complaints = []
    context.on('page', (p) => {
      p.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
      p.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    })
    // where a window stands (no hash: the first step), and waiting for it to stand somewhere
    const at = (p) => p.evaluate(() => location.hash || '#/1/1')
    const reaches = (p, hash) => p.waitForFunction((h) => (location.hash || '#/1/1') === h, hash, { timeout: 5_000 }).then(() => true, () => false)
    const opened = async (p, path) => {
      await p.goto(new URL(path, base).href)
      await p.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(300)
    }
    try {
      const audience = await context.newPage()
      await opened(audience, second)
      const [win] = await Promise.all([context.waitForEvent('page', { timeout: 10_000 }), audience.keyboard.press('p')])
      await win.waitForSelector('.ar-presenter', { timeout: 30_000 })
      await pause(500)
      const url = new URL(win.url())
      if (url.pathname !== new URL(second, base).pathname || !url.searchParams.has('presenter'))
        complaints.push(`"p" opened ${url.pathname}${url.search}, not /${second}?presenter`)
      await audience.keyboard.press('ArrowRight')
      const one = await at(audience)
      if (one === '#/1/1') complaints.push('ArrowRight did not move the audience')
      else if (!(await reaches(win, one))) complaints.push(`the presenter window did not follow the audience to ${one} (at ${await at(win)})`)
      await win.keyboard.press('ArrowRight')
      const two = await at(win)
      if (two === one) complaints.push('ArrowRight did not move the presenter window')
      else if (!(await reaches(audience, two))) complaints.push(`the audience did not follow the presenter window to ${two} (at ${await at(audience)})`)
      // "p" is no shortcut of the presenter view: it opens no other window there
      const extra = context.waitForEvent('page', { timeout: 1_500 }).then(() => true, () => false)
      await win.keyboard.press('p')
      if (await extra) complaints.push('"p" in the presenter window opened another window')
      const stranger = await context.newPage()
      await opened(stranger, encodeURIComponent(other))
      await audience.keyboard.press('ArrowLeft')
      await reaches(win, await at(audience))
      await pause(300)
      if ((await at(stranger)) !== '#/1/1') complaints.push(`/${other} moved along with /${second}: at ${await at(stranger)}`)
      console.log(`  dev presenter window: ${complaints.length ? 'problems below' : `${url.pathname}${url.search}, in step both ways; /${other} apart`}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev presenter window: ${c}`)
  }

  // a deck's window, open at /<second>#/2/1, stays where it is (its hash, and its timer, idle)
  // while the list is opened in another window of the same browser and reloaded there: the
  // covers drawn in the list join no deck's windows
  async function apart(base) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const complaints = []
    context.on('page', (p) => {
      p.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
      p.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    })
    try {
      const deck = await context.newPage()
      await deck.goto(new URL(`${second}#/2/1`, base).href)
      await deck.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(300)
      const state = () => deck.evaluate(() => JSON.stringify({ hash: location.hash, timer: window.__faces[0].timer.value }))
      const was = await state()
      if (JSON.parse(was).hash !== '#/2/1') complaints.push(`/${second}#/2/1 opened at ${JSON.parse(was).hash}`)
      const list = await context.newPage()
      for (const how of ['opened', 'reloaded']) {
        await (how === 'opened' ? list.goto(base) : list.reload())
        // a cover is drawn once its card comes near the screen (DeckCover), and stays: every card
        // scrolled to, the list being taller than the window
        await list.locator('.ar-decks-card').nth(decks.length - 1).waitFor({ state: 'attached', timeout: 30_000 }).catch(() => {})
        for (const card of await list.locator('.ar-decks-card').all()) await card.scrollIntoViewIfNeeded()
        const drawn = await list.waitForFunction((n) => {
          const cards = [...document.querySelectorAll('.ar-decks-card')]
          return cards.length === n && cards.every((c) => c.querySelector('.ar-thumb .ar-slide'))
        }, decks.length, { timeout: 30_000 }).then(() => true, () => false)
        if (!drawn) complaints.push(`the list ${how}: not every cover drawn`)
        await pause(500)
        const is = await state()
        if (is !== was) complaints.push(`the list ${how} in another window: /${second} went from ${was} to ${is}`)
      }
      console.log(`  dev list beside a deck: ${complaints.length ? 'problems below' : `/${second}#/2/1 stays put, its timer as it was, while / opens and reloads`}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev list beside a deck: ${c}`)
  }

  const second = basename(SECOND[0], '.vue').toLowerCase()
  const untimed = basename(UNTIMED[0], '.vue').toLowerCase()
  const other = decks.find((d) => d.toLowerCase() !== second && d.toLowerCase() !== untimed)
  const venue = basename(VENUE[0], '.vue').toLowerCase()
  for (const mode of ['dev', 'preview']) {
    log(`walking the decks under vite ${mode}`)
    const base = await serve(mode)
    try {
      // the dev server may optimise dependencies on the first visit and reload: let it settle
      if (mode === 'dev') {
        const warm = await browser.newPage()
        await warm.goto(base)
        await warm.waitForLoadState('networkidle').catch(() => {})
        await pause(1000)
        await warm.close()
      }
      for (const deck of decks) await walk(base, deck, mode)
      // the playground's deck lists no themes: it wears meridian and offers every built-in one,
      // each walked
      const builtin = await builtins()
      if (builtin[0] !== 'meridian' || !builtin.includes('base') || builtin.length < 3) fail(`the package's built-in themes are ${builtin.join(', ')}: not meridian, base and more`)
      for (const name of builtin.slice(1)) await walk(base, 'playground', mode, `?theme=${encodeURIComponent(name)}`)
      await selector(base, mode)
      await layoutParams(base, mode)
      await deckSlides(base, mode)
      await jumpMenu(base, mode)
      await advancing(base, mode)
      await utilities(base, mode)
      await placement(base, mode)
      await captions(base, mode)
      await captionLoad(base, mode)
      await deckBackgrounds(base, mode)
      await fits(base, mode, builtin)
      await quotes(base, mode, builtin)
      await sectionContrast(base, mode, builtin)
      await badges(base, mode, builtin)
      await avatars(base, mode, builtin)
      await qrCodes(base, mode, builtin)
      await accents(base, mode, builtin)
      if (mode === 'dev') {
        await face(base)
        await themes(base)
        await controls(base)
        await backgrounds(base)
        await layoutNames(base)
        await notes(base)
        await languages(base)
        await duration(base)
        await presenter(base)
        await apart(base)
      }
    } finally {
      await stop()
    }
  }

  // tiny decks, for the decks folders of the cases below: a cover and a slide of two steps
  const tiny = (title, themes, script = '') => `<template lang="pug">
Deck(:themes="${JSON.stringify(themes).replace(/"/g, "'")}")
  Slide(kind="cover")
    h1 ${title}
  Slide
    h2 Two steps
    p(v-step="2") The second.
</template>
${script}`
  // a deck that throws once it runs (the export's case), and one that throws as it is drawn
  // (its setup: the list's case)
  const THROWS = `<script setup>
setTimeout(() => { throw new Error('smoke: this deck throws at runtime') })
</script>
`
  const THROWS_DRAWN = `<script setup>
throw new Error('smoke: this deck throws as it is drawn')
</script>
`

  // createDeckApp's other cases: the project's own files rewritten for each one, the dev server
  // started on them (Vue's warnings only exist in dev, and no build is needed), and put back.
  // Each visit opens a path and expects the second deck (`deck`; `theme`: the theme it must wear)
  // or the list (`list`: so many decks, each with its cover; `covers`: the theme each one wears,
  // by deck); `warns`: the one [arao] warning the page must give. Each check is a function of its
  // own, given the site's URL.
  const solo = 'src/solo' // a decks folder holding the second deck alone
  // a decks folder holding two copies of the second deck: one lists a theme there is not before
  // THEME, the other only 'missing', which is no theme
  const listed = 'src/listed'
  const LISTED = {
    'Listed.vue': SECOND[1].replace(`:themes="['base', '${THEME}']"`, `:themes="['nosuch', '${THEME}']"`),
    'Nameless.vue': SECOND[1].replace(`:themes="['base', '${THEME}']"`, `:themes="['missing']"`),
  }
  const crowd = 'src/crowd' // a decks folder of many decks, one of which cannot be drawn
  const asIs = { 'src/main.js': files['src/main.js'], 'vite.config.js': files['vite.config.js'] }
  const alone = asIs['vite.config.js'].replace('arao({', `arao({ decks: '${solo}',`)
  const withOptions = (o) => asIs['src/main.js'].replace('createDeckApp()', `createDeckApp(${o})`)
  // a decks folder holding a deck whose slides, of a layout of its own (PROBE, in a layouts folder
  // of its own, valuedLayouts), give its parameters values: some it takes (a position, a number in
  // its range, a word of its strength's), some it does not (twice one); Slide's own align,
  // scale and kind values it does not take; a Callout's tone, a name the palette has not
  // (drawn in its type's colour) and one it has; and Snippets' word rules: "println" on line 4 of
  // the playground's Hello.java (it is on line 5: the line off by one), "print" on a line that has
  // it only inside "println", each lighting nothing there; "println" on line 5, and a range whose
  // lines each hold one of its words, lighting what they say; and EDGES' rules: "foo+++foo.bar"
  // (the words overlap: all of foo.bar lit), "foo" after an emoji (two UTF-16 units: foo lit, not
  // shifted), "present+++absent" on a line holding only present (absent lit nowhere: it warns);
  // and a Quote whose --ar-quote-mark-place is a word it does not know (drawn as the default,
  // inline; its --ar-quote-marks, open, a word it knows, taken)
  const valued = 'src/valued'
  const valuedLayouts = 'src/valued-layouts'
  const PROBE = `/**
 * A layout of the smoke test's, its parameters each taking only some values.
 * @example
 * Slide(layout="probe" layout-position="bottom")
 *   h2 A probe
 * @param position  {top|bottom}  where it sits (default top)
 * @param strength  {0..1|none}   how strong (default .5)
 */
.layout-probe { --smoke-probe-position: var(--ar-layout-probe-position, top); --smoke-probe-strength: var(--ar-layout-probe-strength, .5); }
`
  const VALUED = { 'Valued.vue': `<template lang="pug">
Deck
  Slide(layout="probe" layout-position="bottom" layout-strength=".4")
    h2 Taken
  Slide(layout="probe" layout-position="nowhere" layout-strength="lots")
    h2 Not taken
  Slide(layout="probe" layout-position="nowhere" layout-strength="2")
    h2 Again, and out of its range
  Slide(layout="probe" layout-strength="none")
    h2 A word its strength takes
  Slide(align="nowhere" scale="lots" kind="hero")
    h2 Slide's own, not taken
  Slide(align="nowhere" scale="0" kind="hero")
    h2 Again, and a scale of 0
  Slide
    h2 A Callout's tone
    Callout(type="tip" tone="violet") A name the palette has not: its type's colour
    Callout(type="tip" tone="success") A name it has: that colour
  Slide
    h2 A word not on its line
    Snippet(file="Hello.java" :highlights='{ "4:println": 2 }')
  Slide
    h2 A word on its line
    Snippet(file="Hello.java" :highlights='{ "5:println": 2 }')
  Slide
    h2 Only inside a longer word, and a range
    Snippet(code="System.out.println(x);\\nint one = 1;\\nint two = 2;" lang="java" name="Inline" :highlights='{ "1:print": 2, "2-3:one+++two": 3 }')
  Slide
    h2 Words that overlap, a character beyond the BMP, a word not there
    Snippet(code="foo.bar();\\n😀 foo = 1;\\nint present = 1;" lang="java" name="Edges" :highlights='{ "1:foo+++foo.bar": 2, "2:foo": 3, "3:present+++absent": 4 }')
  Slide
    h2 A quote's look, a word it does not know
    Quote(author="Edsger W. Dijkstra" style="--ar-quote-mark-place: middle; --ar-quote-marks: open") Simplicity is prerequisite for reliability.
</template>
` }
  const crowded = { 'Broken.vue': tiny('Broken', ['base'], THROWS_DRAWN), 'Café.vue': tiny('Café', ['base']) }
  for (let i = 1; i <= 12; i++) crowded[`Deck${String(i).padStart(2, '0')}.vue`] = tiny(`Deck ${i}`, ['base'])

  // a project's only deck opens at / and at /<second>: the two windows are one deck's, in step
  // either way, / staying / in the address bar; "p" at / opens the presenter at /<second>?presenter
  async function together(base, variant) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const complaints = []
    context.on('page', (p) => {
      p.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
      p.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    })
    const at = (p) => p.evaluate(() => location.hash || '#/1/1')
    const reaches = (p, hash) => p.waitForFunction((h) => (location.hash || '#/1/1') === h, hash, { timeout: 5_000 }).then(() => true, () => false)
    const opened = async (path) => {
      const p = await context.newPage()
      await p.goto(new URL(path, base).href)
      await p.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(300)
      return p
    }
    try {
      const root = await opened('')
      const named = await opened(second)
      await root.keyboard.press('ArrowRight')
      const one = await at(root)
      if (one === '#/1/1') complaints.push('ArrowRight did not move /')
      else if (!(await reaches(named, one))) complaints.push(`/${second} did not follow / to ${one} (at ${await at(named)})`)
      await named.keyboard.press('ArrowRight')
      const two = await at(named)
      if (two === one) complaints.push(`ArrowRight did not move /${second}`)
      else if (!(await reaches(root, two))) complaints.push(`/ did not follow /${second} to ${two} (at ${await at(root)})`)
      const path = await root.evaluate(() => location.pathname)
      if (path !== new URL(base).pathname) complaints.push(`/ became ${path}`)
      const [win] = await Promise.all([context.waitForEvent('page', { timeout: 10_000 }), root.keyboard.press('p')])
      await win.waitForSelector('.ar-presenter', { timeout: 30_000 })
      const url = new URL(win.url())
      if (url.pathname !== new URL(second, base).pathname || !url.searchParams.has('presenter'))
        complaints.push(`"p" at / opened ${url.pathname}${url.search}, not /${second}?presenter`)
      else if (!(await reaches(win, two))) complaints.push(`the presenter window is at ${await at(win)}, not ${two}`)
      console.log(`  dev ${variant.name}: / and /${second} in step both ways, / kept; "p" opens ${url.pathname}${url.search}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev ${variant.name}, / and /${second}: ${c}`)
  }

  // a long list on a phone (390x844): the covers far below the screen are not drawn until they
  // are scrolled to; a deck that cannot be drawn says "No preview" (with one [arao]
  // warning) and the rest of the list goes on; a path is shown as written (/café), not encoded
  async function lazy(base, variant) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const page = await context.newPage()
    const complaints = []
    let expected = 'broken' // the one warning the page may give
    page.on('console', (m) => {
      if (!['warning', 'error'].includes(m.type())) return
      if (expected && m.type() === 'warning' && m.text().startsWith('[arao]') && m.text().includes(`"${expected}"`)) return void (expected = null)
      complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const card = (name) => page.locator(`.ar-decks-card:has(a[href$="/${encodeURIComponent(name)}"])`)
    try {
      await page.goto(base)
      const count = Object.keys(crowded).length
      await page.locator('.ar-decks-card').nth(count - 1).waitFor({ state: 'attached', timeout: 30_000 }).catch(() => {})
      const cards = await page.locator('.ar-decks-card').count()
      if (cards !== count) complaints.push(`the list has ${cards} decks, not ${count}`)
      const failed = await card('broken').locator('.ar-cover-failed').waitFor({ timeout: 30_000 }).then(() => true, () => false)
      const says = failed ? (await card('broken').locator('.ar-cover-failed').textContent()).trim() : null
      if (says !== 'No preview') complaints.push(`the deck that throws shows ${says == null ? 'no failure' : JSON.stringify(says)}, not "No preview"`)
      const firstDrawn = await card('café').locator('.ar-thumb .ar-slide').first().waitFor({ state: 'attached', timeout: 30_000 }).then(() => true, () => false)
      if (!firstDrawn) complaints.push('the cards on screen have no cover drawn')
      const shown = (await card('café').locator('.ar-decks-path').textContent().catch(() => '')).trim()
      if (shown !== `${new URL(base).pathname}café`) complaints.push(`the path of Café is shown as ${shown}`)
      await pause(1000)
      const last = card('deck12')
      const early = await last.locator('.ar-slide').count()
      if (early) complaints.push('the last card, far below the screen, has its cover drawn before it is scrolled to')
      await last.scrollIntoViewIfNeeded()
      const later = await last.locator('.ar-thumb .ar-slide').first().waitFor({ state: 'attached', timeout: 30_000 }).then(() => true, () => false)
      if (!later) complaints.push('the last card has no cover once scrolled to')
      await pause(300)
      if (expected) complaints.push('no [arao] console warning naming "broken"')
      console.log(`  dev ${variant.name}: ${cards} cards at 390x844; the last drawn only once scrolled to; Broken: ${says}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev ${variant.name}: ${c}`)
  }

  // A slide that does not fit warns in development, once per step it overflows at, naming the
  // deck, the slide, its title and step, what overflows and by how many px, and the fixes; the
  // same overflow said once (back at a step already said: nothing); a slide that reaches past its
  // box by design says nothing. In a window of another size than the canvas (1600x900): measured
  // on the canvas all the same, the px the export says too (overflowPx, the CLI's case below).
  let overflowPx = null
  async function overflowWarnings(base, variant) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    const complaints = []
    const warned = []
    page.on('console', (m) => {
      if (!['warning', 'error'].includes(m.type())) return
      if (m.type() === 'warning' && m.text().startsWith('[arao] overflow: ')) warned.push(m.text())
      else if (!m.text().startsWith('[arao] layout: ')) complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const at = async (hash) => {
      await page.evaluate((h) => { location.hash = h }, hash)
      await page.waitForFunction((h) => location.hash === h, hash, { timeout: 5_000 }).catch(() => complaints.push(`${hash} not reached`))
      await pause(1500)
    }
    try {
      await page.goto(new URL('overflowing#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(1500)
      if (warned.length) complaints.push(`a warning at step 1, where it fits: ${warned.join(' | ')}`)
      for (const hash of ['#/1/2', '#/1/3', '#/1/2', '#/2/1', '#/1/3']) await at(hash)
      // the third and fourth slides: Slide(fit) left whole (a block in px, a paragraph pulled out)
      const fitted = []
      for (const hash of ['#/3/1', '#/4/1']) {
        await at(hash)
        fitted.push(await page.evaluate(() => [...document.querySelectorAll('.ar-slide')].find((e) => getComputedStyle(e).display !== 'none')?.querySelector(':scope > .ar-body')?.style.getPropertyValue('--_ar-fit') || '1'))
      }
      if (fitted.some((v) => v !== '1')) complaints.push(`Slide(fit) shrank a body it cannot help (--_ar-fit ${fitted.join(', ')} on slides 3 and 4, not 1)`)
      // the fifth to seventh: drawn past the bottom, a word turned, code padded, a text wrapped
      for (const hash of ['#/5/1', '#/6/1', '#/7/1']) await at(hash)
      const said = (step) => new RegExp(`^\\[arao\\] overflow: deck "Overflowing", slide 1 "${OVERFLOW_TITLE}", step ${step} of 3: the body overflows by (\\d+)px at the bottom, (under the footer|past the slide's edge \\(cut off\\))\\. To fit it: Slide\\(fit\\) \\(.*\\), Slide\\(scale="80"\\) \\(any percentage\\), a \\.scale-90, \\.scale-80 or \\.scale-70 class on a block, or fewer blocks\\.$`)
      const stuck = /^\[arao\] overflow: deck "Overflowing", slide 3 "Too wide for fit": the body overflows by \d+px at the right\. Slide\(fit\) cannot shrink it \(it is sized in px by hand, or transformed\): make it smaller, or fewer blocks\.$/
      const placed = /^\[arao\] overflow: deck "Overflowing", slide 4 "Pulled to the left": the body overflows by \d+px at the left\. Past the top or the left it is placed, not pushed .*position: absolute or data-ar-bleed.*\.$/
      const below = OVERFLOW_BELOW.map((t, i) => new RegExp(`^\\[arao\\] overflow: deck "Overflowing", slide ${i + 5} "${t}": the body overflows by \\d+px at the bottom, (under the footer|into the bottom margin|past the slide's edge \\(cut off\\))\\. To fit it: `))
      const [two, three] = [said(2).exec(warned[0] ?? ''), said(3).exec(warned[1] ?? '')]
      if (warned.length !== 7 || !two || !three || !stuck.test(warned[2]) || !placed.test(warned[3]) || below.some((r, i) => !r.test(warned[4 + i])))
        complaints.push(`not one warning for step 2 and one for step 3 of slide 1 (${said(2)}), then one for slide 3 (${stuck}), one for slide 4 (${placed}) and one for each of slides 5 to 7 (${below.join(', ')}), but ${warned.length}: ${warned.join(' | ') || 'none'}`)
      else if (two[1] !== three[1]) complaints.push(`steps 2 and 3 overflow alike, and the warnings say ${two[1]}px and ${three[1]}px`)
      else overflowPx = Number(two[1])
      console.log(`  dev ${variant.name}: ${complaints.length ? 'problems below' : `one warning at step 2, one at step 3 (${overflowPx}px), none again, none for a slide past its box by design; fit left whole where it cannot help, its fix said (px, placed); one at the bottom for a word turned on its side, code padded and a text wrapped past it`}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`dev ${variant.name}: ${c}`)
  }

  // a layout parameter given a value its doc block does not list: one [arao] warning per layout,
  // parameter and value, saying what it takes, however many slides give it and however often
  // they are drawn; none for a value it lists (a word, a number in its range). And one per value
  // of Slide's align, scale or kind it does not take
  async function valueWarnings(base, variant) {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
    const page = await context.newPage()
    const complaints = []
    const warned = []
    const PREFIX = '[arao] '
    page.on('console', (m) => {
      if (m.type() === 'warning' && m.text().startsWith(PREFIX)) warned.push(m.text().slice(PREFIX.length))
      else if (['warning', 'error'].includes(m.type())) complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const WANTED = [
      'Slide(layout="probe") layout-position="nowhere": it takes one of top, bottom',
      'Slide(layout="probe") layout-strength="lots": it takes a number from 0 to 1, or none',
      'Slide(layout="probe") layout-strength="2": it takes a number from 0 to 1, or none',
      'Slide align="nowhere": it takes one of top-start, top, top-end, start, center, end, bottom-start, bottom, bottom-end',
      'Slide scale="lots": it takes a percentage, a number above 0',
      'Slide scale="0": it takes a percentage, a number above 0',
      'Slide kind="hero": it takes cover, section, end',
      'Callout tone="violet" is none of neutral, accent, info, success, warning, danger, important: it is drawn in its type\'s colour',
      // Snippets: a word not on its line, a word only inside a longer one, one word of two not
      // there; none for "5:println", "2-3:one+++two", "1:foo+++foo.bar" or "2:foo"
      'Snippet "Hello.java" highlights "4:println": line 4 has no "println" (it reads: String name = args.length > 0 ? args[0] : "world";): this rule lights nothing on it',
      'Snippet "Inline" highlights "1:print": line 1 has no "print" (it reads: System.out.println(x);) ("print" only inside a longer word: a word matches whole): this rule lights nothing on it',
      'Snippet "Edges" highlights "3:present+++absent": line 3 has no "absent" (it reads: int present = 1;): this rule lights it nowhere',
    ]
    // the Quote of slide 12, said by the modifier lint (core/lint.ts): its word as written, then,
    // a class setting another token to a word it does not take added once it is drawn, both
    const QUOTED_AT = 'modifier: deck "[^"]+", slide 12 "A quote\'s look, a word it does not know": '
    const NOT_TAKEN = (token, word, words) => `has ${token}: ${word}, none of the words it takes \\(${words.join(', ')}\\): it is drawn ${words[0]}, its default \\(write one of them, or drop it\\)`
    const PLACE = NOT_TAKEN('--ar-quote-mark-place', 'middle', ['inline', 'hang', 'above', 'behind'])
    const QUOTE_SAID = [
      new RegExp(`^${QUOTED_AT}a div\\.ar-quote in the body ${PLACE}\\.$`),
      new RegExp(`^${QUOTED_AT}a div\\.smoke-odd in the body ${NOT_TAKEN('--ar-quote-align', 'sideways', ['center', 'start'])}; a div\\.smoke-odd in the body ${PLACE}\\.$`),
    ]
    try {
      await page.goto(base)
      const opened = await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 }).then(() => true, () => false)
      if (!opened) complaints.push('the deck did not open')
      // every slide drawn again as the deck moves
      for (let k = 0; k < 6; k++) {
        await page.keyboard.press('ArrowRight')
        await pause(200)
      }
      await pause(500)
      // the Callouts of the last slide: one of a tone it does not take in its type's colour (tip,
      // info), one of a tone it takes in that tone's (success)
      const icons = await page.evaluate(() => {
        const slide = [...document.querySelectorAll('.ar-viewport .ar-slide')].find((s) => getComputedStyle(s).display !== 'none')
        const at = (v) => { const p = document.createElement('span'); p.style.color = v; slide.append(p); const c = getComputedStyle(p).color; p.remove(); return c }
        return { got: [...slide.querySelectorAll('.ar-callout-icon')].map((i) => getComputedStyle(i).color), want: [at('var(--ar-info-color)'), at('var(--ar-success-color)')] }
      })
      if (icons.got.join(' / ') !== icons.want.join(' / ')) complaints.push(`the Callouts tone="violet" and tone="success" (type="tip") are drawn ${icons.got.join(' and ') || 'nowhere'}, not ${icons.want.join(' and ')} (its type's colour, then the tone's)`)
      // EDGES (slide 11), at steps 2 to 4: the line its rule lights, and the runs of what is lit on
      // it (its .hl pieces, one after another), its colours in
      const LIT = { 2: '1: foo.bar', 3: '2: foo', 4: '3: present' }
      for (const [step, want] of Object.entries(LIT)) {
        await page.evaluate((h) => { location.hash = h }, `#/11/${step}`)
        const shown = () => [...document.querySelectorAll('.ar-viewport .ar-slide')].find((x) => getComputedStyle(x).display !== 'none')?.querySelector('.ar-snippet')
        // the step shown (the line it lights holds a word rule) and its colours in
        await page.waitForFunction(`(${shown})()?.matches(':not([data-ar-busy])') && !!(${shown})().querySelector('.ar-snippet-line:nth-child(${parseInt(want)}).words')`, null, { timeout: 15_000 }).catch(() => {})
        const got = await page.evaluate(`(() => {
          const sn = (${shown})()
          return [...(sn?.querySelectorAll('.ar-snippet-line') ?? [])].flatMap((line, i) => {
            if (!line.classList.contains('words')) return []
            const runs = []
            let run = ''
            for (const p of line.querySelectorAll('.ar-snippet-tx > span')) {
              if (p.classList.contains('hl')) run += p.textContent
              else if (run) { runs.push(run); run = '' }
            }
            if (run) runs.push(run)
            return [(i + 1) + ': ' + runs.join(' | ')]
          }).join(' / ')
        })()`)
        if (got !== want) complaints.push(`the Snippet "Edges" at step ${step} lights "${got || 'nothing'}", not "${want}" (words that overlap: the longer whole; a word after an emoji: itself, not shifted)`)
      }
      // the Quote of slide 12: a word it does not know drawn as the default (inline: its opening
      // mark in the words, static), the one it knows taken (open: no closing mark)
      await page.evaluate((h) => { location.hash = h }, '#/12/1')
      await page.waitForFunction(() => location.hash === '#/12/1', null, { timeout: 5_000 }).catch(() => {})
      await pause(900)
      const quoted = await page.evaluate(() => {
        const q = [...document.querySelectorAll('.ar-viewport .ar-slide')].find((x) => getComputedStyle(x).display !== 'none')?.querySelector('.ar-quote')
        if (!q) return null
        const cs = (s) => getComputedStyle(q.querySelector(s))
        return [cs('.ar-quote-mark').display, cs('.ar-quote-mark > .ar-quote-glyph').position, cs('.ar-quote-close').display].join(' ')
      })
      if (quoted !== 'inline static none') complaints.push(`the Quote of --ar-quote-mark-place: middle and --ar-quote-marks: open draws its marks ${quoted ?? 'nowhere'} (the opening one's display and its glyph's position, the closing one's display), not inline static none: the default's place, and one mark`)
      // once it is drawn, a class of the deck's setting --ar-quote-align to a word it does not
      // take: the lint reads it again, at the next pass (the class is a change of the slide's)
      await page.addStyleTag({ content: '.smoke-odd { --ar-quote-align: sideways; }' })
      await page.evaluate(() => [...document.querySelectorAll('.ar-viewport .ar-slide')].find((x) => getComputedStyle(x).display !== 'none')?.querySelector('.ar-quote')?.classList.add('smoke-odd'))
      await pause(1200)
      for (const w of WANTED) {
        const n = warned.filter((t) => t.startsWith(w)).length
        if (n !== 1) complaints.push(`${n} warnings "${PREFIX}${w}…", not 1`)
      }
      const modded = warned.filter((t) => t.startsWith('modifier: '))
      if (modded.length !== 2 || QUOTE_SAID.some((re, i) => !re.test(modded[i] ?? ''))) complaints.push(`not one modifier warning for the Quote's word (${QUOTE_SAID[0]}), then one with the class's too (${QUOTE_SAID[1]}), but ${modded.length}: ${modded.join(' | ') || 'none'}`)
      const others = warned.filter((t) => !WANTED.some((w) => t.startsWith(w)) && !t.startsWith('modifier: '))
      if (others.length) complaints.push(`warnings for values it takes: ${others.join(' / ')}`)
      console.log(`  dev ${variant.name}: ${complaints.length ? 'problems below' : 'one warning per value it does not take (layout-position, layout-strength; align, scale, kind; a Callout\'s tone, drawn in its type\'s colour), saying what it takes; a Quote\'s keyword token drawn as its default, said by the modifier lint, and said again with a word a class brings once it is drawn; none for a word or a number in range; one per Snippet word rule that lights nothing on a line (a word not there, one only inside a longer word), naming the line, the word and what the line holds; none for a word on its line, nor for a range whose lines each hold one; words that overlap light the longer whole, a word after an emoji lights itself'}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev ${variant.name}: ${c}`)
  }

  // The layout lint warns in development, once per slide and step, naming the deck, the slide and
  // its title, and what it found (LINT_SAID), then what to do; nothing for what is marked as meant
  // (data-ar-wrap-ok on an element, on a slide); the same finding said once (back at a slide
  // already said: nothing). The modifier lint the same, on its own channel (MOD_SAID), marked as
  // meant or not, with no line on what to do (each finding says it)
  async function layoutWarnings(base, variant) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    const complaints = []
    const warned = []
    const modded = []
    page.on('console', (m) => {
      if (!['warning', 'error'].includes(m.type())) return
      if (m.type() === 'warning' && m.text().startsWith('[arao] layout: ')) warned.push(m.text())
      else if (m.type() === 'warning' && m.text().startsWith('[arao] modifier: ')) modded.push(m.text())
      else complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    try {
      await page.goto(new URL('linting#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(1500)
      let markers = null
      for (const hash of ['#/2/1', '#/3/1', '#/4/1', '#/5/1', '#/6/1', '#/1/1']) {
        await page.evaluate((h) => { location.hash = h }, hash)
        await pause(1500)
        // slide 6: the marker a CompareOption.elevated.rule draws (its ::before), against the one
        // of the Compare beside it, whose options have no rule: the same sign, disc and place
        if (hash === '#/6/1') markers = await page.evaluate(() => {
          const [ruled, plain] = [...document.querySelector('.ar-stage').querySelectorAll('.ar-compare')].map((c) => c.querySelectorAll(':scope > .ar-compare-option')[1])
          if (!ruled || !plain) return null
          const read = (o) => {
            const b = getComputedStyle(o, '::before')
            const keys = ['content', 'position', 'display', 'width', 'height', 'marginRight', 'borderRadius', 'backgroundColor', 'color', 'translate']
            return { ...Object.fromEntries(keys.map((k) => [k, b[k]])), top: (parseFloat(b.top) / o.clientHeight).toFixed(3), right: (parseFloat(b.right) / o.clientWidth).toFixed(3), rule: b.getPropertyValue('--_ar-rule-drawn').trim() }
          }
          return { ruled: read(ruled), plain: read(plain), on: ruled.matches('.elevated.rule') }
        })
      }
      if (!markers?.on) complaints.push(`slide 6: no CompareOption.elevated.rule beside a Compare of plain options to measure (${JSON.stringify(markers)})`)
      else {
        const { ruled, plain } = markers
        if (!/vs/.test(plain.content) || plain.position !== 'absolute' || !(parseFloat(plain.width) > 0) || /rgba\(0, 0, 0, 0\)|transparent/.test(plain.backgroundColor)) complaints.push(`slide 6: the plain Compare draws no vs marker to measure against (${JSON.stringify(plain)})`)
        const off = Object.keys(plain).filter((k) => ruled[k] !== plain[k])
        if (off.length) complaints.push(`slide 6: the marker of CompareOption.elevated.rule is not its Compare's (a rule's ::before over it?): ${off.map((k) => `${k} ${ruled[k]} (plain: ${plain[k]})`).join(', ')}`)
      }
      const want = [`slide 1 "${LINT_TITLE}"`, 'slide 2 "Cards"', 'slide 3 "Tight"', 'slide 4 "Rules"']
        .map((where, i) => new RegExp(`^\\[arao\\] layout: deck "Linting", ${where}: ${LINT_SAID[i].source}\\.${LINT_FIX.source}$`))
      if (warned.length !== 4 || want.some((re, i) => !re.test(warned[i]))) complaints.push(`not one layout warning for each of slides 1-4 (${want.join(', ')}), and none for slides 5 and 6 or again, but ${warned.length}: ${warned.join(' | ') || 'none'}`)
      const wantMods = MOD_SAID.map(([n, title, re]) => new RegExp(`^\\[arao\\] modifier: deck "Linting", slide ${n} "${title}": ${re.source}\\.$`))
      if (modded.length !== 3 || wantMods.some((re, i) => !re.test(modded[i]))) complaints.push(`not one modifier warning for each of slides 4-6 (${wantMods.join(', ')}), and none again, but ${modded.length}: ${modded.join(' | ') || 'none'}`)
      console.log(`  dev ${variant.name}: ${complaints.length ? 'problems below' : 'one layout warning per slide (a title and a nowrap, a row, a tight line, pins off the edge of their surface), none for what is marked as meant, none again; one modifier warning per slide (a rule on no surface, a Snippet and a CompareOption included, a rule\'s colour with no rule), marked as meant or not; a CompareOption.elevated.rule draws its vs marker as one with no rule does'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`dev ${variant.name}: ${c}`)
  }

  // the picture lint (9), on UNNAMED, in dev: one [arao] picture warning for its first slide (a
  // face with no name and no alt), one for its second (three of them, said once with how many),
  // none for its third (a name, an alt, alt=""), one for its fourth (alt=" ", blanks alone), none
  // for its fifth while its alt is "", then, on that slide, with nothing else changing: its alt
  // none (said), "" again (not), none again (said again: the finding went, and came back); none
  // again on coming back to the first
  // A Quote's ornaments (4n), QUOTED: a mark hung out of its lines, or a watermark, counts where
  // it is cut off: one [arao] overflow warning for the watermark past the slide's top and one for
  // the long mark past its start, each naming the glyph, with the ornament's fix (not placed's);
  // none for the mark in its room; one for the tall mark at the foot, the body's (its closing
  // glyph is in the lines), with the usual fix, not the ornament's; one for the two watermarks,
  // two parts; one for the body pulled up and its watermark, the placed fix and the ornament's.
  // Then the deck again with data-ar-ornament taken off every element as it is drawn: the tall
  // mark and the body pulled up still said, without an ornament, the rest not: what the first
  // walk says of the hung marks and the watermarks is said because their glyphs are ornaments
  async function quoteCuts(base, variant) {
    const complaints = []
    const walk = async (strip) => {
      const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
      const warned = []
      page.on('console', (m) => {
        if (!['warning', 'error'].includes(m.type())) return
        if (m.type() === 'warning' && m.text().startsWith('[arao] overflow: ')) warned.push(m.text())
        else complaints.push(`console ${m.type()}: ${m.text()}`)
      })
      page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
      if (strip) await page.addInitScript(() => {
        const off = () => document.querySelectorAll('[data-ar-ornament]').forEach((e) => e.removeAttribute('data-ar-ornament'))
        new MutationObserver(off).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-ar-ornament'] })
      })
      try {
        await page.goto(new URL('quoted#/1/1', base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        await pause(1500)
        for (let n = 2; n <= QUOTE_CUT.length; n++) {
          const hash = `#/${n}/1`
          await page.evaluate((h) => { location.hash = h }, hash)
          await page.waitForFunction((h) => location.hash === h, hash, { timeout: 5_000 }).catch(() => complaints.push(`${hash} not reached`))
          await pause(1500)
        }
        if (strip && await page.evaluate(() => document.querySelectorAll('[data-ar-ornament]').length)) complaints.push('data-ar-ornament not taken off')
      } finally {
        await page.context().close()
      }
      return warned
    }
    const at = (n) => `^\\[arao\\] overflow: deck "Quoted", slide ${n} "${QUOTE_CUT[n - 1]}": `
    const glyph = (side) => `a span\\.ar-quote-glyph in the body overflows by \\d+px at the ${side}, past the slide's edge \\(cut off\\)`
    const fix = ' An ornament its component draws out of its lines \\(a Quote\'s hanging mark, its watermark\\) is cut off: give it room'
    const usual = ' To fit it: Slide\\(fit\\)'
    const placed = ' Past the top or the left it is placed, not pushed'
    const want = [
      new RegExp(`${at(1)}${glyph('top')}\\.${fix}`),
      new RegExp(`${at(2)}${glyph('left')}\\.${fix}`),
      new RegExp(`${at(4)}the body overflows by \\d+px at the bottom, past the slide's edge \\(cut off\\)\\.${usual}`),
      new RegExp(`${at(5)}${glyph('top')}, and by \\d+px at the top, past the slide's edge \\(cut off\\)\\.${fix}`),
      new RegExp(`${at(6)}the body overflows by \\d+px at the top; ${glyph('top')}\\.${placed}.*\\.${fix}`),
    ]
    const warned = await walk(false)
    if (warned.length !== want.length || want.some((re, i) => !re.test(warned[i] ?? '')) || [0, 1, 3].some((i) => /placed, not pushed/.test(warned[i] ?? '')) || /ornament/i.test(warned[2] ?? ''))
      complaints.push(`not ${want.length} warnings, ${want.map(String).join(' | ')}, none for slide 3, but ${warned.length}: ${warned.join(' | ') || 'none'}`)
    const bare = await walk(true)
    const wantBare = [want[2], new RegExp(`${at(6)}the body overflows by \\d+px at the top\\.${placed}`)]
    if (bare.length !== wantBare.length || wantBare.some((re, i) => !re.test(bare[i] ?? '')) || bare.some((w) => /ornament/i.test(w)))
      complaints.push(`data-ar-ornament taken off: not the tall mark's and the pulled body's warnings alone (${wantBare.map(String).join(' | ')}), with no ornament, but ${bare.length}: ${bare.join(' | ') || 'none'}`)
    console.log(`  dev ${variant.name}, quoted: ${complaints.length ? 'problems below' : 'a watermark past the slide\'s top and a long mark hung past its start each said once, cut off past the slide\'s edge, with the fix to give it room; a mark hung in its room, nothing; a tall mark at the foot said as the body\'s, with the usual fix; two watermarks cut, each said; a body pulled up and its watermark, both said; without data-ar-ornament, the hung mark and the watermarks unsaid'}`)
    for (const c of complaints) fail(`dev ${variant.name}: ${c}`)
  }

  async function pictureWarnings(base, variant) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    const complaints = []
    const said = []
    page.on('console', (m) => {
      if (!['warning', 'error'].includes(m.type())) return
      if (m.type() === 'warning' && m.text().startsWith('[arao] picture: ')) said.push(m.text())
      else complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    try {
      await page.goto(new URL('unnamed#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await pause(1500)
      for (const hash of ['#/2/1', '#/3/1', '#/4/1', '#/5/1']) {
        await page.evaluate((h) => { location.hash = h }, hash)
        await pause(1500)
      }
      await page.waitForFunction(() => typeof window.smokeAlt === 'function', null, { timeout: 10_000 })
      for (const alt of [undefined, '', undefined]) {
        await page.evaluate((v) => window.smokeAlt(v ?? undefined), alt)
        await pause(1500)
      }
      await page.evaluate(() => { location.hash = '#/1/1' })
      await pause(1500)
      const toggled = [5, 'Toggled', ONE_UNNAMED]
      const want = [...UNNAMED_SAID, toggled, toggled].map(([n, title, what]) => `[arao] picture: deck "Unnamed", slide ${n} "${title}": ${what}.`)
      if (said.length !== want.length || want.some((w, i) => said[i] !== w)) complaints.push(`not one picture warning for each of slides 1, 2 and 4, and two for slide 5, as its alt went twice (${want.join(' | ')}), and none for slide 3 or again, but ${said.length}: ${said.join(' | ') || 'none'}`)
      console.log(`  dev ${variant.name}: ${complaints.length ? 'problems below' : 'one picture warning for a face with no name and no alt, one for three of them with how many, one for alt=" ", none for a name, an alt or alt="", one each time an alt set from state goes (alt="" to none, twice) and none while it is "", none again'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`dev ${variant.name}: ${c}`)
  }

  // A rule on a block .elevated that is a track (RULED: a side of split, a column of cols-2),
  // holding a picture wider than itself: the track clips it at its edge, and the rule, drawn
  // inside the block at its padding edge, is not cut. On the pixels of a screenshot: the picture
  // drawn up to the block's edge (what clips it is that edge) and none of it past it, over the gap
  // and the block beside it; the rule's colour through its width, from the block's top to its
  // bottom. Its padding on the rule's side its token's (0) and the room (3.2 times the rule's
  // width), what it holds starting past that room
  async function ruledTracks(base, variant) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    const complaints = []
    page.on('console', (m) => ['warning', 'error'].includes(m.type()) && complaints.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const room = RULED_RULE * 3.2
    try {
      for (const [n, what] of [[1, 'a side of split'], [2, 'a column of cols-2']]) {
        await page.goto(new URL(`ruled#/${n}/1`, base).href)
        await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
        await pause(1200)
        const b = await page.evaluate(() => {
          const slide = [...document.querySelectorAll('.ar-viewport .ar-slide')].find((s) => s.getBoundingClientRect().width > 0 && s.querySelector('[data-smoke-ruled]'))
          const block = slide?.querySelector('[data-smoke-ruled]')
          const wide = block?.querySelector('[data-smoke-wide]')
          const other = block?.nextElementSibling
          if (!block || !wide || !other) return null
          const rect = (e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom } }
          const cs = getComputedStyle(block)
          return { block: rect(block), wide: rect(wide), other: rect(other), slide: rect(slide), k: block.getBoundingClientRect().width / block.offsetWidth,
            pad: parseFloat(cs.paddingLeft), border: parseFloat(cs.borderLeftWidth), loaded: wide.complete && wide.naturalWidth > 0 }
        })
        if (!b) {
          complaints.push(`${what}: no ruled block holding a wide picture, a block beside it`)
          continue
        }
        const png = (await page.screenshot()).toString('base64')
        const got = await page.evaluate(async ({ png, b, wideColour, barColour, rule }) => {
          const img = new Image()
          img.src = `data:image/png;base64,${png}`
          await img.decode()
          const canvas = document.createElement('canvas')
          canvas.width = img.width
          canvas.height = img.height
          const g = canvas.getContext('2d', { willReadFrequently: true })
          g.drawImage(img, 0, 0)
          // the pixels of a box (whole pixels inside it) of a colour, and how many it has
          const count = (x0, y0, x1, y1, want) => {
            const [x, y, w, h] = [Math.ceil(x0), Math.ceil(y0), Math.floor(x1) - Math.ceil(x0), Math.floor(y1) - Math.ceil(y0)]
            if (w <= 0 || h <= 0) return { hits: 0, of: 0 }
            const d = g.getImageData(x, y, w, h).data
            let hits = 0
            for (let i = 0; i < d.length; i += 4) if (want.every((v, c) => Math.abs(d[i + c] - v) <= 10)) hits++
            return { hits, of: d.length / 4 }
          }
          const edge = b.block.left + b.border * b.k
          return {
            inside: count(b.wide.left + 2, b.wide.top + 2, b.block.right - 2, b.wide.bottom - 2, wideColour),
            past: count(b.block.right + 1, b.wide.top + 2, b.slide.right - 1, b.wide.bottom - 2, wideColour),
            bar: count(edge + 1, b.block.top + 2, edge + rule * b.k - 1, b.block.bottom - 2, barColour),
          }
        }, { png, b, wideColour: RULED_WIDE, barColour: RULED_BAR, rule: RULED_RULE })
        if (!b.loaded) complaints.push(`${what}: its picture did not load`)
        if (!(b.wide.right > b.other.left)) complaints.push(`${what}: its picture (to ${b.wide.right.toFixed(0)}px) does not reach the block beside it (from ${b.other.left.toFixed(0)}px): nothing to clip`)
        if (!(got.inside.of > 0 && got.inside.hits / got.inside.of > 0.98)) complaints.push(`${what}: its picture is not drawn up to its edge (${got.inside.hits} of ${got.inside.of} pixels)`)
        if (got.past.hits) complaints.push(`${what}: its picture is painted past its edge, over the gap or the block beside it (${got.past.hits} pixels)`)
        if (!(got.bar.of > 0 && got.bar.hits === got.bar.of)) complaints.push(`${what}: its rule is not drawn whole at its padding edge (${got.bar.hits} of ${got.bar.of} pixels in its colour): cut?`)
        if (Math.abs(b.pad - room) > 0.5) complaints.push(`${what}: its padding on the rule's side is ${b.pad}px, not its token's and the room (0px + ${room.toFixed(1)}px)`)
        const start = (b.wide.left - b.block.left) / b.k - b.border
        if (start < room - 0.5) complaints.push(`${what}: what it holds starts ${start.toFixed(1)}px in, within the rule's room (${room.toFixed(1)}px)`)
      }
      console.log(`  dev ${variant.name}: ${complaints.length ? 'problems below' : 'a side of split and a column of cols-2 made .elevated.rule: what is wider is clipped at its edge, none painted over the block beside it; its rule drawn whole at its padding edge, its room kept'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`dev ${variant.name}: ${c}`)
  }

  // the QR lint (9), on QR_BAD, in dev: one [arao] qr warning for its first slide (a grey code with
  // 2 modules of quiet zone: both findings, QR_BAD_SAID), none for its second (a code that reads),
  // none again on coming back
  async function qrWarnings(base, variant) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    const said = []
    page.on('console', (m) => {
      if (!['warning', 'error'].includes(m.type())) return
      if (m.type() === 'warning' && m.text().startsWith('[arao] qr: ')) said.push(m.text())
      else complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    try {
      await page.goto(new URL('qrbad#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await page.waitForFunction(() => document.querySelector('.ar-qr[data-ar-qr-version]'), null, { timeout: 30_000 }).catch(() => {})
      await pause(1500)
      for (const hash of ['#/2/1', '#/1/1']) {
        await page.evaluate((h) => { location.hash = h }, hash)
        await pause(1500)
      }
      const want = new RegExp(`^\\[arao\\] qr: deck "QrBad", slide 1 "A grey code": ${QR_BAD_SAID.source}\\.$`)
      if (said.length !== 1 || !want.test(said[0])) complaints.push(`not one QR warning for slide 1 (${want}), and none for slide 2 or again, but ${said.length}: ${said.join(' | ') || 'none'}`)
      console.log(`  dev ${variant.name}: ${complaints.length ? 'problems below' : 'one QR warning for a grey code with too little quiet zone, both said, none for a code that reads, none again'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`dev ${variant.name}: ${c}`)
  }

  // a code that changes while its slide is shown (9), QR_LIVE, in dev: its module prop that names
  // no shape said though a token wins over it (QR_PROP_SAID), and nothing else; a class giving the
  // block round it --ar-qr-module: dots: drawn in dots, without leaving the slide, and the QR lint
  // says its dots are too small; its value made long: the lint says its modules are too small
  // (the code's drawing changes, its box does not: Qr.vue's data-ar-qr-drawn)
  async function qrLive(base, variant) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const complaints = []
    const said = []
    let propSaid = 0
    page.on('console', (m) => {
      if (!['warning', 'error'].includes(m.type())) return
      if (m.type() === 'warning' && m.text() === QR_PROP_SAID) propSaid++
      else if (m.type() === 'warning' && m.text().startsWith('[arao] qr: ')) said.push(m.text())
      else complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    const lint = async (what, re) => {
      const ok = await (async () => {
        for (const end = Date.now() + 5000; Date.now() < end; await pause(100)) if (said.some((t) => re.test(t))) return true
        return false
      })()
      if (!ok) complaints.push(`${what}: no QR warning ${re} (said: ${said.join(' | ') || 'none'})`)
    }
    try {
      await page.goto(new URL('qrlive#/1/1', base).href)
      await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 })
      await page.waitForFunction(() => document.querySelector('.smoke-qr-live[data-ar-qr-version]'), null, { timeout: 30_000 }).catch(() => {})
      await pause(1500)
      if (said.length) complaints.push(`as it opens, QR warnings: ${said.join(' | ')}`)
      if (propSaid !== 1) complaints.push(`module="hearts" under --ar-qr-module: square said ${propSaid} times, not once: ${QR_PROP_SAID}`)
      await page.evaluate(() => window.__qrLive.dots())
      const dotted = await page.waitForFunction(() => document.querySelector('.smoke-qr-live .ar-qr-modules')?.getAttribute('d')?.includes('a.45 .45'), null, { timeout: 5000 }).then(() => true, () => false)
      if (!dotted) complaints.push('a class on the block round it set --ar-qr-module: dots, and the code is not drawn in dots (not read again while its slide is shown)')
      await lint('in dots', /^\[arao\] qr: deck "QrLive", slide 1 "A code that changes": a Qr \("example\.com\/a"\) in the body draws dots [\d.]+px wide/)
      await page.evaluate(() => window.__qrLive.grow())
      await lint('its value made long', /^\[arao\] qr: deck "QrLive", slide 1 "A code that changes": a Qr \("example\.com\/x+…"\) in the body draws its modules [\d.]+px wide/)
      console.log(`  dev ${variant.name}, a code that changes: ${complaints.length ? 'problems below' : 'a module prop that names no shape said under a token that does; a token from a block round it drawn at once, and its dots said too small; a longer value, its modules said too small'}`)
    } finally {
      await page.context().close()
    }
    for (const c of complaints) fail(`dev ${variant.name}, a code that changes: ${c}`)
  }

  const overflowing = 'src/overflowing' // a decks folder holding OVERFLOWING, LINTING, UNNAMED and QUOTED
  const qrBadDecks = 'src/qr-bad' // a decks folder holding QR_BAD and QR_LIVE
  const changingDecks = 'src/changing' // a decks folder holding CHANGING
  const tintDecks = 'src/tints' // a decks folder holding TINTS
  const ruledDecks = 'src/ruled' // a decks folder holding RULED
  const variants = [
    { name: 'a deck that overflows', files: { 'vite.config.js': asIs['vite.config.js'].replace('arao({', `arao({ decks: '${overflowing}',`) },
      checks: [overflowWarnings, layoutWarnings, pictureWarnings, quoteCuts] },
    { name: 'one deck', files: { 'vite.config.js': alone },
      visits: [{ path: '', deck: true }, { path: second, deck: true }], checks: [together] },
    { name: `one deck, createDeckApp({ deckList: 'always' })`, files: { 'vite.config.js': alone, 'src/main.js': withOptions(`{ deckList: 'always' }`) },
      visits: [{ path: '', list: 1 }, { path: second, deck: true }] },
    { name: `one deck, createDeckApp({ deckList: 'sometimes' })`, files: { 'vite.config.js': alone, 'src/main.js': withOptions(`{ deckList: 'sometimes' }`) },
      visits: [{ path: '', deck: true, warns: 'deckList' }] },
    { name: 'a long list', files: { 'vite.config.js': asIs['vite.config.js'].replace('arao({', `arao({ decks: '${crowd}',`) },
      checks: [lazy] },
    { name: 'advancing lists that change while shown', files: { 'vite.config.js': asIs['vite.config.js'].replace('arao({', `arao({ decks: '${changingDecks}',`) },
      checks: [(base) => changing(base, 'dev')] },
    { name: 'Backgrounds moved, right to left, empty and by steps', files: { 'vite.config.js': asIs['vite.config.js'].replace('arao({', `arao({ decks: '${tintDecks}',`) },
      checks: [tints] },
    { name: 'a ruled .elevated track holding what is wider', files: { 'vite.config.js': asIs['vite.config.js'].replace('arao({', `arao({ decks: '${ruledDecks}',`) },
      checks: [ruledTracks] },
    { name: 'QR codes a camera may not read', files: { 'vite.config.js': asIs['vite.config.js'].replace('arao({', `arao({ decks: '${qrBadDecks}',`) },
      checks: [qrWarnings, qrLive] },
    { name: 'layout parameters and Slide props given values they do not take, Snippet words not on their lines', files: { 'vite.config.js': asIs['vite.config.js'].replace('arao({', `arao({ decks: '${valued}', layouts: '${valuedLayouts}', dts: false,`) },
      checks: [valueWarnings] },
    { name: `Deck(:themes="['nosuch', '${THEME}']") and Deck(:themes="['missing']")`, files: { 'vite.config.js': asIs['vite.config.js'].replace('arao({', `arao({ decks: '${listed}',`) },
      visits: [{ path: '', list: 2, covers: { listed: THEME, nameless: 'meridian' } },
        { path: 'listed', deck: true, theme: THEME, warns: '"nosuch"' }, { path: 'nameless', deck: true, theme: 'meridian', warns: 'no theme "missing"' }] },
  ]

  async function visit(base, variant, { path, deck, list, warns, theme, covers }) {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
    const page = await context.newPage()
    const complaints = []
    let expected = warns // the one warning the page may give
    page.on('console', (m) => {
      if (!['warning', 'error'].includes(m.type())) return
      if (expected && m.type() === 'warning' && m.text().startsWith('[arao]') && m.text().includes(expected)) return void (expected = null)
      complaints.push(`console ${m.type()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => complaints.push(`page error: ${e.message}`))
    try {
      await page.goto(new URL(path, base).href)
      if (deck) {
        const slides = await page.waitForSelector('.ar-slide', { state: 'attached', timeout: 30_000 }).then(() => true, () => false)
        const isSecond = (await page.locator('.ar-slide h1', { hasText: MARK }).count()) > 0
        if (!slides || (await page.locator('.ar-decks').count())) complaints.push('no deck opened')
        else if (!isSecond) complaints.push('opened another deck, not the second')
        const worn = await page.evaluate(() => document.querySelector('.ar-viewport')?.dataset.theme)
        if (theme && worn !== theme) complaints.push(`wears the theme "${worn}", not ${theme}`)
      } else {
        await page.locator('.ar-decks-card').first().waitFor({ timeout: 30_000 }).catch(() => {})
        const cards = await page.locator('.ar-decks-card').count()
        if (cards !== list) complaints.push(`the list has ${cards} decks, not ${list}`)
        // drawn, and each cover's theme set (a slower dev server sets it a moment after the slide)
        const drawn = await page.waitForFunction((n) => document.querySelectorAll('.ar-decks-card .ar-thumb .ar-slide').length >= n
          && document.querySelectorAll('.ar-decks-card .ar-thumb[data-theme]').length >= n, list, { timeout: 30_000 })
          .then(() => true, () => false)
        if (!drawn) complaints.push('a card has no cover drawn in it')
        const worn = Object.fromEntries(await page.locator('.ar-decks-card').evaluateAll((cs) => cs.map((c) =>
          [c.querySelector('a')?.getAttribute('href').split('?')[0].split('/').pop(), c.querySelector('.ar-thumb')?.dataset.theme ?? null])))
        for (const [name, want] of Object.entries(covers ?? {}))
          if (worn[name] !== want) complaints.push(`the cover of ${name} wears "${worn[name]}", not ${want}`)
      }
      await pause(300) // late warnings
      if (expected) complaints.push(`no [arao] console warning naming ${expected}`)
      console.log(`  dev ${variant.name}, /${path}: ${deck ? 'the deck' : 'the list'}${complaints.length ? ' (problems below)' : ''}`)
    } finally {
      await context.close()
    }
    for (const c of complaints) fail(`dev ${variant.name}, /${path}: ${c}`)
  }

  log(`createDeckApp's other cases under vite dev`)
  await mkdir(join(project, solo), { recursive: true })
  await writeFile(join(project, solo, SECOND[0]), SECOND[1])
  await mkdir(join(project, crowd), { recursive: true })
  for (const [name, text] of Object.entries(crowded)) await writeFile(join(project, crowd, name), text)
  await mkdir(join(project, listed), { recursive: true })
  for (const [name, text] of Object.entries(LISTED)) await writeFile(join(project, listed, name), text)
  await mkdir(join(project, overflowing), { recursive: true })
  await writeFile(join(project, overflowing, OVERFLOWING[0]), OVERFLOWING[1])
  await writeFile(join(project, overflowing, LINTING[0]), LINTING[1])
  await writeFile(join(project, overflowing, UNNAMED[0]), UNNAMED[1])
  await writeFile(join(project, overflowing, QUOTED[0]), QUOTED[1])
  await mkdir(join(project, changingDecks), { recursive: true })
  await writeFile(join(project, changingDecks, CHANGING[0]), CHANGING[1])
  await mkdir(join(project, tintDecks), { recursive: true })
  await writeFile(join(project, tintDecks, TINTS[0]), TINTS[1])
  await mkdir(join(project, ruledDecks), { recursive: true })
  await writeFile(join(project, ruledDecks, RULED[0]), RULED[1])
  await mkdir(join(project, qrBadDecks), { recursive: true })
  await writeFile(join(project, qrBadDecks, QR_BAD[0]), QR_BAD[1])
  await writeFile(join(project, qrBadDecks, QR_LIVE[0]), QR_LIVE[1])
  await mkdir(join(project, valued), { recursive: true })
  for (const [name, text] of Object.entries(VALUED)) await writeFile(join(project, valued, name), text)
  await mkdir(join(project, valuedLayouts), { recursive: true })
  await writeFile(join(project, valuedLayouts, 'probe.css'), PROBE)
  try {
    for (const variant of variants) {
      for (const [name, text] of Object.entries({ ...asIs, ...variant.files })) await writeFile(join(project, name), text)
      const base = await serve('dev')
      try {
        for (const v of variant.visits ?? []) await visit(base, variant, v)
        for (const check of variant.checks ?? []) await check(base, variant)
      } finally {
        await stop()
      }
    }
  } finally {
    for (const [name, text] of Object.entries(asIs)) await writeFile(join(project, name), text)
    await rm(join(project, solo), { recursive: true, force: true })
    await rm(join(project, crowd), { recursive: true, force: true })
    await rm(join(project, listed), { recursive: true, force: true })
    await rm(join(project, overflowing), { recursive: true, force: true })
    await rm(join(project, changingDecks), { recursive: true, force: true })
    await rm(join(project, ruledDecks), { recursive: true, force: true })
    await rm(join(project, qrBadDecks), { recursive: true, force: true })
    await rm(join(project, valued), { recursive: true, force: true })
    await rm(join(project, valuedLayouts), { recursive: true, force: true })
  }

  // the summary line of a PDF: "<path>: <pages> pages (<slides> slides, <steps> steps), …"
  const summary = (said, file) => {
    const line = said.split('\n').find((l) => l.startsWith(`${file}: `))
    const [, pages, slides, steps] = line?.match(/: (\d+) pages \((\d+) slides, (\d+) steps\)/) ?? []
    return line && { pages: Number(pages), slides: Number(slides), steps: Number(steps) }
  }
  const pdfAt = async (file) => ((await stat(join(project, file)).catch(() => null))?.size ?? 0) > 0
  // the pages of a PDF, counted in the file (its /Type /Page objects), not taken from the CLI;
  // 0 if there is no file
  const pagesIn = async (file) => {
    const bytes = await readFile(join(project, file)).catch(() => null)
    return bytes ? (bytes.toString('latin1').match(/\/Type\s*\/Page(?!s)/g) || []).length : 0
  }

  // the bookmarks of a PDF, read from the file on their own (not with the CLI's own reader,
  // bin/pdf-outline.js): every object as the file's last definition of it has it (an incremental
  // update's over the printed one's), the catalog the last trailer's /Root names, its /Outlines
  // walked item by item (/First, /Next), each item's title (a literal string or UTF-16) and the
  // page its /Dest opens (1-based, in the page tree's order): [{ title, page, kids }]; null if the
  // file has no outline (or there is no file)
  const outlineIn = async (file) => {
    const bytes = await readFile(join(project, file)).catch(() => null)
    if (!bytes) return null
    const s = bytes.toString('latin1')
    const objects = {}
    for (const [, n, body] of s.matchAll(/(\d+) \d+ obj\s*([\s\S]*?)\s*endobj/g)) objects[n] = body
    const ref = (body, key) => new RegExp(`${key}\\s*(\\d+) \\d+ R`).exec(body ?? '')?.[1]
    const root = [...s.matchAll(/trailer\s*<<([\s\S]*?)>>\s*startxref/g)].at(-1)?.[1]
    const catalog = objects[ref(root, '/Root')]
    const pages = []
    const walkPages = (n, depth = 0) => {
      const body = objects[n] ?? ''
      if (depth > 32) return
      if (/\/Type\s*\/Page(?![a-zA-Z])/.test(body)) return void pages.push(n)
      for (const [, kid] of (/\/Kids\s*\[([^\]]*)\]/.exec(body)?.[1] ?? '').matchAll(/(\d+) \d+ R/g)) walkPages(kid, depth + 1)
    }
    walkPages(ref(catalog, '/Pages'))
    const title = (body) => {
      const lit = /\/Title\s*\(((?:\\.|[^\\)])*)\)/.exec(body)
      if (lit) return lit[1].replace(/\\(.)/g, '$1')
      const hex = /\/Title\s*<FEFF([0-9A-Fa-f]*)>/.exec(body)?.[1] ?? ''
      return String.fromCharCode(...(hex.match(/.{4}/g) ?? []).map((h) => parseInt(h, 16)))
    }
    const items = (parent, depth = 0) => {
      const out = []
      for (let n = ref(objects[parent], '/First'); n != null && out.length < 1000; n = ref(objects[n], '/Next')) {
        const dest = /\/Dest\s*\[(\d+) \d+ R/.exec(objects[n] ?? '')?.[1]
        out.push({ title: title(objects[n] ?? ''), page: pages.indexOf(dest) + 1, kids: depth < 8 ? items(n, depth + 1) : [] })
      }
      return out
    }
    const outlines = ref(catalog, '/Outlines')
    return outlines == null ? null : items(outlines)
  }
  // a tree of bookmarks as OUTLINE_TREE writes one: each top entry "page title", a section's (an
  // entry with items under it, or a section with none: sections, by title) in brackets
  const treeOf = (tree, sections = []) => tree.map((b) => `${b.page} ${b.title}${b.kids.length || sections.includes(b.title) ? ` [${b.kids.map((k) => `${k.page} ${k.title}`).join(', ')}]` : ''}`).join('; ')
  // every slide of a deck in the bookmarks once, in order, each at its first page: the page after
  // the steps of the slides before it (per step), or its number (per slide, each one page)
  const flat = (tree) => tree.flatMap((b) => [b, ...b.kids])
  const checkBookmarks = (what, tree, each) => {
    if (!tree) return fail(`${what}: the PDF has no bookmarks`)
    const pages = flat(tree).map((b) => b.page)
    const want = each.map((_, k) => 1 + each.slice(0, k).reduce((a, b) => a + b, 0))
    if (pages.join() !== want.join()) fail(`${what}: its bookmarks open the pages ${pages.join(' ')}, not ${want.join(' ')} (each slide's first page, in order)`)
  }

  log(`${BIN} export (every deck, per step)`)
  let said = null
  try {
    // every page fits (the dense deck's crowded slides too): no overflow said at the end
    const { code, out, err } = await exec('npx', ['--no-install', BIN, 'export'], project)
    if (code !== 0) throw new Error(`exited with ${code}`)
    if (/not fit/.test(err)) fail(`export of every deck: it says a slide does not fit: ${err.slice(err.search(/\n.*not fit/))}`)
    // and no code a camera may not read (QR_CODES': the QR lint says nothing of them)
    if (/QR warnings/.test(err)) fail(`export of every deck: it lists QR warnings: ${err.slice(err.search(/\n.*QR warnings/))}`)
    said = out
  } catch (e) {
    fail(`export of every deck: ${e.message}`)
  }
  if (said != null) {
    for (const deck of decks) {
      const file = `exports/${deck.toLowerCase()}.pdf`
      const got = summary(said, file)
      const pages = await pagesIn(file)
      if (!(await pdfAt(file))) fail(`export of every deck: no PDF at ${file}`)
      else if (!got) fail(`export of every deck: no summary line for ${file}`)
      else if (!(pages > 0) || pages !== got.pages || pages !== got.steps) fail(`export of every deck: ${file} has ${pages} pages (its line says ${got.pages}) for ${got.steps} steps`)
      else if (walked[deck] && pages !== walked[deck].steps) fail(`export of every deck: ${file} has ${pages} pages, the walk counted ${walked[deck].steps} steps`)
      // its bookmarks: every slide at its first page, nested by section (src/core/outline.ts)
      if (walked[deck]) checkBookmarks(`export of every deck: ${file}`, await outlineIn(file), walked[deck].each)
    }
    const outline = basename(OUTLINE[0], '.vue').toLowerCase()
    const outlined = await outlineIn(`exports/${outline}.pdf`)
    const tree = outlined && treeOf(outlined, ['Part one'])
    if (outlined && tree !== OUTLINE_TREE) fail(`export of every deck: exports/${outline}.pdf's bookmarks are ${tree}, not ${OUTLINE_TREE}`)
    const played = await outlineIn('exports/playground.pdf')
    const TOP = 'Arao playground, Steps, Agenda, Layouts, Building blocks, Sequences and choices, The end'
    if (played && played.map((b) => b.title).join(', ') !== TOP) fail(`export of every deck: exports/playground.pdf's top bookmarks are ${played.map((b) => b.title).join(', ')}, not ${TOP}`)
    else if (played?.slice(3, 6).some((b) => !b.kids.length)) fail('export of every deck: exports/playground.pdf has a section bookmark with no slide under it')
    const line = said.split('\n').find((l) => l.startsWith(`exports/${venue}.pdf: `))
    if (line && !line.endsWith(`theme ${IMPORTED}`)) fail(`export of every deck: ${venue} is not printed in ${IMPORTED}, its first theme: ${line}`)
    if (!new RegExp(`^${decks.length} of ${decks.length} decks exported, \\d+ pages`, 'm').test(said))
      fail(`export of every deck: no total line for ${decks.length} decks`)
  }

  const one = decks[0]
  log(`${BIN} export --deck ${one} --per-slide`)
  try {
    said = await run('npx', ['--no-install', BIN, 'export', '--deck', one, '--per-slide'], project)
    const file = `exports/${one.toLowerCase()}-slides.pdf`
    const got = summary(said, file)
    const pages = await pagesIn(file)
    if (!(await pdfAt(file))) fail(`export --per-slide: no PDF at ${file}`)
    else if (!got) fail(`export --per-slide: no summary line for ${file}`)
    else if (!(pages > 0) || pages !== got.pages || pages !== got.slides) fail(`export --per-slide: ${file} has ${pages} pages (its line says ${got.pages}) for ${got.slides} slides`)
    else if (walked[one] && pages !== walked[one].slides) fail(`export --per-slide: ${file} has ${pages} pages, the walk counted ${walked[one].slides} slides`)
    else checkBookmarks(`export --per-slide: ${file}`, await outlineIn(file), Array(pages).fill(1))
  } catch (e) {
    fail(`export --per-slide of ${one}: ${e.message}`)
  }

  // --url is the site's base, never a deck's: a deck's own URL gets a warning naming the base it
  // would mean, and then fails on the deck printed (the page says which), as does a URL under
  // which another deck opens (with no warning: its last segment is no deck's); either way exit 1
  // and nothing written. Against vite preview of the build. (A base named like a deck exports
  // with the warning: the CLI's cases, below.)
  const deckName = basename(SECOND[0], '.vue')
  log(`${BIN} export --url <a deck's URL> --deck ${other}`)
  try {
    const base = await serve('preview')
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const printed = new RegExp(`printed the deck "${deckName}", not ${esc(other)}: nothing written`)
    const warned = (url) => new RegExp(`--url ${esc(url)} ends in the name of the deck "${deckName}"\\. If it is that deck's own URL, give the site's base instead, --url ${esc(base)} `)
    const tries = [
      { url: new URL(second, base).href, res: [warned(new URL(second, base).href), printed] },
      { url: new URL(`${second}/x/`, base).href, res: [printed], not: /ends in the name of the deck/ },
    ]
    try {
      for (const t of tries) {
        const { code, err } = await exec('npx', ['--no-install', BIN, 'export', '--url', t.url, '--deck', other, '--out', 'guard/'], project)
        const what = `export --url ${t.url} --deck ${other}`
        if (code !== 1) fail(`${what}: exited with ${code}, not 1`)
        for (const re of t.res) if (!re.test(err)) fail(`${what}: no message matching ${re} on its stderr`)
        if (t.not?.test(err)) fail(`${what}: a message matching ${t.not} on its stderr`)
        const made = await readdir(join(project, 'guard')).catch(() => [])
        if (made.length) fail(`${what}: wrote ${made.join(', ')}`)
      }
    } finally {
      await stop()
    }
  } catch (e) {
    fail(`export --url guard: ${e.message}`)
  }

  // a site under a sub-path: the same project with base '/sub/', built and served by vite
  // preview there, its list, a deck and its export
  log(`a site under /sub/: vite build, vite preview, ${BIN} export`)
  await writeFile(join(project, 'vite.config.js'), asIs['vite.config.js'].replace('defineConfig({', "defineConfig({ base: '/sub/',"))
  try {
    await run(process.execPath, [viteBin, 'build'], project)
    await notFoundPage('vite build under /sub/')
    const base = await serve('preview', 'sub/')
    try {
      await selector(base, 'preview (base /sub/)')
      await walk(base, deckName, 'preview (base /sub/)')
    } finally {
      await stop()
    }
    const file = `sub/${second}.pdf`
    const out = await run('npx', ['--no-install', BIN, 'export', '--deck', second, '--out', 'sub/'], project)
    const got = summary(out, file)
    const pages = await pagesIn(file)
    if (!got || !(pages > 0) || pages !== got.pages || (walked[deckName] && pages !== walked[deckName].steps))
      fail(`export under /sub/: ${file} has ${pages} pages (${got ? `its line says ${got.pages}` : 'no summary line'}; the walk counted ${walked[deckName]?.steps} steps)`)
  } catch (e) {
    fail(`a site under /sub/: ${e.message}`)
  } finally {
    await writeFile(join(project, 'vite.config.js'), asIs['vite.config.js'])
  }

  // the CLI's other cases: each a decks folder of tiny decks (src/cases/<case>), vite.config.js
  // pointed at it, one export into a folder of its own (--out <case>/). A case with a base is built
  // under it and printed from vite preview there (--url <its base>)
  const cases = [
    { name: 'talks', base: 'talks', args: [],
      files: { 'Talks.vue': tiny('Talks', ['base']), 'Second.vue': tiny('Second', ['base']) },
      code: 0, pdfs: { 'talks.pdf': 3, 'second.pdf': 3 },
      lines: [/^talks\/talks\.pdf: /m, /^2 of 2 decks exported, 6 pages$/m],
      errs: [/--url http:\/\/\S+\/talks\/ ends in the name of the deck "Talks"\. If it is that deck's own URL, give the site's base instead, --url http:\/\/\S+\/ .*if the site's base is named like the deck, nothing to do/] },
    { name: 'theme', args: ['--theme', THEME],
      files: { 'Second.vue': tiny('Second', ['base']), '.Hidden.vue': tiny('Hidden', ['base', THEME]) },
      link: { 'Third.vue': tiny('Third', ['base', THEME]) },
      code: 0, pdfs: { [`third-${THEME}.pdf`]: 3, 'second.pdf': 3 },
      lines: [new RegExp(`^theme/second\\.pdf: .*theme base \\(it does not list ${THEME}`, 'm'), new RegExp(`^theme/third-${THEME}\\.pdf: .*theme ${THEME}$`, 'm'), /^2 of 2 decks exported, 6 pages$/m] },
    { name: 'typo', args: ['--theme', 'nosuch'],
      files: { 'Second.vue': tiny('Second', ['base']), 'Third.vue': tiny('Third', ['base', THEME]) },
      code: 1, pdfs: {}, errs: [/no deck lists the theme "nosuch"/] },
    { name: 'partial', args: [],
      files: { 'Broken.vue': tiny('Broken', ['base'], THROWS), 'Second.vue': tiny('Second', ['base']), 'Third.vue': tiny('Third', ['base']) },
      code: 1, pdfs: { 'second.pdf': 3, 'third.pdf': 3 },
      lines: [/^2 of 3 decks exported, 6 pages; failed: Broken$/m], errs: [/Broken: the deck threw before its pages were ready: .*smoke: this deck throws/] },
    { name: 'clash', args: ['--theme', THEME],
      files: { 'Alpha.vue': tiny('Alpha', ['base', THEME]), [`alpha-${THEME}.vue`]: tiny('Not Alpha', ['base']),
        'Beta.vue': tiny('Beta', ['base']), 'beta.vue': tiny('Beta again', ['base']) },
      code: 1, pdfs: { [`alpha-${THEME}.pdf`]: 3, 'beta.pdf': 3 },
      lines: [new RegExp(`^clash/alpha-${THEME}\\.pdf: .*theme ${THEME}$`, 'm'), new RegExp(`^2 of 4 decks exported, 6 pages; failed: alpha-${THEME}, beta$`, 'm')],
      errs: [/differ only in case.*Beta and beta/, new RegExp(`alpha-${THEME}: clash/alpha-${THEME}\\.pdf is Alpha's, written in this run: not overwritten`), /beta: clash\/beta\.pdf is Beta's/] },
    { name: 'imported', args: ['--theme', IMPORTED],
      files: { 'Gamma.vue': tiny('Gamma', ['base', IMPORTED]), 'Second.vue': tiny('Second', ['base']) },
      code: 0, pdfs: { [`gamma-${IMPORTED}.pdf`]: 3, 'second.pdf': 3 },
      lines: [new RegExp(`^imported/gamma-${IMPORTED}\\.pdf: .*theme ${IMPORTED}$`, 'm'), /^2 of 2 decks exported, 6 pages$/m] },
    // the slides that do not fit: listed at the end (the first one's steps 2 and 3, alike, on one
    // line, with the px the dev server's warning said: overflowPx), the usual fix once at the end,
    // the others on their line (fit that cannot shrink a block in px, a paragraph placed past the
    // left), the fifth to seventh at the bottom (OVERFLOW_BELOW); exit 0, the PDF written. The
    // slide that reaches past its box by design is not listed
    { name: 'overflow', args: [],
      files: { [OVERFLOWING[0]]: OVERFLOWING[1] },
      code: 0, pdfs: { 'overflowing.pdf': 9 },
      lines: [/^overflow\/overflowing\.pdf: 9 pages \(7 slides, 9 steps\)/m],
      errs: [/^6 slides do not fit \(a warning: --strict makes it an error\):$/m,
        new RegExp(`^  Overflowing, slide 1 "${OVERFLOW_TITLE}", steps 2-3 of 3: the body overflows by (\\d+)px at the bottom, (under the footer|past the slide's edge \\(cut off\\))$`, 'm'),
        /^  Overflowing, slide 3 "Too wide for fit": the body overflows by \d+px at the right\. Slide\(fit\) cannot shrink it \(it is sized in px by hand, or transformed\): make it smaller, or fewer blocks$/m,
        /^  Overflowing, slide 4 "Pulled to the left": the body overflows by \d+px at the left\. Past the top or the left it is placed, not pushed .*data-ar-bleed.*$/m,
        ...OVERFLOW_BELOW.map((t, i) => new RegExp(`^  Overflowing, slide ${i + 5} "${t}": the body overflows by \\d+px at the bottom, (under the footer|into the bottom margin|past the slide's edge \\(cut off\\))$`, 'm')),
        /^  To fit it: Slide\(fit\) \(.*\), Slide\(scale="80"\) \(any percentage\), a \.scale-90, \.scale-80 or \.scale-70 class on a block, or fewer blocks\.$/m],
      notErrs: [/slide 2/, /To fit it[^]*To fit it/],
      px: true },
    // --strict: the same, exit 1, the PDF written all the same
    { name: 'strict', args: ['--strict'],
      files: { [OVERFLOWING[0]]: OVERFLOWING[1] },
      code: 1, pdfs: { 'overflowing.pdf': 9 },
      errs: [/^6 slides do not fit \(--strict: exit 1\):$/m, new RegExp(`^  Overflowing, slide 1 "${OVERFLOW_TITLE}", steps 2-3 of 3: `, 'm')] },
    // the layout lint: its slides listed at the end, each with what was found (LINT_SAID), what to
    // do once; the slides marked data-ar-wrap-ok not listed. Then the modifier lint's (MOD_SAID),
    // marked or not, with no line on what to do. Warnings: exit 0, with --strict too (that one is
    // about overflow); --strict-layout makes either 1 (a misplaced modifier fails the build)
    { name: 'layout', args: ['--strict'],
      files: { [LINTING[0]]: LINTING[1] },
      code: 0, pdfs: { 'linting.pdf': 6 },
      errs: [/^4 slides have layout warnings \(a warning: --strict-layout makes it an error\):$/m,
        ...LINT_SAID.map((re, i) => new RegExp(`^  Linting, slide ${i + 1} .*: ${re.source}$`, 'm')),
        new RegExp(`^ ${LINT_FIX.source}\n\n3 slides have modifier warnings \\(a warning: --strict-layout makes it an error\\):$`, 'm'),
        ...MOD_SAID.map(([n, , re]) => new RegExp(`^  Linting, slide ${n} .*: ${re.source}$`, 'm'))],
      notErrs: [/do not fit/, /modifier warnings[^]*Fix the slide/] },
    { name: 'strict-layout', args: ['--strict-layout'],
      files: { [LINTING[0]]: LINTING[1] },
      code: 1, pdfs: { 'linting.pdf': 6 },
      errs: [/^4 slides have layout warnings \(--strict-layout: exit 1\):$/m, /^3 slides have modifier warnings \(--strict-layout: exit 1\):$/m] },
    // modifier warnings alone (a colour with no rule): said, exit 0; --strict-layout fails on them
    // alone (exit 1), with no layout warning and no line on wrapping
    { name: 'modifier', args: [],
      files: { [MODIFIED[0]]: MODIFIED[1] },
      code: 0, pdfs: { 'modified.pdf': 1 },
      errs: [/^1 slide has modifier warnings \(a warning: --strict-layout makes it an error\):$/m, MODIFIED_SAID],
      notErrs: [/layout warnings/, /Fix the slide/, /data-ar-wrap-ok/, /do not fit/] },
    { name: 'strict-modifier', args: ['--strict-layout'],
      files: { [MODIFIED[0]]: MODIFIED[1] },
      code: 1, pdfs: { 'modified.pdf': 1 },
      errs: [/^1 slide has modifier warnings \(--strict-layout: exit 1\):$/m, MODIFIED_SAID],
      notErrs: [/layout warnings/, /Fix the slide/, /data-ar-wrap-ok/, /do not fit/] },
    // a Quote's word it does not take, the deck's only finding: said, exit 0; --strict-layout fails
    // on it alone (exit 1)
    { name: 'word', args: [],
      files: { [WORDED[0]]: WORDED[1] },
      code: 0, pdfs: { 'worded.pdf': 1 },
      errs: [/^1 slide has modifier warnings \(a warning: --strict-layout makes it an error\):$/m, WORDED_SAID],
      notErrs: [/layout warnings/, /Fix the slide/, /data-ar-wrap-ok/, /do not fit/, /rule/] },
    { name: 'strict-word', args: ['--strict-layout'],
      files: { [WORDED[0]]: WORDED[1] },
      code: 1, pdfs: { 'worded.pdf': 1 },
      errs: [/^1 slide has modifier warnings \(--strict-layout: exit 1\):$/m, WORDED_SAID],
      notErrs: [/layout warnings/, /Fix the slide/, /data-ar-wrap-ok/, /do not fit/, /rule/] },
    // a Quote's watermark cut off, the deck's only finding: overflow, with the ornament's fix on its
    // line (no usual fix); a warning, exit 0; --strict fails on it (exit 1); --strict-layout,
    // which is about the lints, does not (exit 0)
    { name: 'cut', args: [],
      files: { [CUT[0]]: CUT[1] },
      code: 0, pdfs: { 'cut.pdf': 1 },
      errs: [/^1 slide does not fit \(a warning: --strict makes it an error\):$/m, CUT_SAID],
      notErrs: [/layout warnings/, /modifier warnings/, /To fit it/, /placed, not pushed/] },
    { name: 'strict-cut', args: ['--strict'],
      files: { [CUT[0]]: CUT[1] },
      code: 1, pdfs: { 'cut.pdf': 1 },
      errs: [/^1 slide does not fit \(--strict: exit 1\):$/m, CUT_SAID],
      notErrs: [/layout warnings/, /modifier warnings/, /To fit it/] },
    { name: 'strict-layout-cut', args: ['--strict-layout'],
      files: { [CUT[0]]: CUT[1] },
      code: 0, pdfs: { 'cut.pdf': 1 },
      errs: [/^1 slide does not fit \(a warning: --strict makes it an error\):$/m, CUT_SAID],
      notErrs: [/layout warnings/, /modifier warnings/, /exit 1/] },
    // the picture lint: UNNAMED's slides with a picture that names no one listed (UNNAMED_SAID: a
    // face, three, an alt of blanks), each with what to do, not those named or alt="" (its third,
    // and its fifth, whose alt is ""); a warning, exit 0; --strict-layout fails on it alone
    { name: 'picture', args: [],
      files: { [UNNAMED[0]]: UNNAMED[1] },
      code: 0, pdfs: { 'unnamed.pdf': 5 },
      errs: [/^3 slides have picture warnings \(a warning: --strict-layout makes it an error\):$/m,
        ...UNNAMED_SAID.map(([n, title, what]) => new RegExp(`^  Unnamed, slide ${n} "${title}": ${escapeRe(what)}$`, 'm'))],
      notErrs: [/layout warnings/, /modifier warnings/, /Fix the slide/, /do not fit/, /slide 3 "Named"/, /slide 5 "Toggled"/] },
    { name: 'strict-picture', args: ['--strict-layout'],
      files: { [UNNAMED[0]]: UNNAMED[1] },
      code: 1, pdfs: { 'unnamed.pdf': 5 },
      errs: [/^3 slides have picture warnings \(--strict-layout: exit 1\):$/m],
      notErrs: [/layout warnings/, /modifier warnings/, /do not fit/] },
    // the QR lint: a code a camera may not read (QR_BAD's first slide), said with the tokens to
    // change, exit 0; --strict-layout fails on it alone (exit 1). Its second slide, a code that
    // reads, not listed
    { name: 'qr', args: [],
      files: { [QR_BAD[0]]: QR_BAD[1] },
      code: 0, pdfs: { 'qrbad.pdf': 2 },
      errs: [/^1 slide has QR warnings \(a warning: --strict-layout makes it an error\):$/m, new RegExp(`^  QrBad, slide 1 "A grey code": ${QR_BAD_SAID.source}$`, 'm')],
      notErrs: [/slide 2/, /layout warnings/, /modifier warnings/, /do not fit/] },
    { name: 'strict-qr', args: ['--strict-layout'],
      files: { [QR_BAD[0]]: QR_BAD[1] },
      code: 1, pdfs: { 'qrbad.pdf': 2 },
      errs: [/^1 slide has QR warnings \(--strict-layout: exit 1\):$/m, new RegExp(`^  QrBad, slide 1 "A grey code": ${QR_BAD_SAID.source}$`, 'm')],
      notErrs: [/slide 2/, /layout warnings/, /modifier warnings/, /do not fit/] },
  ]
  try {
    for (const c of cases) {
      log(`${BIN} export ${[...c.args, ...(c.base ? ['--url', `<vite preview>/${c.base}/`] : []), '--out', `${c.name}/`].join(' ')} (${c.name})`)
      const folder = `src/cases/${c.name}`
      await mkdir(join(project, folder), { recursive: true })
      for (const [name, text] of Object.entries(c.files)) await writeFile(join(project, folder, name), text)
      // a deck that is a symlink to a file elsewhere: the app's glob takes it, so must the CLI
      for (const [name, text] of Object.entries(c.link ?? {})) {
        await writeFile(join(project, 'src/cases', name), text)
        await symlink(join(project, 'src/cases', name), join(project, folder, name))
      }
      let config = asIs['vite.config.js'].replace('arao({', `arao({ decks: '${folder}',`)
      if (c.base) config = config.replace('defineConfig({', `defineConfig({ base: '/${c.base}/',`)
      await writeFile(join(project, 'vite.config.js'), config)
      const url = []
      if (c.base) {
        await run(process.execPath, [viteBin, 'build'], project)
        url.push('--url', await serve('preview', `${c.base}/`))
      }
      let said
      try {
        said = await exec('npx', ['--no-install', BIN, 'export', ...c.args, ...url, '--out', `${c.name}/`], project)
      } finally {
        if (c.base) await stop()
      }
      const { code, out, err } = said
      const what = `export (${c.name})`
      if (code !== c.code) fail(`${what}: exited with ${code}, not ${c.code}`)
      for (const [file, want] of Object.entries(c.pdfs)) {
        const pages = await pagesIn(`${c.name}/${file}`)
        if (pages !== want) fail(`${what}: ${c.name}/${file} has ${pages} pages, not ${want}`)
      }
      const made = (await readdir(join(project, c.name)).catch(() => [])).filter((f) => !(f in c.pdfs))
      if (made.length) fail(`${what}: unexpected files in ${c.name}/: ${made.join(', ')}`)
      for (const re of c.lines ?? []) if (!re.test(out)) fail(`${what}: no line matching ${re} in its output`)
      for (const re of c.errs ?? []) if (!re.test(err)) fail(`${what}: no message matching ${re} on its stderr`)
      for (const re of c.notErrs ?? []) if (re.test(err)) fail(`${what}: a message matching ${re} on its stderr`)
      // the export's px are the dev server's: the canvas's, whatever the window
      if (c.px && overflowPx != null && !err.includes(`overflows by ${overflowPx}px`)) fail(`${what}: its overflow is not the ${overflowPx}px the dev server said`)
    }
  } finally {
    await writeFile(join(project, 'vite.config.js'), asIs['vite.config.js'])
  }
} catch (e) {
  fail(e.stack ?? String(e))
} finally {
  await cleanup()
}

if (problems.length) {
  console.error(`\n[smoke] ${problems.length} problem(s):\n${problems.map((p) => `  - ${p}`).join('\n')}`)
  process.exit(1)
}
console.log(`\n[smoke] OK: ${PKG} installs, builds, runs its decks clean at their paths (also under a sub-path), lists them with their covers and exports them`)
