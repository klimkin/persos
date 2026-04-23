# Tasks: Always Show Scores and Signals

**Input**: Design documents from `/home/klimk/w/persos/specs/004-show-scores-signals/`
**Prerequisites**: [plan.md](/home/klimk/w/persos/specs/004-show-scores-signals/plan.md), [spec.md](/home/klimk/w/persos/specs/004-show-scores-signals/spec.md), [research.md](/home/klimk/w/persos/specs/004-show-scores-signals/research.md), [data-model.md](/home/klimk/w/persos/specs/004-show-scores-signals/data-model.md), [contracts/daily-checkin-ui.md](/home/klimk/w/persos/specs/004-show-scores-signals/contracts/daily-checkin-ui.md), [quickstart.md](/home/klimk/w/persos/specs/004-show-scores-signals/quickstart.md)

**Tests**: Unit tests are included because the implementation plan and quickstart explicitly require Vitest coverage for the check-in flow and saved flagged signals.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Every task includes an exact repository file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the current check-in implementation and test baseline before changing behavior.

- [X] T001 Review the current score-to-signals branching behavior in `/home/klimk/w/persos/src/domain/checkin-session.ts`
- [X] T002 [P] Review the current daily check-in modal score and signal render paths in `/home/klimk/w/persos/src/ui/modals/daily-checkin-modal.ts`
- [X] T003 [P] Review existing score/signal persistence expectations in `/home/klimk/w/persos/tests/unit/storage/frontmatter-codec.test.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the shared domain/UI contract that all stories depend on.

**CRITICAL**: No user story work should begin until this phase is complete.

- [X] T004 Update the `SessionStage` model to represent only same-screen metric scoring and story states in `/home/klimk/w/persos/src/domain/checkin-session.ts`
- [X] T005 Add a reusable metric-signal lookup expectation for current registry cues in `/home/klimk/w/persos/tests/unit/domain/checkin-session.test.ts`

**Checkpoint**: The shared check-in state model is ready for story-specific implementation.

---

## Phase 3: User Story 1 - Score With Signal Cues Present (Priority: P1) MVP

**Goal**: Show score controls and associated signal cues together for every metric with signals, independent of score value, and save selected high-score signals.

**Independent Test**: Start a new check-in, open a metric with associated signals, assign a high score, verify the associated signal choices remain visible on the same screen, select one signal, submit the check-in, and confirm the selected signal is saved with the day's entry.

### Tests for User Story 1

> Write these tests first and verify they fail against the current threshold-gated implementation.

- [X] T007 [P] [US1] Add no-signal-stage advancement coverage in `/home/klimk/w/persos/tests/unit/domain/checkin-session-same-screen.test.ts`
- [X] T008 [P] [US1] Add high-score signal selection persistence coverage in `/home/klimk/w/persos/tests/unit/domain/checkin-session-signal-persistence.test.ts`
- [X] T009 [P] [US1] Add modal rendering coverage that metrics without associated signals do not render a signal section in `/home/klimk/w/persos/tests/unit/ui/daily-checkin-modal.test.ts`

### Implementation for User Story 1

- [X] T010 [US1] Remove score-threshold branching to the standalone signal stage in `/home/klimk/w/persos/src/domain/checkin-session.ts`
- [X] T011 [US1] Stop clearing selected signals when a metric score is above the signal threshold in `/home/klimk/w/persos/src/domain/checkin-session.ts`
- [X] T012 [US1] Render signal checkboxes on the score screen for metrics with signals and omit the signal section entirely for metrics without signals in `/home/klimk/w/persos/src/ui/modals/daily-checkin-modal.ts`
- [X] T013 [US1] Remove the standalone signal-only render path and its call sites in `/home/klimk/w/persos/src/ui/modals/daily-checkin-modal.ts`
- [X] T014 [US1] Keep selected high-score signal IDs in built daily entries in `/home/klimk/w/persos/src/domain/checkin-session.ts`
- [X] T015 [US1] Run the focused same-screen tests and update failures in `/home/klimk/w/persos/tests/unit/domain/checkin-session-same-screen.test.ts`, `/home/klimk/w/persos/tests/unit/domain/checkin-session-signal-persistence.test.ts`, and `/home/klimk/w/persos/tests/unit/ui/daily-checkin-modal.test.ts`

**Checkpoint**: User Story 1 is independently functional: signals appear with the score screen and selected high-score signals save.

---

## Phase 4: User Story 2 - Navigate and Edit Without Losing Signal Context (Priority: P2)

**Goal**: Preserve score and signal selections while navigating backward/forward, changing scores, and reopening today's entry for editing.

**Independent Test**: Complete part of a check-in, select signals for both high and low scores, navigate backward and forward, change one score, submit, reopen the entry for editing, and verify the selected signals remain visible on their parent metric screens.

### Tests for User Story 2

> Write these tests first and verify they fail if score changes or navigation still lose signal selections.

- [X] T016 [P] [US2] Add back/forward preservation coverage for selected signals in `/home/klimk/w/persos/tests/unit/domain/checkin-session-navigation.test.ts`
- [X] T017 [P] [US2] Add score-change preservation coverage for selected signals in `/home/klimk/w/persos/tests/unit/domain/checkin-session-score-change.test.ts`
- [X] T018 [P] [US2] Add existing-entry prefill coverage for high-score flagged signals in `/home/klimk/w/persos/tests/unit/domain/checkin-session-editing.test.ts`
- [X] T019 [P] [US2] Add removed-signal edit coverage to prevent reintroducing unknown cues in `/home/klimk/w/persos/tests/unit/domain/checkin-session-removed-signals.test.ts`

### Implementation for User Story 2

- [X] T020 [US2] Ensure metric navigation history restores selected signal cues with the parent metric screen in `/home/klimk/w/persos/src/domain/checkin-session.ts`
- [X] T021 [US2] Ensure existing daily entries prefill only current registry signal cues on their parent metric screens in `/home/klimk/w/persos/src/domain/checkin-session.ts`
- [X] T022 [US2] Keep selected signal checkboxes checked after Back and score changes in `/home/klimk/w/persos/src/ui/modals/daily-checkin-modal.ts`
- [X] T023 [US2] Run the focused edit/navigation tests and update failures in `/home/klimk/w/persos/tests/unit/domain/checkin-session-navigation.test.ts`, `/home/klimk/w/persos/tests/unit/domain/checkin-session-score-change.test.ts`, `/home/klimk/w/persos/tests/unit/domain/checkin-session-editing.test.ts`, and `/home/klimk/w/persos/tests/unit/domain/checkin-session-removed-signals.test.ts`

**Checkpoint**: User Stories 1 and 2 both work independently: same-screen cues save and remain stable through navigation/editing.

---

## Phase 5: User Story 3 - Understand Signals as Optional Cues (Priority: P3)

**Goal**: Keep the combined screen lightweight by making signals visibly optional, allowing no-signal submissions, and maintaining mobile usability.

**Independent Test**: Complete a check-in with all high scores, leave every signal unchecked, submit successfully, then complete another check-in and flag only the signals that apply.

### Tests for User Story 3

> Write these tests first and verify they fail if the flow forces signal choices or persists unselected cues.

- [X] T024 [P] [US3] Add no-selected-signals submission coverage in `/home/klimk/w/persos/tests/unit/domain/checkin-session-optional-cues.test.ts`
- [X] T025 [P] [US3] Add skipped-metric clears score and cue selections coverage in `/home/klimk/w/persos/tests/unit/domain/checkin-session-skip-cues.test.ts`

### Implementation for User Story 3

- [X] T026 [US3] Update signal helper text to describe visible signals as optional cues in `/home/klimk/w/persos/src/ui/modals/daily-checkin-modal.ts`
- [X] T027 [US3] Ensure unselected visible signals are omitted from `flaggedSignalIds` in `/home/klimk/w/persos/src/domain/checkin-session.ts`
- [X] T028 [US3] Adjust combined score/signal list styling for narrow screens and long signal names in `/home/klimk/w/persos/styles.css`
- [X] T029 [US3] Run the focused optional-cue tests and update failures in `/home/klimk/w/persos/tests/unit/domain/checkin-session-optional-cues.test.ts` and `/home/klimk/w/persos/tests/unit/domain/checkin-session-skip-cues.test.ts`

**Checkpoint**: All user stories are independently functional: signal cues are same-screen, stable, optional, and mobile-usable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verify persistence compatibility, platform constraints, and quickstart scenarios.

- [X] T030 [P] Run existing daily-entry frontmatter regression tests for unchanged score/signal persistence in `/home/klimk/w/persos/tests/unit/storage/frontmatter-codec.test.ts`
- [X] T031 [P] Audit Obsidian plugin compatibility for mobile-safe APIs, no Node/Electron runtime APIs, and `isDesktopOnly: false` in `/home/klimk/w/persos/manifest.json`
- [X] T032 Run the full automated validation command sequence from `/home/klimk/w/persos/specs/004-show-scores-signals/quickstart.md`, including no-empty-signal-section coverage and high-score flagged-signal regression scenarios
- [ ] T033 Perform desktop Obsidian manual validation scenarios and record results in `/home/klimk/w/persos/specs/004-show-scores-signals/quickstart.md`
- [ ] T034 Perform mobile Obsidian manual validation scenarios and record results in `/home/klimk/w/persos/specs/004-show-scores-signals/quickstart.md`
- [X] T035 [P] Add dashboard signal-summary regression for a high-score entry with flagged signals in `/home/klimk/w/persos/tests/unit/analytics/dashboard-signal-summary.test.ts`
- [X] T036 [P] Add signal-frequency regression that a flagged signal from a high-score day is still counted and co-occurs normally in `/home/klimk/w/persos/tests/unit/analytics/signal-frequency.test.ts`
- [X] T037 [P] Add correlation regression that a flagged signal on a high-score day still contributes to signal-outcome findings in `/home/klimk/w/persos/tests/unit/analytics/correlations.test.ts`
- [X] T038 [P] Add trend day-inspection regression for high-score flagged signals in `/home/klimk/w/persos/tests/unit/ui/view-helpers.test.ts`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user stories.
- **User Stories (Phase 3+)**: Depend on Foundational completion.
- **Polish (Phase 6)**: Depends on the desired user stories being complete.

### User Story Dependencies

- **User Story 1 (P1)**: Starts after Foundational; MVP scope.
- **User Story 2 (P2)**: Starts after Foundational and can be tested independently, but should be integrated after US1 because it relies on same-screen cue behavior.
- **User Story 3 (P3)**: Starts after Foundational and can be tested independently, but should be integrated after US1 because it refines the same combined screen.

### Within Each User Story

- Tests should be written before implementation and should fail against the old behavior.
- Domain behavior should be implemented before modal integration.
- Modal integration should be completed before styling refinements.
- Focused tests should pass before moving to the next story.

### Parallel Opportunities

- T002 and T003 can run in parallel during setup.
- US1 test tasks T007, T008, and T009 can run in parallel.
- US2 test tasks T016, T017, T018, and T019 can run in parallel.
- US3 test tasks T024 and T025 can run in parallel.
- Polish tasks T030 and T031 can run in parallel.
- T035, T036, T037, and T038 can run in parallel during polish.

---

## Parallel Example: User Story 1

```bash
Task: "T007 [P] [US1] Add no-signal-stage advancement coverage in /home/klimk/w/persos/tests/unit/domain/checkin-session-same-screen.test.ts"
Task: "T008 [P] [US1] Add high-score signal selection persistence coverage in /home/klimk/w/persos/tests/unit/domain/checkin-session-signal-persistence.test.ts"
Task: "T009 [P] [US1] Add modal rendering coverage that metrics without associated signals do not render a signal section in /home/klimk/w/persos/tests/unit/ui/daily-checkin-modal.test.ts"
```

## Parallel Example: User Story 2

```bash
Task: "T016 [P] [US2] Add back/forward preservation coverage for selected signals in /home/klimk/w/persos/tests/unit/domain/checkin-session-navigation.test.ts"
Task: "T018 [P] [US2] Add existing-entry prefill coverage for high-score flagged signals in /home/klimk/w/persos/tests/unit/domain/checkin-session-editing.test.ts"
Task: "T019 [P] [US2] Add removed-signal edit coverage to prevent reintroducing unknown cues in /home/klimk/w/persos/tests/unit/domain/checkin-session-removed-signals.test.ts"
```

## Parallel Example: User Story 3

```bash
Task: "T024 [P] [US3] Add no-selected-signals submission coverage in /home/klimk/w/persos/tests/unit/domain/checkin-session-optional-cues.test.ts"
Task: "T025 [P] [US3] Add skipped-metric clears score and cue selections coverage in /home/klimk/w/persos/tests/unit/domain/checkin-session-skip-cues.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2.
2. Complete US1 tests and implementation.
3. Verify a high-score metric can display, select, and save a signal cue without a separate signal-only screen.

### Incremental Delivery

1. Deliver US1 as the minimal visible behavior change.
2. Add US2 to preserve signal context through navigation and edit flows.
3. Add US3 to polish optional wording, no-signal submissions, and mobile layout.
4. Complete Polish tasks for compatibility, automation, and manual Obsidian validation.

### Validation Gates

1. Focused `CheckinSession` tests pass after each story.
2. Daily-entry frontmatter plus high-score flagged-signal analytics/view regressions pass before completion.
3. `bun run test`, `bun run lint`, and `bun run build` pass before handoff.
4. Desktop and mobile quickstart scenarios are manually validated.
