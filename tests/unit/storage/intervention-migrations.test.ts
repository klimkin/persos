import { describe, expect, it } from "vitest";
import { decodeIntervention, encodeIntervention } from "../../../src/storage/frontmatter-codec";
import { CURRENT_SCHEMA_VERSION } from "../../../src/storage/migrations";
import { makeIntervention } from "../../fixtures/daily-entry-fixtures";
import {
  historicalBucketIntervention,
  legacyFlatIntervention,
  legacyNestedIntervention
} from "../../fixtures/legacy/interventions";

describe("intervention migrations", () => {
  it("keeps current flat interventions readable", () => {
    const intervention = makeIntervention("2026-04-15");
    expect(decodeIntervention(encodeIntervention(intervention))).toEqual(intervention);
  });

  it("migrates legacy flat interventions", () => {
    const intervention = decodeIntervention(legacyFlatIntervention);
    expect(intervention.meta.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(intervention.meta.description).toBe("caffeine cutoff");
  });

  it("migrates legacy nested interventions", () => {
    const intervention = decodeIntervention(legacyNestedIntervention);
    expect(intervention.meta.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(intervention.meta.targetBucketNameSnapshot).toBe("Load-bound");
  });

  it("keeps historical bucket ids loadable", () => {
    const intervention = decodeIntervention(historicalBucketIntervention);
    expect(intervention.meta.targetBucketId).toBe("old-bucket");
    expect(intervention.meta.targetBucketNameSnapshot).toBe("old-bucket");
  });
});
