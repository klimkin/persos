import { describe, expect, it } from "vitest";
import { encodeDailyEntry, decodeDailyEntry, encodeIntervention, decodeIntervention } from "../../../src/storage/frontmatter-codec";
import { makeDailyEntry, makeIntervention } from "../../fixtures/daily-entry-fixtures";

describe("frontmatter codec", () => {
  it("round-trips daily entries", () => {
    const original = makeDailyEntry("2026-04-15", { "sleep-quality": 4 }, ["afternoon-crash"], ["training-quality"], "Fine day");
    expect(decodeDailyEntry(encodeDailyEntry(original))).toEqual(original);
  });

  it("round-trips interventions", () => {
    const original = makeIntervention("2026-04-15");
    expect(decodeIntervention(encodeIntervention(original))).toEqual(original);
  });
});
