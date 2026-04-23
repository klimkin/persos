# Feature Specification: Always Show Scores and Signals

**Feature Branch**: `004-show-scores-signals`

**Created**: 2026-04-23

**Status**: Draft

**Input**: User description: "Must display both scores and signals unconditionally on the same screen (currently signals only trigger as the next screen if score is <=2). This change will keep signals as a cue"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Score With Signal Cues Present (Priority: P1)

The user opens the daily check-in and answers each metric with its score and
associated signals visible together. Signals act as optional cues for reflection
on every metric, even when the score is healthy, so the user can notice causal
patterns without waiting for a low-score branch.

**Why this priority**: This is the requested behavior change and it affects the
core daily check-in loop. The user should never need to trigger a separate
signal step by scoring low before seeing the diagnostic cues.

**Independent Test**: Start a new check-in, open a metric with associated
signals, assign a high score, verify the associated signal choices remain
visible on the same screen, select one signal, submit the check-in, and confirm
the selected signal is saved with the day's entry.

**Acceptance Scenarios**:

1. **Given** a metric has associated signals, **When** the metric question is
   shown, **Then** the score control and all associated signal choices appear
   together on the same screen.
2. **Given** the user selects a score above the signal threshold, **When** they
   review the metric screen, **Then** the associated signal choices remain
   visible and selectable.
3. **Given** the user selects a score at or below the signal threshold, **When**
   they advance, **Then** the check-in proceeds without opening a separate
   signal-only screen.
4. **Given** the user flags a signal while scoring a metric above the threshold,
   **When** they submit the check-in, **Then** that signal is included in the
   saved daily entry.
5. **Given** a metric has no associated signals, **When** the metric question is
   shown, **Then** the screen presents the score workflow without an empty
   signal section.

---

### User Story 2 - Navigate and Edit Without Losing Signal Context (Priority: P2)

The user can move backward and forward through the check-in or reopen today's
entry for editing while seeing scores and signals in the same context. Signal
choices remain attached to their parent metrics regardless of the current score.

**Why this priority**: Combining scores and signals on one screen must not make
the check-in feel fragile. Users need confidence that signal choices are
retained while they revise scores or continue later.

**Independent Test**: Complete part of a check-in, select signals for both high
and low scores, navigate backward and forward, change one score, submit, reopen
the entry for editing, and verify the selected signals remain visible on their
parent metric screens.

**Acceptance Scenarios**:

1. **Given** the user selects one or more signals for a metric, **When** they
   navigate away and return, **Then** the selected signals remain checked.
2. **Given** the user changes a metric score after selecting signals, **When**
   the metric screen refreshes, **Then** the signal choices remain visible and
   the existing selections are preserved unless the user changes them.
3. **Given** an existing daily entry includes selected signals, **When** the
   user reopens the check-in for editing, **Then** each selected signal appears
   checked on the same screen as its parent metric score.
4. **Given** a signal has been removed from the user's definitions, **When** an
   existing entry is reopened, **Then** the removed signal is not offered as a
   new selectable cue.

---

### User Story 3 - Understand Signals as Optional Cues (Priority: P3)

The user can complete the check-in without feeling forced to diagnose every
metric. Signals are presented as contextual cues beside the score, not as a
mandatory second task.

**Why this priority**: Showing all signal choices all the time increases the
amount of visible information. The experience must keep the lightweight
check-in promise while making signals easier to notice.

**Independent Test**: Complete a check-in with all high scores, leave every
signal unchecked, submit successfully, then complete another check-in and flag
only the signals that apply.

**Acceptance Scenarios**:

1. **Given** signal choices are visible, **When** the user leaves all of them
   unchecked, **Then** they can still advance through and submit the check-in.
2. **Given** a metric has many associated signals, **When** the metric question
   is shown on a small screen, **Then** the user can read and use the score and
   signal controls without horizontal scrolling.
3. **Given** the user completes a check-in with no selected signals, **When**
   the daily entry is saved, **Then** the entry records the scores and no
   flagged signals.

### Edge Cases

- A metric has no associated signals.
- A metric has a long list of associated signals.
- The user selects signals before choosing a score.
- The user lowers or raises a score after selecting signals.
- The user navigates backward after selecting signals.
- The user reopens an entry where a high-scoring metric has selected signals.
- The user's settings rename, add, or remove signals between check-ins.
- The screen is narrow enough that combined score and signal content must wrap.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST show score controls and associated signal choices
  together on the same metric screen for every metric that has signals.
- **FR-002**: The system MUST show associated signal choices independently of
  the selected score value.
- **FR-003**: The system MUST NOT require a score at or below the signal
  threshold before showing associated signal choices.
- **FR-004**: The system MUST NOT open a separate signal-only step after a
  low-score metric in the daily check-in.
- **FR-005**: Users MUST be able to select or clear signal choices from the same
  screen where they set the parent metric score.
- **FR-006**: Users MUST be able to advance through the daily check-in without
  selecting any visible signal choices.
- **FR-007**: The system MUST preserve selected signal choices when the user
  navigates backward or forward during the same check-in.
- **FR-008**: The system MUST preserve selected signal choices when the user
  changes the parent metric score during the same check-in.
- **FR-009**: When editing an existing daily entry, the system MUST prefill each
  saved score and each saved signal on the same screen as the signal's parent
  metric.
- **FR-010**: The system MUST avoid showing an empty signal section for metrics
  that have no associated signals.
- **FR-011**: The system MUST reflect current user-defined signal names and
  metric associations when presenting signal cues.
- **FR-012**: The system MUST save selected signals with the daily entry using
  the same meaning as existing flagged signals.
- **FR-013**: The system MUST leave unselected visible signals out of the saved
  daily entry.
- **FR-014**: Any user-facing wording about signal visibility MUST describe
  signals as optional cues rather than as questions shown only for low scores.
- **FR-015**: Existing dashboard, trend, correlation, and signal-frequency views
  MUST continue to interpret saved flagged signals without requiring a low score
  on the same day.

### Key Entities

- **Metric Score**: The user's 1-5 answer for a wellbeing metric during a daily
  check-in.
- **Signal Cue**: An optional diagnostic choice associated with a metric and
  shown beside the metric score to help the user identify contributing factors.
- **Flagged Signal**: A signal cue the user selects for the day. Flagged
  signals are saved and used by later review and analysis views.
- **Daily Check-In Screen**: The per-metric screen where the user scores a
  metric and optionally flags associated signals.
- **Daily Entry**: The saved record for a day's scores, flagged signals, and
  story.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In representative check-ins, 100% of metrics with associated
  signals display their score control and signal choices together on one screen.
- **SC-002**: A user can flag and save a signal for a metric scored above the
  threshold in 100% of tested check-ins.
- **SC-003**: A user can complete a check-in containing low scores without
  encountering any separate signal-only screen.
- **SC-004**: Reopening today's entry for editing restores 100% of saved scores
  and signal selections on the corresponding metric screens.
- **SC-005**: Existing analysis views continue to show the same flagged-signal
  counts and relationships for saved entries before and after this change.

## Assumptions

- This feature changes daily check-in presentation only; saved daily entry
  semantics for scores and flagged signals remain unchanged.
- The signal threshold setting may remain available for other analysis or
  legacy meanings, but it no longer controls whether signals appear during the
  daily check-in.
- Signals remain associated with individual metrics, not with buckets or the
  full check-in as a whole.
- The story step and any optional later interpretation workflows are outside
  the scope of this behavior change.
