import { describe, expect, it } from "vitest";
import { computeDashboardSummary } from "../../../src/analytics/bucket-rollups";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";

describe("bucket rollups", () => {
  it("computes a bottleneck from weekly averages", () => {
    const entries = [
      makeDailyEntry("2026-04-13", { "sleep-quality": 2, "physical-recovery": 4, "stress-level": 4, hydration: 4, "soreness-pain": 4, "overall-wellbeing": 3 }),
      makeDailyEntry("2026-04-14", { "sleep-quality": 2, "physical-recovery": 4, "stress-level": 4, hydration: 4, "soreness-pain": 4, "overall-wellbeing": 3 }),
      makeDailyEntry("2026-04-15", { "sleep-quality": 1, "physical-recovery": 4, "stress-level": 4, hydration: 4, "soreness-pain": 4, "overall-wellbeing": 2 })
    ];
    const summary = computeDashboardSummary(entries, DEFAULT_REGISTRY, "2026-04-15");
    expect(summary.bottleneckBucketId).toBe("recovery-bound");
  });
});
