import { describe, expect, it } from "vitest";
import { encodeDailyEntry, decodeDailyEntry, encodeIntervention, decodeIntervention } from "../../../src/storage/frontmatter-codec";
import { makeDailyEntry, makeIntervention } from "../../fixtures/daily-entry-fixtures";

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

  it("rejects legacy nested daily entry frontmatter", () => {
    expect(() =>
      decodeDailyEntry(`---
persos:
  schemaVersion: 1.0.0
  entryType: daily-entry
---
Fine day`)
    ).toThrow(/Legacy nested PersOS frontmatter/);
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

  it("rejects legacy nested intervention frontmatter", () => {
    expect(() =>
      decodeIntervention(`---
persos:
  schemaVersion: 1.0.0
  entryType: intervention
---
Notes`)
    ).toThrow(/Legacy nested PersOS frontmatter/);
  });
});
