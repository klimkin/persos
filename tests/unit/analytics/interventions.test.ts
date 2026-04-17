import { describe, expect, it } from "vitest";
import {
  appendInterventionClosureNote,
  closeInterventionEntry,
  evaluateIntervention,
  hasInterventionOverlap
} from "../../../src/analytics/interventions";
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

  it("ignores archived interventions for overlap checks", () => {
    const intervention = makeIntervention("2026-04-10");
    intervention.meta.status = "archived";
    expect(hasInterventionOverlap([intervention], "2026-04-15")).toBe(false);
  });

  it("appends an optional closing note section", () => {
    expect(
      appendInterventionClosureNote("Initial note", "improved", {
        closedAt: "2026-04-20T08:00:00.000Z",
        note: "Sleep improved after moving caffeine earlier."
      })
    ).toBe(
      [
        "Initial note",
        "",
        "## Closing Note",
        "Closed: 2026-04-20",
        "Computed verdict: improved",
        "",
        "Sleep improved after moving caffeine earlier."
      ].join("\n")
    );
  });

  it("archives interventions and persists the computed verdict snapshot", () => {
    const entries = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(Date.UTC(2026, 3, index + 1)).toISOString().slice(0, 10);
      const score = index < 7 ? 2 : 4;
      return makeDailyEntry(date, { "sleep-quality": score, "overall-wellbeing": score });
    });
    const intervention = makeIntervention("2026-04-08");
    intervention.notes = "Initial note";
    const evaluation = evaluateIntervention(entries, DEFAULT_REGISTRY, intervention);

    const closed = closeInterventionEntry(intervention, evaluation, {
      closedAt: "2026-04-20T08:00:00.000Z",
      note: "Closing after two stable weeks."
    });

    expect(closed.meta.status).toBe("archived");
    expect(closed.meta.verdict).toBe("improved");
    expect(closed.meta.updatedAt).toBe("2026-04-20T08:00:00.000Z");
    expect(closed.notes).toContain("## Closing Note");
    expect(closed.notes).toContain("Computed verdict: improved");
    expect(closed.notes).toContain("Closing after two stable weeks.");
  });

  it("archives without appending text when the verdict note is empty", () => {
    const intervention = makeIntervention("2026-04-08");
    intervention.notes = "Initial note";
    const closed = closeInterventionEntry(
      intervention,
      {
        interventionId: intervention.meta.interventionId,
        targetBucketId: intervention.meta.targetBucketId,
        baselineAverage: 2,
        postAverage: 2,
        delta: 0,
        verdict: "no-change",
        daysRemaining: 0
      },
      {
        closedAt: "2026-04-20T08:00:00.000Z",
        note: "   "
      }
    );

    expect(closed.notes).toBe("Initial note");
    expect(closed.meta.verdict).toBe("no-change");
    expect(closed.meta.status).toBe("archived");
  });
});
