# Code

`Snippet` draws a code window: a [`Frame`](../reference/components.md#frame)'s window (a bar with
three lights and the file's name), [Shiki](https://shiki.style/) colours, line numbers, and line
and word highlights per step. Files are named from the snippets folder (`src/snippets`), never
imported. Every prop: [Snippet](../reference/components.md#snippet).

<!-- example:snippet -->

```vue
<template lang="pug">
Deck
  Slide
    h2 A debug filter
    Snippet(file="DebugFilter.java" :highlights='{ "1": 2, "6-8:isDebug+++MDC.put": 3 }')
</template>
```

<!-- /example -->

| Step 2 | Step 3 |
|---|---|
| ![The snippet example at step 2](../assets/shots/snippet-2.png) | ![The snippet example at step 3](../assets/shots/snippet.png) |

**Frame and size.** The window is a `Frame`'s, sized as every window is: the slide's shape
(`--ar-frame-aspect`, 16/9, its bar included), as large as fits in the space it gets, up to
`--ar-frame-width` (1520 px): on a slide with a title that is about 1396 x 785, the same on every
full-slide snippet. In a column it keeps the shape, smaller, and its bar shrinks with it in a
window narrower than 1380 px (down to `--ar-frame-chrome-min`, .7). Code sits top-left like an
editor; `fit` makes the window hug the code instead. The font is the theme's standard
`--ar-code-size` on every slide (a snippet's `size` sets its own); a snippet that would not fit at
that size shrinks to fit, never grows, and never below `--ar-frame-min-scale` (.6) of it, as
`Slide(fit)` stops at 60%. Longer code is cut at the window's edge, and the layout lint says so,
in development, in `check-deck` and at the end of `arao export` (`--strict-layout` fails on it):

```
[arao] layout: deck "mytalk", slide 6 "The config": a Snippet in the body clips its content: 140px at the bottom cut off, even shrunk to 60%, its least (--ar-frame-min-scale: 0.6) (put less in it, or give it more room: a larger block, or fit on a window or a Snippet; or lower --ar-frame-min-scale). Fix the slide (shorter text, more room, a smaller size), or, if it is meant, mark it data-ar-wrap-ok.
```

Show fewer lines (two snippets, or the lines that matter), give it more room (a wider column, the
whole body), lower its `size` (its floor is a share of it), or, for a deck that would rather
shrink further, lower `--ar-frame-min-scale` (`0`: no floor).

**Its look.** The code's own colours are `--ar-code-*` (the Shiki theme, the background, the line
numbers, the highlight); the window's (its bar, its lights, its corners, its shadow) are the
frames' tokens, `--ar-frame-*`, shared with every `Frame`
([Theme tokens: Code](../reference/theme-tokens.md#code-snippet),
[Frames](../reference/theme-tokens.md#frames)). The highlight's colour is the theme's highlight
colour (`--ar-highlight-color`, the accent by default) unless the theme sets
`--ar-code-hl-color`. A command and its output read best in a terminal `Frame` beside the code: it
takes the code's background, colours and size
(`Frame(kind="terminal" name="zsh"): pre npm run export`).

**Highlights.** Keys are a line spec, optionally followed by `:` and words separated by `+++`;
values are the step at which the rule applies.
- Lines: `"4"`, `"4-7"`, `"1,10-14"` (1-based).
- Words: `"2:implements Filter"`, `"8-10:isDebug+++MDC.put"`: on those lines only those words (every
  occurrence) are highlighted, the rest of the line is dimmed. A word matches whole, at ASCII word
  boundaries (JavaScript's `\b`: a word character is A–Z, a–z, 0–9 or `_`): `Filter` does not
  light up the end of `LoggingFilter`, but it does light up in `éFilter`, as `é` is no word
  character. A side of the word that is punctuation, as in `MDC.put(`, matches as written. Each
  word is looked for on its own, so two may overlap: `"1:foo+++foo.bar"` lights all of `foo.bar`.
- At step `n`, the rules whose value is `n` highlight their lines/words and every other line is
  dimmed. Rules are **not cumulative**: each step shows only its own rules. A step with no rule
  shows the code plain.
- Step 1 always shows the code plain: a rule with value `1` never shows. Start at 2.
- The largest value counts as a step of the slide (`requireSteps`).

Gotchas: a missing file warns and shows `// missing snippet: <file>`. In development, a word rule
that would light nothing somewhere warns once (`[arao] Snippet "<file>" highlights "<key>": …`): a
line of it with none of its words (shown, that line is dimmed whole, its number lit), or a word on
none of its lines. The warning names the line, the words and what the line holds; most often the
line numbers are off, or the word is not written as in the code.

```pug
Slide
  h2 A debug filter
  Snippet(file="DebugFilter.java" :highlights='{ "1": 2, "6-8:isDebug+++MDC.put": 3 }')

Slide
  h2 Inline code
  //- fit: the window hugs its code, centred in the space the snippet fills
  Snippet(code="npm run export -- --deck demo" lang="bash" name="terminal" fit :line-numbers="false")
```
