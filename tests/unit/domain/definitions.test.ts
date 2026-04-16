import { describe, expect, it } from "vitest";
import { DEFAULT_REGISTRY, orderedCheckinMetrics, rootCausesBySignal } from "../../../src/domain/definitions";

describe("definitions", () => {
  it("exposes check-in metrics in stable order with composite last", () => {
    const metrics = orderedCheckinMetrics(DEFAULT_REGISTRY);
    expect(metrics[0]?.id).toBe("sleep-quality");
    expect(metrics.at(-1)?.id).toBe("overall-wellbeing");
  });

  it("links default signals to root causes", () => {
    expect(rootCausesBySignal(DEFAULT_REGISTRY, "late-caffeine-dependence")).toContain("late-stimulation");
  });
});
