# Tasks: Architecture Hardening

**Input**: Design documents from `/home/klimk/w/persos/specs/002-architecture-hardening/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`
**Tests**: Required by the feature specification's mandatory testing scenarios, independent tests, and measurable success criteria.
**Organization**: Tasks are grouped by user story so each story can be implemented and validated independently.

## Format: `[ID] [P?] [Story] Description`

`[P]` means the task can run in parallel with other tasks in the same phase because it touches different files and has no dependency on incomplete work. `[US1]`, `[US2]`, `[US3]`, and `[US4]` map tasks to the user stories in `spec.md`.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add the empty hardening scaffolds, fixture locations, and reusable test support needed by later tasks.

- [X] T001 Create migration barrel and current schema export scaffold in src/storage/migrations/index.ts
- [X] T002 [P] Create runtime context and logger module scaffolds in src/plugin/plugin-context.ts and src/plugin/logger.ts
- [X] T003 [P] Create legacy daily-entry and intervention fixture scaffolds in tests/fixtures/legacy/daily-entries.ts and tests/fixtures/legacy/interventions.ts
- [X] T004 [P] Create hardening test utilities in tests/support/recording-logger.ts and tests/support/vault-file-metadata.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish shared contracts that all user stories depend on.

**Critical**: No user story work should begin until this phase is complete.

- [X] T005 Implement `PersosLogger` with info, warn, and user-impacting error routing in src/plugin/logger.ts
- [X] T006 Add a recording logger for deterministic unit tests in tests/support/recording-logger.ts
- [X] T007 Implement `PluginContext` types and factory with lazy settings, registry, date, time, vault, and logger access in src/plugin/plugin-context.ts
- [X] T008 Refactor plugin startup to create and retain the logger and runtime context in src/plugin/lifecycle.ts
- [X] T009 Extend persisted plugin settings with `migrationCompletedFor` defaults in src/storage/settings-store.ts
- [X] T010 [P] Add settings default and migration metadata tests in tests/unit/storage/settings-store.test.ts
- [X] T011 Preserve migration metadata when registry settings are saved in src/plugin/lifecycle.ts and src/ui/settings/persos-setting-tab.ts

**Checkpoint**: Logger, context, settings metadata, and test support are ready for story work.

---

## Phase 3: User Story 1 - Preserve Existing Vault Data (Priority: P1) MVP

**Goal**: Returning users can open older PersOS notes/settings, keep historical content readable, avoid read-only timestamp churn, and receive at most one startup upgrade notice.

**Independent Test**: Load legacy daily entries, interventions, and settings; open the plugin; edit a current record; verify legacy records remain readable, read-only files are not rewritten, saved records use the current schema, and the startup sweep emits no more than one notice.

### Tests for User Story 1

Write these tests before implementation and confirm they fail for the current code.

- [X] T012 [P] [US1] Add daily-entry migration fixture tests for current flat, legacy flat, legacy nested, and malformed recoverable notes in tests/unit/storage/frontmatter-codec.test.ts
- [X] T013 [P] [US1] Add intervention migration fixture tests for current flat, legacy flat, legacy nested, and historical bucket notes in tests/unit/storage/intervention-migrations.test.ts
- [X] T014 [P] [US1] Add no-rewrite-on-read repository tests for daily entries in tests/unit/storage/daily-entry-repository.test.ts
- [X] T015 [P] [US1] Add no-rewrite-on-read repository tests for interventions in tests/unit/storage/intervention-repository.test.ts
- [X] T016 [P] [US1] Add one-time startup sweep and single-notice tests in tests/unit/plugin/plugin-load.test.ts

### Implementation for User Story 1

