# Implementation Plan: Daily Wellbeing Metrics Collection

**Branch**: `001-daily-metrics-collection` | **Date**: 2026-04-15 | **Spec**: [specs/001-daily-metrics-collection/spec.md](specs/001-daily-metrics-collection/spec.md)
**Input**: Feature specification from `/specs/001-daily-metrics-collection/spec.md`

## Summary

Build a cross-platform Obsidian plugin that captures lightweight daily
wellbeing check-ins, stores all user-visible records as vault-native
Markdown notes, and renders dashboard, trend, correlation, signal
frequency, and intervention views from an in-memory analytics layer.
Implementation will use TypeScript plus the Obsidian plugin API,
standard `Modal` and `ItemView` primitives, and a stable-ID definition
registry so renamed metrics continue to aggregate correctly across
history.

## Technical Context

**Language/Version**: TypeScript 5.x  
**Primary Dependencies**: Obsidian plugin API, esbuild build pipeline, Bun package workflow, Vitest for pure logic tests  
**Storage**: Markdown notes with YAML frontmatter via Obsidian Vault API; lightweight plugin settings via `loadData()` / `saveData()`  
**Testing**: Vitest for pure analytics/storage logic plus manual validation in Obsidian desktop and Android  
**Target Platform**: Current stable Obsidian desktop and mobile releases (Android/iOS), offline-first  
**Project Type**: Single-project Obsidian plugin  
**Performance Goals**: Good-day check-in under 60s, expanded check-in under 90s, startup impact under 100ms, 90-day trend view without visible lag on mobile  
**Constraints**: No Node/Electron APIs, no network access or telemetry, HTML/CSS-only visualizations, vault-native storage, mobile-safe responsiveness  
**Scale/Scope**: Single-user vault, 6 diagnostic buckets, 21 scored metrics, ~28 signals, 5 analytics views, multi-year note history with rolling 14/30/90-day calculations

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Cross-Platform First**: PASS. Design uses `Plugin`, `Modal`,
  `PluginSettingTab`, `ItemView`, and Vault APIs only; no desktop-only
  modules are required.
- **Vault-Native Data**: PASS. Daily entries and interventions are
  stored as Markdown notes inside the vault; plugin data is limited to
  definitions and settings metadata.
- **Bottleneck-Driven Instrumentation**: PASS. All collected metrics,
  signals, and root causes remain anchored to PersOS buckets and the
  single-variable intervention loop.
- **Minimal Footprint**: PASS. No heavyweight UI framework or charting
  library is planned; analytics are computed in memory over bounded
  windows and rendered with Obsidian primitives plus CSS.
- **Single-Variable Change Discipline**: PASS. Intervention tracking
  explicitly warns on overlapping evaluation windows and highlights one
  bottleneck-driven change at a time.

**Post-Design Re-Check**: PASS. `research.md`, `data-model.md`,
`quickstart.md`, and `contracts/` keep the same constraints: offline,
vault-native, mobile-safe, and lightweight.

## Project Structure

### Documentation (this feature)

```text
specs/001-daily-metrics-collection/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── commands.md
│   ├── daily-entry-frontmatter.schema.json
│   └── intervention-frontmatter.schema.json
└── tasks.md
```

### Source Code (repository root)

```text
main.ts
manifest.json
styles.css
src/
├── analytics/
│   ├── bucket-rollups.ts
│   ├── correlations.ts
│   ├── signal-frequency.ts
│   ├── trends.ts
│   └── interventions.ts
├── domain/
│   ├── definitions.ts
│   ├── daily-entry.ts
│   ├── intervention.ts
│   └── ids.ts
├── storage/
│   ├── vault-repository.ts
│   ├── frontmatter-codec.ts
│   ├── definition-store.ts
│   └── settings-store.ts
├── ui/
│   ├── modals/
│   │   ├── daily-checkin-modal.ts
│   │   └── intervention-modal.ts
│   ├── settings/
│   │   └── persos-setting-tab.ts
│   └── views/
│       ├── dashboard-view.ts
│       ├── trend-view.ts
│       ├── correlation-view.ts
│       ├── signal-frequency-view.ts
│       └── intervention-tracker-view.ts
└── plugin/
    ├── commands.ts
    ├── view-registry.ts
    └── lifecycle.ts
tests/
├── unit/
│   ├── analytics/
│   ├── storage/
│   └── domain/
└── fixtures/
```

**Structure Decision**: Use a single-project Obsidian plugin layout
with root plugin entrypoints (`main.ts`, `manifest.json`, `styles.css`)
and a `src/` split by domain, storage, analytics, UI, and plugin
integration. This keeps mobile-safe plugin code in one bundle while
isolating pure logic for unit testing.

## Complexity Tracking

No constitution violations are required by this design, so no
justification table is needed.
