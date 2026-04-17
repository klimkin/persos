# Data Model: Daily Wellbeing Metrics Collection

## Overview

The plugin has two persisted note types and one settings-backed
definition registry:

1. Daily entry notes
2. Intervention notes
3. Diagnostic definitions and plugin settings

Analytics views operate on derived read models computed from those
sources.

## Entity: BucketDefinition

- **Purpose**: Top-level PersOS diagnostic grouping for metrics and
  root causes.
- **Fields**:
  - `id`: string, stable slug, immutable after creation
  - `displayName`: string, user-editable
  - `kind`: enum `scored | derived`
  - `order`: integer, unique within all buckets
  - `description`: string, optional
  - `metricIds`: string[]
  - `rootCauseIds`: string[]
  - `derivedRule`: string, required only for derived buckets such as
    `recovery-pipeline-bound`
- **Validation**:
  - `id` must be unique across buckets
  - `displayName` must be non-empty
  - `kind=derived` buckets cannot own scored metrics

## Entity: MetricDefinition

- **Purpose**: One scored question in the daily check-in.
- **Fields**:
  - `id`: string, stable slug, immutable
  - `bucketId`: string, FK to `BucketDefinition.id`
  - `displayName`: string
  - `hint`: string
  - `order`: integer, unique within bucket
  - `minScore`: integer, fixed `1`
  - `maxScore`: integer, fixed `5`
  - `signalIds`: string[]
  - `isComposite`: boolean
- **Validation**:
  - `bucketId` must reference an existing bucket
  - Composite metrics cannot also be skipped by default rules
  - Display names may change, IDs may not

## Entity: SignalDefinition

- **Purpose**: Binary diagnostic checkbox surfaced when a metric crosses
  the low-score threshold.
- **Fields**:
  - `id`: string, stable slug
  - `metricId`: string, FK to `MetricDefinition.id`
  - `displayName`: string
  - `description`: string, optional
  - `order`: integer, unique within metric
  - `rootCauseIds`: string[]
- **Validation**:
  - Signals must belong to exactly one metric
  - `rootCauseIds` may be empty only for custom user-created signals

## Entity: RootCauseDefinition

- **Purpose**: Human-readable explanation surfaced from recurring
  signals.
- **Fields**:
  - `id`: string, stable slug
  - `bucketId`: string, FK to `BucketDefinition.id`
  - `displayName`: string
  - `description`: string, optional
  - `signalIds`: string[]
- **Validation**:
  - Each root cause belongs to one bucket
  - `signalIds` must reference signals that ultimately belong to the
    same bucket

## Entity: DefinitionRegistry

- **Purpose**: Persist user-customizable diagnostic definitions and
  plugin configuration.
- **Fields**:
  - `schemaVersion`: semver string
  - `definitionVersion`: integer, incremented when definitions change
  - `dailyNotesFolder`: vault-relative path
  - `interventionsFolder`: vault-relative path
  - `signalThreshold`: integer, default `2`
  - `buckets`: `BucketDefinition[]`
  - `metrics`: `MetricDefinition[]`
  - `signals`: `SignalDefinition[]`
  - `rootCauses`: `RootCauseDefinition[]`
- **Validation**:
  - Folder paths must be vault-relative and normalized
  - Threshold must be within `1..5`
  - Deleting a definition cannot rewrite historical notes; it only
    removes it from future forms

## Entity: DailyEntryNote

- **Purpose**: Canonical persisted record for one day’s check-in.
- **Storage**: One Markdown file per day in the configured daily notes
  folder, with flat root-level YAML properties prefixed by `persos-`.
- **Fields**:
  - `schemaVersion`: semver string
  - `entryType`: literal `daily-entry`
  - `entryDate`: ISO date string `YYYY-MM-DD`
  - `definitionVersion`: integer snapshot from settings
  - `signalThreshold`: integer used at submission time
  - `scores`: map `<metricId, 1..5>`
  - `skippedMetricIds`: string[]
  - `flaggedSignalIds`: string[]
  - `story`: markdown body text
  - `updatedAt`: ISO datetime string
