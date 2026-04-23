import { describe, expect, it } from "vitest";
import { buildCorrelationFindings } from "../../../src/analytics/correlations";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";

describe("correlations", () => {
  it("finds lagged signal outcomes over the configured window", () => {
    const entries = Array.from({ length: 16 }, (_, index) => {
      const date = `2026-04-${String(index + 1).padStart(2, "0")}`;
      const nextDayLow = index < 15 && index % 2 === 0;
      return makeDailyEntry(
        date,
        { "sleep-quality": nextDayLow ? 1 : 4 },
        index % 2 === 0 ? ["late-caffeine-dependence"] : []
      );
    });
    const findings = buildCorrelationFindings(entries, DEFAULT_REGISTRY, 30);
    expect(findings.some((finding) => finding.kind === "signal-outcome")).toBe(true);
  });

  it("still treats high-score flagged signals as signal-outcome inputs", () => {
    const entries = Array.from({ length: 16 }, (_, index) => {
      const date = `2026-04-${String(index + 1).padStart(2, "0")}`;
      const signalDay = index < 15 && index % 2 === 0;
      return makeDailyEntry(
        date,
        { "sleep-quality": signalDay ? 5 : 1 },
        signalDay ? ["late-caffeine-dependence"] : []
      );
    });

    const finding = buildCorrelationFindings(entries, DEFAULT_REGISTRY, 30).find(
      (item) => item.kind === "signal-outcome" && item.sourceId === "late-caffeine-dependence"
    );

    expect(finding).toBeDefined();
  });
});
