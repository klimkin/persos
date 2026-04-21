# Implementation Plan: Architecture Hardening

**Branch**: `002-architecture-hardening` | **Date**: 2026-04-21 | **Spec**: [specs/002-architecture-hardening/spec.md](specs/002-architecture-hardening/spec.md)
**Input**: Feature specification from `/specs/002-architecture-hardening/spec.md`

## Summary

Harden the existing PersOS Obsidian plugin before optional
interpretation features by adding a lazy runtime context, schema
versioning and conservative migrations, registry-aware frontmatter
validation, a small operational logger, and recoverable UI error
boundaries. The implementation stays within the current TypeScript
single-plugin architecture and keeps all user data vault-native,
offline, and readable as Markdown.

## Technical Context

**Language/Version**: TypeScript 5.x  
**Primary Dependencies**: Obsidian plugin API, `yaml`, esbuild build pipeline, Bun package workflow, Vitest for unit tests  
**Storage**: Markdown notes with flat `persos-*` YAML frontmatter through the Obsidian Vault API; plugin settings through `loadData()` / `saveData()`  
**Testing**: Vitest for pure domain, storage, migration, logger, and boundary logic; manual validation in Obsidian desktop and Android  
**Target Platform**: Current stable Obsidian desktop and mobile releases (Android/iOS), offline-first  
**Project Type**: Single-project Obsidian plugin  
**Performance Goals**: Read-only compatibility must not modify file timestamps; a startup sweep over 500 PersOS-managed records emits no more than one notice and avoids repeated sweeps for the same schema version; controlled render and submit failures recover without blank panes or partial saves  
**Constraints**: No Node/Electron runtime APIs, no network calls, no optional LLM behavior, no heavy UI framework, vault-native Markdown storage, mobile-safe Obsidian primitives  
**Scale/Scope**: Single-user vault with multi-year daily entries and interventions, current registry definitions, 5 existing leaf views, 3 existing modals/settings surfaces, and one current schema upgrade path

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Cross-Platform First**: PASS. Planned changes use TypeScript,
  Obsidian `Plugin`, `Vault`, `Notice`, `Modal`, and `ItemView`
  surfaces only. No Node.js or Electron APIs are needed.
- **Vault-Native Data**: PASS. Daily entries and interventions remain
  Markdown notes with flat frontmatter. Settings and migration
  completion state remain plugin data via `loadData()` / `saveData()`.
- **Bottleneck-Driven Instrumentation**: PASS. Registry validation
  protects the existing bucket/metric/signal model without adding new
  metrics or analysis dimensions.
- **Minimal Footprint**: PASS. The design adds small local modules for
  context, logging, migrations, and UI boundaries. It requires no new
  runtime dependency beyond the existing Obsidian and YAML stack.
- **Single-Variable Change Discipline**: PASS. This feature does not
  add recommendations or user-facing analysis; it preserves the current
  intervention model for later work.

**Post-Design Re-Check**: PASS. `research.md`, `data-model.md`,
`quickstart.md`, and `contracts/` preserve the same constraints:
offline, mobile-safe, vault-native, and independent of optional LLM
features.

## Project Structure

### Documentation (this feature)

```text
specs/002-architecture-hardening/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── frontmatter-and-migrations.md
│   └── runtime-and-ui.md
└── tasks.md              # Created by /speckit.tasks, not /speckit.plan
```

### Source Code (repository root)

```text
main.ts
manifest.json
styles.css
src/
├── analytics/
├── domain/
├── plugin/
│   ├── commands.ts
│   ├── lifecycle.ts
│   ├── logger.ts
│   ├── plugin-context.ts
│   └── view-registry.ts
├── storage/
│   ├── definition-store.ts
│   ├── frontmatter-codec.ts
│   ├── migrations/
│   │   ├── daily-entry-migrations.ts
│   │   ├── index.ts
│   │   ├── intervention-migrations.ts
│   │   └── registry-migrations.ts
│   ├── settings-store.ts
│   └── vault-repository.ts
└── ui/
    ├── modals/
    ├── settings/
    └── views/
        └── view-helpers.ts
tests/
├── fixtures/
│   └── legacy/
└── unit/
    ├── plugin/
    ├── storage/
    └── ui/
```

**Structure Decision**: Keep the single-project Obsidian plugin layout
from the existing implementation. Add hardening modules inside the
current `src/plugin`, `src/storage`, and `src/ui` ownership boundaries
so the domain and analytics layers remain pure and the bundle stays a
single mobile-safe plugin artifact.

## Complexity Tracking

No constitution violations are required by this design, so no
justification table is needed.
