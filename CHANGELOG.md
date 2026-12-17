# Changelog

## [0.6.0](https://github.com/rubasace/araojs/compare/0.5.0...0.6.0) (2026-12-17)


### ⚠ BREAKING CHANGES

* **quote:** its look is tokens, a keynote's by default
* **components:** Img takes its caption; Caption is gone
* **themes:** --ar-table-head-color defaults to --ar-accent-color, not --ar-label-color: a theme that wants its table heads in another colour sets one (a colour, not var(--ar-accent-color), which its root would fix to the theme's accent). The base theme now sets --ar-muted-color, --ar-success-color, --ar-warning-color and --ar-table-head-color, so a project's plain :root rule no longer reaches those four while a deck wears base (:root, [data-theme] does).
* --ar-callout-note-color, --ar-callout-tip-color, --ar-callout-important-color, --ar-callout-warning-color, --ar-callout-caution-color and --ar-callout-tint are gone: a colour of your own is a class setting --ar-callout-color, a palette colour the tone prop. A Callout's types change colour (note grey, tip blue, important violet), its fill is opaque, and its icon defaults to the first line. The built-in themes no longer set their own status colours, and the muted grey of the defaults is #64748b. The kicker in a section's header is in the second accent, not the section's text colour. .rule-important and .highlight-important are --ar-important-color, not the accent.
* **elevation:** a block .elevated (not a card, a Callout, a CompareOption or a table) is padded by --ar-elevated-pad-y and -x, 0px by default: a list made .elevated loses the browser's start padding for its markers.
* **rule:** the side is a class, and every surface keeps room for a thick rule
* **process:** the chevron gap is the Process's own, no token
* ?deck=<name> no longer moves to /<name> (the path is the deck's only URL); arao export --per-step is gone (one page per step is the default; --per-slide changes it), and so is ?export&per-step in the docs; no theme name gets a word of its own (?theme=default is a name that is no theme, as any other).
* **quote,statement:** a Quote or a Statement in a start-aligned block no longer sets its lines at the start; its root is a div holding the figure (ar-quote-box) and the statement's parts sit in ar-statement-box.
* **compare:** --ar-compare-columns is gone: a Compare's options are one equal column each.
* **kicker:** kicker-pill, --ar-kicker-look: pill, --ar-kicker-pill-pad, --ar-kicker-pill-tint and --ar-kicker-pill-radius are gone.
* **highlight:** --ar-highlight-color is a colour, no longer a background (25 % is applied for you); --ar-table-highlight and --ar-table-highlight-color are gone (--ar-highlight-color).
* **rule:** --ar-card-rule-color, --ar-callout-rule-color and --ar-table-rule-color are gone: --ar-rule-color is the one colour, and a rule-<tone> class sets one element's. Modifier findings are no longer in the layout warnings (Ready.layout) but in Ready.modifiers.
* --ar-card-pad, --ar-callout-pad, --ar-stat-card-pad, --ar-badge-pad, --ar-table-pad and --ar-table-compact-pad are now -pad-y and -pad-x each. --ar-card-bg is gone: --ar-card-tint is every soft card's fill, a toned one's or one with no tone. --ar-table-head-bg-color defaults to transparent.
* the renamed tokens and layout parameters have no old names.
* **badge:** a badge of small letters is trimmed to its x-height, so its pill is shorter than before by the difference between the capitals' height and the short letters'. A solid badge's words default to black or white by contrast with its fill: --ar-<tone>-on-color no longer defaults to --ar-bg, and a solid accent badge no longer uses --ar-accent-fg. Stat and StatCard no longer take place: set --ar-stat-delta-place instead.
* **decks:** the list of decks no longer always draws a deck's first
* **layouts:** --ar-layout-cover-footer, --ar-layout-section-footer, --ar-layout-image-left-footer, --ar-layout-image-right-footer and the layout-footer parameter are removed; Slide's footer prop shows or hides the footer.
* **slide:** the Agenda no longer lists slides of layout section: write Slide(role="section") for a section (its layout follows).
* **layouts:** Slide(layout="compare" | "quote" | "statement" | "caption" | "overlay") is the default layout. Use the Compare, Quote, Statement and Caption components, and a Background for text over a picture. The tokens --ar-on-image and --ar-scrim are gone.
* **layouts:** Slide(layout="grid") takes no cards parameter, and its icons and descriptions are in the text colour.
* **slide:** the slide classes top, middle, center, bottom, fit, no-footer, with-footer and scale-90/80/70 on a Slide do nothing any more: use align="top-start" | "start" | "center" | "bottom-start", fit, :footer="false" | footer and scale="90" | "80" | "70". The scale classes stay for a block. A layout parameter written bare (columns="2fr 1fr") is a plain attribute now: write layout-columns="2fr 1fr".
* **components:** the classes card and badge are gone, with no alias: .card is Card (.card.accent is Card(tone="accent"), .card.outlined Card(look="outlined")), span.badge is Badge (.badge.success.solid.dot is Badge(tone="success" look="solid" dot); .pin is pin, and .pin-start.pin-top pin="top-start"). Their classes are now ar-card and ar-badge. --ar-card-accent-bg and --ar-card-accent-border are --ar-card-tint and --ar-card-tone-border, for every tone; --ar-card-accent is the accent of a card with no tone. Card, Badge and Table are global component names: a project's own global component of one of these names clashes with them. Every .elevated block is positioned (a surface).
* **components:** ol.process, ol.timeline (and .horizontal, li.done, li.current, li.upcoming) no longer style anything: use Process/ProcessStep and Timeline/TimelineItem. --ar-process-chevron-gap takes a length (.3em), not a number.
* **modifiers:** rule-left and rule-right are gone: rule-start and rule-end. --ar-rule-side takes start, end, top or bottom (start by default). a rule draws on a surface only: Stat.rule (and any rule class on a plain element) draws nothing; put it on the StatCard. --ar-stat-rule-color is gone. --ar-elevation is a box-shadow value, not on/off: off is now none, and --ar-elevated-shadow is gone (a theme sets --ar-elevation). It no longer lays flat a Snippet's window or a pinned badge: their own shadows, --ar-code-shadow and --ar-badge-pin-shadow, do. tables are raised by default (--ar-table-elevation: none lays them flat). .card.flat is gone: a card with no variant has that look. table.highlight-1 to highlight-6 are gone: th.highlight on the column's header, in the thead. the kicker's .line is gone: a kicker is a line by default (kicker-plain for its words alone).
* **theme:** on a section or an overlay, components use the theme's --ar-muted and --ar-bg: a neutral badge, a Stat's flat delta, an Agenda's parts already given and a timeline's or process's upcoming items are in the theme's muted colour, a solid badge's words in the theme's background. A theme sets the kicker colour of a section's header on .layout-section > .ar-header. A Callout or accent card whose colour is overridden gets a fill of that colour. The kicker is .72em, 700 and .06em (was .7em, 600, .12em); a badge is .72em and 700 (was .65em, 600).
* **callout:** the key and danger types are gone, with no alias (they warn and draw a note): key is important, danger is caution. --ar-callout-note, -tip, -key, -warning and -danger are --ar-callout-note-color, -tip-color, -important-color, -warning-color and -caution-color; the classes ar-callout-key and ar-callout-danger are ar-callout-important and ar-callout-caution.
* **theme:** --ar-success, --ar-warning and --ar-danger are --ar-success-color, --ar-warning-color and --ar-danger-color; --ar-badge-accent, --ar-badge-accent-color and --ar-elevated-surface are gone; --ar-badge-tint and --ar-callout-tint are a fill colour, not a percentage; a table's yes, no and partial marks are green, red and amber (were the accent and the muted colour); a neutral badge is the muted colour; badges are set in capitals; base's table head is in the accent; sections and overlays no longer recolour cards, badges, Callouts, Stats, tables, timelines, processes, pros and cons, rules or an Agenda.
* **tables:** --ar-table-border is a line under each body row, none by default; a theme's own line no longer shows unless it sets it.
* **tables:** --ar-table-stripe is the band of table.striped, and a table without that class has none: a theme that set it striped every table, now only the striped ones (meridian, aurora and carbon's plain tables are lined). The plain table's line under every row is 1px (was 2px) and its padding .5em .8em (was .4em .8em).
* **themes:** the theme named default is renamed base (themes/base.css, [data-theme="base"]), and no theme is named default any more. It is the look a deck that lists no theme wore before meridian (a warm light page, Gelasio, a blue accent): to keep it, list base, Deck(:themes="['base']"), or use ?theme=base. Deck(:themes="['default']") and ?theme=default now warn ([arao]) and the deck wears its first theme instead, meridian for a deck that lists none: replace default with base. A project theme file declaring [data-theme="default"] to refine the defaults is now a theme of its own named default, offered among the project's: rename its selector to base. builtinThemes: false, or a list, keeps meridian and base.
* **themes:** a deck that lists no theme looks different. It wears meridian (a cool white page, navy titles, a teal accent, Manrope, Source Sans 3 and Source Code Pro, tables with a tinted head and striped rows, sections in a navy-to-teal gradient) instead of the token defaults alone (a warm light page, Gelasio, a blue accent, titles in the accent). To keep the old look, list base first, the theme of the token defaults alone: Deck(:themes="['base']"), or ?theme=base. A plain :root { --ar-... } rule of the project's no longer reaches such a deck for the tokens meridian sets (colours, fonts, radius, list gap, title colour, table, code window): write :root, [data-theme] { ... }, or list base. builtinThemes: false, or a list, now keeps meridian, and its three font families, in the build: an offline build leaves them out with fonts: false, or with Manrope, Source Sans 3 and Source Code Pro named in fonts.families with provider: 'none'. The theme picker and t start at meridian, and the other built-in themes follow it.

### Features

* a second accent on sections, standard status colours, callouts by tone ([7a71138](https://github.com/rubasace/araojs/commit/7a71138cf70dfec9cfda5df5e2496a9506bead27))
* **avatar:** a picture, a name and a line, for a person or a company ([945a46e](https://github.com/rubasace/araojs/commit/945a46e1483a12cbb845f30f2f273b455be6a171))
* **avatar:** a picture, a name and a line, for a person or a company ([0c7384e](https://github.com/rubasace/araojs/commit/0c7384e0a69ab7fbcd21ca513fba9613eed2d4d6)), refs [#131](https://github.com/rubasace/araojs/issues/131)
* **background:** a tint over the picture, and the deck's own Background ([a0b8c80](https://github.com/rubasace/araojs/commit/a0b8c80e4cddc78067504d9669a97bf496296ff9))
* **background:** a tint over the picture, and the deck's own Background ([87cc5c6](https://github.com/rubasace/araojs/commit/87cc5c66f4b985259665fe0e5bd14879c1244e7b))
* **callout:** Callout, a boxed note in its type's colour ([7f6afeb](https://github.com/rubasace/araojs/commit/7f6afeb8fcea94ddea666e6384d0023b92760244))
* **callout:** Callout, a boxed note in its type's colour, raised like a card ([af928da](https://github.com/rubasace/araojs/commit/af928dafce62fcc74db0e014462a954ccb236a25))
* **callout:** GitHub's alert types: note, tip, important, warning, caution ([ba240c7](https://github.com/rubasace/araojs/commit/ba240c763c6382d95f42ec4dce6bb9ed7f6c0fa9))
* **cards:** raised by default, flat badges with tones and styles, a pinned badge, rules ([30003ec](https://github.com/rubasace/araojs/commit/30003ec57509b4fb3c003a9a05c928bf1773e52e))
* **compare:** every arrow marker drawn as an icon; options always equal ([4540015](https://github.com/rubasace/araojs/commit/454001586ee1c252f4e84cf13dbecc5ffe7761be))
* **components:** an advancing list takes the next steps in document order ([0bf35ea](https://github.com/rubasace/araojs/commit/0bf35ea3996f4fab03135e1f3243f2e5d1efa684))
* **components:** Card, Badge, StatCard, Stat delta and Table ([6583c45](https://github.com/rubasace/araojs/commit/6583c45cba85985141ae19e92eef78fa32222538))
* **components:** Img takes its caption; Caption is gone ([dcde8dd](https://github.com/rubasace/araojs/commit/dcde8dd33d86391bc8afb519676d78888340d667))
* **components:** Process and Timeline advance, a step of the slide per item ([8d8ec0a](https://github.com/rubasace/araojs/commit/8d8ec0a9b6c4bef1d4436bf78eff84b1785898ce))
* **components:** Process and Timeline advance, a step of the slide per item ([2e70713](https://github.com/rubasace/araojs/commit/2e707138a02eea651b0f15c28caa80ffcb38ce1c))
* **components:** Process, Timeline, Compare, Quote, Statement and Caption ([37e93bc](https://github.com/rubasace/araojs/commit/37e93bc77b09fa243ad507d0e12224f098ed69e4))
* **components:** ProcessStep takes its title as a prop ([86b19e0](https://github.com/rubasace/araojs/commit/86b19e017ae77569993a1126e19c014e4098a2d4))
* **controls:** the jump menu lists the slides by section ([8282c4d](https://github.com/rubasace/araojs/commit/8282c4dfbc5d2d988b2ef49790805e6e1a996615))
* **decks:** the list of decks draws a deck's first cover ([6c91917](https://github.com/rubasace/araojs/commit/6c91917dd854ea06b87a6adc844f283e96c5cd1b))
* **elevation:** a block .elevated is padded by its own token; a rule's room is calc() on it ([81c7605](https://github.com/rubasace/araojs/commit/81c76050011915aceb0a84abc80b63c60491820b))
* **export:** PDF bookmarks by section ([3a7a147](https://github.com/rubasace/araojs/commit/3a7a147c6018667ad44be6abbcb336d806a52f23))
* **highlight:** tone classes, one colour token ([bf0ba38](https://github.com/rubasace/araojs/commit/bf0ba3892a3d841de70fbe94f018006c8ae3f8c0))
* **kicker:** the pill look is gone; a kicker is line or plain ([186e948](https://github.com/rubasace/araojs/commit/186e948394c84eda32cf62daddc0871dd82aa6fb))
* **layouts:** compare, options side by side to choose between; pros and cons lists ([e480a20](https://github.com/rubasace/araojs/commit/e480a20a22cf5e907146018357b276ce330a4c05))
* **layouts:** compare, options side by side; pros and cons lists ([1fc0a6f](https://github.com/rubasace/araojs/commit/1fc0a6fc7462aad52613c4bcd2ee33668682d3b9))
* **layouts:** remove compare, quote, statement, caption and overlay; add full ([df9bd9e](https://github.com/rubasace/araojs/commit/df9bd9ea372545e203f5214ddc813597949d442e))
* **layouts:** the slide's footer prop is the only footer switch ([3ba1951](https://github.com/rubasace/araojs/commit/3ba19517e3b07e67e36922635083b3adf9c32bed))
* **lint:** a badge is checked as one line; it no longer refuses to wrap ([4d704e2](https://github.com/rubasace/araojs/commit/4d704e2bbb05822bdc35eae9f3105a302dabbfdf))
* **lint:** a keyword token set to a word it does not take ([1b62ac1](https://github.com/rubasace/araojs/commit/1b62ac15c4e885b38d8ab8bc27720eae218de11b))
* **lint:** check-deck collects layout warnings, per theme and engine (--themes, --webkit) ([0a27601](https://github.com/rubasace/araojs/commit/0a2760141cdd82a3e40c8e557598a9832682563b))
* **lint:** layout lint — warn on unintended wraps, tight fits and misaligned rows, not only overflow ([a0103f7](https://github.com/rubasace/araojs/commit/a0103f7dc539ad0faf5bbab6fea5927e4723f369))
* **lint:** layout lint next to the overflow check (wraps, tight fits, rows) ([8133f43](https://github.com/rubasace/araojs/commit/8133f43f92743db406c02d3de570f08f14bee4b0))
* **lint:** NOWRAP, the selector a class-only part of the library joins ([b593b67](https://github.com/rubasace/araojs/commit/b593b6715a06a541b020f07de6f834354a24d459))
* **lint:** warn in development about an Avatar picture that names no one ([8f9e4de](https://github.com/rubasace/araojs/commit/8f9e4dea299d9aeebde5c1bf296423f6b385522a))
* **modifiers:** rule, elevation, highlight and kicker as modifiers on surfaces ([aaa40cc](https://github.com/rubasace/araojs/commit/aaa40cce1715b9878a02aef28dbfbda4c627bcac))
* navigation by sections: the jump menu and the PDF's bookmarks ([e17d549](https://github.com/rubasace/araojs/commit/e17d5490b4a82d859d34fc4a744c5299eae2a2ee))
* no legacy: old forms are neither detected, warned about nor documented ([5be7ea3](https://github.com/rubasace/araojs/commit/5be7ea32d00d0ebf2aa58d0514b24ef56ef5e5d8))
* **process:** the chevron gap is the Process's own, no token ([6344c11](https://github.com/rubasace/araojs/commit/6344c11abc10a905c2514bdd9ddf2e8f1c5dff67))
* **quote,statement:** always centred inside; the slide only places the box ([a7affb4](https://github.com/rubasace/araojs/commit/a7affb41b36cd24fafd17836afdb43a478e34a5e))
* **quote:** an author template, which takes an Avatar ([1338842](https://github.com/rubasace/araojs/commit/1338842ee1260f190ed71ba0e255fc9a8fd2d914))
* **quote:** its look is tokens, a keynote's by default ([f292633](https://github.com/rubasace/araojs/commit/f2926331a251aed8205b84bb5591be18f8d7977e))
* **rule:** the rule owns its placement; tone classes, one colour token, room for a thick rule ([7fdc1c2](https://github.com/rubasace/araojs/commit/7fdc1c212a8746c4e68571a024ffe2b9c3d82319))
* **rule:** the side is a class, and every surface keeps room for a thick rule ([ee64fe2](https://github.com/rubasace/araojs/commit/ee64fe23ee2713a6ece180f17edc8bfe69a5d397))
* **skill:** check-deck reports the slide classes, parameters and layouts that are gone ([d8bad8c](https://github.com/rubasace/araojs/commit/d8bad8cf8c05d02f40376557cba0ec8726009266))
* **skill:** check-deck warns about the removed card and badge classes ([7e60b22](https://github.com/rubasace/araojs/commit/7e60b22027659199826e6d5b56f6fb9600b8f65b))
* **skill:** check-deck warns about the removed modifier classes ([d99a417](https://github.com/rubasace/araojs/commit/d99a4176112aa00dc5226a59f724e99162049a41))
* **skill:** installer for the arao skill ([f3dbbd7](https://github.com/rubasace/araojs/commit/f3dbbd7592ea8e5e9e2c4478c28ca29e800ba05c))
* **skill:** installer that materialises the arao skill and links it into each agent harness ([8f7c964](https://github.com/rubasace/araojs/commit/8f7c96487a02b088979b54bb01427f55a8b53554))
* **slide:** a kicker line above the title, part of the header ([8769b80](https://github.com/rubasace/araojs/commit/8769b801fad0e28cf3b1cce77aadd543cdddd481))
* **slide:** a kicker line before the title is part of the header ([6093f37](https://github.com/rubasace/araojs/commit/6093f376e5611f37df14e7ed3121087e14a30d11))
* **slide:** a slide's align wins over a theme's --ar-title-align ([400c742](https://github.com/rubasace/araojs/commit/400c742a35aa9e3914406d22630fe69e34d5ddb6))
* **slide:** align, footer, fit and scale props; layout parameters as layout- attributes ([815b041](https://github.com/rubasace/araojs/commit/815b041ad95e22cba8ecda23f4b0a7d82e3a4a7d))
* **slide:** kind says what a slide is in the deck ([e646cb7](https://github.com/rubasace/araojs/commit/e646cb7490240f0e438fb4242e4e0b347592668c))
* **slide:** role prop, what a slide is: cover, section or end ([958f4d6](https://github.com/rubasace/araojs/commit/958f4d640fba24a9e671683585d2bd930aebe1ea))
* **snippet:** a word rule that lights nothing on a line warns in development ([eb63501](https://github.com/rubasace/araojs/commit/eb6350155216bb84daeae79df1b5789a1b7579ff))
* **snippet:** a word rule that lights nothing on a line warns in development ([6d16414](https://github.com/rubasace/araojs/commit/6d164141efd193692c663f68a1ac906f453224e5))
* **stat:** Stat and StatCard, a key figure with its label, delta and caption ([59a25af](https://github.com/rubasace/araojs/commit/59a25afeb7a3e0e2624be475678109ad35b2924c))
* **stat:** Stat and StatCard, key figures with a delta in a fixed row ([b6ada13](https://github.com/rubasace/araojs/commit/b6ada1318d14dc1ca4af4e3624dc263f123e4b81))
* **tables:** a set table by default, variants and marks as classes ([c85cdc3](https://github.com/rubasace/araojs/commit/c85cdc3acdb518f5bde2228adbc6d59ff0b9e3f4))
* **tables:** columns of figures right-aligned on their own; num and text on a column's header or col ([eaad06a](https://github.com/rubasace/araojs/commit/eaad06af5e0540b8f9dd4c112a7e46c32ab8f952))
* **tables:** columns of figures right-aligned on their own; num and text on a column's header or col ([57dc7ed](https://github.com/rubasace/araojs/commit/57dc7edb0af1fdfa9c9209bc5059ab0620b662b8))
* **tables:** striped by default, compact and elevated the only classes on the table ([d94e04e](https://github.com/rubasace/araojs/commit/d94e04e7d3ded1ddfb062e9e7fdc67437f90c059))
* **theme:** a six-tone palette and label tokens; sections and overlays recolour no component ([e3acd44](https://github.com/rubasace/araojs/commit/e3acd44f007cc30eb7849d0280690d176e39562b))
* **themes:** a table's head in the accent where it is drawn; themes legible on their page ([6139054](https://github.com/rubasace/araojs/commit/61390541fe6fe895ca2c369b2655a37aa42551b4))
* **themes:** meridian is the theme a deck wears when it lists none ([60c8654](https://github.com/rubasace/araojs/commit/60c86541d0ee3c93e65278a3ca9cd833bdf3631a))
* **themes:** the defaults' theme is base, and no theme is named default ([069674a](https://github.com/rubasace/araojs/commit/069674aed615a6ae170170ec7fb140223366bb73))
* **types:** Slide takes an ARIA role ([143261a](https://github.com/rubasace/araojs/commit/143261aff4ff0899eab4215bc7b6a60c81068c83))
* **utilities:** cards and badges ([cd16d13](https://github.com/rubasace/araojs/commit/cd16d13c5b7c281985385e06e3581f5d33b06a37))
* **utilities:** cards, badges and rules ([ee9ed7a](https://github.com/rubasace/araojs/commit/ee9ed7adfefbb8fa9d7230c52d4a0d4209e4ae5f))
* **utilities:** timelines and processes, a process a band of arrows ([7892601](https://github.com/rubasace/araojs/commit/7892601022e915f6b6f9cbac542ee92788ae7912))
* **utilities:** timelines and processes, classes on a plain ol ([a5ead11](https://github.com/rubasace/araojs/commit/a5ead11f1f14af09d3524e617a2252183b209502))
* **utilities:** visually-hidden, and table marks that carry their words ([975e11d](https://github.com/rubasace/araojs/commit/975e11dcbc6ecfddcf7becfdf71a46be012cefb8))


### Bug Fixes

* a highlight is no overflow, .elevated has no outer margin, a table's head reads on a section ([97606ba](https://github.com/rubasace/araojs/commit/97606ba203f28eb7c5dd701e3cf7abea37e3a0aa))
* **avatar:** colour tokens over the tone, legible initials, kept until the picture loads ([fd0acbb](https://github.com/rubasace/araojs/commit/fd0acbb3f4f4b965bf24f382f3690dd726e0834f))
* **background:** stack in the current document order, start and end where it is written ([2d6c6fb](https://github.com/rubasace/araojs/commit/2d6c6fb513ed55c3a32f13046619ceb3836c3df1))
* **badge:** a solid badge's words without relative colour syntax; tone colours opaque ([d0ca0dd](https://github.com/rubasace/araojs/commit/d0ca0dd5da10a0ecf63f5a94a67ac7f81fcb9822))
* **badge:** centre its words on their ink, not on the x-height ([e7758b0](https://github.com/rubasace/araojs/commit/e7758b0a9bae193106cc092cfdb534c946c4462a))
* **badge:** centre its words on their ink, not on the x-height ([3d1b724](https://github.com/rubasace/araojs/commit/3d1b724456c83085db032499e3c6dc695ba67628))
* **badge:** its own case wins, and is read again when the case around it changes ([e120305](https://github.com/rubasace/araojs/commit/e120305f19412e764616148fe1e5fb644b59c4e2))
* **badge:** measure only drawn text, with more of its font, on one shared canvas ([c06d38f](https://github.com/rubasace/araojs/commit/c06d38f93f56df77e1888427f05efe73c0976935))
* **badge:** one pill height, in capitals or in short letters ([e7fc3fe](https://github.com/rubasace/araojs/commit/e7fc3fe66f7ba228087c8f65387d26b2887714ab))
* **badge:** read its case again on entering its slide ([ca01615](https://github.com/rubasace/araojs/commit/ca01615cd15542e28b3c3d57eee17db3bd91aa98))
* **badge:** words centred on their letters, black or white on solid, pins on their surface ([83d0cc7](https://github.com/rubasace/araojs/commit/83d0cc7c9d7b980797194baeb8f957a826d79967))
* **badge:** words in the middle, measured; solid ones in the page's colours on a section ([1ca641e](https://github.com/rubasace/araojs/commit/1ca641ea31b1299fb0df24c6d454a22a4759802f))
* **cards:** text after a pinned badge starts as without it, a muted card stays muted ([b1dfc87](https://github.com/rubasace/araojs/commit/b1dfc8751ad4f68f8ef51f02752a72e9d8ed8d4a))
* **components:** advancing lists worked out in one pass, in document order ([dbbf41f](https://github.com/rubasace/araojs/commit/dbbf41ff8a4b726bb679c248cb67ff0c02c1d9b6))
* **components:** nested advancing lists play the outer one first ([56731ec](https://github.com/rubasace/araojs/commit/56731ecdc7a5994884b730a04fedfd4196b31c2a))
* **cover:** a theme's --ar-title-align reaches a cover that starts with .bar ([7b0cd3b](https://github.com/rubasace/araojs/commit/7b0cd3be23d89c7b2d96a2785a001250ae7f142e))
* **elevation:** a block .elevated makes a surface has no outer margin ([f54d4c8](https://github.com/rubasace/araojs/commit/f54d4c8ed4e912989fccc8d09f6a0a70ba46524d))
* **elevation:** an elevated block keeps its margin against a sibling ([7131de2](https://github.com/rubasace/araojs/commit/7131de2696b445dc44cc8222438f4640f8fbc9f2))
* **elevation:** an unruled .elevated keeps its own padding; the token pads the ruled side only ([fa85149](https://github.com/rubasace/araojs/commit/fa85149b7760d09dd1c7ad959303504e18208ac7))
* **export:** read the page tree's kids as tokens, so a comment is no page ([d4ff9ca](https://github.com/rubasace/araojs/commit/d4ff9ca3d2723b3872cacac611a5ac4854d467c5))
* **export:** warn when the export page reports no bookmarks ([01080cb](https://github.com/rubasace/araojs/commit/01080cb31f775bab889a33933bda834033a461b7))
* **flip:** a box that holds a pin anchored outside it lands at once ([5def3be](https://github.com/rubasace/araojs/commit/5def3be2847b39bd0a36025fb68788a8e363c280))
* **flip:** a pinned badge stays on its surface's edge while a step glides ([bc65e01](https://github.com/rubasace/araojs/commit/bc65e01e1e1dd6aaca87ab47a4183f70dbf7f7f7))
* **grid:** a captioned Img two wrappers deep, its picture centred ([d332e3d](https://github.com/rubasace/araojs/commit/d332e3dc9ca8c1021cf2f53ee8d61d1db27da1df))
* **grid:** align only a leading captioned picture ([5717500](https://github.com/rubasace/araojs/commit/57175000bf299a4fdb39217ffabbd388009f156d))
* **highlight:** a cell's own tone wins over its column's and its row's ([47a7b45](https://github.com/rubasace/araojs/commit/47a7b4583af98cbe583c9c89bb8bfe55cdb91236))
* **img:** a late decode() answers only its own request ([d2a15da](https://github.com/rubasace/araojs/commit/d2a15daf4eee0d9c25a7986737c278334c121dea))
* **img:** busy and failure follow each src and the drawn &lt;img&gt; ([04a77e9](https://github.com/rubasace/araojs/commit/04a77e917c4fc5b119277504ddbcab3622b46c05))
* **img:** load state follows the drawn picture; a blank caption template is none ([ae66a3d](https://github.com/rubasace/araojs/commit/ae66a3db17dac5b319f6135af7d9aeae7cc3b2e3))
* **kicker:** a block of its own, whatever its element, so its gap and alignment apply ([b6359c6](https://github.com/rubasace/araojs/commit/b6359c6fb34b3aacab03fb4fb49aca4f523761b1))
* **layouts:** a class on a split side places it again; full covers the canvas with a picture ([aee5945](https://github.com/rubasace/araojs/commit/aee5945b9fdeb65d0ceac3b2ccfe0863a47971b5))
* **layouts:** grid places and sizes its blocks, and colours nothing ([e5e1f40](https://github.com/rubasace/araojs/commit/e5e1f405f2f535ae0e5bb3f3cc4cdc872aece270))
* **layouts:** review fixes: a Stat as an option a grid again, the last row of Stats takes the slack, gaps lengths only, two to four options, fallbacks said ([ecd4c8e](https://github.com/rubasace/araojs/commit/ecd4c8eedbe976c96150e7f24b202c1f6be89a1b))
* **layouts:** Stat rows only from shown Stats; middle and bottom from their classes too ([c1d2151](https://github.com/rubasace/araojs/commit/c1d21519fc94cacebf1b370a2ec275fd042dd72c))
* **lint:** a zone sized by its content (a section's body) counts for a line's tight fit ([5c606a6](https://github.com/rubasace/araojs/commit/5c606a6c76abdbd7daeee7cb382bad154698737f))
* **lint:** review fixes: deep line counts, inline markup in tight, rows by layout position, shrink-to-fit lines, a slide on screen in check-deck ([7b2e88f](https://github.com/rubasace/araojs/commit/7b2e88f9dfe7cc7d287dd0de8fd6fdb05519020c))
* **lint:** shrink-to-fit looked for up to the zone, a zone's own text checked for tight ([1c300fb](https://github.com/rubasace/araojs/commit/1c300fbf9cd116b6ddbd4cc40ecb3ea96576052d))
* **lint:** the picture lint at the end of the export, in check-deck and under --strict-layout ([5b102da](https://github.com/rubasace/araojs/commit/5b102daf0bd76fa26f0932f652ad39a4e6474b18))
* **modifiers:** lint rules by surface, no rule on marked hosts, nested tables flat ([30d2484](https://github.com/rubasace/araojs/commit/30d248483662b0652ad3bb40f0a43564b4185b7c))
* **overflow:** a line of text is never taken as shorter than its font's size ([69781eb](https://github.com/rubasace/araojs/commit/69781eb68da74172f442e66fdeb993192459ca74))
* **overflow:** a trimmed mark's ink past its untrimmed edge counts; each Quote's cut its own ([1996b5c](https://github.com/rubasace/araojs/commit/1996b5c6c52d1d7ea532f865af6495998b88b3bb))
* **overflow:** an inline element's paint counts by its lines, so a highlight is no overflow ([3af1188](https://github.com/rubasace/araojs/commit/3af11887742ade3a7b755242a8341968b010ece6))
* **overflow:** an inline element's text is measured by its lines, as a block's own text is ([df469e5](https://github.com/rubasace/araojs/commit/df469e59a4e87b99876b3de003fc582d11ef0269))
* **overflow:** an ornament counts where it is cut off ([a54f4d2](https://github.com/rubasace/araojs/commit/a54f4d2b9ab9ba2663927ca3d21fa0a8d9b0a363))
* **overflow:** text inside a transformed element counts by its box ([0da762f](https://github.com/rubasace/araojs/commit/0da762f4d27db2274428f5e7d120366899fd714f))
* **quote,statement:** the box keeps its width as a side of split ([2a1f95e](https://github.com/rubasace/araojs/commit/2a1f95e34c7176e010bb9c9a217322f898d3a3ac))
* **quote:** its marks count where they are; words that are blocks ([ba52c9f](https://github.com/rubasace/araojs/commit/ba52c9f45b74ec657c439fa6f41b14b56c4caf5c))
* **quote:** trim only a template's blanks, keep &nbsp; and other written spaces ([2c426d0](https://github.com/rubasace/araojs/commit/2c426d0f008e30c21d71a3f7d5258d5c4e22e327))
* raised content on sections, rules, pins, Stat places, lint marks, compare marker ([2822680](https://github.com/rubasace/araojs/commit/2822680dbb3032cff4ff387e875f21a3662a26ba))
* raised content on sections, rules, pins, Stat places, lint marks, compare marker ([88a64b9](https://github.com/rubasace/araojs/commit/88a64b9d43885a44eff9282905a98bd2c7add3f4))
* **section:** an elevated table's header legible on a section ([7981179](https://github.com/rubasace/araojs/commit/7981179060391ee88b5e5940f4322e729a9294dd))
* **section:** the default second accent reads at 4.5:1 on its background ([fff6fee](https://github.com/rubasace/araojs/commit/fff6fee40eb5c0013b232e0e59ed25997e744696))
* **skill:** check-deck and the skill describe the current Slide API only ([fc8b6fe](https://github.com/rubasace/araojs/commit/fc8b6fe38df241b04db099abb6dd5acab9a371ae))
* **skill:** check-deck warns on ul.timeline and ul.process too ([52fb719](https://github.com/rubasace/araojs/commit/52fb71950ba100e0baf129ecb1853d4180e8909c))
* **slide:** a header with only visually hidden headings takes no room ([de07796](https://github.com/rubasace/araojs/commit/de077961caedf814c45fc4c48a28f53a8f7e4f7a))
* **snippet:** each word lit on its own, at the offsets the regex gives; the warning says what the rule finds ([0602176](https://github.com/rubasace/araojs/commit/06021761d2b3ec8cb8afc20ff3a2236879654678))
* **split:** a Snippet that is a side follows the slide's align top to bottom ([7f8fc6d](https://github.com/rubasace/araojs/commit/7f8fc6dc276eeceefa826de5cddc03130e6268ac))
* **stat:** a block beside Stats grows their last row only; the delta ratio a registered number; review fixes in docs ([736adcf](https://github.com/rubasace/araojs/commit/736adcfde97849502f5cb803eba3776528ed6936))
* **stat:** no bottom margin on Stats that share their rows (WebKit leaves it out of the columns) ([e44b741](https://github.com/rubasace/araojs/commit/e44b74135ff6cc8eb677d5879b92d0167df03209))
* **stat:** the delta at the label's size where its ratio cannot be worked out ([6e0571f](https://github.com/rubasace/araojs/commit/6e0571f707ec06baf57eac256b1ec73f4912126a))
* **tables:** --ar-table-pad set on a row or a cell pads it again ([d55e78f](https://github.com/rubasace/araojs/commit/d55e78f65a035da6ca658535f8f9c2626171a6d8))
* **tables:** bands rounded at the corners, one header and one total rule ([edc1776](https://github.com/rubasace/araojs/commit/edc1776e59777e955d5216aab4b51650dcf832bb))
* **themes:** a table's head on a section reads; no theme fixes a colour token at its root ([9719ed2](https://github.com/rubasace/araojs/commit/9719ed254b8e5c16a520f597d393eb3023652eff))
* **theme:** sections and overlays dim only their own text; fills follow a component's colour; badges as written ([b6b9b87](https://github.com/rubasace/araojs/commit/b6b9b878233bd4f15afdc89f40de963a9909a8d8))
* **thumbnail:** a deck card never mounts the slide before its cover ([119bc1f](https://github.com/rubasace/araojs/commit/119bc1f9b5e9539a1f17d887be722f483d88267b))
* **utilities:** review fixes: a horizontal sequence left to right whatever dir; a timeline's line past three collapsed items ([cb9a508](https://github.com/rubasace/araojs/commit/cb9a508b5912d75052ddb1cd5bd8a1132301739d))


### Refactoring

* colour tokens end in -color, foregrounds and tints named alike ([f4333c4](https://github.com/rubasace/araojs/commit/f4333c49f6f7a9a85e72226dc93d0a7009760d61))
* one padding convention, -pad-y and -pad-x; one soft card fill, --ar-card-tint ([d4ca574](https://github.com/rubasace/araojs/commit/d4ca574d20099992e2d0d6718fca1a81f35ed808))
* **tables:** the highlighted column's header rule, each case whole ([9fd8a30](https://github.com/rubasace/araojs/commit/9fd8a3009310cd83756a3ac85200fb26e206ca28))
* the background tint in the current names ([09aa483](https://github.com/rubasace/araojs/commit/09aa483dda3d1adcad6eb15e5726fbb9097daaeb))


### Documentation

* a Quote's blocks, its marks and fit, the look it had ([9b9610d](https://github.com/rubasace/araojs/commit/9b9610df17befc9dd5e8c8ea2bdf10e735f76fbb))
* a Quote's cut marks are overflow, its kept spaces, how its words are read ([a8f1a53](https://github.com/rubasace/araojs/commit/a8f1a53d40f4a27ea88ea04851678d95097bfeec))
* an advancing list takes the next steps, in the order the slide is written ([17ed55b](https://github.com/rubasace/araojs/commit/17ed55be829537ae60572dc5140492f8fd9f5ad4))
* Avatar colour tokens, its loading initials and the picture lint in the export ([af972bd](https://github.com/rubasace/araojs/commit/af972bda1e37adffff83b1d59ac8027a697a1f67))
* Avatar, its tokens and a quote's author template ([360e93e](https://github.com/rubasace/araojs/commit/360e93e66396da62246f093b937523cb07e57198))
* **avatar:** the initials' contrast promise, with its conditions ([3c9c582](https://github.com/rubasace/araojs/commit/3c9c582009c840484b1b39817a252d50e7ba7164))
* Background's tint and the deck's background ([a711d0a](https://github.com/rubasace/araojs/commit/a711d0a7f60242ab74973d168b5ec8f479942d39))
* **badge:** only a browser without relative colour syntax falls back to the theme's background ([41bd05a](https://github.com/rubasace/araojs/commit/41bd05acf956ca6d0ef28eb2fdb60c4e4aae6eb4))
* bound sequences, v-step-from, ProcessStep's title, Statement's name ([79ea56a](https://github.com/rubasace/araojs/commit/79ea56adabc622aaf4acee2c4c0392952daa7e4e))
* **callout:** its title's contrast, as measured on the built-in themes ([97e7a0c](https://github.com/rubasace/araojs/commit/97e7a0c7cc767ba51bca4151038733c80f98f5c1))
* **callout:** reference, composition guide, tokens, playground slides and skill ([d1b8f0e](https://github.com/rubasace/araojs/commit/d1b8f0e099afac03373662c0b27c6698690eb3fb))
* **callout:** review fixes: the icon comment, the type word when the title says it ([6fb51a4](https://github.com/rubasace/araojs/commit/6fb51a4d7514b37624d0ff1dc54cc8ef85cbe6cb))
* **callout:** the callout screenshot, in meridian ([af8c9ea](https://github.com/rubasace/araojs/commit/af8c9ea00392df0dd7cf5b265dd9409576f59d03))
* Card, Badge and Table components; pinned badges on any surface; a Stat's delta is a Badge ([7835ef2](https://github.com/rubasace/araojs/commit/7835ef2c42c310aafe8a5125eb94ad2e48086355))
* **changelog:** [@zone](https://github.com/zone) in backticks, so GitHub doesn't read it as a user mention ([d11c276](https://github.com/rubasace/araojs/commit/d11c276658ba66f0b653687e6866203d06090907))
* **changelog:** [@zone](https://github.com/zone) in backticks, so GitHub doesn't read it as a user mention ([0fbcaf9](https://github.com/rubasace/araojs/commit/0fbcaf98dc61ae42306c3f665d891e759b0c5f57))
* compare and pros and cons in the guides, the references and the skill ([561daae](https://github.com/rubasace/araojs/commit/561daae32fc7a75b22d37a57bdfc713c1b0082d2))
* compare's screenshot, columns and a pinned badge, in meridian ([5cc04eb](https://github.com/rubasace/araojs/commit/5cc04eb56cbec8215e9502904d27459d476457fb))
* **composition:** a solid badge's words are black or white by its fill ([e1a7686](https://github.com/rubasace/araojs/commit/e1a7686c41a943bf3d26d0fb1d261b0001075dd5))
* **highlight:** a cell's own tone wins over its column's and its row's ([5c70089](https://github.com/rubasace/araojs/commit/5c700899c67471ab368d0855d9dfc3c23bcaed15))
* **icons:** how to add other Iconify sets, with a table of well-known ones ([8c805d0](https://github.com/rubasace/araojs/commit/8c805d0875b5cdd93364c0dfefd6c9770ae999b4))
* **icons:** how to add other Iconify sets, with a table of well-known ones ([5c2c317](https://github.com/rubasace/araojs/commit/5c2c31713481874f6fac78434cf509f5cffe3444))
* install the Arao skill with npx skills add only, and retire the curl installer ([cecfc00](https://github.com/rubasace/araojs/commit/cecfc0001cf6b2da95f13aab211985ba91506116))
* **layouts:** compare's doc block rewrapped ([0a69a02](https://github.com/rubasace/araojs/commit/0a69a0235d2a5423c9af15b6a5a83e2b751aad85))
* **lint:** cli reference line the docs build can parse ([2e3c24d](https://github.com/rubasace/araojs/commit/2e3c24dcd5b54a025f62c7c5406f115d990cc977))
* **lint:** layout warnings in the guide, the CLI reference and the arao skill; smoke checks ([cab3fb4](https://github.com/rubasace/araojs/commit/cab3fb4da78e1c6fd8b1a5dc6cda818f0ab75f0b))
* modifiers on surfaces, the kicker's looks, column highlight ([c4f0f6f](https://github.com/rubasace/araojs/commit/c4f0f6f851895cdc4c4f30df39005df9c5a1cd14))
* nested advancing lists play the outer one first ([9c37e04](https://github.com/rubasace/araojs/commit/9c37e04d23f46786737af5eaeb739f64473d35f0))
* nested tables lie flat; kickers, list items, cells and badges take no rule ([6b1e3ba](https://github.com/rubasace/araojs/commit/6b1e3ba78ba6da605f30fa8b27cbd73a5d03f20a))
* position Arao for any talk or presentation, not only technical ones ([cdc8b45](https://github.com/rubasace/araojs/commit/cdc8b450b31abd92fbf1810ecc11cc99883d5fa4))
* position Arao for any talk or presentation, not only technical ones ([1398895](https://github.com/rubasace/araojs/commit/13988950b9b4cab9af67a0818a4f7874d38f965b))
* Process and Timeline advance; the bound workaround lines go ([71d49a5](https://github.com/rubasace/araojs/commit/71d49a54de1575aba02bd971acb157615fe761be))
* regenerate the docs pictures ([73db467](https://github.com/rubasace/araojs/commit/73db467d14cbe7c2e6145b6324c2679d00b40538)), refs [#110](https://github.com/rubasace/araojs/issues/110)
* requireSteps(0) asks for no step; an advancing list counts its own steps ([331a1ac](https://github.com/rubasace/araojs/commit/331a1acdd963f84d365881299d5fe59ec9f2b897))
* role, align, footer, fit, scale, layout- attributes and full; the removed layouts gone ([82da831](https://github.com/rubasace/araojs/commit/82da831938dc8c9bd522c6b4314d687d339f531e))
* sections dim only their own text, fills follow a component's colour, badges as written ([8155553](https://github.com/rubasace/araojs/commit/8155553ba047c8f5df2a23f751c834bf541d8bf3))
* sections navigate the deck: the jump menu and the PDF's bookmarks ([36bd7a2](https://github.com/rubasace/araojs/commit/36bd7a25e6396802997eb1a8d42dd0b142d565e8))
* **skill, themes:** part classes take a colour or type in deck CSS too; small spacings among the limit's bounded exceptions ([254eea7](https://github.com/rubasace/araojs/commit/254eea799ff7ffb1f021d0a627a8eb1ac4ee61c8))
* **skill, themes:** review fixes: a Stat's place follows the token, the arrow marker written out, type and margins as the limit's one exception, code highlight follows the accent ([3d6e03d](https://github.com/rubasace/araojs/commit/3d6e03daa8638b462b938fda8977a5abdc211ff5))
* **skill:** a Quote's blocks, keyword warnings and cut marks ([b9b9d21](https://github.com/rubasace/araojs/commit/b9b9d21c741740c3b2fa1c5081ce9305b5b48ae4))
* **skill:** a Quote's cut marks are overflow, failing --strict ([74974f9](https://github.com/rubasace/araojs/commit/74974f9dde452a2aedc703d47a543f10eba39168))
* **skill:** a Quote's look as tokens, and its hanging set ([762225b](https://github.com/rubasace/araojs/commit/762225b23131928c8a7920418d13987ac3a0065f))
* **skill:** a theme-authoring reference, linked from SKILL.md ([7febb65](https://github.com/rubasace/araojs/commit/7febb6552a7462988f0ec89bdb6246606d991408))
* **skill:** an advancing list takes the next steps, in the order the slide is written ([c42bb20](https://github.com/rubasace/araojs/commit/c42bb206cd377f23556879266b1b108f3e2b9834))
* **skill:** Avatar in the Arao skill ([b4aadd4](https://github.com/rubasace/araojs/commit/b4aadd494f177fe96eaeaa2e638d0b1d4d3e1f1b))
* **skill:** bound sequences need steps; ProcessStep's title prop ([4823ab2](https://github.com/rubasace/araojs/commit/4823ab294bdd3f750c5683ab466f97f8e33f0d1b))
* **skill:** Card, Badge and Table; pinned badges on any surface; migration notes ([cca43e6](https://github.com/rubasace/araojs/commit/cca43e64f70069c165d4e28b4502bf419d3cbc65))
* **skill:** Process and Timeline advance ([0611bdd](https://github.com/rubasace/araojs/commit/0611bdd8d954b0626fddae615a28fb6f0bc3b29c))
* **skill:** role, align, footer, fit, scale and layout- attributes in the arao skill ([4d4bff6](https://github.com/rubasace/araojs/commit/4d4bff696277ee0f3c6e373775d32759d8dabdb8))
* **skill:** sections nest the jump menu and the PDF's bookmarks ([2f16176](https://github.com/rubasace/araojs/commit/2f161767f50f29bd5abd29a79ce67418bbeeb9c6))
* **skill:** the visual components as one system, a reference to choose and write them ([cbbde95](https://github.com/rubasace/araojs/commit/cbbde95baa4adcce9dbacda87afeb138e2c86552))
* **skill:** the visual components as one system, and a guide to making a theme ([0d22d4e](https://github.com/rubasace/araojs/commit/0d22d4e538fa652784f4ef0513de919e1ecb0c96))
* **skill:** write timelines, processes, Compare, Quote, Statement, Caption ([9dd7b61](https://github.com/rubasace/araojs/commit/9dd7b61063e5f9256cbdc50a92c0c2ef5cbaa3e7))
* **snippet:** a word matches whole, not as a substring; the word rule warning ([97bb923](https://github.com/rubasace/araojs/commit/97bb923ad7dd7ec64f587123c6c664ae53c8001c))
* **snippet:** the DebugFilter examples light what the file holds ([ce732c2](https://github.com/rubasace/araojs/commit/ce732c201c1a1fbdbed1a04098714057c6151235))
* **snippet:** whole words at ASCII word boundaries; overlapping words ([fa7dbe7](https://github.com/rubasace/araojs/commit/fa7dbe72ae53e236605c56c40f44bd26b1cfaf75))
* **stat:** reference, key figures guide, tokens, playground slides and skill ([e43f3f3](https://github.com/rubasace/araojs/commit/e43f3f3349ca17e3b019f4419e82b6464853df57))
* **stat:** the key figures screenshot, in meridian ([92f0889](https://github.com/rubasace/araojs/commit/92f0889be2079b17966b6ab5c52c3c35d3478517))
* sweep for documentation out of date ([b8713fb](https://github.com/rubasace/araojs/commit/b8713fb0d727e12e5da60639972352a85f6221d4)), refs [#110](https://github.com/rubasace/araojs/issues/110)
* sweep for documentation out of date (closes [#110](https://github.com/rubasace/araojs/issues/110)) ([fdc851a](https://github.com/rubasace/araojs/commit/fdc851acbe6d5df81a5e8b4e8bf836bf6ba43b82))
* **tables:** a banded table by default, compact and elevated, radius steps and elevation ([c2048f6](https://github.com/rubasace/araojs/commit/c2048f6648accbad74a7f8d5eeb0131577232330))
* **tables:** how to keep the bands --ar-table-stripe gave every table ([bc10cde](https://github.com/rubasace/araojs/commit/bc10cde8cce69099a7a1ce6feae84dad7e5e7f4c))
* **tables:** the table and matrix pictures in meridian, the default theme ([9824b3a](https://github.com/rubasace/araojs/commit/9824b3ad8819585d1b482756536861ca7df173f2))
* the compare picture, its options on Cards ([70fd23b](https://github.com/rubasace/araojs/commit/70fd23b1bca29f2747779c3c13281a11b8af63e4))
* the current API only; full and the footer band; a cover role in the README ([8083ad6](https://github.com/rubasace/araojs/commit/8083ad669a2bca9869e25ad7cfa76109f8c5c4ac))
* the design model, and AGENTS.md ([5057db1](https://github.com/rubasace/araojs/commit/5057db187fc49cbf5b79fc2cee7daa8e8aafa09a))
* the design model, and AGENTS.md ([e39ac9b](https://github.com/rubasace/araojs/commit/e39ac9bd8df5606d809b1d21fadba114473ed819))
* the kicker's example and picture, in meridian ([cbc07a7](https://github.com/rubasace/araojs/commit/cbc07a7698e9e69914bf739eafe2d677d52facc9))
* the naming rule written down; a process's chevrons are chevrons ([6d7fd8f](https://github.com/rubasace/araojs/commit/6d7fd8f70b8dfb2bc0366ced7be566a3d0545e9d))
* the palette, the label tokens, GitHub's callout types, sections that recolour nothing ([9544cd5](https://github.com/rubasace/araojs/commit/9544cd548a053ceaa25981627994c4fc0a37729c))
* the pictures in meridian, the theme a deck that lists none now wears ([dc36cbf](https://github.com/rubasace/araojs/commit/dc36cbf398851bc79e4bafd7831992a1c281e99d))
* the second accent at 4.5:1, a table's head in the accent, themes' own colours ([a5076f0](https://github.com/rubasace/araojs/commit/a5076f033d42cf001d09aec744d0973ab6b13f4d))
* the second accent, the standard palette, a Callout's tone and colour ([e4b3087](https://github.com/rubasace/araojs/commit/e4b30876828a8470594e084b80e056ed3d18f0f0))
* the stat colours and the table head default in full; the skill's modifier warnings and its version need ([307ee10](https://github.com/rubasace/araojs/commit/307ee10846edb1e4514d49f9567a30ea58b476a6))
* the theme example leaves the title to the theme ([bd098ef](https://github.com/rubasace/araojs/commit/bd098efd072d3b5db6b822734126cf48bf464bc7)), refs [#110](https://github.com/rubasace/araojs/issues/110)
* the tint helps the text stand out; its strength is the author's ([9414450](https://github.com/rubasace/araojs/commit/9414450b03a8112d3f3684b6005d6f96ebc53df0))
* **themes:** making a theme, from scratch to checked; the skill's references point to it ([a845c11](https://github.com/rubasace/araojs/commit/a845c11d86c3b19b689aaec2371ffbe1faa2f37d))
* **themes:** no built-in theme is named default; a project's may be ([7e3987f](https://github.com/rubasace/araojs/commit/7e3987f7309ce0ee45d0cac693fe7565d893ea09))
* **themes:** only an alias that should follow a nested context is wrong at the root ([4b10ac2](https://github.com/rubasace/araojs/commit/4b10ac2063e3fa16652af7a15581002dddfbdeb6))
* Timeline, Process, Compare, Quote, Statement and Caption ([ae87d69](https://github.com/rubasace/araojs/commit/ae87d6969073f912340d4561a094d1942d5604ab))
* **utilities:** the timeline example's texts clear of their columns' edge in every theme; layouts' types regenerated ([c15b095](https://github.com/rubasace/araojs/commit/c15b095d8f9aac685e467ce0faad2b0e7a03ab04))
* **utilities:** timelines and processes in the guide, the reference, the tokens and the skill ([c7ba992](https://github.com/rubasace/araojs/commit/c7ba99231d2f9b0f6c914ac60854b7e826059a4d))

## [0.5.0](https://github.com/rubasace/araojs/compare/0.4.0...0.5.0) (2026-11-23)


### ⚠ BREAKING CHANGES

* **agenda:** an Agenda on the opening slides no longer marks the first section current, and one on a slide after section N marks N current, not N+1 (one on a section slide is unchanged). A slide that announced the next part writes Agenda(:current="N+1") or Agenda(current="<its title>").
* the agenda layout is gone. Slide(layout="agenda") with an Agenda becomes a Slide (the default layout) with the same h2 and Agenda. The layout's parameters become --ar-agenda-* tokens, set in a theme or in the slide's style: done-opacity="1" becomes style="--ar-agenda-done-opacity: 1" (likewise size, gap, number-color and each state's color, number-color, opacity and weight), and a theme's --ar-layout-agenda-<thing> becomes --ar-agenda-<thing>. A hand-written ol on an agenda slide becomes ol.agenda.
* **layouts:** overlay's position takes top-left, top, top-right, left, center, right, bottom-left, bottom or bottom-right. A place-content value is now the default, bottom-left, with no warning (vue-tsc rejects it): start end is top-right, start start top-left, end end bottom-right; center keeps its meaning. scrim is a strength from 0 to 1, not a CSS background: a background given there draws no scrim. The default scrim is a radial ramp from the bottom left corner, not a band across the bottom. Migration: the skill's troubleshooting.md.
* Cols, Rows, Grid and Center are removed. Whole-slide columns are Slide(layout="split") or layout="grid"; inside a block, .cols (uneven: style="--ar-cols: 2fr 1fr"), .cols-2/3/4, .stack, .rows, .center, with .top/.middle/.bottom for align and .gap-sm/.gap/.gap-lg for gap. The class .small is .text-sm. Migration: docs/guide/composition.md and the skill's troubleshooting.md.
* **layouts:** split no longer places #left and #right: its two sides are the body's two children (a div each); a lead line under the title is its subtitle (an h3 after the h2). an h1 title on a content slide now looks like an h2 one (the title's look comes from --ar-title-* and the layout, never the tag); a heading right after the title with another tag is a subtitle (.ar-subtitle, muted, smaller), no longer a second .ar-title; --ar-title-gap is the space under the header (em: the slide's text size); a project layout named quote now replaces the library's.
* **layouts:** Slide's named templates are typed per layout. In a type-checked template (vue-tsc, the editor), a template(#name) that is not one of the slide's layout's zones is an error, with strictTemplates or without (Volar checks a component's typed slots always); it used to pass. A project layout declares its zones with `@zone` in its doc block, or styles .ar-zone-<name>; a layout name declared by hand in ProjectLayouts declares them in ProjectLayoutZones. A src/arao-layouts.d.ts written by an earlier araojs has no zones until Vite rewrites it (npm run dev or npm run build).
* **layouts:** SlideLayouts is a type now (every layout name with its parameters: the library's, with the project's over them), no longer an interface to augment. A project's layouts augment ProjectLayouts, each one an object of its parameters ({} for none) instead of true. The generated src/arao-layouts.d.ts is rewritten the next time Vite starts. A hand-written `interface SlideLayouts { wide: true }` becomes `interface ProjectLayouts { wide: {} }`. --ar-layout-cover-title and --ar-layout-section-title are renamed --ar-layout-cover-title-size and --ar-layout-section-title-size. An attribute named as a parameter of the slide's layout no longer reaches its section as an HTML attribute.
* **layouts:** Slide's layout is typed keyof SlideLayouts: a layout bound from a plain string (:layout="s.layout") fails vue-tsc; type the data with the names or cast it.
* **slide:** --ar-pad is replaced by --ar-pad-y and --ar-pad-x.
* **slide:** `.center` on a block now also centres its content vertically (align-content), not only its text; `--ar-image-inset` is now `--ar-layout-image-left-inset` / `--ar-layout-image-right-inset`.
* **slide:** Slide accepts only layout. Migrate:   Slide(bg="x.jpg" bg-opacity="0.4") -> Background(src="x.jpg" opacity="0.4") inside the slide   Slide(bg="#123") / a gradient      -> Slide(style="background: #123")   template(#background)              -> Background with the same content   Slide(title="…")                   -> the slide's first heading names it   Slide(align="center" | "end")      -> Slide.center / Slide.bottom (align="start" is the default)   Slide(:footer="false" | "true")    -> Slide.no-footer / Slide.with-footer   Slide(layout="image-right" ratio="3 2") -> style="--ar-layout-image-right-columns: 3fr 2fr"   layout="two-cols"                  -> Cols or layout="split"   --ar-image-inset                   -> --ar-layout-image-left-inset / --ar-layout-image-right-inset Bodies are top-aligned by default; set --ar-body-align: center in a theme to keep the old look.
* **themes:** a deck without a themes list now offers the five built-in themes too (after default and the project's themes), and t goes through them. A project theme named aurora, carbon, folio, meridian or terminal now replaces the built-in theme of that name (Vite says so). Every build now fetches and ships the built-in themes' fonts (thirteen families, about 2.6 MB in assets/_fonts; a viewer downloads only those of the theme on screen): arao({ builtinThemes: false }), or the list of the ones the decks wear, keeps them out.
* **skill:** node_modules/araojs/AGENTS.md no longer exists; its content is the skill at node_modules/araojs/skills/arao/.
* digits no longer open the jump list; letter shortcuts now also act with Shift or Caps Lock.
* **themes:** a theme imported by hand (main.js, a deck's <style>, .scss) is no longer listable in Deck(:themes); put its folder or its package in arao({ themes }). A bare name in `themes` is a package; a folder at the root is written './themes'.
* Notes no longer takes `step`. Write one Notes per slide and put v-step on what shows from a later step: Notes(step="2") p … becomes p(v-step="2") … inside the slide's Notes.

### Features

* Agenda carries its own look; the agenda layout is gone ([aa1974f](https://github.com/rubasace/araojs/commit/aa1974f16e100c7c052b3decbb8733c03f073080))
* **agenda:** current="false" keeps the parts given marked and highlights none ([7ed5277](https://github.com/rubasace/araojs/commit/7ed527793da91973357cafebc4005b3418a29845))
* **agenda:** current="false" keeps the parts given marked and highlights none ([e32d1c8](https://github.com/rubasace/araojs/commit/e32d1c87828f1fb20cf288d1b7d4b229381ee14e))
* **agenda:** the current section is the one the talk is in; highlight and current props ([0e53bdf](https://github.com/rubasace/araojs/commit/0e53bdf18f1d4a3a901fc7f5cc04dea8a54078b9))
* configurable shortcuts, invisible jump by slide number, first()/last() ([e1e087c](https://github.com/rubasace/araojs/commit/e1e087c67450a90a6966fe0d3a8d12973ce40b9e))
* **fit:** Slide.fit and the scales shrink everything in the body, the Agenda included ([6114c9f](https://github.com/rubasace/araojs/commit/6114c9f351a19de09ac66c485dfe2678fbc06f21))
* **fit:** Slide.fit and the scales shrink everything in the body, the Agenda included ([e940e02](https://github.com/rubasace/araojs/commit/e940e027310322b88a583761b649d728cbb36303))
* **fonts:** fetch the web fonts themes name, with fontless ([f3f93db](https://github.com/rubasace/araojs/commit/f3f93dbe7e58c673486453f1b9c4488c0afc74bc))
* **fonts:** fetch the web fonts themes name, with fontless ([466ac95](https://github.com/rubasace/araojs/commit/466ac95195a63282b61d34108fe6b75e58cc558c))
* **layouts:** a layout's colours and sizes come from the design tokens ([101fa10](https://github.com/rubasace/araojs/commit/101fa102966b7f03e9b138fa3f72041b2bb4e721))
* **layouts:** a layout's colours and sizes come from the design tokens ([ed01ebe](https://github.com/rubasace/araojs/commit/ed01ebeef903eab24408e6439aad41f543cb96db))
* **layouts:** a layout's tokens are Slide's attributes, typed per layout ([dcef8ef](https://github.com/rubasace/araojs/commit/dcef8ef38ee504570dea4ace52463864cdde4e56))
* **layouts:** every layout documents itself, and arao layouts lists them ([92dd188](https://github.com/rubasace/araojs/commit/92dd1885fe52aa3c6f5ed78f8a253b47c4eca78d))
* **layouts:** grid blocks step down at 9, 11, 12 and 16 so crowded grids fit ([c7a5feb](https://github.com/rubasace/araojs/commit/c7a5febb1376aa811ea5617ffd7e9ff1b3b951b1))
* **layouts:** grid, quote, statement, overlay, caption and agenda; split rewritten; one title look ([8c43162](https://github.com/rubasace/araojs/commit/8c431628833dee9ff4ef8ab87ee27772f36337b6))
* **layouts:** overlay positions by name, with a scrim that follows them ([64c939c](https://github.com/rubasace/araojs/commit/64c939cd9b64a77c4f5c9a3eb8791863b2afe9eb))
* **layouts:** review of the layout values check; a table of cases, npm test ([2007ed1](https://github.com/rubasace/araojs/commit/2007ed127ba932e28283c3cd81064160efbc53aa))
* **layouts:** type Slide's layout with the layouts there are, the project's included ([8260fc9](https://github.com/rubasace/araojs/commit/8260fc95f51a69e44bdff3a78880c8868eb5e1d3))
* **layouts:** type Slide's layout with the layouts there are, the project's included ([1fb2d18](https://github.com/rubasace/araojs/commit/1fb2d18d08e4884b3e124044e2a69a9875247af1))
* Notes draw themselves where notes are shown; their steps are v-steps ([57d42cc](https://github.com/rubasace/araojs/commit/57d42cc09fd69fb2632b556e8651673bd64e49cc))
* overflow warnings in dev and in the export, Slide.fit and the scale classes ([5be08ec](https://github.com/rubasace/araojs/commit/5be08ec2d5578f58e935a0ec595f7ef03761339b))
* overflow warnings, Slide.fit, scale classes and a grid that fits crowded slides ([d311a34](https://github.com/rubasace/araojs/commit/d311a346c34268b6e9ed9630fee02a7830997d5d))
* **skill:** an Arao skill for coding agents replaces AGENTS.md ([8ed6c4e](https://github.com/rubasace/araojs/commit/8ed6c4e610ceb30b3dcf1bc9539a6474a874a759))
* **slide:** layouts are CSS files, Background is a component, Slide keeps only layout ([1ac68eb](https://github.com/rubasace/araojs/commit/1ac68eb997ecc8cd28d83ed66cb507e09ea168b2))
* **themes:** Gelasio as the default font; docs: overriding tokens ([e48eb66](https://github.com/rubasace/araojs/commit/e48eb66cd144a5d533ab625975513b71ef9769a9))
* **themes:** the default theme's text font is Gelasio, fetched by the build ([69ccbeb](https://github.com/rubasace/araojs/commit/69ccbeb4049b4f647aed3ba9a2f75c5cc9f6c1d1))
* **themes:** the library ships its themes: default and five curated ones ([5cafa63](https://github.com/rubasace/araojs/commit/5cafa63848032f799cd55776af66bd4861c244c8))
* **themes:** themes come only from declared sources, folders or packages ([341be3b](https://github.com/rubasace/araojs/commit/341be3b722794691fd79f932ce95e53c1a14e10b))
* **tokens:** --ar-code-hl-bg, the code highlight's background ([07ad318](https://github.com/rubasace/araojs/commit/07ad318f28ffad4f80a908edac32e1df37a8a765))
* **tokens:** --ar-font-heading, the headings' own font ([3062107](https://github.com/rubasace/araojs/commit/30621072b9b6c50072f30882aa4d76f5590c9810))
* UI strings in the browser's language, English by default ([a956117](https://github.com/rubasace/araojs/commit/a956117d6f9d34e5586b56747cedde2d992cf9eb))
* UI strings in the browser's language, English by default ([79ca648](https://github.com/rubasace/araojs/commit/79ca648b4033289e5c5139b40df8f9e265d0559b)), closes [#36](https://github.com/rubasace/araojs/issues/36)
* utility classes replace Cols, Rows, Grid and Center ([066df26](https://github.com/rubasace/araojs/commit/066df26ab921496372e256dda927321a8946cd05))


### Bug Fixes

* **agenda:** an Agenda on a section takes its text colour; review of [#81](https://github.com/rubasace/araojs/issues/81) ([8aac4f9](https://github.com/rubasace/araojs/commit/8aac4f9e91aeeba993a353102b90c313c9dd9d2c))
* **classes:** top, middle, bottom and center fill the height they place in ([5e54f0f](https://github.com/rubasace/araojs/commit/5e54f0f1fc1960c2df72be026acd0165138a38e9))
* **classes:** top, middle, bottom and center fill the height they place in ([634b4ec](https://github.com/rubasace/araojs/commit/634b4ecab241126a9d936b213c3c651b0269e841))
* **fit:** review of [#84](https://github.com/rubasace/araojs/issues/84): the Agenda's size from the slide, nested scales, em at the slide ([b235add](https://github.com/rubasace/araojs/commit/b235add2e4a6c75a65eb10315cd795a54ded52ed))
* **fonts:** published types free of fontless's dependencies ([9e91771](https://github.com/rubasace/araojs/commit/9e91771cc9c94b3bbdbfc2ae51d8551d2b5ea3cd))
* **fonts:** weights 400-700, system fonts left alone, honest limits ([8b84421](https://github.com/rubasace/araojs/commit/8b84421097d20ac3afdb024daf2b8d49550ff508))
* **layouts:** a grid block's heading never smaller than a text-size given ([2f1728f](https://github.com/rubasace/araojs/commit/2f1728fa2a6b07b3e83231e02d34b6b8896e2fac))
* **layouts:** check generated types in CI, read tokens from CSS code only ([a423177](https://github.com/rubasace/araojs/commit/a42317764bcca88eeb133b4c6149d71234a9b4d6))
* **layouts:** never overwrite a declaration file of the project's own ([aba8b0b](https://github.com/rubasace/araojs/commit/aba8b0b6f02826572434320c8e15ec1f0409775c))
* **layouts:** review of overlay's positions: stricter values, a dev warning, alignment ([6925896](https://github.com/rubasace/araojs/commit/69258969bd26e68658b403bcd9921ae228da2e16))
* **layouts:** review of the new layouts: quote mark, agenda contrast, grid rows and depth ([ded648e](https://github.com/rubasace/araojs/commit/ded648ea60f57e6e8c9dd1dbd07b8d675cbb6cda))
* **layouts:** zones a theme places, layouts chosen from data, doc block edges ([bb7c68a](https://github.com/rubasace/araojs/commit/bb7c68a6ca637b84518647c1bc470b30bbf22230))
* review of the utility classes: text columns, Center's fill, the classes' JSON, check-deck, build --watch ([2894e21](https://github.com/rubasace/araojs/commit/2894e21109db2dc20c50143891b141d0b0d6f231))
* **section:** muted text legible on a section, its text colour dimmed ([8b01969](https://github.com/rubasace/araojs/commit/8b019691b5c24d0b64b9cc91f4de31827d55e790))
* **shortcuts:** check the project's file when Vite starts; review fixes ([c477351](https://github.com/rubasace/araojs/commit/c4773516611b0f0b0213fc7e8bd9ca4aa46d72d5))
* **skill:** check-deck waits for what a slide is loading before moving on ([d3108a9](https://github.com/rubasace/araojs/commit/d3108a9b8c6e19d7f4c0e482fc9041f9abf40c20))
* **skill:** review fixes; quirks-mode warning; font fetch failures non-fatal ([8863f7c](https://github.com/rubasace/araojs/commit/8863f7ce43a05642db034958b35aa5e85fbbb0c4))
* Slide.fit only shrinks what shrinking fixes, and the fix follows the side ([9d98f1e](https://github.com/rubasace/araojs/commit/9d98f1e92a3e19671469bf1915086e32f4567a75))
* **slide:** Background steps and print blur, footer room, section centring ([4ed1389](https://github.com/rubasace/araojs/commit/4ed1389b713856635f1bf95d18acf36106e68cab))
* **slide:** the safe margin is two tokens, and the footer's room is pure CSS ([a5a33c6](https://github.com/rubasace/araojs/commit/a5a33c6c4be699e34a00eed16367cc9bf34d8aa0))
* **snippet:** the window's name stays centred and clear of its lights ([ce7d4f3](https://github.com/rubasace/araojs/commit/ce7d4f378f0ff054759b7512a5263df487b66251))
* **snippet:** the window's original shadow back, never cut in a column or a side ([4146f9e](https://github.com/rubasace/araojs/commit/4146f9eff74161f77eae9f41433ee13dfac7dc02))
* **snippet:** the window's original shadow back, never cut in a column or a side ([2e04594](https://github.com/rubasace/araojs/commit/2e04594ae0adc92a7884fd7ff988dff6936d9f32))
* **snippet:** the window's shadow is no longer cut in a column, and is tighter ([b07449b](https://github.com/rubasace/araojs/commit/b07449b5b29a38565290abb01a132b96a866243e))
* **snippet:** the window's shadow is no longer cut in a column, and is tighter ([8ffe62a](https://github.com/rubasace/araojs/commit/8ffe62ad19b654e080d7fc324c136736673a7adc))
* **themes:** real paths for linked packages, dedupe sources, stricter package rules ([46db987](https://github.com/rubasace/araojs/commit/46db9874249cd2a47ff9d02c385086c3d3342620))
* **types:** named arao export, public-only vite types, per-export type checks, unresolvable-import guard ([241a67c](https://github.com/rubasace/araojs/commit/241a67ccc307a58b980eb1a6d9c2cf9f3bbd5238))
* **types:** one self-contained declaration file per entry, typed global components, CI on the Node floors ([3c632a5](https://github.com/rubasace/araojs/commit/3c632a515e53efa9d65eabfd212b1c296eef38f8))
* **types:** self-contained declarations, typed global components, CI on the Node floors ([ec8500f](https://github.com/rubasace/araojs/commit/ec8500f5c1e7f29dfce44567c56510e0eba93666))


### Refactoring

* **controls:** useAutoHide replaces useMouseIdle ([4e5dd2b](https://github.com/rubasace/araojs/commit/4e5dd2b38bd174a1f7cd88a07cfb73763a0ff3a1))
* **controls:** useAutoHide replaces useMouseIdle ([4b328ca](https://github.com/rubasace/araojs/commit/4b328ca0d031127fd9b68b15ee53d50d5fe27be1))
* **layout:** CSS does the layout, helpers next to their components ([aafb4b6](https://github.com/rubasace/araojs/commit/aafb4b66e0a15ca1c396d82616015d5b8cbc04a0))
* **layout:** CSS does the layout, helpers next to their components ([ab0a500](https://github.com/rubasace/araojs/commit/ab0a500acba7024bbcba6dcc2877f15dfe61f75f))
* **shortcuts:** the deck's keys and touch in one place, turned on by Deck ([c6cd611](https://github.com/rubasace/araojs/commit/c6cd6110a2e7179bcb62fe797c25995807929afa))
* **shortcuts:** the deck's keys and touch in one place, turned on by Deck ([eb91262](https://github.com/rubasace/araojs/commit/eb91262638f119a36a50d12ae3aab912a88c1b51))
* the controls own their lists and the keys, the theme gets its own state ([9e34d6b](https://github.com/rubasace/araojs/commit/9e34d6be2f2794bfb2db88b1c7b6bafbc96bfee4))
* the controls own their lists and the keys, the theme gets its own state ([923400b](https://github.com/rubasace/araojs/commit/923400b721065365314a9fea266648a9f82ce1a5))
* the library in strict TypeScript ([2656a92](https://github.com/rubasace/araojs/commit/2656a9266d1ae573ec9049257de2eda25f8b2246))
* the library in strict TypeScript ([d8abbd1](https://github.com/rubasace/araojs/commit/d8abbd155cedf01ae0d702ee832887c598b3052f))
* **timer:** fold core/timer.js into state/timer.js ([3bd61cf](https://github.com/rubasace/araojs/commit/3bd61cf65ffe151c934f60327674b416647f1286))
* **timer:** fold core/timer.js into state/timer.js ([6af6fa2](https://github.com/rubasace/araojs/commit/6af6fa28f0698f188ae00ec5c5a5938204bf2aa6))
* **timer:** the talk's timer and its length get their own state ([336745e](https://github.com/rubasace/araojs/commit/336745e67e812953d63876d27160878afb4ca678))
* **timer:** the talk's timer and its length get their own state ([14c773f](https://github.com/rubasace/araojs/commit/14c773f12ea321994a6061bcb0d43663f4051188))
* views hold only screens, engine components go to components/internal ([d6c3da2](https://github.com/rubasace/araojs/commit/d6c3da2d7ee0139f67964bec5bfdf26774735d68))
* views hold only screens, engine components go to components/internal ([5383502](https://github.com/rubasace/araojs/commit/5383502ca84a758be263fe46cd323dd4142541d7))


### Documentation

* add the README's hero animation and the script that makes it ([a5d4db1](https://github.com/rubasace/araojs/commit/a5d4db145727eb3e1ffe335eeb92780340458e6d)), closes [#27](https://github.com/rubasace/araojs/issues/27)
* **agenda:** current by title, first match wins; highlight off ignores current ([e381726](https://github.com/rubasace/araojs/commit/e381726a633d64fabf7913010f51aa6a61ab0ae1))
* build a docs site from docs/ with VitePress ([bbf847f](https://github.com/rubasace/araojs/commit/bbf847f1c91e38efb266115a179586dd0c00f003)), closes [#27](https://github.com/rubasace/araojs/issues/27)
* coloured badge logos, feature pictures that fit ([21d3ef9](https://github.com/rubasace/araojs/commit/21d3ef985632be481415198fba8f25bd799b6b82))
* draw the docs' pictures from example decks ([67bd18f](https://github.com/rubasace/araojs/commit/67bd18f8566258cd24d6de1ac143dc0852240bb6)), closes [#27](https://github.com/rubasace/araojs/issues/27)
* **examples:** brand-coloured logos, two more themes and a small project of talks ([c41a5f9](https://github.com/rubasace/araojs/commit/c41a5f92dd45a973c60f12e0f2b56f99ee51e71c))
* feature GIFs in one light theme, roomier presenter view ([3c887d1](https://github.com/rubasace/araojs/commit/3c887d1732e443e564aab7bb4fb5e3fdbc023eb8))
* feature GIFs in the default theme, roomier presenter view ([6b25e48](https://github.com/rubasace/araojs/commit/6b25e489dcd30cbdce13ed1b8e4dd5be90297282))
* Getting started gains a coding-agent section; README's first steps are Getting started ([9d2ac5a](https://github.com/rubasace/araojs/commit/9d2ac5a328f5e9e00ee391e194ab88107475bcc6))
* Getting started with a coding-agent section ([613abba](https://github.com/rubasace/araojs/commit/613abbabe1c04ae05ac9806389ebe19879825c5e))
* hero GIF without steps ([6ac43b3](https://github.com/rubasace/araojs/commit/6ac43b389be72b2c82cbdc4fabc6a8a3d6ef6097))
* hero GIF without steps: the slide appears as it is typed ([478454f](https://github.com/rubasace/araojs/commit/478454fb1f4dd6f4f9d337ab8aa447cda834d191))
* new logo in the README header ([ac5ea04](https://github.com/rubasace/araojs/commit/ac5ea04ef653bbb22d42ae83d71741718889bf14))
* new logo: the guillemot alone, in the README header ([1e1ed2a](https://github.com/rubasace/araojs/commit/1e1ed2ab91c7ba55f45b1f4a1abd58b4c39ebbf5))
* override a token in every theme, in one, or inside a layout ([348edfe](https://github.com/rubasace/araojs/commit/348edfee8c30f9788e92e6239f99beac13dc7452))
* pictures of the new layouts, and the hero typed in the grid layout ([8443499](https://github.com/rubasace/araojs/commit/844349999cf992627a669f725a3dfa0728d7b0fd))
* README badges with coloured logos; feature pictures sized to fit GitHub's column ([def2269](https://github.com/rubasace/araojs/commit/def22698bd3d5a6342cbcdf697e4d622ac3f211f))
* README decks and agents features ([4c5e87b](https://github.com/rubasace/araojs/commit/4c5e87b4acd497345072b7055598502a12cd565b))
* README features, each with its own picture or GIF ([b7572e0](https://github.com/rubasace/araojs/commit/b7572e0e7744c5aec2d040a4953961c58457dec8))
* README features, each with its own picture or GIF ([8eccc86](https://github.com/rubasace/araojs/commit/8eccc8685c76701ac10d3356ff4990308ae7ad27))
* README keyboard feature: jump by number, search with g ([2dfd6f7](https://github.com/rubasace/araojs/commit/2dfd6f7dca049dc8c4a1042f40f3a9c12fd984b2))
* README keyboard: jump by number, search with g ([5d83c5c](https://github.com/rubasace/araojs/commit/5d83c5c78e77f135dbb24587501fde9a486dfb4d))
* README pictures in English, calmer colours ([0babee2](https://github.com/rubasace/araojs/commit/0babee2b8620f8f211ef7a4bb6718234d53d00f2))
* README pictures in English, calmer colours ([64c984e](https://github.com/rubasace/araojs/commit/64c984e386f53c6a5cbbcd0952972e5725ae5444)), closes [#27](https://github.com/rubasace/araojs/issues/27)
* README sells several talks in one project, and the agent row gets its picture ([607a240](https://github.com/rubasace/araojs/commit/607a24010242189e8071c31c39fec6809c08c6e9))
* README: why first, a cover to start, a features gallery, the stepped GIF back ([4c9df1d](https://github.com/rubasace/araojs/commit/4c9df1d71756891f3e2f1ffc1e0e4f7cb6a8cadb))
* README: why first, cover pair, features gallery, stepped GIF ([d0bf1c2](https://github.com/rubasace/araojs/commit/d0bf1c2581e7395ef51cfb4f4d2b1520090689da))
* restructure docs, slim visual README, docs site ([c84daea](https://github.com/rubasace/araojs/commit/c84daeaebb8b7211dea055b36f702cd4be0f0d97))
* review of Gelasio and token overrides: offline CI, swatches; smoke checks every Gelasio face ([5f044dd](https://github.com/rubasace/araojs/commit/5f044dd3e0be8944e1b74c2eeab71b68f54a109c))
* simpler hero GIF ([53e7ea5](https://github.com/rubasace/araojs/commit/53e7ea5ebba73c2299aa70f431f21b85ada43aac))
* simpler hero GIF: typing and the live slide, default theme ([321fcc3](https://github.com/rubasace/araojs/commit/321fcc3ee5ce34e8c090630430cc7d5ce27b3a8c))
* **slide:** wrap the centred-body comment ([c70247f](https://github.com/rubasace/araojs/commit/c70247f49d609cc910fdb0415cb9e8e6ad4d7ad5))
* slim, visual README ([426c309](https://github.com/rubasace/araojs/commit/426c309a462827c8388406082c3ef994c62f9c30)), closes [#27](https://github.com/rubasace/araojs/issues/27)
* split the reference into a tutorial, guides and reference pages ([ca03c6e](https://github.com/rubasace/araojs/commit/ca03c6e0751e37c8c0872aabd1f84fd22b52a766)), closes [#27](https://github.com/rubasace/araojs/issues/27)

## [0.4.0](https://github.com/rubasace/araojs/compare/0.3.0...0.4.0) (2026-11-13)


### ⚠ BREAKING CHANGES

* **themes:** araojs/themes/vigojug.css (and the ./themes/* export) no longer exists. A project whose decks list 'vigojug' copies that file into its src/themes; any other theme file of the project goes in src/themes too (or the themes option points at its folder), and the imports of theme CSS in src/main.js can go. A deck's themes list may only name 'default' and the themes found there: any other name is skipped with a warning (it used to be applied, unstyled).
* **tokens:** the default theme looks like vigojug (it was dark, Inter, an orange accent and a dark code window), and so does any theme where it leaves a token unset; araojs/themes/default.css no longer exists: drop its import. A theme that relied on the former defaults sets them itself: --ar-letterbox: #000, --ar-text-base: 40px, --ar-pad: 96px 120px, --ar-code-theme: material-theme-darker, --ar-code-size: 44px, --ar-code-bg: #2b2b2b, --ar-code-bar: #383a40, --ar-code-fg: #eeffff, --ar-code-muted: #8a8f98, --ar-code-title: rgba(255, 255, 255, .92), --ar-code-radius: 22px (and, where it did not set them, the former default theme's --ar-bg: #0f1115, --ar-fg: #e8e8ea, --ar-muted: #9aa0a6, --ar-accent: #ff6a3d, --ar-accent-fg: #0f1115, --ar-font-sans: "Inter", system-ui, sans-serif, --ar-font-mono: "JetBrains Mono", ui-monospace, monospace, --ar-title: 88px, --ar-radius: 16px).
* **tokens:** the undocumented --c-* and --p-* custom properties of the controls and the presenter view are gone; set the --ar-controls-* and --ar-presenter-* tokens instead.
* **selector:** createDeckApp({ deck }) and the createDeckApp('name') shorthand are removed (an unknown option now warns and is ignored): link to /<name> instead. Deck URLs are paths (/<name>, /<name>?presenter, /<name>?export); ?deck=<name> is still accepted and redirected. Whatever serves a build must answer a deck's path with index.html: the build's 404.html covers GitHub Pages and similar hosts.
* **export:** arao export without --deck exports every deck instead of the first by name; ?export and arao export print one page per step instead of one per slide (use ?export&per-slide / --per-slide for the old output); default file names drop the -steps suffix and mark per-slide exports with -slides (exports/<deck>[-<theme>][-slides][-notes].pdf).
* the package is now araojs (was phoenyxjs): import from 'araojs', 'araojs/vite', 'araojs/themes/*.css' and 'araojs/style.css' (dist/arao.css). The Vite plugin is arao() (default export of araojs/vite; the named export phoenyx is now arao) and registers as 'arao'. The CLI is arao (arao export). Virtual modules virtual:phoenyx/* are virtual:arao/*. CSS classes ph-* are ar-*, theme tokens --ph-* are --ar-*, data attributes data-ph-* are data-ar-*. Console messages use the [arao] prefix, the export ready flag is window.__araoReady, and the environment variables are ARAO_PUBLIC_HOST and ARAO_CHROMIUM (were PHOENYX_*). The presenter window name, the sync channel and sessionStorage keys use arao.

### Features

* deck selector when a project has several decks ([adbdc3a](https://github.com/rubasace/araojs/commit/adbdc3a136b037922f994f57f181ea3cd790c98c))
* deck selector when a project has several decks ([a0bcecb](https://github.com/rubasace/araojs/commit/a0bcecb58afc27271bfb72db4992f1805dcce8c9)), closes [#25](https://github.com/rubasace/araojs/issues/25)
* **export:** export every deck and one page per step by default ([0302020](https://github.com/rubasace/araojs/commit/0302020cb3aad23ab0252140c72f4f195abfcc59))
* **presenter:** edit the talk's duration live ([f633c28](https://github.com/rubasace/araojs/commit/f633c2848808af80fbb09c2dba7c17c932fd2cde))
* **presenter:** edit the talk's duration live ([edc53a4](https://github.com/rubasace/araojs/commit/edc53a4dcbc7744e2700ee1c1c3937b170a183a7)), closes [#24](https://github.com/rubasace/araojs/issues/24)
* **selector:** decks as paths and a grid with cover previews ([e839937](https://github.com/rubasace/araojs/commit/e839937f8a6ac1026a9d74bbb4840d223b783828))
* **themes:** the project's themes are discovered in src/themes, and vigojug leaves the package ([af0828f](https://github.com/rubasace/araojs/commit/af0828f5e96aecf1ab5606d88938720109fe6a0f))


### Bug Fixes

* **deck:** a frozen, read-only useDeck(); setTheme only of the deck's themes; an inert preview ([d879ca6](https://github.com/rubasace/araojs/commit/d879ca62724f3b3598b90faa31c671a726e1252c))
* **deck:** fullscreen as on main: any element counts, f leaves it, standard API ([a81bbab](https://github.com/rubasace/araojs/commit/a81bbabd54ca1ede3041dd011b546b3cd24eaa7c))
* **export:** a --url ending in a deck's name warns and goes on; the selector's checks can fail ([7bd5624](https://github.com/rubasace/araojs/commit/7bd5624241f3912ce1c0576582ecee15a14cf0a0))
* **export:** one owner for the deck list, no output collisions, per-deck failures ([4731c56](https://github.com/rubasace/araojs/commit/4731c568bd43f556aae35be99a9e121e643972c3))
* **presenter:** duration editor keys, focus, stale values and bounds ([c49e134](https://github.com/rubasace/araojs/commit/c49e1348085332bfe9ad30095379bce357f47e4b))
* **selector:** createDeckApp options, query forwarding, sorting and lang ([553d7aa](https://github.com/rubasace/araojs/commit/553d7aaf2b76c04ecff87841b51ded8627db72fa))
* **selector:** one deck per export, / and /&lt;name&gt; in step, stable card titles ([ccb628d](https://github.com/rubasace/araojs/commit/ccb628d12e6e7d5d624f4d0ff628af6b3060fd03))
* **themes:** a listed theme whose rule a loaded stylesheet declares is worn, and exported ([646c3c3](https://github.com/rubasace/araojs/commit/646c3c3bb4090534db2c5a09dbdb2c8e4a6e770b))
* **themes:** theme names skip :not(), read CSS escapes and keep white space out; local [@import](https://github.com/import) partials are followed ([a83b739](https://github.com/rubasace/araojs/commit/a83b73953431c0eddb3b4c29b72887a9809ee176))
* **tokens:** :root overrides reach the docked controls' accent, default's swatch and the presenter shadow ([483747a](https://github.com/rubasace/araojs/commit/483747a3e1175f9426a8cc2fe684c1f5c9ca790c))
* **touch:** read swipes from pointer events again, so a pen swipes as on main ([22b6ee1](https://github.com/rubasace/araojs/commit/22b6ee1c2a0858ac4033f1dca05e3a1739e596af))
* **vite:** prebundle @vueuse/core with the engine's other npm imports ([6201046](https://github.com/rubasace/araojs/commit/6201046206945a99c5e6150e65b8fcd03225a221))


### Refactoring

* **components:** Cols, Rows, Grid and Center as SFCs; their props' parsers in core/layout.js ([6b9300d](https://github.com/rubasace/araojs/commit/6b9300d31ddc9f62767e746b573cdde66fc62307))
* composables on VueUse (useEventListener, useFullscreen, onKeyStroke, useSwipe) ([da1aee1](https://github.com/rubasace/araojs/commit/da1aee162f417a4079ee1a3da1666df6838ce7b6))
* **css:** every component carries its own CSS; styles/ keeps tokens.css and base.css ([7c9459c](https://github.com/rubasace/araojs/commit/7c9459c31b60530368f530aa74d0fe72ca1d74e4))
* **css:** the token defaults gathered in tokens.css ([d2c6ea0](https://github.com/rubasace/araojs/commit/d2c6ea0c2f340f45c9f687e68e19faa149a342d2))
* **deck:** a per-Deck context for its controls and presenter view ([ae6420f](https://github.com/rubasace/araojs/commit/ae6420f2210c89f1014e07a06d6131c4d4d4ce18))
* **deck:** split Deck.vue into composables ([695eafe](https://github.com/rubasace/araojs/commit/695eafeb46162f5db01611ab4ddb55740ac3aacb))
* folders by role, composables and a per-Deck context ([5f09b22](https://github.com/rubasace/araojs/commit/5f09b22a4ba2dc4401cac83b1292dd0e33509a89))
* folders by role, one barrel ([e86eda9](https://github.com/rubasace/araojs/commit/e86eda9d79c87b560470c6fe695b648faa5dd453))
* layout components as SFCs, CSS with each component ([c175112](https://github.com/rubasace/araojs/commit/c175112170bad9ead4c06380c66e8171115133ef))
* rename Phoenyx to Arao (package araojs) ([63825ca](https://github.com/rubasace/araojs/commit/63825caed30d208959d584f5ab4836ca6986474d))
* **selector:** its CSS as [#33](https://github.com/rubasace/araojs/issues/33) writes a component's: one ar- class a rule, states in :where(), a private palette ([4e69316](https://github.com/rubasace/araojs/commit/4e693162afeb960354016c20b5791ba823d1fb8a))
* state, views and composables (agreed architecture) ([0c72343](https://github.com/rubasace/araojs/commit/0c723432c9452176dacfbad39d0a387085a351fc))
* state, views and parts for the deck (createDeck, createStage, createSlide) ([66b9b36](https://github.com/rubasace/araojs/commit/66b9b3662ff299f346edf4094c7358f09424bf50))
* **tokens:** every value the engine draws with is a token, declared once in tokens.css ([95f2d9e](https://github.com/rubasace/araojs/commit/95f2d9eea1a5025ddd836fb62c9c40919c4107d7))
* **tokens:** the deck selector's palette and type are tokens ([b19e4c7](https://github.com/rubasace/araojs/commit/b19e4c7ff9f07a3c78dfaeb96729b9927ea54ee2))
* **tokens:** the defaults take the vigojug look, and default is a theme without a file ([90b6a97](https://github.com/rubasace/araojs/commit/90b6a97c045e912020c8605f37ea962ec389fac9))


### Documentation

* Apache-2.0 license and a rewritten README ([b70332c](https://github.com/rubasace/araojs/commit/b70332c1c6b1e0964f8c2218816a20c8df916daa))
* architecture.md, useDeck's new fields and the new file paths ([7ac753c](https://github.com/rubasace/araojs/commit/7ac753caac705372e9637cbb56245502c5bb47f2))
* DeckSelector in views/, in architecture.md and the README's layout ([391ebbe](https://github.com/rubasace/araojs/commit/391ebbeb09c5cc827988345b543be3460374a6e6))
* license under Apache-2.0 ([d961c8c](https://github.com/rubasace/araojs/commit/d961c8c503eee8ecf9baed6e8b5611e1a1aa3042))
* **readme:** header, badges and a rewritten README ([fc310db](https://github.com/rubasace/araojs/commit/fc310db6164613d4c893699f301d0e91240fce6b))
* smoke test, releasing and one-time owner setup ([22d04f9](https://github.com/rubasace/araojs/commit/22d04f9ea96ae316d456c372d32558cb6c93d546))
* the CSS with each component, in architecture.md, the README and the reference ([a642a5d](https://github.com/rubasace/araojs/commit/a642a5d5623252febb3d23e160dd3625ec4aa3fe))
* themes as the defaults plus the project's src/themes, and every token with its default ([c3ae10e](https://github.com/rubasace/araojs/commit/c3ae10eb1245fc1effd0a872a1d2ee1066102bf9))
* trusted publisher for araojs with release-please.yml ([022befe](https://github.com/rubasace/araojs/commit/022befef13fd11fe06043f0ae8fd08f7d94de881))
* where themes can come from, theme-name rules, and the theme styles guard ([8de6ebb](https://github.com/rubasace/araojs/commit/8de6ebb2018f55a43aaf65404ff9c4065f003b90))
