# persos Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-20

## Active Technologies
- TypeScript 5.x + Obsidian plugin API, `yaml`, esbuild build pipeline, Bun package workflow, Vitest for unit tests (002-architecture-hardening)
- Markdown notes with flat `persos-*` YAML frontmatter through the Obsidian Vault API; plugin settings through `loadData()` / `saveData()` (002-architecture-hardening)

- TypeScript 5.x + Obsidian plugin API, esbuild build pipeline, Bun package workflow, Vitest for pure logic tests (001-daily-metrics-collection)

## Project Structure

```text
src/
tests/
```

## Commands

bun run test && bun run lint

## Code Style

TypeScript 5.x: Follow modern idiomatic conventions

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
