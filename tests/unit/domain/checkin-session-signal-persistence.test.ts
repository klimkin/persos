import { describe, expect, it } from "vitest";
import { CheckinSession } from "../../../src/domain/checkin-session";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";

describe("CheckinSession flagged-signal persistence", () => {
  it("keeps selected signals for a high-scoring metric in the saved entry", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);
    const firstMetric = session.getCurrentMetric();

    session.setScore(firstMetric!.id, 5);
    session.toggleSignal(firstMetric!.id, "afternoon-crash", true);
    session.advance();

    while (!session.isComplete()) {
      const metric = session.getCurrentMetric();
      if (metric) {
        session.setScore(metric.id, 4);
      }
      session.advance();
    }

    const entry = session.buildEntry("2026-04-15");

    expect(entry.meta.flaggedSignalIds).toContain("afternoon-crash");
  });
});
