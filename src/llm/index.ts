export * from "./types";
export * from "./privacy";
export * from "./prompt-builder";
export * from "./openrouter-client";
export * from "./response-parser";
export * from "./telemetry";

import type { DefinitionRegistry } from "../domain/definitions";
import {
  buildInterventionSuggestionPayload,
  buildPeriodSummaryPayload,
  buildPromptMessages,
  buildSignalExtractionPayload
} from "./prompt-builder";
import {
  OpenRouterAuthError,
  OpenRouterInvalidResponseError,
  OpenRouterNetworkError,
  OpenRouterRateLimitError,
  OpenRouterServerError,
  sendOpenRouterRequest
} from "./openrouter-client";
import {
  LLMResponseParseError,
  parseInterventionSuggestions,
  parsePeriodSummary,
  parseSignalSuggestions
} from "./response-parser";
import {
  approximatePayloadSize,
  approximateTextSize,
  recordLlmCall
} from "./telemetry";
import {
  getEffectiveLlmModel,
  InterventionSuggestion,
  InterventionSuggestionInput,
  LLM_FEATURE_BY_REQUEST_TYPE,
  LLMFailureKind,
  LLMOrchestratorOptions,
  LLMOutcome,
  LLMRequestType,
  LLMSettings,
  MIN_LLM_CALL_INTERVAL_MS,
  PeriodSummaryInput,
  PeriodSummaryResult,
  SignalExtractionInput,
  SignalSuggestion,
  validateLlmConfiguration
} from "./types";

export async function suggestSignalsFromStory(
  input: SignalExtractionInput,
  registry: DefinitionRegistry,
  settings: LLMSettings,
  options: LLMOrchestratorOptions = {}
): Promise<LLMOutcome<SignalSuggestion[]>> {
  return runLlmRequest("signal-extraction", registry, settings, options, () => {
    const payload = buildSignalExtractionPayload(input, registry);
    return {
      payload,
      parser: (content: string) => parseSignalSuggestions(content, registry)
    };
  });
}

export async function summarizePeriod(
  input: PeriodSummaryInput,
  registry: DefinitionRegistry,
  settings: LLMSettings,
  options: LLMOrchestratorOptions = {}
): Promise<LLMOutcome<PeriodSummaryResult>> {
  return runLlmRequest("period-summary", registry, settings, options, () => {
    const payload = buildPeriodSummaryPayload(input, registry);
    return {
      payload,
      parser: (content: string) => parsePeriodSummary(content, registry)
    };
  });
}

export async function suggestInterventions(
  input: InterventionSuggestionInput,
  registry: DefinitionRegistry,
  settings: LLMSettings,
  options: LLMOrchestratorOptions = {}
): Promise<LLMOutcome<InterventionSuggestion[]>> {
  return runLlmRequest("intervention-suggestions", registry, settings, options, () => {
    const payload = buildInterventionSuggestionPayload(input, registry);
    return {
      payload,
      parser: (content: string) => parseInterventionSuggestions(content, registry)
    };
  });
}

async function runLlmRequest<T>(
  requestType: LLMRequestType,
  registry: DefinitionRegistry,
  settings: LLMSettings,
  options: LLMOrchestratorOptions,
  prepare: () => { payload: unknown; parser: (content: string) => T }
): Promise<LLMOutcome<T>> {
  const now = options.now ?? (() => new Date().toISOString());
  const startedAt = now();
  let model = getEffectiveLlmModel(settings) || "unconfigured";
  let approxRequestChars = 0;
  let approxResponseChars = 0;

  const finish = async (outcome: LLMOutcome<T>): Promise<LLMOutcome<T>> => {
    const finishedAt = now();
    settings.callLog = recordLlmCall(settings.callLog, {
      feature: requestType,
      model,
      startedAt,
      finishedAt,
      approxRequestChars,
      approxResponseChars,
      outcome
    });
    await options.persistSettings?.();
    return outcome;
  };

  const featureKey = LLM_FEATURE_BY_REQUEST_TYPE[requestType];
  if (!settings.features[featureKey]) {
    return finish(failure("feature-disabled", "Enable this LLM feature before using it."));
  }

  const configuration = validateLlmConfiguration(settings);
  if (!configuration.ok) {
    return finish(configuration);
  }
  model = configuration.value;

  const rateLimit = getLocalRateLimit(settings.lastCallAt, startedAt);
  if (rateLimit) {
    return finish({
      ok: false,
      kind: "rate-limited",
      message: "Wait before sending another LLM request.",
      retryAt: rateLimit
    });
  }

  let prepared: ReturnType<typeof prepare>;
  try {
    prepared = prepare();
  } catch {
    return finish(failure("invalid-response", "The LLM request payload could not be prepared."));
  }

  const messages = buildPromptMessages(prepared.payload as never);
  approxRequestChars = approximatePayloadSize(prepared.payload);
  settings.lastCallAt = startedAt;

  try {
    const response = await sendOpenRouterRequest(
      {
        apiKey: settings.openRouterApiKey.trim(),
        model,
        messages
      },
      options.requestFn
    );
    const content = response.choices[0]?.message?.content ?? "";
    approxResponseChars = approximateTextSize(content);
    return finish({ ok: true, value: prepared.parser(content) });
  } catch (error) {
    return finish(mapErrorToOutcome(error, startedAt));
  }
}

function getLocalRateLimit(lastCallAt: string | undefined, now: string): string | null {
  if (!lastCallAt) {
    return null;
  }
  const lastTime = Date.parse(lastCallAt);
  const nowTime = Date.parse(now);
  if (!Number.isFinite(lastTime) || !Number.isFinite(nowTime)) {
    return null;
  }
  const retryAt = lastTime + MIN_LLM_CALL_INTERVAL_MS;
  return nowTime < retryAt ? new Date(retryAt).toISOString() : null;
}

function mapErrorToOutcome(error: unknown, startedAt: string): LLMOutcome<never> {
  if (error instanceof OpenRouterAuthError) {
    return failure("authentication", "OpenRouter rejected the configured API key.");
  }
  if (error instanceof OpenRouterRateLimitError) {
    return {
      ok: false,
      kind: "rate-limited",
      message: "OpenRouter rate limited the request.",
      retryAt: new Date(Date.parse(startedAt) + (error.retryAfterSeconds ?? 30) * 1_000).toISOString()
    };
  }
  if (error instanceof OpenRouterNetworkError) {
    return failure("network", "The OpenRouter request could not be completed.");
  }
  if (error instanceof OpenRouterServerError) {
    return failure("provider", "OpenRouter returned a provider error.");
  }
  if (error instanceof OpenRouterInvalidResponseError || error instanceof LLMResponseParseError) {
    return failure("invalid-response", "OpenRouter returned a response PersOS could not use.");
  }
  return failure("provider", "The LLM request failed.");
}

function failure(kind: LLMFailureKind, message: string): LLMOutcome<never> {
  return { ok: false, kind, message };
}
