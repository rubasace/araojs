# AGENTS.md

Arao (the `araojs` package) is a slide library on Vue 3 + Vite: a deck is a Vue file, slides are
components, and every slide is drawn on one fixed canvas, the same on every screen and in the PDF.

## Hard rules

- **Never touch `CHANGELOG.md` or the version** (`package.json`, `.release-please-manifest.json`):
  release-please owns them.
- **Conventional Commits** for every commit and pull request title (`feat:`, `fix:`, `docs:`…);
  release-please reads them.
- **No aliases and no legacy when renaming:** the old name is simply gone.
- **Run the smoke test and `check-deck` before claiming a visual change works:** `npm run smoke`,
  and `node skills/arao/scripts/check-deck.mjs <deck URL> <out dir>` on a deck that shows the
  change ([how](skills/arao/references/verify.md)).

## Where to read

- [The design model](docs/contributing/design-model.md): layouts, components, modifiers and
  tokens; prop, class or token; naming; core, addon or recipe. Read it before changing the API.
- [CONTRIBUTING.md](CONTRIBUTING.md): development, the smoke test, the docs and releasing.
- [The Arao skill](skills/arao/SKILL.md): writing decks with Arao.
