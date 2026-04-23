import { describe, expect, it } from "vitest";
import {
  DEFAULT_LLM_MODEL,
  getEffectiveLlmModel,
  validateLlmConfiguration
} from "../../../src/llm";
import { buildLlmSettings } from "../../support/llm-fixtures";

describe("LLM model selection", () => {
  it("uses the default model when custom model mode is off", () => {
    expect(getEffectiveLlmModel(buildLlmSettings())).toBe(DEFAULT_LLM_MODEL);
  });

  it("uses a trimmed custom model when custom model mode is on", () => {
    const settings = buildLlmSettings({
      useCustomModel: true,
      customModelName: "  openai/gpt-4.1-mini  "
    });

    expect(getEffectiveLlmModel(settings)).toBe("openai/gpt-4.1-mini");
  });

  it("returns configuration failure for blank custom model", () => {
    const result = validateLlmConfiguration(
      buildLlmSettings({
        openRouterApiKey: "sk-or-test",
        useCustomModel: true,
        customModelName: "  "
      })
    );

    expect(result).toMatchObject({
      ok: false,
      kind: "missing-configuration"
    });
  });
});
