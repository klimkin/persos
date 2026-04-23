import { describe, expect, it } from "vitest";
import { CheckinSession } from "../../../src/domain/checkin-session";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";

describe("CheckinSession editing", () => {
  it("prefills high-score flagged signals from an existing entry on the parent metric", () => {
    const entry = makeDailyEntry(
      "2026-04-15",
      { "sleep-quality": 5, "sleep-duration": 4 },
      ["afternoon-crash"]
    );

    const session = new CheckinSession(DEFAULT_REGISTRY, entry);

    expect(session.getCurrentMetric()?.id).toBe("sleep-quality");
    expect(session.getScore("sleep-quality")).toBe(5);
    expect(session.getSelectedSignals("sleep-quality")).toEqual(["afternoon-crash"]);
  });
});
