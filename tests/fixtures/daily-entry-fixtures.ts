import { DailyEntry } from "../../src/domain/daily-entry";
import { InterventionEntry } from "../../src/domain/intervention";
import { CURRENT_SCHEMA_VERSION } from "../../src/storage/migrations";

export function makeDailyEntry(
  entryDate: string,
  scores: Record<string, number>,
  flaggedSignalIds: string[] = [],
  skippedMetricIds: string[] = [],
  story = ""
): DailyEntry {
  return {
    meta: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      entryType: "daily-entry",
      entryDate,
      definitionVersion: 1,
      signalThreshold: 2,
      scores,
      skippedMetricIds,
      flaggedSignalIds,
      updatedAt: `${entryDate}T08:00:00.000Z`
    },
    story
  };
}

export function makeIntervention(
  startDate: string,
  targetBucketId = "recovery-bound",
  description = "caffeine cutoff"
): InterventionEntry {
  return {
    meta: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      entryType: "intervention",
      interventionId: `${startDate}-${description.replace(/\s+/g, "-")}`,
      createdDate: startDate,
      startDate,
      targetBucketId,
      targetBucketNameSnapshot: targetBucketId,
      description,
      status: "active",
      verdict: "insufficient-data",
      updatedAt: `${startDate}T08:00:00.000Z`
    },
    notes: ""
  };
}
