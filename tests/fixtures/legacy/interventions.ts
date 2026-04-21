export const legacyFlatIntervention = `---
persos-schema-version: 1.0.0
persos-entry-type: intervention
persos-intervention-id: 2026-04-15-caffeine-cutoff
persos-created-date: 2026-04-15
persos-start-date: 2026-04-15
persos-target-bucket-id: recovery-bound
persos-target-bucket-name-snapshot: Recovery-bound
persos-description: caffeine cutoff
persos-status: active
persos-verdict: insufficient-data
persos-updated-at: 2026-04-15T08:00:00.000Z
---
Notes`;

export const legacyNestedIntervention = `---
persos:
  schemaVersion: 0.9.0
  entryType: intervention
  interventionId: 2026-04-14-walk
  createdDate: 2026-04-14
  startDate: 2026-04-14
  targetBucketId: load-bound
  targetBucketNameSnapshot: Load-bound
  description: evening walk
  status: active
  verdict: insufficient-data
  updatedAt: 2026-04-14T08:00:00.000Z
---
Nested notes`;

export const historicalBucketIntervention = `---
persos:
  entryType: intervention
  startDate: 2026-04-13
  targetBucketId: old-bucket
  description: historical bucket
---
Historical notes`;
