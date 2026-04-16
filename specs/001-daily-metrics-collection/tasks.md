# Tasks: Daily Wellbeing Metrics Collection

**Input**: Design documents from `/specs/001-daily-metrics-collection/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Include Vitest coverage for pure logic and storage rules, plus manual validation aligned with quickstart scenarios.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- Obsidian plugin entrypoints live at repository root: `main.ts`, `manifest.json`, `styles.css`
- Feature code lives under `src/`
- Unit tests live under `tests/unit/`
- Shared fixtures live under `tests/fixtures/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the Bun-based Obsidian plugin workspace and baseline build tooling.

- [X] T001 Create Bun project manifest and scripts in `package.json`
- [X] T002 [P] Configure TypeScript and Vitest in `tsconfig.json` and `vitest.config.ts`
- [X] T003 [P] Configure Obsidian plugin bundling in `esbuild.config.mjs`
- [X] T004 Create plugin metadata and base stylesheet in `manifest.json` and `styles.css`
- [X] T005 Create initial plugin entrypoint and source/test folder scaffolding in `main.ts`, `src/`, `tests/unit/`, and `tests/fixtures/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build the shared domain, storage, plugin lifecycle, and test foundations required by every user story.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T006 Create stable identity helpers and diagnostic definition types in `src/domain/ids.ts` and `src/domain/definitions.ts`
- [X] T007 [P] Create persisted note domain models in `src/domain/daily-entry.ts` and `src/domain/intervention.ts`
- [X] T008 [P] Implement plugin settings and definition registry persistence in `src/storage/settings-store.ts` and `src/storage/definition-store.ts`
- [X] T009 [P] Implement frontmatter parsing and serialization for both note contracts in `src/storage/frontmatter-codec.ts`
- [X] T010 Implement vault read/write/query flows for daily entries and interventions in `src/storage/vault-repository.ts`
- [X] T011 [P] Add foundational unit coverage for stable IDs, definitions, and frontmatter round-trips in `tests/unit/domain/definitions.test.ts` and `tests/unit/storage/frontmatter-codec.test.ts`
- [X] T012 Implement plugin bootstrap, command wiring shell, and view registration shell in `main.ts`, `src/plugin/lifecycle.ts`, `src/plugin/commands.ts`, and `src/plugin/view-registry.ts`
- [X] T013 [P] Add shared fixture builders for daily-entry and intervention notes in `tests/fixtures/daily-entry-fixtures.ts` and `tests/fixtures/intervention-fixtures.ts`

**Checkpoint**: Foundation ready. User story implementation can now begin in priority order.

---

## Phase 3: User Story 1 - Adaptive Daily Check-In (Priority: P1) 🎯 MVP

**Goal**: Deliver the lightweight adaptive check-in modal, daily note persistence, edit/reopen flow, and skip semantics.

**Independent Test**: Trigger the check-in, score all metrics ≥ 3 and verify a note with only scores is created. Trigger again, score Sleep Quality = 1, and verify Recovery-bound signals appear before the next metric.

### Tests for User Story 1

- [X] T014 [P] [US1] Add session-state and skip/edit logic tests in `tests/unit/domain/checkin-session.test.ts`
- [X] T015 [P] [US1] Add daily entry repository round-trip tests in `tests/unit/storage/daily-entry-repository.test.ts`

### Implementation for User Story 1

- [X] T016 [P] [US1] Implement check-in session state and navigation helpers in `src/domain/checkin-session.ts`
- [X] T017 [US1] Extend daily entry persistence for same-day edit, skipped metrics, and story updates in `src/storage/vault-repository.ts`
- [X] T018 [US1] Implement the adaptive daily check-in modal in `src/ui/modals/daily-checkin-modal.ts`
- [X] T019 [US1] Wire the start/edit daily check-in command into `src/plugin/commands.ts` and `src/plugin/lifecycle.ts`
- [X] T020 [US1] Add check-in modal mobile-safe styling in `styles.css`

**Checkpoint**: User Story 1 is fully functional and testable as the MVP data-entry loop.

---

## Phase 4: User Story 2 - Configurable Metrics and Signals (Priority: P2)

**Goal**: Let users customize buckets, metrics, signals, ordering, and threshold behavior without rewriting history.

**Independent Test**: Add a custom signal to Sleep Quality in settings, score Sleep Quality = 2 in a check-in, and verify the custom signal appears.

### Tests for User Story 2

- [X] T021 [P] [US2] Add stable-ID rename and reorder tests in `tests/unit/storage/definition-store.test.ts`

### Implementation for User Story 2

- [X] T022 [US2] Extend registry persistence for add/remove/reorder/rename and threshold updates in `src/storage/definition-store.ts` and `src/storage/settings-store.ts`
- [X] T023 [US2] Implement the PersOS settings tab for bucket, metric, and signal editing in `src/ui/settings/persos-setting-tab.ts`
- [X] T024 [US2] Register the settings tab and definition refresh lifecycle in `src/plugin/lifecycle.ts`
- [X] T025 [US2] Update the daily check-in modal to consume live definition changes and threshold settings in `src/ui/modals/daily-checkin-modal.ts`

**Checkpoint**: User Stories 1 and 2 work together with user-customizable instrumentation.

---

## Phase 5: User Story 3 - Dashboard View (Priority: P3)

**Goal**: Provide a live, at-a-glance dashboard showing today’s state, weekly averages, active signals, and the current bottleneck.

**Independent Test**: Complete 3 days of check-ins with known scores, open the dashboard, and verify today’s scores, 7-day averages, signal list, and bottleneck are correct.

### Tests for User Story 3

- [X] T026 [P] [US3] Add bucket rollup and bottleneck tests in `tests/unit/analytics/bucket-rollups.test.ts`
- [X] T027 [P] [US3] Add weekly signal aggregation tests in `tests/unit/analytics/dashboard-signal-summary.test.ts`

### Implementation for User Story 3

- [X] T028 [P] [US3] Implement bucket averages and bottleneck analytics in `src/analytics/bucket-rollups.ts`
- [X] T029 [P] [US3] Extend weekly signal aggregation in `src/analytics/signal-frequency.ts`
- [X] T030 [US3] Implement the dashboard leaf view in `src/ui/views/dashboard-view.ts`
- [X] T031 [US3] Register the dashboard command, view, and live refresh wiring in `src/plugin/view-registry.ts` and `src/plugin/commands.ts`
- [X] T032 [US3] Add responsive dashboard styling in `styles.css`

**Checkpoint**: The dashboard surfaces current-state insights without reading individual notes.

---

## Phase 6: User Story 4 - Trend View (Priority: P4)

**Goal**: Render 14/30/90-day metric and bucket trends with sustained-low highlighting and inline day drilldown.

**Independent Test**: Create 14 daily notes with a known downward trend in Sleep Quality, open the 14-day trend view, and verify the decline and sustained-low highlight.

### Tests for User Story 4

- [X] T033 [P] [US4] Add trend window and sustained-low tests in `tests/unit/analytics/trends.test.ts`

### Implementation for User Story 4

- [X] T034 [P] [US4] Implement trend-point generation and sustained-low detection in `src/analytics/trends.ts`
- [X] T035 [US4] Implement the trend leaf view with range selectors and inline day details in `src/ui/views/trend-view.ts`
- [X] T036 [US4] Register the trend command and view activation flow in `src/plugin/view-registry.ts` and `src/plugin/commands.ts`
- [X] T037 [US4] Add trend view styling for mobile-safe timelines in `styles.css`

**Checkpoint**: Trend analysis is independently functional and can be validated with seeded note history.

---

## Phase 7: User Story 5 - Correlation View (Priority: P5)

**Goal**: Surface lagged bucket co-movement, signal-to-outcome patterns, and story keyword correlations with collecting-data and no-strong-pattern states.

**Independent Test**: Create 30 daily notes where “late caffeine dependence” precedes Sleep Quality ≤ 2 the next day, then verify the view surfaces that pattern.

### Tests for User Story 5

- [X] T038 [P] [US5] Add lag-window and support-threshold tests in `tests/unit/analytics/correlations.test.ts`

### Implementation for User Story 5

- [X] T039 [P] [US5] Implement lagged correlation heuristics and keyword matching in `src/analytics/correlations.ts`
- [X] T040 [US5] Implement the correlation leaf view with collecting-data and no-strong-pattern states in `src/ui/views/correlation-view.ts`
- [X] T041 [US5] Register the correlation command, view, and range controls in `src/plugin/view-registry.ts` and `src/plugin/commands.ts`
- [X] T042 [US5] Add correlation view styling and keyword filter layout in `styles.css`

**Checkpoint**: Correlation findings are independently explorable after enough note history exists.

---

## Phase 8: User Story 6 - Signal Frequency View (Priority: P6)

**Goal**: Rank recurring signals, surface co-occurring clusters, and show linked root causes for repeated issues.

**Independent Test**: Create 30 daily notes where “afternoon crash” is flagged 20 times and “late caffeine dependence” is flagged 18 times, then verify ranking and co-occurrence.

### Tests for User Story 6

- [X] T043 [P] [US6] Add signal ranking and co-occurrence tests in `tests/unit/analytics/signal-frequency.test.ts`

### Implementation for User Story 6

- [X] T044 [P] [US6] Extend signal ranking and cluster analytics in `src/analytics/signal-frequency.ts`
- [X] T045 [US6] Implement the signal frequency leaf view in `src/ui/views/signal-frequency-view.ts`
- [X] T046 [US6] Register the signal frequency command and view activation flow in `src/plugin/view-registry.ts` and `src/plugin/commands.ts`
- [X] T047 [US6] Add signal frequency view styling in `styles.css`

**Checkpoint**: Signal recurrence analysis is independently functional and highlights root-cause patterns.

---

## Phase 9: User Story 7 - Intervention Tracker (Priority: P7)

**Goal**: Let users log single-variable interventions as vault notes and evaluate before/after outcomes with verdicts and overlap warnings.

**Independent Test**: Mark an intervention targeting Recovery-bound, create 7 days of pre-data and 7 days of post-data with a known improvement, and verify delta and verdict.

### Tests for User Story 7

- [X] T048 [P] [US7] Add intervention evaluation rule tests in `tests/unit/analytics/interventions.test.ts`
- [X] T049 [P] [US7] Add intervention note round-trip tests in `tests/unit/storage/intervention-repository.test.ts`

### Implementation for User Story 7

- [X] T050 [P] [US7] Implement before/after evaluation analytics and overlap warnings in `src/analytics/interventions.ts`
- [X] T051 [US7] Extend vault persistence for intervention notes in `src/storage/vault-repository.ts`
- [X] T052 [US7] Implement the intervention capture modal in `src/ui/modals/intervention-modal.ts`
- [X] T053 [US7] Implement the intervention tracker leaf view in `src/ui/views/intervention-tracker-view.ts`
- [X] T054 [US7] Register intervention commands, tracker view wiring, and refresh hooks in `src/plugin/view-registry.ts`, `src/plugin/commands.ts`, and `src/plugin/lifecycle.ts`
- [X] T055 [US7] Add intervention tracker styling in `styles.css`

**Checkpoint**: The full PersOS loop closes with intervention capture and evaluation.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Finish cross-story quality, performance, and validation work.

- [X] T056 [P] Optimize bounded vault scans and refresh invalidation in `src/storage/vault-repository.ts` and `src/plugin/lifecycle.ts`
- [X] T057 [P] Finalize plugin metadata, command names, and release scripts in `manifest.json` and `package.json`
- [X] T058 [P] Complete manual validation notes and seeded test instructions in `specs/001-daily-metrics-collection/quickstart.md`
- [X] T059 Run Bun validation commands and resolve resulting issues in `package.json`, `esbuild.config.mjs`, and `vitest.config.ts`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion and blocks all user stories.
- **User Stories (Phase 3+)**: Depend on Foundational completion.
- **Polish (Phase 10)**: Depends on all targeted user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational; no dependency on later stories.
- **US2 (P2)**: Depends on US1 because the settings experience feeds the check-in modal.
- **US3 (P3)**: Depends on US1 note persistence and shared analytics foundations.
- **US4 (P4)**: Depends on US1 and reuses the trend analytics introduced after Dashboard foundations.
- **US5 (P5)**: Depends on US1 and US4 because it reuses historical windowing and note parsing patterns.
- **US6 (P6)**: Depends on US1 and extends shared signal analytics also used by Dashboard.
- **US7 (P7)**: Depends on US1 and analytics modules from US3-US6 for before/after evaluation and refresh handling.

### Within Each User Story

- Tests for pure logic should be written before or alongside implementation and must fail before the implementation is considered complete.
- Analytics/domain helpers should land before the corresponding view wiring.
- View implementations should land before command/view registration.
- Styling follows functional rendering so layout adjustments are grounded in working UI.

### Parallel Opportunities

- Setup tasks `T002-T004` can run in parallel after `T001`.
- Foundational tasks `T007-T011` can run in parallel after `T006`, with `T012` depending on the storage contracts it consumes.
- In US1, `T014`, `T015`, and `T016` can run in parallel before modal assembly in `T018`.
- In US3, analytics tasks `T026-T029` can run in parallel before the dashboard view task.
- In US7, `T048`, `T049`, and `T050` can run in parallel before modal/view wiring.

## Parallel Example: User Story 1

```bash
# Pure logic and persistence coverage first:
Task: "Add session-state and skip/edit logic tests in tests/unit/domain/checkin-session.test.ts"
Task: "Add daily entry repository round-trip tests in tests/unit/storage/daily-entry-repository.test.ts"
Task: "Implement check-in session state and navigation helpers in src/domain/checkin-session.ts"
```

## Parallel Example: User Story 3

```bash
Task: "Add bucket rollup and bottleneck tests in tests/unit/analytics/bucket-rollups.test.ts"
Task: "Add weekly signal aggregation tests in tests/unit/analytics/dashboard-signal-summary.test.ts"
Task: "Implement bucket averages and bottleneck analytics in src/analytics/bucket-rollups.ts"
Task: "Extend weekly signal aggregation in src/analytics/signal-frequency.ts"
```

## Parallel Example: User Story 7

```bash
Task: "Add intervention evaluation rule tests in tests/unit/analytics/interventions.test.ts"
Task: "Add intervention note round-trip tests in tests/unit/storage/intervention-repository.test.ts"
Task: "Implement before/after evaluation analytics and overlap warnings in src/analytics/interventions.ts"
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. Validate the adaptive check-in flow from `quickstart.md`.
5. Demo the plugin with vault-native daily notes before expanding scope.

### Incremental Delivery

1. Land Setup + Foundational.
2. Deliver US1 as the core capture loop.
3. Add US2 to make instrumentation customizable.
4. Add US3 to surface immediate value from captured data.
5. Layer US4-US7 in order as increasingly advanced analysis workflows.

### Suggested MVP Scope

- Phase 1: Setup
- Phase 2: Foundational
- Phase 3: User Story 1

## Notes

- Every task includes an exact file path and follows the required checklist format.
- User stories remain independently testable, with acceptance validation tied back to the spec’s independent test criteria.
- Bun is the package manager and command runner for all build and test tasks.
