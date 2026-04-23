import { describe, expect, it } from "vitest";
import { CheckinSession } from "../../../src/domain/checkin-session";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";

describe("CheckinSession skipping", () => {
  it("clears the current metric score and cues when the metric is skipped", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);
    const metric = session.getCurrentMetric();

    session.setScore(metric!.id, 4);
    session.toggleSignal(metric!.id, "afternoon-crash", true);
    session.skipCurrent();

    expect(session.getSkippedMetricIds()).toContain(metric!.id);
    expect(session.getScore(metric!.id)).toBeUndefined();
    expect(session.getSelectedSignals(metric!.id)).toEqual([]);
  });
});
