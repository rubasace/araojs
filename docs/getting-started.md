# Getting started

From an empty folder to a deck on the screen and in a PDF. You need Node 20.19 or newer.

## 1. Make the project

A slides project is a Vite app with `araojs` (and `vue` and `vite`, its peers):

```bash
mkdir my-talks && cd my-talks && npm init -y && npm pkg set type=module
npm install araojs vue && npm install -D vite
```

Four small files make it a slides project:

```js
// vite.config.js
import { defineConfig } from 'vite'
import arao from 'araojs/vite'

export default defineConfig({ plugins: [arao()] })
```

```js
// src/main.js
import { createDeckApp } from 'araojs'

createDeckApp().mount('#app')
```

```html
<!doctype html>
<!-- index.html -->
<div id="app"></div>
<script type="module" src="/src/main.js"></script>
```

and, in `package.json`:

```json
"scripts": { "dev": "vite", "build": "vite build", "export": "arao export" }
```

That is the whole setup:

- `arao()` is the only Vite plugin: it brings `@vitejs/plugin-vue` and Pug along (don't add
  `vue()` too; Vue's options go in `arao({ vue: { … } })`), serves the project's folders and
  builds in the icons the source names ([Vite plugin](reference/vite-plugin.md)).
- `createDeckApp()` renders the deck the URL's path names, or the list of decks at `/`
  ([The project](guide/project.md#createdeckapp)).
- The engine's CSS comes with `'araojs'`, and so do the project's themes: every CSS file of
  `src/themes` is loaded with nothing to import ([Themes](guide/themes.md)).

## 2. Write a deck

Create `src/decks/MyTalk.vue`, and put any Java file in `src/snippets/DebugFilter.java`:

```pug
<template lang="pug">
Deck(duration="30m")
  ProgressBar
  SlideNumber

  Slide(kind="cover")
    .bar
    h1 My talk
    p.muted Jane Doe · Conf 2026

  Slide
    h2 Three things
    ul
      li First, from the start
      li(v-step="2") Second, at step 2
      li(v-step="3") Third, at step 3
    Notes
      p Speaker notes: only the presenter view shows them.

  Slide
    h2 The code
    Snippet(file="DebugFilter.java" :highlights='{ "8-10": 2 }')

  Slide(kind="end")
    h1 Thanks!
</template>

<script setup>
import { ProgressBar, SlideNumber } from 'araojs'
</script>
```

<details>
<summary>The same deck in HTML</summary>

A `<template>` with no `lang`, with the same components, props, slots and directives. Each file
picks its own syntax; the `<script setup>` does not change.

```vue
<template>
  <Deck duration="30m">
    <ProgressBar />
    <SlideNumber />

    <Slide kind="cover">
      <div class="bar"></div>
      <h1>My talk</h1>
      <p class="muted">Jane Doe · Conf 2026</p>
    </Slide>

    <Slide>
      <h2>Three things</h2>
      <ul>
        <li>First, from the start</li>
        <li v-step="2">Second, at step 2</li>
        <li v-step="3">Third, at step 3</li>
      </ul>
      <Notes><p>Speaker notes: only the presenter view shows them.</p></Notes>
    </Slide>

    <Slide>
      <h2>The code</h2>
      <Snippet file="DebugFilter.java" :highlights='{ "8-10": 2 }' />
    </Slide>

    <Slide kind="end">
      <h1>Thanks!</h1>
    </Slide>
  </Deck>
</template>
```

</details>

## 3. Present it

```bash
npm run dev
```

Open `http://localhost:5173/mytalk` (with one deck, `/` opens it too). `→` moves a step, `f`
goes fullscreen, `p` opens the presenter view with the notes and the timer, and the URL follows
you: `/mytalk#/3/2` is slide 3, step 2. Every key: [Presenting](guide/presenting.md); every URL:
[URLs](reference/urls.md).

## 4. Export it

```bash
npx playwright-core install chromium   # once
npm run export -- --deck mytalk        # exports/mytalk.pdf, one page per step
```

More: [Export to PDF](guide/export.md).

## With a coding agent

Arao ships a skill for coding agents: Claude Code, Codex, Cursor and any other agent that reads
[Agent Skills](https://github.com/vercel-labs/skills). It teaches the agent to set up a project,
write decks the Arao way and check them. Install it with the
[skills](https://github.com/vercel-labs/skills) CLI, in your slides project (it needs an
`araojs` newer than 0.5.0):

```bash
npx skills add rubasace/araojs
```

It finds the agents you have and asks which to install the skill for. To choose without the
prompt, name them with `-a` (`-a claude-code`, `-a codex`, or `-a '*'` for every agent). It
installs into the project; `-g` installs it for your user instead, in every project. To update
it, run `npx skills update`.

Without the CLI, copy or link the skill that comes with the package into your agent's skills
directory: in the project, `.claude/skills/` for Claude Code and `.agents/skills/` for Codex,
Cursor, Gemini CLI, GitHub Copilot and OpenCode; for your user, `~/.claude/skills/` (Claude Code)
or `~/.agents/skills/` (Codex). This copy matches the `araojs` you installed.

```bash
mkdir -p .claude/skills && ln -s ../../node_modules/araojs/skills/arao .claude/skills/arao
```

Then ask for what you want, and for it to be checked:

> Create an Arao deck about our move to Kubernetes: a cover, three points revealed one by one,
> and a code walkthrough with highlights. Then verify it.

The skill includes a verification script: it walks every slide and step in a headless browser,
counts the steps, reports console warnings and overflow, and saves a screenshot per step. Its
source: [skills/arao](https://github.com/rubasace/araojs/tree/main/skills/arao).

## Next

- [Concepts](guide/concepts.md): the canvas, zones, steps and themes in two minutes.
- [Slides and layouts](guide/slides-and-layouts.md), [Steps](guide/steps.md),
  [Code](guide/code.md), [Themes](guide/themes.md).
- Writing decks with an agent: [With a coding agent](#with-a-coding-agent).
