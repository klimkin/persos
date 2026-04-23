# Daily Check-In UI Contract

## Purpose

Define the expected user-facing behavior for the daily check-in modal
after scores and signal cues are combined on the same metric screen.

## Scope

This contract applies to the `persos:start-daily-checkin` command and
the daily check-in edit flow for today's existing entry. It does not
change dashboard, trend, correlation, signal-frequency, story, LLM, or
intervention workflows.

## Command Behavior

| Command ID | Required behavior |
|------------|-------------------|
| `persos:start-daily-checkin` | Opens the daily check-in modal. Each metric screen shows the score controls and current signal cues for that metric together. |

## Metric Screen Contract

For a metric with associated signals, the screen must contain:

- Metric display name
- Metric hint when available
- Five score choices for values 1 through 5
- Signal cue checkboxes for all current signals associated with the
  metric
- Back action
- Skip action
- Next action

For a metric without associated signals, the screen must contain the
same score and navigation behavior without an empty signal section.

Required behavior:

- Signal cue checkboxes are visible before and after a score is chosen.
- Selecting score 1, 2, 3, 4, or 5 does not hide or clear signal cue
  checkboxes.
- Next remains disabled until a score is selected, unless the user uses
  Skip.
- Skip records the metric as skipped and clears any score or selected
  cues for that metric.
- Back restores the prior metric screen with score and signal cue
  selections intact.
- Signal cues are optional; the user may leave all unchecked.
- Visible signal cues use current registry display names.

## Removed Signal-Only Stage

The check-in flow must not enter a standalone signal-selection screen
after any metric score.

Required behavior:

- A low score proceeds to the next metric or story after Next.
- A high score proceeds to the next metric or story after Next.
- The number of screens in the metric portion of the check-in equals the
  number of answered or skipped metrics, regardless of score values.

## Existing Entry Edit Contract

When today's existing entry is opened for editing:

- Saved metric scores are preselected on their metric screens.
- Saved skipped metrics remain skipped unless the user edits them.
- Saved signal IDs that still exist in the current registry appear as
  checked cues on their parent metric screens.
- Removed or unknown signal IDs are not offered as selectable cues.
- Saving the edited entry writes the current selected cues as
  `flaggedSignalIds`.

## Persistence Contract

The modal continues to save a daily entry using the existing daily entry
format.

Required behavior:

- Selected cues are saved in `meta.flaggedSignalIds`.
- Unselected visible cues are omitted from `meta.flaggedSignalIds`.
- `meta.scores`, `meta.skippedMetricIds`, `meta.signalThreshold`, and
  story behavior remain compatible with existing frontmatter tests.
- No new daily-entry frontmatter key is introduced.

## Responsive UI Contract

The combined screen must remain usable in desktop and mobile Obsidian.

Required behavior:

- Score controls and signal checkboxes must not require horizontal
  scrolling on narrow mobile screens.
- Long signal names must wrap within their row.
- Navigation actions must remain reachable after long signal lists.
- Existing modal submit guard and failure behavior remain unchanged.

## Prohibited Behavior

- Hiding signal cues because the selected score is above the threshold.
- Clearing selected cues because the selected score is above the
  threshold.
- Showing a separate signal-only screen for low scores.
- Persisting unselected cues.
- Adding network calls, external storage, or background work to the
  check-in.
