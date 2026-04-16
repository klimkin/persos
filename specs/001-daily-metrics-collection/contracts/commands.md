# Commands and View Contracts

## Purpose

This document defines the Obsidian command IDs, view IDs, and user
visible behaviors that the plugin exposes.

## Command Contracts

| Command ID | Title | Behavior |
|-----------|-------|----------|
| `persos:start-daily-checkin` | Start Daily Check-In | Opens the adaptive check-in modal. If today already has an entry, opens the same date for editing. |
| `persos:open-dashboard` | Open PersOS Dashboard | Opens or focuses the dashboard leaf view. |
| `persos:open-trends` | Open PersOS Trends | Opens or focuses the trend leaf view with default 30-day range. |
| `persos:open-correlations` | Open PersOS Correlations | Opens or focuses the correlation leaf view. |
| `persos:open-signal-frequency` | Open Signal Frequency | Opens or focuses the signal frequency leaf view. |
| `persos:add-intervention` | Add Intervention | Opens the intervention modal with default start date of today. |
| `persos:open-intervention-tracker` | Open Intervention Tracker | Opens or focuses the intervention tracker leaf view. |

## View ID Contracts

| View ID | Display Name | Required Capabilities |
|--------|--------------|-----------------------|
| `persos-dashboard` | PersOS Dashboard | Show today’s scores, 7-day bucket averages, active weekly signals, bottleneck, and no-entry CTA. |
| `persos-trend` | PersOS Trend View | Show bucket and metric trends for 14/30/90 day windows and highlight sustained low periods. |
| `persos-correlation` | PersOS Correlation View | Show bucket lag findings, signal-to-outcome findings, keyword highlighting, and collecting-data state. |
| `persos-signal-frequency` | PersOS Signal Frequency | Show all-time and 30-day signal ranking, co-occurrence clusters, and related root causes. |
| `persos-intervention-tracker` | PersOS Intervention Tracker | Show intervention list, before/after comparisons, delta, verdict, and data-remaining state. |

## Modal Contracts

### Daily Check-In Modal

- Presents metrics sequentially.
- Supports `Back`, `Next`, `Skip`, and `Submit`.
- Expands signals immediately after a metric is scored at or below the
  active threshold.
- Stores skipped metrics as missing and excludes them from analytics.
- Final screen includes the story field before submit.

### Intervention Modal

- Collects `description`, `target bucket`, and `start date`.
- Defaults `start date` to today.
- Warns if another intervention has fewer than 7 post days.

## Settings Contracts

- Users can reorder, rename, add, and remove buckets, metrics, and
  signals.
- Settings changes affect future entries and analytics parsing through
  stable IDs, not history rewrites.
- Users can configure:
  - daily notes folder
  - interventions folder
  - signal threshold

## Error-State Contracts

- Missing daily note folder: create it automatically.
- Fewer than required data points: show empty/collecting states, never
  a thrown error in the UI.
- Missing referenced definition ID in history: fall back to stored
  snapshot/display name when available and mark the item as historical.
