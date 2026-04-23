import { describe, expect, it } from "vitest";
import { buildSignalFrequencyFindings } from "../../../src/analytics/signal-frequency";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";

describe("signal frequency", () => {
  it("detects co-occurring signals", () => {
    const entries = [
      makeDailyEntry("2026-04-10", { "sleep-quality": 1 }, ["afternoon-crash", "late-caffeine-dependence"]),
      makeDailyEntry("2026-04-11", { "sleep-quality": 1 }, ["afternoon-crash", "late-caffeine-dependence"]),
      makeDailyEntry("2026-04-12", { "sleep-quality": 2 }, ["afternoon-crash"])
    ];
    const finding = buildSignalFrequencyFindings(entries, DEFAULT_REGISTRY).find(
      (item) => item.signalId === "afternoon-crash"
    );
    expect(finding?.cooccurringSignalIds).toContain("late-caffeine-dependence");
  });

  it("excludes orphan signal ids from current findings", () => {
    const entries = [
      makeDailyEntry("2026-04-10", { "sleep-quality": 1 }, ["afternoon-crash", "removed-signal"])
    ];
    const findings = buildSignalFrequencyFindings(entries, DEFAULT_REGISTRY);

    expect(findings.map((finding) => finding.signalId)).toContain("afternoon-crash");
    expect(findings.map((finding) => finding.signalId)).not.toContain("removed-signal");
  });

  it("counts and co-occurs flagged signals from high-score days", () => {
    const entries = [
      makeDailyEntry("2026-04-10", { "sleep-quality": 5 }, ["afternoon-crash", "late-caffeine-dependence"]),
      makeDailyEntry("2026-04-11", { "sleep-quality": 4 }, ["afternoon-crash", "late-caffeine-dependence"]),
      makeDailyEntry("2026-04-12", { "sleep-quality": 5 }, ["afternoon-crash"])
    ];

    const finding = buildSignalFrequencyFindings(entries, DEFAULT_REGISTRY).find(
      (item) => item.signalId === "afternoon-crash"
    );

    expect(finding?.totalCount).toBe(3);
    expect(finding?.cooccurringSignalIds).toContain("late-caffeine-dependence");
  });
});
