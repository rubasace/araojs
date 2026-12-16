# Arao documentation

Arao (the `araojs` package) is a slide library for any talk or presentation, on Vue 3 + Vite: a
deck is a Vue file, slides are components, and every slide is drawn on one fixed canvas, the same
on every screen and in the PDF.

**New here?** [Getting started](getting-started.md) takes you from an empty folder to a deck on
the screen and in a PDF.

## Guides

How to do things, with examples.

| Page | What it covers |
|---|---|
| [Concepts](guide/concepts.md) | the canvas, decks and slides, zones, steps, themes, Pug or HTML |
| [The project](guide/project.md) | the folders, the scripts, `createDeckApp`, the list of decks |
| [Slides and layouts](guide/slides-and-layouts.md) | layouts (and writing your own), a slide's kind, the header, body and footer zones, placing the content, lists and tables |
| [Steps](guide/steps.md) | revealing a slide bit by bit, reusable steps |
| [Composition](guide/composition.md) | a layout for the slide's structure, utility classes inside a block (`.cols`, `.row`, `.stack`…), the visual components (key figures, cards and badges, callouts, timelines and processes, a kicker), fitting a slide and the layout warnings |
| [Code](guide/code.md) | `Snippet`: the code window and its highlights per step |
| [Images and backgrounds](guide/images-and-backgrounds.md) | `Img`, `Background`, a slide's colour |
| [Icons](guide/icons.md) | `Icon`: sets, how they get into the build, licences |
| [Presenting](guide/presenting.md) | keys, controls, the interface language, speaker notes, the presenter view and its timer |
| [Themes](guide/themes.md) | writing a theme, where themes are found, how tokens apply |
| [Built-in themes](guide/built-in-themes.md) | the six themes the library ships: their character, fonts, colours and contrast |
| [Making a theme](guide/making-a-theme.md) | a theme from scratch: the tokens to set first, contrast, what a theme must not change, checking it |
| [Export to PDF](guide/export.md) | `arao export`, export mode, printing |
| [Hosting](guide/hosting.md) | serving a built project, under any path |
| [Extending](guide/extending.md) | your own components and addons, `useDeck`, `useSlide` |

## Reference

Every prop, slot, token, option and URL, exactly.

| Page | What it lists |
|---|---|
| [Components](reference/components.md) | `Deck`, `Slide` and its layouts, `Background`, the utility classes and the modifiers, `Img`, `Icon`, `Frame`, `Snippet`, `Notes`, `Agenda`, `Card`, `Badge`, `Table`, `Timeline`, `Process`, `Stat`, `StatCard`, `Compare`, `Callout`, `Quote`, `Statement`, `Avatar`, the addons |
| [Directives](reference/directives.md) | `v-step`, `v-step-from` |
| [Composables](reference/composables.md) | `useDeck()`, `useSlide()` |
| [Theme tokens](reference/theme-tokens.md) | every `--ar-*` token and its default, the layouts' included |
| [Vite plugin](reference/vite-plugin.md) | `arao()` and its options |
| [CLI](reference/cli.md) | `arao export`, `arao layouts` and their options |
| [URLs](reference/urls.md) | paths, query parameters and the hash |

## Elsewhere

- [The Arao skill](../skills/arao/): the skill for coding agents writing decks (rules, gotchas,
  recipes, how to verify a deck). It ships with the package too, at `node_modules/araojs/skills/arao/`.
- [Architecture](architecture.md): how the engine is built, for whoever works on Arao itself.
- [Design model](contributing/design-model.md): the rules Arao's API follows (prop, class or
  token; naming; core, addon or recipe), for whoever changes it.
- [CONTRIBUTING.md](../CONTRIBUTING.md): developing, testing and releasing Arao.
- [examples/](examples/): the small decks behind the pictures in these pages.
- [playground/](../playground/): a tiny slides project on the library's source.
