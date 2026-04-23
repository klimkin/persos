# Data Model: Always Show Scores and Signals

## Overview

This feature changes the daily check-in presentation and session flow.
It does not add a new persisted data type, schema version, frontmatter
key, or analytics entity. Existing selected signals continue to be saved
as `flaggedSignalIds` in daily entries.

Primary model changes:

1. The active check-in state no longer needs a separate signal-only
   stage.
2. Signal selections are no longer cleared when a metric score is above
   the signal threshold.
3. A metric screen now combines score value, skip state, available cues,
   and selected cues.

## Entity: CheckinSession

- **Purpose**: In-memory state machine for one daily check-in or edit
  session.
- **Fields**:
  - `metrics`: ordered list of check-in metrics from the current
    registry
  - `current.index`: current metric index, or the terminal story index
  - `current.stage`: `score` or `story`
  - `history`: previous navigation states
  - `scores`: map of metric ID to 1-5 score
  - `skipped`: set of skipped metric IDs
  - `signalSelections`: map of metric ID to selected signal IDs
  - `story`: free-text daily story
- **Relationships**:
  - Reads metric and signal definitions from `DefinitionRegistry`
  - Produces a `DailyEntry` on submit
  - Used by `DailyCheckinModal` for rendering and interaction
- **Validation**:
  - A metric can advance only after it has a score or has been skipped
  - Skipping a metric removes that metric's score and signal selections
  - Changing a score does not remove that metric's signal selections
  - Selected signals are saved as `flaggedSignalIds`
  - Reopened entries prefill scores, skipped metrics, story, and known
    selected signals

## Entity: SessionStage

- **Purpose**: Represents which kind of check-in screen is active.
- **Values**:
  - `score`: metric screen containing score controls and optional signal
    cues
  - `story`: final free-text story screen
- **Removed value**:
  - `signals`: no longer required because signals are selected on the
    score screen
- **State transitions**:
  - Initial state: first metric at `score`
  - `score` plus Next: next metric at `score`, or `story` after the last
    metric
  - `score` plus Skip: next metric at `score`, or `story` after the last
    metric
  - Back: previous state from `history`
  - `story` plus Back: last metric at `score`

## Entity: MetricScreen

- **Purpose**: User-facing per-metric check-in screen.
- **Fields**:
  - `metricId`: current metric identifier
  - `metricDisplayName`: current metric display name
  - `metricHint`: current metric hint
  - `score`: selected 1-5 score, optional until chosen
  - `availableSignals`: current signal cues associated with the metric
  - `selectedSignalIds`: selected signal cue IDs for this metric
  - `canGoBack`: whether navigation history exists
  - `canAdvance`: true only when a score has been selected
- **Relationships**:
  - `availableSignals` is derived from current registry definitions
  - `selectedSignalIds` updates `CheckinSession.signalSelections`
- **Validation**:
  - Signals are shown when `availableSignals` is non-empty, regardless
    of score
  - No empty signal section is shown when `availableSignals` is empty
  - Signal checkboxes remain usable before or after score selection
  - Score and signal controls wrap on narrow screens without horizontal
    scrolling

## Entity: SignalCue

- **Purpose**: Optional diagnostic choice associated with one metric.
- **Fields**:
  - `id`: stable signal ID
  - `metricId`: parent metric ID
  - `displayName`: current user-facing name
  - `selected`: boolean for the current check-in session
- **Relationships**:
  - Defined in the registry
  - Displayed on its parent `MetricScreen`
  - Becomes a `FlaggedSignal` when selected and submitted
- **Validation**:
  - Only current registry signals for the parent metric are offered
  - Removed signals are not offered as new selectable cues
  - Selection does not require the parent metric score to be at or below
    the signal threshold

## Entity: DailyEntry

- **Purpose**: Persisted record for one day's check-in.
- **Fields affected by this feature**:
  - `meta.scores`: unchanged map of metric IDs to 1-5 scores
  - `meta.skippedMetricIds`: unchanged list of skipped metric IDs
  - `meta.flaggedSignalIds`: unchanged list of selected signal IDs
  - `meta.signalThreshold`: unchanged retained value for compatibility
  - `story`: unchanged free-text story
- **Relationships**:
  - Built from `CheckinSession`
  - Encoded and decoded by the existing frontmatter codec
  - Read by dashboard, trend, correlation, and signal-frequency views
- **Validation**:
  - Selected signals for high-scoring metrics are persisted exactly like
    any other flagged signal
  - Unselected visible signals are not persisted
  - No new frontmatter key or schema migration is required

## Entity: SignalThreshold

- **Purpose**: Existing registry setting historically used to decide
  when signals appeared.
- **Fields**:
  - `signalThreshold`: numeric threshold retained in registry and daily
    entry metadata
- **Relationships**:
  - May still be read by analytics or compatibility behavior
  - Must not control signal visibility during daily check-in
- **Validation**:
  - Score above threshold still shows available signal cues
  - Score at or below threshold does not create a separate signal-only
    screen
