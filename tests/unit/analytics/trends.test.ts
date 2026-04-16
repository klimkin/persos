import { describe, expect, it } from "vitest";
import { buildMetricTrendPoints } from "../../../src/analytics/trends";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";

describe("trends", () => {
  it("marks sustained low windows", () => {
    const entries = [
      makeDailyEntry("2026-04-13", { "sleep-quality": 2 }),
      makeDailyEntry("2026-04-14", { "sleep-quality": 2 }),
      makeDailyEntry("2026-04-15", { "sleep-quality": 1 })
    ];
    const points = buildMetricTrendPoints(entries, DEFAULT_REGISTRY, 14).filter(
      (point) => point.seriesId === "sleep-quality"
    );
    expect(points.every((point) => point.isSustainedLow)).toBe(true);
  });
});
