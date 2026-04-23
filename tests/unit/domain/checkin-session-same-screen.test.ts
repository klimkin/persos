import { describe, expect, it } from "vitest";
import { CheckinSession } from "../../../src/domain/checkin-session";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";

describe("CheckinSession same-screen scoring", () => {
  it("advances directly to the next metric instead of a signal-only stage", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);
    const metric = session.getCurrentMetric();

    expect(metric?.id).toBe("sleep-quality");

    session.setScore(metric!.id, 1);
    session.advance();

    expect(session.getStage()).toBe("score");
    expect(session.getCurrentMetric()?.id).toBe("sleep-duration");
  });
});
