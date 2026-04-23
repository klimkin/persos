# Implementation Plan: Always Show Scores and Signals

**Branch**: `004-show-scores-signals` | **Date**: 2026-04-23 | **Spec**: [/home/klimk/w/persos/specs/004-show-scores-signals/spec.md](/home/klimk/w/persos/specs/004-show-scores-signals/spec.md)
**Input**: Feature specification from `/home/klimk/w/persos/specs/004-show-scores-signals/spec.md`

## Summary

Change the daily check-in so each metric screen displays the 1-5 score
control and associated signal cues together, regardless of score value.
The implementation removes the separate low-score signal stage from the
check-in flow, preserves selected signal cues when scores change, keeps
flagged-signal storage semantics unchanged, and updates tests and
manual validation around the combined mobile-safe modal experience.

## Technical Context

**Language/Version**: TypeScript 5.x  
**Primary Dependencies**: Obsidian plugin API (`ButtonComponent`, `Modal`), current domain registry helpers, `yaml`, esbuild build pipeline, Bun package workflow, Vitest for pure unit tests  
**Storage**: Existing vault-native Markdown daily entries with flat PersOS YAML frontmatter; no schema or storage format change  
**Testing**: Vitest for `CheckinSession` flow and saved flagged signals; TypeScript lint/build; manual Obsidian desktop and mobile validation of the combined score/signal modal  
**Target Platform**: Current stable Obsidian desktop and mobile releases, with `manifest.json` remaining `isDesktopOnly: false`  
**Project Type**: Single-project Obsidian plugin  
**Performance Goals**: No startup or background work; per-metric modal render remains bounded by the current metric's associated signals; default check-in with no selected signals remains under 90 seconds; combined signal lists remain usable on narrow mobile screens without horizontal scrolling  
**Constraints**: Use public Obsidian APIs and Web APIs only, no Node.js or Electron runtime APIs, no new runtime dependency, no heavy UI framework, no network behavior, domain and analytics layers remain independent of Obsidian UI imports  
**Scale/Scope**: One daily check-in domain flow, one daily check-in modal, focused CSS if needed, existing frontmatter codec unchanged, existing analytics and dashboard consumers unchanged

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Gate status**: PASS. The feature is a narrow check-in workflow change,
does not add external services, keeps data vault-native, and does not
introduce startup work or new dependencies.

- **Cross-Platform First**: PASS. The plan uses existing Obsidian modal
  primitives and browser-compatible TypeScript. Mobile validation is
  required because the combined screen increases visible content.
- **Vault-Native Data**: PASS. Daily entries continue storing scores and
  flagged signals in the existing Markdown/frontmatter format. No
  external database, binary data, or provider storage is introduced.
- **Bottleneck-Driven Instrumentation**: PASS. Signals remain attached
  to PersOS metrics as diagnostic cues. The change increases visibility
  of existing instrumentation rather than adding unrelated data.
- **Minimal Footprint**: PASS. No new runtime dependency or framework is
  needed. The work changes existing domain/UI code and possibly existing
  CSS only. There is no startup or background work.
- **Single-Variable Change Discipline**: PASS. The feature changes only
  daily check-in signal presentation and selection behavior. It does not
  alter analytics, recommendations, LLM workflows, or intervention logic.
- **Platform Constraint - Network Access**: PASS. No network access is
  added.

**Post-Design Re-Check**: PASS. `research.md`, `data-model.md`,
`quickstart.md`, and `contracts/daily-checkin-ui.md` keep the feature
scoped to existing check-in state and UI. They preserve the existing
daily-entry contract, avoid new persistence, require mobile modal
validation, and include no Node/Electron/runtime-network behavior.

## Project Structure

### Documentation (this feature)

```text
/home/klimk/w/persos/specs/004-show-scores-signals/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/
│   └── requirements.md
├── contracts/
│   └── daily-checkin-ui.md
└── tasks.md              # Created by /speckit.tasks, not /speckit.plan
```

### Source Code (repository root)

```text
/home/klimk/w/persos/
├── main.ts
├── manifest.json
├── styles.css
├── src/
│   ├── domain/
│   │   ├── checkin-session.ts
│   │   ├── daily-entry.ts
│   │   └── definitions.ts
│   ├── storage/
│   │   └── frontmatter-codec.ts       # Contract unchanged
│   ├── ui/
│   │   └── modals/
│   │       └── daily-checkin-modal.ts
│   └── analytics/                     # Consumers unchanged; add regression coverage for high-score flagged signals
└── tests/
    └── unit/
        ├── domain/
        │   └── checkin-session*.test.ts
        ├── ui/
        │   ├── daily-checkin-modal.test.ts
        │   └── view-helpers.test.ts
        ├── analytics/                 # Existing consumers keep flagged-signal behavior
        └── storage/                   # Existing frontmatter tests remain regression coverage
```

**Structure Decision**: Keep the existing single-project Obsidian plugin
layout. Implement the behavior in `src/domain/checkin-session.ts` and
`src/ui/modals/daily-checkin-modal.ts`, with CSS adjustments in
`styles.css` only if the combined content needs better wrapping on
mobile. Do not change frontmatter schemas, and do not change analytics
modules unless focused regression coverage shows a view still assumes
low-score gating; selected cues remain the existing flagged-signal data.

## Complexity Tracking

No constitution violations or unusual complexity are introduced by this
plan.
