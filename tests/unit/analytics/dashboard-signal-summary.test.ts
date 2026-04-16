import { describe, expect, it } from "vitest";
import { buildSignalFrequencyFindings } from "../../../src/analytics/signal-frequency";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";

describe("dashboard signal summary", () => {
  it("counts flagged signals across recent entries", () => {
    const entries = [
      makeDailyEntry("2026-04-14", { "sleep-quality": 1 }, ["afternoon-crash"]),
      makeDailyEntry("2026-04-15", { "sleep-quality": 2 }, ["afternoon-crash", "late-caffeine-dependence"])
    ];
    const findings = buildSignalFrequencyFindings(entries, DEFAULT_REGISTRY);
    expect(findings[0]?.signalId).toBe("afternoon-crash");
    expect(findings[0]?.totalCount).toBe(2);
  });
});
