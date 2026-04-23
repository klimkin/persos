import { describe, expect, it } from "vitest";
import { CheckinSession } from "../../../src/domain/checkin-session";
import { cloneRegistry, DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";

describe("CheckinSession removed signals", () => {
  it("does not reintroduce removed cues when editing an existing entry", () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    registry.signals = registry.signals.filter((signal) => signal.id !== "afternoon-crash");
    const sleepQuality = registry.metrics.find((metric) => metric.id === "sleep-quality");
    sleepQuality!.signalIds = sleepQuality!.signalIds.filter((signalId) => signalId !== "afternoon-crash");

    const entry = makeDailyEntry("2026-04-15", { "sleep-quality": 5 }, ["afternoon-crash"]);
    const session = new CheckinSession(registry, entry);

    expect(session.getSelectedSignals("sleep-quality")).toEqual([]);
    expect(session.availableSignals("sleep-quality").map((signal) => signal.id)).not.toContain("afternoon-crash");
  });
});
