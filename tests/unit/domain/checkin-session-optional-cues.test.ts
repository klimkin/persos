import { describe, expect, it } from "vitest";
import { CheckinSession } from "../../../src/domain/checkin-session";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";

describe("CheckinSession optional cues", () => {
  it("omits flaggedSignalIds when visible cues are left unselected", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);

    while (!session.isComplete()) {
      const metric = session.getCurrentMetric();
      if (metric) {
        session.setScore(metric.id, 5);
      }
      session.advance();
    }

    const entry = session.buildEntry("2026-04-15");

    expect(entry.meta.flaggedSignalIds).toEqual([]);
  });
});
