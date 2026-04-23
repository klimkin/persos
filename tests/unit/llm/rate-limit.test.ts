import { describe, expect, it } from "vitest";
import { cloneRegistry, DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { MIN_LLM_CALL_INTERVAL_MS, suggestSignalsFromStory } from "../../../src/llm";
import {
  buildEnabledLlmSettings,
  createRecordingRequestTransport,
  successfulOpenRouterJson
} from "../../support/llm-fixtures";

describe("LLM local rate limit", () => {
  it("allows one provider attempt then blocks rapid repeats with retryAt", async () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    const settings = buildEnabledLlmSettings();
    const transport = createRecordingRequestTransport({
      json: successfulOpenRouterJson(JSON.stringify({ suggestions: [] }))
    });

    const first = await suggestSignalsFromStory(
      { story: "bad sleep", alreadyFlaggedSignalIds: [] },
      registry,
      settings,
      {
        requestFn: transport,
        now: () => "2026-04-20T08:00:00.000Z"
      }
    );
    const second = await suggestSignalsFromStory(
      { story: "bad sleep again", alreadyFlaggedSignalIds: [] },
      registry,
      settings,
      {
        requestFn: transport,
        now: () => "2026-04-20T08:00:01.000Z"
      }
    );

    expect(first.ok).toBe(true);
    expect(second).toMatchObject({
      ok: false,
      kind: "rate-limited",
      retryAt: new Date(Date.parse("2026-04-20T08:00:00.000Z") + MIN_LLM_CALL_INTERVAL_MS).toISOString()
    });
    expect(transport.calls).toHaveLength(1);
  });
});
