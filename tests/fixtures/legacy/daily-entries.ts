export const legacyFlatDailyEntry = `---
persos-schema-version: 1.0.0
persos-entry-type: daily-entry
persos-entry-date: 2026-04-15
persos-definition-version: 1
persos-signal-threshold: 2
persos-score-sleep-quality: 4
persos-score-focus-clarity: 3
persos-skipped-metric-ids:
  - training-quality
persos-flagged-signal-ids:
  - afternoon-crash
persos-updated-at: 2026-04-15T08:00:00.000Z
---
Fine day`;

export const legacyNestedDailyEntry = `---
persos:
  schemaVersion: 0.9.0
  entryType: daily-entry
  entryDate: 2026-04-14
  definitionVersion: 1
  signalThreshold: 2
  scores:
    sleep-quality: "2"
    focus-clarity: 3
  skippedMetricIds:
    - training-quality
  flaggedSignalIds:
    - afternoon-crash
  updatedAt: 2026-04-14T08:00:00.000Z
---
Nested day`;

export const recoverableMalformedDailyEntry = `---
persos-entry-type: daily-entry
persos-entry-date: 2026-04-13
persos-score-sleep-quality: "5"
---
Recoverable body`;
