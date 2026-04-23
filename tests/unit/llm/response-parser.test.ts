import { describe, expect, it } from "vitest";
import { cloneRegistry, DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import {
  LLMResponseParseError,
  parseInterventionSuggestions,
  parsePeriodSummary,
  parseSignalSuggestions,
  stripMarkdownJsonFence
} from "../../../src/llm";

describe("LLM response parsers", () => {
  it("strips markdown fences and parses signal suggestions with normalization", () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    const content = [
      "```json",
      JSON.stringify({
        suggestions: [
          { signalId: "brain-fog", confidence: 1.4, rationale: "low focus" },
          { signalId: "brain-fog", confidence: 0.2 },
          { signalId: "unknown-signal", confidence: 0.9 }
        ]
      }),
      "```"
    ].join("\n");

    expect(stripMarkdownJsonFence(content)).toContain("suggestions");
    expect(parseSignalSuggestions(content, registry)).toEqual([
      {
        signalId: "brain-fog",
        confidence: 1,
        rationale: "low focus"
      }
    ]);
  });

  it("validates period summaries and filters unknown bucket references", () => {
    const result = parsePeriodSummary(
      JSON.stringify({
        summary: "Recovery was the limiting pattern.",
        keyPatterns: ["sleep"],
        bottleneckBucketIds: ["recovery-bound", "unknown-bucket"]
      }),
      cloneRegistry(DEFAULT_REGISTRY)
    );

    expect(result).toEqual({
      summary: "Recovery was the limiting pattern.",
      keyPatterns: ["sleep"],
      bottleneckBucketIds: ["recovery-bound"]
    });
  });

  it("validates intervention suggestions and malformed JSON", () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);

    expect(
      parseInterventionSuggestions(
        JSON.stringify({
          suggestions: [
            {
              title: "Earlier wind-down",
              rationale: "Sleep signals are active.",
              targetBucketId: "recovery-bound",
              confidence: -1
            },
            {
              title: "Unknown",
              rationale: "Ignore",
              targetBucketId: "unknown-bucket",
              confidence: 1
            }
          ]
        }),
        registry
      )
    ).toEqual([
      {
        title: "Earlier wind-down",
        rationale: "Sleep signals are active.",
        targetBucketId: "recovery-bound",
        confidence: 0
      }
    ]);

    expect(() => parsePeriodSummary("not json", registry)).toThrow(LLMResponseParseError);
  });
});
