# Development

## Stack

- Bun
- TypeScript
- esbuild
- Vitest
- Obsidian plugin API

## Setup

```bash
bun install
```

## Common Commands

```bash
bun run dev
bun run lint
bun run test
bun run build
```

## Load Into Obsidian

Build the plugin first:

```bash
bun run build
```

Then place the repo at:

```text
<your-vault>/.obsidian/plugins/persos
```

Use `bun run dev` while Obsidian is open if you want rebuilds on change.

Before enabling the plugin, make sure the directory contains:

```text
main.js
manifest.json
styles.css
```

Then:

```text
Settings → Community Plugins → Reload plugins → Enable "PersOS"
```

## Repository Layout

```text
main.ts
manifest.json
styles.css
src/
tests/
```

Important directories:

- `src/domain/` for core definitions and check-in state
- `src/storage/` for settings, frontmatter, and vault persistence
- `src/analytics/` for rollups, trends, correlations, and interventions
- `src/ui/` for modals, settings, and views
- `src/plugin/` for lifecycle, commands, and view registration
- `tests/unit/` for Vitest coverage

## Validation

Before merging into `main`, run:

```bash
bun run lint
bun run test
bun run build
```

## Notes

- The plugin is intended to work offline
- User data is stored as Markdown in the vault
- Avoid Node/Electron-only APIs in plugin code
