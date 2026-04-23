# persos Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-23

## Active Technologies
- TypeScript 5.x + Obsidian plugin API, `yaml`, esbuild build pipeline, Bun package workflow, Vitest for unit tests (002-architecture-hardening)
- Markdown notes with flat `persos-*` YAML frontmatter through the Obsidian Vault API; plugin settings through `loadData()` / `saveData()` (002-architecture-hardening)
- TypeScript 5.x + Obsidian plugin API (`Setting`, `requestUrl`, `Notice`), `yaml`, esbuild build pipeline, Bun package workflow, Vitest for unit tests (003-llm-infrastructure)
- Obsidian plugin settings via `loadData()` / `saveData()` for LLM settings, feature flags, rate-limit timestamp, and bounded metadata-only call log; existing vault-native Markdown notes remain unchanged (003-llm-infrastructure)
- TypeScript 5.x + Obsidian plugin API (`ButtonComponent`, `Modal`), current domain registry helpers, `yaml`, esbuild build pipeline, Bun package workflow, Vitest for pure unit tests (004-show-scores-signals)
- Existing vault-native Markdown daily entries with flat PersOS YAML frontmatter; no schema or storage format change (004-show-scores-signals)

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

## Recent Changes
- 004-show-scores-signals: Added TypeScript 5.x + Obsidian plugin API (`ButtonComponent`, `Modal`), current domain registry helpers, `yaml`, esbuild build pipeline, Bun package workflow, Vitest for pure unit tests
- 003-llm-infrastructure: Added TypeScript 5.x + Obsidian plugin API (`Setting`, `requestUrl`, `Notice`), `yaml`, esbuild build pipeline, Bun package workflow, Vitest for unit tests
