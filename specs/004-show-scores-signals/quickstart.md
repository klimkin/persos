# Quickstart: Always Show Scores and Signals

## Purpose

Validate that the daily check-in shows score controls and signal cues on
the same screen for every metric with signals, and that selected cues
save as existing flagged signals regardless of score value.

## Prerequisites

- Bun installed locally
- Obsidian desktop
- Android test device or emulator for mobile validation
- A development vault with the plugin copied or symlinked into:
  `.obsidian/plugins/persos/`
- Default PersOS registry, plus one test metric with several signal
  cues if a long-list mobile check is needed

## Expected Project Commands

```bash
bun install
bun run lint
bun run test
bun run build
```

## Automated Validation

1. Run `bun run test`.
2. Confirm unit coverage includes:
   - no branch into a `signals` stage after low scores
   - high scores preserve selected signal cues
   - metrics without associated signals do not render an empty signal
     section
   - selected cues for high-scoring metrics are included in
     `flaggedSignalIds`
   - skipping a metric clears that metric's score and selected cues
   - reopening an existing entry preloads known saved signals
   - removed or unknown signals are not reintroduced as selectable cues
   - dashboard, trend day-inspection, correlation, and signal-frequency
     regressions still interpret flagged signals from high-score days
3. Run `bun run lint`.
4. Run `bun run build`.

## Latest Validation Status

- Automated validation (`bun run test`, `bun run lint`, `bun run build`):
  passed in the CLI implementation environment.
- Desktop Obsidian manual scenarios: pending; not executable in this CLI
  environment.
- Mobile Obsidian manual scenarios: pending; not executable in this CLI
  environment.

## Scenario 1: High Score Still Shows Signal Cues

1. Open Obsidian desktop and start the daily check-in.
2. On the first metric that has associated signals, verify the score
   buttons and signal checkboxes are visible together.
3. Select score `4` or `5`.
4. Verify the signal checkboxes remain visible.
5. Select one signal cue.
6. Continue through the check-in and submit.
7. Open the saved daily entry and verify the selected signal appears in
   the existing flagged-signal frontmatter list.

## Scenario 2: Low Score Does Not Open A Signal-Only Screen

1. Start or reopen a daily check-in.
2. Select score `1` or `2` for a metric with signals.
3. Select or leave signal cues on the same screen.
4. Press Next.
5. Verify the modal advances directly to the next metric, or to Story if
   it was the final metric.

## Scenario 3: Metrics Without Signals Stay Compact

1. Start a fresh check-in or navigate to a metric with no associated
   signals.
2. Verify the metric still shows its score controls and navigation
   actions.
3. Verify no empty signal heading, container, helper copy, or checkbox
   placeholder is rendered.

## Scenario 4: No Signals Selected

1. Start a fresh check-in.
2. Select scores for all metrics.
3. Leave every visible signal cue unchecked.
4. Submit the check-in.
5. Verify the saved entry has scores and no flagged signal IDs.
6. Confirm the default metric set can still be completed in under
   90 seconds by a familiar user.

## Scenario 5: Navigation Preserves Signal Context

1. Start a fresh check-in.
2. Select a score and one or more signal cues for a metric.
3. Press Next.
4. Press Back.
5. Verify the selected score and signal cues are still selected.
6. Change the score from high to low, then low to high.
7. Verify the selected signal cues remain selected until manually
   cleared.

## Scenario 6: Editing Existing Entry

1. Create a daily entry with at least one high-scoring metric and one
   selected signal cue.
2. Start the daily check-in again for the same day.
3. Verify the existing score is selected and the saved signal cue is
   checked on the same metric screen.
4. Clear the signal cue and submit.
5. Verify the saved entry no longer includes that signal.

## Scenario 7: Mobile Layout

1. Load the plugin in Obsidian mobile.
2. Start the daily check-in.
3. Inspect a metric with several signal cues.
4. Verify score controls, signal rows, and navigation actions are
   reachable without horizontal scrolling.
5. Rotate the device or use a narrow split-screen layout where
   available.
6. Verify long signal names wrap and do not overlap adjacent controls.

## Regression Notes

- Existing dashboard, trend, correlation, and signal-frequency views
  should show the same flagged-signal counts and relationships for
  saved entries, including entries where a signal was flagged on a
  high-score day.
- Existing frontmatter tests remain the contract for daily-entry
  persistence.
- No OpenRouter, LLM, network, settings, or intervention workflow should
  be invoked by this feature.
