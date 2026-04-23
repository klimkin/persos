import { describe, expect, it } from "vitest";
import { cloneRegistry, DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import {
  summarizePeriod,
  suggestInterventions,
  suggestSignalsFromStory
} from "../../../src/llm";
import {
  buildDailyEntry,
  buildEnabledLlmSettings,
  buildIntervention,
  buildLlmSettings,
  createRecordingRequestTransport,
  successfulOpenRouterJson
} from "../../support/llm-fixtures";

describe("LLM orchestrators", () => {
  it("returns local failures before provider calls", async () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    const transport = createRecordingRequestTransport();

    await expect(
      suggestSignalsFromStory(
        { story: "bad sleep", alreadyFlaggedSignalIds: [] },
        registry,
        buildLlmSettings({ features: { signalExtraction: true, periodSummary: false, interventionSuggestions: false } }),
        { requestFn: transport }
      )
    ).resolves.toMatchObject({ ok: false, kind: "missing-configuration" });

    await expect(
      suggestSignalsFromStory(
        { story: "bad sleep", alreadyFlaggedSignalIds: [] },
        registry,
        buildEnabledLlmSettings({ useCustomModel: true, customModelName: "  " }),
        { requestFn: transport }
      )
    ).resolves.toMatchObject({ ok: false, kind: "missing-configuration" });

    await expect(
      suggestSignalsFromStory(
        { story: "bad sleep", alreadyFlaggedSignalIds: [] },
        registry,
        buildLlmSettings({ openRouterApiKey: "sk-or-test" }),
        { requestFn: transport }
      )
    ).resolves.toMatchObject({ ok: false, kind: "feature-disabled" });

    expect(transport.calls).toHaveLength(0);
  });

  it("returns valid successes and records metadata without raw prompts", async () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    const settings = buildEnabledLlmSettings();
    const transport = createRecordingRequestTransport({
      json: successfulOpenRouterJson(
        JSON.stringify({
          suggestions: [{ signalId: "brain-fog", confidence: 0.7, rationale: "focus was low" }]
        })
      )
    });

    const result = await suggestSignalsFromStory(
      { story: "I had brain fog. Email person@example.com", alreadyFlaggedSignalIds: [] },
      registry,
      settings,
      {
        requestFn: transport,
        now: () => "2026-04-20T08:00:00.000Z"
      }
    );

    expect(result).toMatchObject({
      ok: true,
      value: [{ signalId: "brain-fog", confidence: 0.7 }]
    });
    expect(settings.callLog).toHaveLength(1);
    expect(JSON.stringify(settings.callLog)).not.toContain("person@example.com");
    expect(JSON.stringify(settings.callLog)).not.toContain("brain fog");
  });

  it("maps provider and parser failures to recoverable outcomes", async () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);

    await expect(
      suggestSignalsFromStory(
        { story: "bad sleep", alreadyFlaggedSignalIds: [] },
        registry,
        buildEnabledLlmSettings(),
        {
          requestFn: createRecordingRequestTransport({ status: 401 }),
          now: () => "2026-04-20T08:00:00.000Z"
        }
      )
    ).resolves.toMatchObject({ ok: false, kind: "authentication" });

    await expect(
      suggestSignalsFromStory(
        { story: "bad sleep", alreadyFlaggedSignalIds: [] },
        registry,
        buildEnabledLlmSettings(),
        {
          requestFn: createRecordingRequestTransport({ json: successfulOpenRouterJson("not json") }),
          now: () => "2026-04-20T09:00:00.000Z"
        }
      )
    ).resolves.toMatchObject({ ok: false, kind: "invalid-response" });
  });

  it("supports all three request types through injected transport", async () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);

    await expect(
      summarizePeriod(
        {
          periodStart: "2026-04-01",
          periodEnd: "2026-04-07",
          entries: [buildDailyEntry()],
          activeInterventions: [buildIntervention()]
        },
        registry,
        buildEnabledLlmSettings(),
        {
          requestFn: createRecordingRequestTransport({
            json: successfulOpenRouterJson(
              JSON.stringify({
                summary: "Sleep constrained the week.",
                keyPatterns: ["sleep"],
                bottleneckBucketIds: ["recovery-bound"]
              })
            )
          }),
          now: () => "2026-04-20T10:00:00.000Z"
        }
      )
    ).resolves.toMatchObject({ ok: true, value: { summary: "Sleep constrained the week." } });

    await expect(
      suggestInterventions(
        {
          currentBottleneckBucketId: "recovery-bound",
          recentEntries: [buildDailyEntry()],
          recentInterventions: [buildIntervention()]
        },
        registry,
        buildEnabledLlmSettings(),
        {
          requestFn: createRecordingRequestTransport({
            json: successfulOpenRouterJson(
              JSON.stringify({
                suggestions: [
                  {
                    title: "Morning light",
                    rationale: "Support recovery.",
                    targetBucketId: "recovery-bound",
                    confidence: 0.8
                  }
                ]
              })
            )
          }),
          now: () => "2026-04-20T11:00:00.000Z"
        }
      )
    ).resolves.toMatchObject({ ok: true, value: [{ title: "Morning light" }] });
  });
});