- **Frontmatter encoding**:
  - fixed metadata fields use flat keys such as
    `persos-entry-type` and `persos-updated-at`
  - each score is stored as its own property using
    `persos-score-<metricId>: <1..5>`
  - skipped and flagged IDs are stored as YAML lists under
    `persos-skipped-metric-ids` and `persos-flagged-signal-ids`
- **Validation**:
  - One note per `entryDate`
  - A metric cannot exist in both `scores` and `skippedMetricIds`
  - Score values must be integers from `1..5`
  - `flaggedSignalIds` must be unique
  - Signals should reference definitions attached to metrics scored at
    or below the submission threshold unless an older entry is being
    edited after settings changed
- **State transitions**:
  - `in-progress` is UI-only and not persisted
  - `completed` note created on submit
  - `edited` note overwrites same-day persisted note

## Entity: InterventionNote

- **Purpose**: User-declared experiment tracked across pre/post windows.
- **Storage**: One Markdown file per intervention in the configured
  interventions folder, with flat root-level YAML properties prefixed
  by `persos-`.
- **Fields**:
  - `schemaVersion`: semver string
  - `entryType`: literal `intervention`
  - `interventionId`: stable slug or ULID
  - `createdDate`: ISO date string
  - `startDate`: ISO date string
  - `targetBucketId`: string
  - `targetBucketNameSnapshot`: string
  - `description`: string
  - `status`: enum `active | collecting | evaluated | archived`
  - `verdict`: enum `improved | no-change | worsened | insufficient-data`
  - `updatedAt`: ISO datetime string
  - `notes`: markdown body text, optional
- **Frontmatter encoding**:
  - fixed metadata fields use flat keys such as
    `persos-entry-type`, `persos-intervention-id`, and
    `persos-target-bucket-id`
- **Validation**:
  - `targetBucketId` may reference a deleted bucket historically; the
    snapshot name is retained for display
  - Only one active intervention should be in the 7-day observation
    window at a time; additional ones trigger a warning
- **State transitions**:
  - `active` on creation
  - `collecting` until 7 post-days are available
  - `evaluated` once comparison windows can be computed
  - `archived` optional manual state for old interventions

## Derived Read Model: BucketDailyScore

- **Purpose**: Normalized per-day score used by dashboard and trends.
- **Fields**:
  - `entryDate`
  - `bucketId`
  - `scoreAverage`
  - `metricCount`
  - `missingMetricCount`
- **Rules**:
  - `missingMetricCount` includes skipped metrics and absent optional
    metrics
  - Averages exclude missing/skipped metrics

## Derived Read Model: TrendPoint

- **Purpose**: Time-series datapoint for bucket or metric views.
- **Fields**:
  - `seriesId`
  - `entryDate`
  - `value`
  - `isSustainedLow`

## Derived Read Model: CorrelationFinding

- **Purpose**: Descriptive signal or bucket co-movement surfaced in the
  Correlation view.
- **Fields**:
  - `sourceId`
  - `targetId`
  - `kind`: enum `bucket-lag | signal-outcome | story-keyword`
  - `lagDays`: integer `0..3`
  - `supportCount`: integer
  - `matchRate`: float `0..1`
  - `windowDays`: integer `30 | 90`
- **Rules**:
  - Surface only if `supportCount >= 3` and `matchRate >= 0.60`

## Derived Read Model: SignalFrequencyFinding

- **Purpose**: Ranking and co-occurrence output for recurring signals.
- **Fields**:
  - `signalId`
  - `totalCount`
  - `last30DaysCount`
  - `cooccurringSignalIds`
  - `rootCauseIds`

## Derived Read Model: InterventionEvaluation

- **Purpose**: Before/after comparison for a single intervention.
- **Fields**:
  - `interventionId`
  - `targetBucketId`
  - `baselineAverage`
  - `postAverage`
  - `delta`
  - `verdict`
  - `daysRemaining`
- **Rules**:
  - `delta >= 0.5` => `improved`
  - `delta <= -0.5` => `worsened`
  - otherwise => `no-change`
  - fewer than 7 post days => `insufficient-data`
