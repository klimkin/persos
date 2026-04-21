import { describe, expect, it } from "vitest";
import { CheckinSession } from "../../../src/domain/checkin-session";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { CURRENT_SCHEMA_VERSION } from "../../../src/storage/migrations";

describe("CheckinSession", () => {
  it("branches into signal stage for low scores", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);
    const metric = session.getCurrentMetric();
    expect(metric?.id).toBe("sleep-quality");
    session.setScore(metric!.id, 1);
    session.advance();
    expect(session.getStage()).toBe("signals");
  });

  it("branches into signal stage for metrics that were previously unsignaled", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);
    session.setScore("sleep-quality", 4);
    session.advance();
    const metric = session.getCurrentMetric();
    expect(metric?.id).toBe("sleep-duration");
    session.setScore(metric!.id, 2);
    session.advance();
    expect(session.getStage()).toBe("signals");
  });

  it("stores skipped metrics as missing in the built entry", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);
    session.skipCurrent();
    const next = session.getCurrentMetric();
    session.setScore(next!.id, 4);
    session.advance();
    while (!session.isComplete()) {
      const metric = session.getCurrentMetric();
      if (metric) {
        session.setScore(metric.id, 4);
      }
      session.advance();
    }
    const entry = session.buildEntry("2026-04-15");
    expect(entry.meta.skippedMetricIds).toContain("sleep-quality");
    expect(entry.meta.scores["sleep-quality"]).toBeUndefined();
  });

  it("uses injected timestamps and current schema for built entries", () => {
    const session = new CheckinSession(DEFAULT_REGISTRY);
    while (!session.isComplete()) {
      const metric = session.getCurrentMetric();
      if (metric) {
        session.setScore(metric.id, 4);
      }
      session.advance();
    }

    const entry = session.buildEntry("2026-04-15", "2026-04-15T10:00:00.000Z");

    expect(entry.meta.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(entry.meta.updatedAt).toBe("2026-04-15T10:00:00.000Z");
  });
});
