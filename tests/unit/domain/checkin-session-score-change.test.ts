import { describe, expect, it } from "vitest";
import { CheckinSession } from "../../../src/domain/checkin-session";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";

describe("CheckinSession score changes", () => {
  it("preserves selected cues when a score changes across the old threshold", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);
    const metric = session.getCurrentMetric();

    session.setScore(metric!.id, 1);
    session.toggleSignal(metric!.id, "afternoon-crash", true);
    session.setScore(metric!.id, 5);
    session.setScore(metric!.id, 2);

    expect(session.getSelectedSignals(metric!.id)).toEqual(["afternoon-crash"]);
  });
});