- [X] T017 [US1] Implement daily-entry schema migration ladder for legacy flat and nested frontmatter in src/storage/migrations/daily-entry-migrations.ts
- [X] T018 [US1] Implement intervention schema migration ladder for legacy flat and nested frontmatter in src/storage/migrations/intervention-migrations.ts
- [X] T019 [US1] Route `decodeDailyEntry`, `decodeIntervention`, `encodeDailyEntry`, and `encodeIntervention` through current schema migration helpers in src/storage/frontmatter-codec.ts
- [X] T020 [US1] Update current daily-entry and intervention creation defaults to use `CURRENT_SCHEMA_VERSION` in src/domain/daily-entry.ts and src/domain/intervention.ts
- [X] T021 [US1] Implement settings and registry migration-on-load with one startup save when data changes in src/storage/settings-store.ts
- [X] T022 [US1] Implement one-time compatibility sweep without note rewrites in src/plugin/lifecycle.ts and src/storage/vault-repository.ts

**Checkpoint**: User Story 1 is independently complete when legacy fixtures decode, read-only repository calls do not write notes, the sweep completion is remembered, and current saves emit schema `1.1.0`.

---

## Phase 4: User Story 2 - Ignore Invalid Registry References (Priority: P2)

**Goal**: Daily entries with removed or renamed metric/signal IDs remain readable, while current views and calculations use only active registry definitions.

**Independent Test**: Add unknown metric and signal IDs to a daily note, open the plugin with the current registry, and verify unknown IDs are excluded from current views/calculations while warnings are recorded and pure decode without registry preserves the IDs.

### Tests for User Story 2

Write these tests before implementation and confirm they fail for the current code.

- [X] T023 [P] [US2] Add registry-aware daily-entry decode tests for unknown scores, skipped metrics, flagged signals, and no-registry preservation in tests/unit/storage/frontmatter-codec.test.ts
- [X] T024 [P] [US2] Add repository tests proving daily reads pass current registry and logger into decode in tests/unit/storage/daily-entry-repository.test.ts
- [X] T025 [P] [US2] Add current-view regression tests for orphan metric and signal exclusion in tests/unit/analytics/trends.test.ts and tests/unit/analytics/signal-frequency.test.ts

### Implementation for User Story 2

- [X] T026 [US2] Add registry validation helpers that filter unknown metrics/signals and emit distinct warnings in src/storage/registry-validation.ts
- [X] T027 [US2] Extend `decodeDailyEntry` options with optional registry and logger validation in src/storage/frontmatter-codec.ts
- [X] T028 [US2] Pass current registry and logger to daily-entry decode during repository reads and lists in src/storage/vault-repository.ts
- [X] T029 [US2] Ensure dashboard, trend, correlation, and signal-frequency views render only repository-validated entry data in src/ui/views/dashboard-view.ts, src/ui/views/trend-view.ts, src/ui/views/correlation-view.ts, and src/ui/views/signal-frequency-view.ts

**Checkpoint**: User Story 2 is independently complete when orphan IDs are filtered only when registry data is available, each distinct orphan ID creates one warning per decode, and records remain loadable without registry validation.

---

## Phase 5: User Story 3 - Recover From UI Failures (Priority: P3)

**Goal**: View render failures and modal submit failures produce recoverable UI, operational error events, and no partial records.

**Independent Test**: Force controlled render and submit failures; verify the pane shows retryable fallback UI, Retry can recover, modal failures log errors, user feedback appears, and no partial daily entry, intervention, or settings write occurs.

### Tests for User Story 3

Write these tests before implementation and confirm they fail for the current code.

- [X] T030 [P] [US3] Add render boundary success, failure, retry-success, and retry-failure tests in tests/unit/ui/view-helpers.test.ts
- [X] T031 [P] [US3] Add daily check-in submit failure atomicity tests in tests/unit/ui/daily-checkin-modal.test.ts
- [X] T032 [P] [US3] Add intervention, close-intervention, and settings submit failure atomicity tests in tests/unit/ui/modal-submit-guard.test.ts

### Implementation for User Story 3

