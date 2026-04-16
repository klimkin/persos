import { describe, expect, it } from "vitest";
import { evaluateIntervention, hasInterventionOverlap } from "../../../src/analytics/interventions";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry, makeIntervention } from "../../fixtures/daily-entry-fixtures";

describe("interventions", () => {
  it("classifies improvement after 7 post days", () => {
    const entries = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(Date.UTC(2026, 3, index + 1)).toISOString().slice(0, 10);
      const score = index < 7 ? 2 : 4;
      return makeDailyEntry(date, { "sleep-quality": score, "overall-wellbeing": score });
    });
    const intervention = makeIntervention("2026-04-08");
    const evaluation = evaluateIntervention(entries, DEFAULT_REGISTRY, intervention);
    expect(evaluation.verdict).toBe("improved");
  });

  it("detects overlapping interventions", () => {
    expect(hasInterventionOverlap([makeIntervention("2026-04-10")], "2026-04-15")).toBe(true);
  });
});
