import { describe, expect, it } from "vitest";
import { cloneRegistry, DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import {
  buildInterventionSuggestionPayload,
  buildPeriodSummaryPayload,
  buildPromptMessages,
  buildSignalExtractionPayload
} from "../../../src/llm";
import { buildDailyEntry, buildIntervention } from "../../support/llm-fixtures";

describe("LLM prompt builders", () => {
  it("builds signal extraction payloads from scrubbed story text and known candidates", () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    const payload = buildSignalExtractionPayload(
      {
        story: "Bad sleep, email person@example.com, path /home/me/vault/day.md",
        alreadyFlaggedSignalIds: ["non-restorative-sleep", "unknown-signal"]
      },
      registry
    );

    expect(payload.storyExcerpt).toContain("[email]");
    expect(payload.storyExcerpt).toContain("[path]");
    expect(payload.alreadyFlaggedSignalIds).toEqual(["non-restorative-sleep"]);
    expect(payload.candidateSignals.map((signal) => signal.id)).not.toContain("non-restorative-sleep");
    expect(payload.candidateSignals.every((signal) => signal.metricId && signal.bucketId)).toBe(true);

    const messages = buildPromptMessages(payload);
    expect(messages.every((message) => typeof message.content === "string")).toBe(true);
    expect(JSON.stringify(messages)).not.toContain("/home/me");
  });

  it("builds period summary payloads from whitelisted fields and 400-character excerpts", () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    const entry = buildDailyEntry({
      story: `${"private ".repeat(100)} email person@example.com`,
      meta: {
        scores: {
          "sleep-quality": 2,
          "unknown-metric": 1
        },
        flaggedSignalIds: ["brain-fog", "unknown-signal"]
      } as never
    });

    const payload = buildPeriodSummaryPayload(
      {
        periodStart: "2026-04-01",
        periodEnd: "2026-04-07",
        entries: [entry],
        activeInterventions: [buildIntervention()]
      },
      registry
    );

    expect(payload.entries[0].scores).toEqual({ "sleep-quality": 2 });
    expect(payload.entries[0].flaggedSignalIds).toEqual(["brain-fog"]);
    expect(payload.entries[0].storyExcerpt?.length).toBeLessThanOrEqual(400);
    expect(payload.entries[0].storyExcerpt).not.toContain("person@example.com");
    expect(JSON.stringify(payload)).not.toContain("notes should not be included");
  });

  it("builds intervention suggestion payloads with one known bottleneck and bounded history", () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    const interventions = Array.from({ length: 12 }, (_item, index) =>
      buildIntervention({
        meta: {
          interventionId: `intervention-${index}`,
          targetBucketId: index === 11 ? "unknown-bucket" : "recovery-bound"
        } as never
      })
    );

    const payload = buildInterventionSuggestionPayload(
      {
        currentBottleneckBucketId: "recovery-bound",
        recentEntries: [buildDailyEntry()],
        recentInterventions: interventions
      },
      registry
    );

    expect(payload.currentBottleneck.bucketId).toBe("recovery-bound");
    expect(payload.interventionHistory).toHaveLength(10);
    expect(payload.interventionHistory.every((item) => item.targetBucketId === "recovery-bound")).toBe(true);
    expect(payload.recentSignals.map((signal) => signal.id)).toContain("brain-fog");
    expect(JSON.stringify(payload)).not.toContain("Private notes");
  });
});