- [X] T033 [US3] Implement `renderWithBoundary` fallback, retry, and logging behavior in src/ui/views/view-helpers.ts
- [X] T034 [US3] Wrap all PersOS view refresh/render bodies with `renderWithBoundary` in src/ui/views/dashboard-view.ts, src/ui/views/trend-view.ts, src/ui/views/correlation-view.ts, src/ui/views/signal-frequency-view.ts, and src/ui/views/intervention-tracker-view.ts
- [X] T035 [US3] Implement guarded async submit transaction helper for modal saves in src/ui/modals/modal-submit-guard.ts
- [X] T036 [US3] Apply guarded submit behavior to daily check-in, intervention creation, close-intervention, and settings persistence in src/ui/modals/daily-checkin-modal.ts, src/ui/modals/intervention-modal.ts, src/ui/modals/close-intervention-modal.ts, and src/ui/settings/persos-setting-tab.ts
- [X] T037 [US3] Add fallback and disabled-submit styling for recoverable failures in styles.css

**Checkpoint**: User Story 3 is independently complete when controlled failures never leave blank panes, retry works after the cause is removed, and failed submits do not create or modify partial records.

---

## Phase 6: User Story 4 - Use Current Runtime State Consistently (Priority: P4)

**Goal**: Commands, repositories, views, modals, and settings use current session state for registry definitions, settings, date, time, and logging.

**Independent Test**: Change registry definitions, settings, or effective date during a session; invoke multiple PersOS workflows; verify each observes updated state without recreating the plugin.

### Tests for User Story 4

Write these tests before implementation and confirm they fail for stale-state cases.

- [X] T038 [P] [US4] Add lazy settings, registry, today, and now access tests for `PluginContext` in tests/unit/plugin/plugin-context.test.ts
- [X] T039 [P] [US4] Add command current-date and current-registry tests in tests/unit/plugin/commands.test.ts
- [X] T040 [P] [US4] Add modal/session current-registry regression tests in tests/unit/domain/checkin-session.test.ts and tests/unit/ui/daily-checkin-modal.test.ts

### Implementation for User Story 4

- [X] T041 [US4] Route command handlers through `PluginContext` for current date, registry, repository, and logger access in src/plugin/commands.ts
- [X] T042 [US4] Refactor daily check-in, intervention, close-intervention, and settings UI to read current registry/settings at workflow time in src/ui/modals/daily-checkin-modal.ts, src/ui/modals/intervention-modal.ts, src/ui/modals/close-intervention-modal.ts, and src/ui/settings/persos-setting-tab.ts
- [X] T043 [US4] Refactor view registration and view constructors to receive current runtime context instead of stale snapshots in src/plugin/view-registry.ts, src/ui/views/dashboard-view.ts, src/ui/views/trend-view.ts, src/ui/views/correlation-view.ts, src/ui/views/signal-frequency-view.ts, and src/ui/views/intervention-tracker-view.ts
- [X] T044 [US4] Make date and time helpers replaceable in tests and use them for date-based record creation in src/plugin/plugin-context.ts and src/domain/checkin-session.ts
- [X] T045 [US4] Refresh open views after settings or registry changes using the current context in src/plugin/lifecycle.ts and src/ui/settings/persos-setting-tab.ts

**Checkpoint**: User Story 4 is independently complete when late registry/settings/date changes are observed by commands, modals, repositories, and open views.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Validate the feature end-to-end and clean up cross-story concerns.

- [X] T046 [P] Update manual validation notes for desktop and Android hardening scenarios in specs/002-architecture-hardening/quickstart.md
- [X] T047 Audit hardening modules for mobile-safe Obsidian APIs and no network or Node/Electron runtime use in src/plugin/plugin-context.ts, src/plugin/logger.ts, src/storage/vault-repository.ts, src/ui/views/view-helpers.ts, and src/ui/modals/modal-submit-guard.ts
- [X] T048 Run `bun run test`, `bun run lint`, and `bun run build` and record any required follow-up in specs/002-architecture-hardening/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

