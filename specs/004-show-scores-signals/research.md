# Research: Always Show Scores and Signals

## Decision: Remove The Separate Signal Stage From Check-In Flow

**Rationale**: The feature requires scores and signals to be visible on
the same screen for every metric with signals. Keeping a distinct
`signals` stage would preserve the old branch point and make it easier
to regress into threshold-gated behavior.

**Alternatives considered**:

- Keep the `signals` stage but always visit it after every metric.
  Rejected because it still makes signals a next screen instead of a
  same-screen cue.
- Keep the stage only for low scores and add a preview of signals on the
  score screen. Rejected because users still could not select signals
  unconditionally on the same screen.

## Decision: Preserve Signal Selections When Scores Change

**Rationale**: Signals are now optional cues independent of the selected
score value. Clearing selected signals when the score rises above the
threshold would violate the core requirement that users can save a
signal for a high-scoring metric.

**Alternatives considered**:

- Continue deleting selected signals when score is above threshold.
  Rejected because it loses valid user input and prevents high-score
  signal capture.
- Warn the user when a high score has selected signals. Rejected because
  it frames high-score signals as suspicious rather than optional cues.

## Decision: Keep Existing Daily Entry Storage Semantics

**Rationale**: Selected cues have the same meaning as existing flagged
signals. No new field is required to distinguish whether a signal was
flagged after a low score or selected as a cue beside a high score.
Existing dashboard, trend, correlation, and signal-frequency views can
continue to read `flaggedSignalIds`.

**Alternatives considered**:

- Add a new "cue" field separate from `flaggedSignalIds`. Rejected
  because it would create a second signal concept, require migration,
  and break existing analytics expectations.
- Store score-to-signal provenance. Rejected because the current
  feature only changes presentation and does not require provenance to
  satisfy user value.

## Decision: Keep The Signal Threshold Setting For Non-Display Uses Only

**Rationale**: The specification says the threshold must no longer
control signal visibility during check-in, but it may still be useful
for existing analysis, legacy data interpretation, or future settings
compatibility. Removing it would be a broader settings and analytics
change.

**Alternatives considered**:

- Remove the setting immediately. Rejected because it expands scope and
  risks changing existing analysis behavior.
- Rename the setting in this feature. Rejected because copy changes
  outside check-in presentation are not required for same-screen cues.

## Decision: Render Signals As Optional Checkboxes Within The Metric Card

**Rationale**: The existing modal already uses score buttons, action
rows, and list item styling. Rendering signal checkboxes below or near
the score buttons inside the same metric card keeps the Obsidian-native
modal lightweight and mobile-friendly without a new component system.

**Alternatives considered**:

- Use a nested modal or popover for signal choices. Rejected because it
  hides cues and complicates mobile interaction.
- Use a table layout. Rejected because narrow mobile screens are a
  requirement and checkbox lists wrap more predictably.

## Decision: Validate With Domain Tests, Storage Regression Tests, And Manual Modal Checks

**Rationale**: The key risks are domain flow regression, selected signal
preservation, saved `flaggedSignalIds`, and mobile usability. Pure
domain tests cover navigation and saved entry state, existing storage
tests cover frontmatter semantics, and manual Obsidian checks are needed
for the actual modal on desktop and mobile.

**Alternatives considered**:

- Rely only on manual testing. Rejected because the old branch behavior
  is domain-level and can be caught reliably in unit tests.
- Add end-to-end automation. Rejected for this planning slice because
  the project currently relies on unit tests plus live Obsidian
  validation for UI behavior.
