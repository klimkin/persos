import { describe, expect, it } from "vitest";
import { CheckinSession } from "../../../src/domain/checkin-session";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";

describe("CheckinSession navigation", () => {
  it("restores selected cues when navigating back to the parent metric", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);
    const firstMetric = session.getCurrentMetric();

    session.setScore(firstMetric!.id, 4);
    session.toggleSignal(firstMetric!.id, "afternoon-crash", true);
    session.advance();

    expect(session.getCurrentMetric()?.id).toBe("sleep-duration");

    session.goBack();

    expect(session.getCurrentMetric()?.id).toBe("sleep-quality");
    expect(session.getScore("sleep-quality")).toBe(4);
    expect(session.getSelectedSignals("sleep-quality")).toEqual(["afternoon-crash"]);
  });
});