| Phase | Depends On | Blocks |
| --- | --- | --- |
| Phase 1: Setup | None | Phase 2 |
| Phase 2: Foundational | Phase 1 | All user stories |
| Phase 3: US1 Preserve Existing Vault Data | Phase 2 | MVP validation, shared migration behavior |
| Phase 4: US2 Ignore Invalid Registry References | Phase 2; integrates with US1 codec/repository behavior when available | Registry-drift validation |
| Phase 5: US3 Recover From UI Failures | Phase 2 | UI and modal recovery validation |
| Phase 6: US4 Use Current Runtime State Consistently | Phase 2 | Runtime-state validation |
| Phase 7: Polish | Desired user stories complete | Release readiness |

### User Story Dependencies

| User Story | Dependency Notes |
| --- | --- |
| US1 Preserve Existing Vault Data | Starts after Phase 2; no dependency on other stories; recommended MVP. |
| US2 Ignore Invalid Registry References | Starts after Phase 2; can proceed independently with decode/repository contracts, but should integrate with US1 migrations before final validation. |
| US3 Recover From UI Failures | Starts after Phase 2; independent of US1 and US2 except for shared logger/context. |
| US4 Use Current Runtime State Consistently | Starts after Phase 2; independent but benefits from final integration with all story surfaces. |

### Within Each User Story

Write the listed tests first, verify they fail, implement the story tasks, then run the story-specific tests before moving to broad validation. Within implementation, add lower-level storage/domain behavior before repository, command, view, or modal integration tasks.

## Parallel Execution Examples

### User Story 1

```text
Task: T012 Add daily-entry migration fixture tests in tests/unit/storage/frontmatter-codec.test.ts
Task: T013 Add intervention migration fixture tests in tests/unit/storage/intervention-migrations.test.ts
Task: T014 Add daily no-rewrite repository tests in tests/unit/storage/daily-entry-repository.test.ts
Task: T015 Add intervention no-rewrite repository tests in tests/unit/storage/intervention-repository.test.ts
Task: T016 Add startup sweep tests in tests/unit/plugin/plugin-load.test.ts
```

### User Story 2

```text
Task: T023 Add registry-aware decode tests in tests/unit/storage/frontmatter-codec.test.ts
Task: T024 Add repository decode-with-registry tests in tests/unit/storage/daily-entry-repository.test.ts
Task: T025 Add analytics/view regression tests in tests/unit/analytics/trends.test.ts and tests/unit/analytics/signal-frequency.test.ts
```

### User Story 3

```text
Task: T030 Add render boundary tests in tests/unit/ui/view-helpers.test.ts
Task: T031 Add daily check-in atomicity tests in tests/unit/ui/daily-checkin-modal.test.ts
Task: T032 Add modal guard atomicity tests in tests/unit/ui/modal-submit-guard.test.ts
```

### User Story 4

```text
Task: T038 Add PluginContext laziness tests in tests/unit/plugin/plugin-context.test.ts
Task: T039 Add command current-state tests in tests/unit/plugin/commands.test.ts
Task: T040 Add modal/session current-state tests in tests/unit/domain/checkin-session.test.ts and tests/unit/ui/daily-checkin-modal.test.ts
```

## Implementation Strategy

### MVP First: User Story 1 Only

Complete Phase 1, Phase 2, and Phase 3. Stop and validate legacy fixture decode, no read-only note rewrites, one startup sweep notice, persisted sweep completion, and current-schema saves before starting additional stories.

### Incremental Delivery

Deliver US1 as the safe-upgrade MVP, then add US2 registry-drift filtering, then US3 recoverable UI boundaries, then US4 runtime-state consistency. Each story has its own independent test criteria and can be validated without optional interpretation features.

### Parallel Team Strategy

After Phase 2, one developer can complete US1 while others start US3 or US4 because those stories primarily touch UI/runtime modules. US2 should coordinate with US1 around `frontmatter-codec.ts` and `vault-repository.ts` to avoid merge conflicts in shared storage code.

## Validation Summary

All task entries use the required checklist format: checkbox, sequential task ID, optional `[P]`, story label for user-story phases, and explicit file paths. The suggested MVP scope is Phase 3, User Story 1.
