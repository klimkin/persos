import { describe, expect, it } from "vitest";
import { encodeDailyEntry, decodeDailyEntry, encodeIntervention, decodeIntervention } from "../../../src/storage/frontmatter-codec";
import { makeDailyEntry, makeIntervention } from "../../fixtures/daily-entry-fixtures";
import {
  legacyFlatDailyEntry,
  legacyNestedDailyEntry,
  recoverableMalformedDailyEntry
} from "../../fixtures/legacy/daily-entries";
import { legacyNestedIntervention } from "../../fixtures/legacy/interventions";
import { DEFAULT_REGISTRY, cloneRegistry } from "../../../src/domain/definitions";
import { RecordingLogger } from "../../support/recording-logger";
import { CURRENT_SCHEMA_VERSION } from "../../../src/storage/migrations";

describe("frontmatter codec", () => {
  it("encodes daily entries with flat persos properties", () => {
    const original = makeDailyEntry("2026-04-15", { "sleep-quality": 4 }, ["afternoon-crash"], ["training-quality"], "Fine day");
    const encoded = encodeDailyEntry(original);

    expect(encoded).toContain("persos-entry-type: daily-entry");
    expect(encoded).toContain("persos-score-sleep-quality: 4");
    expect(encoded).toContain("persos-flagged-signal-ids:");
    expect(encoded).not.toContain("\npersos:\n");
  });

  it("round-trips daily entries", () => {
    const original = makeDailyEntry("2026-04-15", { "sleep-quality": 4 }, ["afternoon-crash"], ["training-quality"], "Fine day");
    expect(decodeDailyEntry(encodeDailyEntry(original))).toEqual(original);
  });

  it("decodes daily entries from flat persos properties", () => {
    const entry = decodeDailyEntry(`---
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
Fine day`);

    expect(entry).toEqual(
      makeDailyEntry(
        "2026-04-15",
        { "sleep-quality": 4, "focus-clarity": 3 },
        ["afternoon-crash"],
        ["training-quality"],
        "Fine day"
      )
    );
  });

  it("migrates legacy flat daily entries to current schema", () => {
    const entry = decodeDailyEntry(legacyFlatDailyEntry);
    expect(entry.meta.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(entry.meta.scores["sleep-quality"]).toBe(4);
    expect(entry.story).toBe("Fine day");
  });

  it("migrates legacy nested daily entries to current schema", () => {
    const entry = decodeDailyEntry(legacyNestedDailyEntry);
    expect(entry.meta.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(entry.meta.scores["sleep-quality"]).toBe(2);
    expect(entry.meta.flaggedSignalIds).toContain("afternoon-crash");
  });

  it("recovers daily entries with missing optional migration fields", () => {
    const entry = decodeDailyEntry(recoverableMalformedDailyEntry);
    expect(entry.meta.scores["sleep-quality"]).toBe(5);
    expect(entry.meta.skippedMetricIds).toEqual([]);
    expect(entry.story).toBe("Recoverable body");
  });

  it("filters unknown registry ids only when registry validation is provided", () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    registry.metrics = registry.metrics.filter((metric) => metric.id !== "sleep-quality");
    registry.signals = registry.signals.filter((signal) => signal.id !== "afternoon-crash");
    const logger = new RecordingLogger();

    const unvalidated = decodeDailyEntry(legacyFlatDailyEntry);
    const validated = decodeDailyEntry(legacyFlatDailyEntry, { registry, logger });

    expect(unvalidated.meta.scores["sleep-quality"]).toBe(4);
    expect(unvalidated.meta.flaggedSignalIds).toContain("afternoon-crash");
    expect(validated.meta.scores["sleep-quality"]).toBeUndefined();
    expect(validated.meta.flaggedSignalIds).not.toContain("afternoon-crash");
    expect(logger.events.map((event) => event.event)).toEqual([
      "orphan_metric_id",
      "orphan_signal_id"
    ]);
  });

  it("round-trips interventions", () => {
    const original = makeIntervention("2026-04-15");
    expect(decodeIntervention(encodeIntervention(original))).toEqual(original);
  });

  it("encodes interventions with flat persos properties", () => {
    const original = makeIntervention("2026-04-15");
    const encoded = encodeIntervention(original);

    expect(encoded).toContain("persos-entry-type: intervention");
    expect(encoded).toContain(`persos-intervention-id: ${original.meta.interventionId}`);
    expect(encoded).not.toContain("\npersos:\n");
  });

  it("decodes interventions from flat persos properties", () => {
    const intervention = decodeIntervention(`---
persos-schema-version: 1.0.0
persos-entry-type: intervention
persos-intervention-id: 2026-04-15-caffeine-cutoff
persos-created-date: 2026-04-15
persos-start-date: 2026-04-15
persos-target-bucket-id: recovery-bound
persos-target-bucket-name-snapshot: recovery-bound
persos-description: caffeine cutoff
persos-status: active
persos-verdict: insufficient-data
persos-updated-at: 2026-04-15T08:00:00.000Z
---
Notes`);

    expect(intervention).toEqual({
      ...makeIntervention("2026-04-15"),
      notes: "Notes"
    });
  });

  it("migrates legacy nested interventions to current schema", () => {
    const intervention = decodeIntervention(legacyNestedIntervention);
    expect(intervention.meta.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(intervention.meta.interventionId).toBe("2026-04-14-walk");
    expect(intervention.notes).toBe("Nested notes");
  });
});
