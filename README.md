# PersOS

Vault-native daily wellbeing tracking and PersOS diagnostics for
Obsidian.

## Overview

PersOS is an Obsidian plugin for lightweight daily check-ins, trend
tracking, signal frequency analysis, lagged correlation hints, and
single-variable intervention tracking.

The plugin is designed around a few constraints:

- cross-platform Obsidian support, including mobile
- vault-native Markdown storage
- no network calls or telemetry
- lightweight Bun + esbuild build workflow

## Features

- Adaptive daily check-in modal with 1-5 scoring
- Per-metric signal prompts when scores fall below threshold
- Configurable metrics, signals, buckets, and threshold
- Dashboard, trend, correlation, and signal frequency views
- Intervention tracker with before/after evaluation
- Stable internal IDs so renamed metrics keep historical continuity

## Development

### Prerequisites

- Bun
- Obsidian

### Install

```bash
bun install
```

### Validate

```bash
bun run lint
bun run test
bun run build
```

### Plugin Output

The build produces:

- `main.js`
- `manifest.json`
- `styles.css`

To test inside Obsidian, place or symlink this repository into:

```text
.obsidian/plugins/persos/
```

Then enable the plugin in Obsidian.

## Repository Layout

```text
main.ts
manifest.json
styles.css
src/
tests/
specs/
```

Key areas:

- `src/domain/`: definitions, IDs, and check-in state
- `src/storage/`: settings, frontmatter, and vault persistence
- `src/analytics/`: bucket rollups, trends, correlations, signals, interventions
- `src/ui/`: modals, settings tab, and views
- `src/plugin/`: lifecycle, commands, and view registration

## Spec-Kit Artifacts

This repository keeps the feature design artifacts alongside the code.

Current feature:

- [spec.md](specs/001-daily-metrics-collection/spec.md)
- [plan.md](specs/001-daily-metrics-collection/plan.md)
- [tasks.md](specs/001-daily-metrics-collection/tasks.md)
- [quickstart.md](specs/001-daily-metrics-collection/quickstart.md)

## Notes

- Package manager: Bun
- Build tool: esbuild
- Test runner: Vitest
- Target: Obsidian plugin, mobile-safe and offline-first
