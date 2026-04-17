# Quickstart: Daily Wellbeing Metrics Collection

## Purpose

Validate the planned Obsidian plugin workflow once the implementation
is scaffolded.

## Prerequisites

- Bun installed locally
- Obsidian desktop and an Android test device or emulator
- A development vault with the plugin symlinked or copied into:
  `.obsidian/plugins/persos/`

## Expected Project Commands

```bash
bun install
bun run lint
bun run test
bun run build
```

If a watch workflow is added during implementation, it should remain
esbuild-based and produce `main.js`, `manifest.json`, and `styles.css`
for the plugin folder.

## Initial Plugin Validation

1. Enable the plugin in Obsidian.
2. Open plugin settings and confirm the default PersOS definition set
   loads:
   - 6 buckets
   - 21 scored metrics
   - signal threshold default of `2`
3. Confirm the configured folders exist or are created automatically:
   - `PersOS/daily/`
   - `PersOS/interventions/`

## Scenario 1: Good-Day Check-In

1. Trigger `Start Daily Check-In`.
2. Score every metric `3` or higher.
3. Add a short story and submit.
4. Verify:
   - completion takes less than 60 seconds on mobile
   - no signal prompts appear
   - one daily Markdown note is created
   - frontmatter contains `persos-entry-type: daily-entry`
   - story text is stored in the Markdown body

## Scenario 2: Low-Score Signal Expansion

1. Start a new or editable daily check-in.
2. Score one metric at `1` or `2`.
3. Verify its signals appear immediately before advancing.
4. Submit and inspect the note.
5. Verify:
   - flagged signal IDs are persisted in frontmatter
   - dashboard active signals update without reopening the app

## Scenario 3: Skipped Metric Semantics

1. Start a check-in on a day where one metric is not applicable.
2. Use `Skip` for that metric.
3. Submit and open the created note.
4. Verify:
   - skipped metric ID appears in `persos-skipped-metric-ids`
   - the skipped metric does not appear in any `persos-score-<metric-id>` property
   - bucket averages and trends ignore that metric for the day

## Scenario 4: View Validation

1. Seed at least 14 days of entries.
2. Open each view through the command palette:
   - Dashboard
   - Trend
   - Correlation
   - Signal Frequency
   - Intervention Tracker
3. Verify:
   - dashboard shows current bottleneck and 7-day averages
   - trend view supports 14/30/90 day ranges
   - correlation view shows collecting-data state before 14 days
   - signal frequency view ranks signals correctly
   - no view requires horizontal scrolling on mobile

## Scenario 5: Intervention Tracking

1. Trigger `Add Intervention`.
2. Create an intervention targeting a known bucket.
3. Confirm an intervention note is created in the interventions folder.
4. After enough seeded data exists, open Intervention Tracker.
5. Verify:
   - before/after averages use 7-day windows
   - verdict follows the `±0.5` rule
   - creating a second intervention before 7 post days triggers a
     warning

## Validation Commands

- `bun run lint`
- `bun run test`
- `bun run build`

## Regression Checks

- Rename a metric in settings and confirm historical trends stay
  continuous.
- Open Obsidian on Android and confirm the plugin works offline.
- Confirm no network traffic is required for any feature path.
