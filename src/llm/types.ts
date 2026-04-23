import type { DailyEntry } from "../domain/daily-entry";
import type { DefinitionRegistry } from "../domain/definitions";
import type { InterventionEntry } from "../domain/intervention";

export const DEFAULT_LLM_MODEL = "z-ai/glm-5.1";
export const MIN_LLM_CALL_INTERVAL_MS = 30_000;
export const LLM_CALL_LOG_LIMIT = 50;
export const LLM_ACTIVITY_DISPLAY_LIMIT = 10;
export const STORY_EXCERPT_LIMIT = 400;

export type LLMRequestType =
  | "signal-extraction"
  | "period-summary"
  | "intervention-suggestions";

export type LLMFailureKind =
  | "missing-configuration"
  | "feature-disabled"
  | "rate-limited"
  | "authentication"
  | "network"
  | "provider"
  | "invalid-response";

export type LLMOutcome<T> =
  | { ok: true; value: T }
  | { ok: false; kind: LLMFailureKind; message: string; retryAt?: string };

export interface LLMFeatureFlags {
  signalExtraction: boolean;
  periodSummary: boolean;
  interventionSuggestions: boolean;
}

export interface LLMCallRecord {
  id: string;
  feature: LLMRequestType;
  model: string;
  startedAt: string;
  durationMs: number;
  approxRequestChars: number;
  approxResponseChars: number;
  outcome: {
    ok: boolean;
    kind: string;
  };
}

export interface LLMSettings {
  openRouterApiKey: string;
  model: string;
  useCustomModel: boolean;
  customModelName: string;
  features: LLMFeatureFlags;
  callLog: LLMCallRecord[];
  lastCallAt?: string;
}

export interface OpenRouterMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OpenRouterConfig {
  apiKey: string;
  model: string;
  messages: OpenRouterMessage[];
  maxTokens?: number;
  temperature?: number;
}

export interface OpenRouterResponse {
  id?: string;
  model?: string;
  choices: Array<{
    finish_reason?: string | null;
    message?: {
      role?: string;
      content?: string | null;
    };
    error?: {
      code: number;
      message: string;
      metadata?: Record<string, unknown>;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

export interface SignalExtractionInput {
  story: string;
  alreadyFlaggedSignalIds: string[];
}

export interface PreparedSignalExtractionPayload {
  requestType: "signal-extraction";
  storyExcerpt: string;
  candidateSignals: Array<{
    id: string;
    name: string;
    metricId: string;
    bucketId: string;
    description?: string;
  }>;
  alreadyFlaggedSignalIds: string[];
}

export interface PeriodSummaryInput {
  periodStart: string;
  periodEnd: string;
  entries: DailyEntry[];
  activeInterventions: InterventionEntry[];
}

export interface PreparedPeriodSummaryEntry {
  entryDate: string;
  scores: Record<string, number>;
  flaggedSignalIds: string[];
  bucketAverages: Record<string, number>;
  storyExcerpt?: string;
}

export interface PreparedPeriodSummaryPayload {
  requestType: "period-summary";
  periodStart: string;
  periodEnd: string;
  entries: PreparedPeriodSummaryEntry[];
  activeInterventions: PreparedInterventionSummary[];
}

export interface InterventionSuggestionInput {
  currentBottleneckBucketId: string;
  recentEntries: DailyEntry[];
  recentInterventions: InterventionEntry[];
}

export interface PreparedInterventionSummary {
  interventionId: string;
  targetBucketId: string;
  targetBucketName: string;
  description: string;
  status: string;
  verdict: string;
  startDate: string;
}

export interface PreparedInterventionSuggestionPayload {
  requestType: "intervention-suggestions";
  currentBottleneck: {
    bucketId: string;
    bucketName: string;
    description?: string;
  };
  recentScores: Array<{
    entryDate: string;
    scores: Record<string, number>;
    bucketAverages: Record<string, number>;
  }>;
  recentSignals: Array<{
    id: string;
    name: string;
    metricId: string;
    bucketId: string;
  }>;
  interventionHistory: PreparedInterventionSummary[];
}

export type PreparedLLMPayload =
  | PreparedSignalExtractionPayload
  | PreparedPeriodSummaryPayload
  | PreparedInterventionSuggestionPayload;

export interface SignalSuggestion {
  signalId: string;
  confidence: number;
  rationale?: string;
}

export interface PeriodSummaryResult {
  summary: string;
  keyPatterns: string[];
  bottleneckBucketIds: string[];
}

export interface InterventionSuggestion {
  title: string;
  rationale: string;
  targetBucketId: string;
  confidence: number;
}

export interface LLMOrchestratorOptions {
  requestFn?: OpenRouterRequestTransport;
  now?: () => string;
  persistSettings?: () => Promise<void>;
}

export type OpenRouterRequestTransport = (request: {
  url: string;
  method?: string;
  contentType?: string;
  body?: string | ArrayBuffer;
  headers?: Record<string, string>;
  throw?: boolean;
}) => Promise<{
  status: number;
  headers: Record<string, string>;
  arrayBuffer?: ArrayBuffer;
  json: unknown;
  text: string;
}>;

export const DEFAULT_LLM_FEATURES: LLMFeatureFlags = {
  signalExtraction: false,
  periodSummary: false,
  interventionSuggestions: false
};

export const DEFAULT_LLM_SETTINGS: LLMSettings = {
  openRouterApiKey: "",
  model: DEFAULT_LLM_MODEL,
  useCustomModel: false,
  customModelName: "",
  features: { ...DEFAULT_LLM_FEATURES },
  callLog: []
};

export const LLM_FEATURE_BY_REQUEST_TYPE: Record<LLMRequestType, keyof LLMFeatureFlags> = {
  "signal-extraction": "signalExtraction",
  "period-summary": "periodSummary",
  "intervention-suggestions": "interventionSuggestions"
};

export function cloneDefaultLlmSettings(): LLMSettings {
  return {
    ...DEFAULT_LLM_SETTINGS,
    features: { ...DEFAULT_LLM_FEATURES },
    callLog: []
  };
}

export function getEffectiveLlmModel(settings: Pick<LLMSettings, "model" | "useCustomModel" | "customModelName">): string {
  if (settings.useCustomModel) {
    return settings.customModelName.trim();
  }
  return settings.model.trim() || DEFAULT_LLM_MODEL;
}

export function validateLlmConfiguration(settings: LLMSettings): LLMOutcome<string> {
  if (!settings.openRouterApiKey.trim()) {
    return {
      ok: false,
      kind: "missing-configuration",
      message: "Add an OpenRouter API key before using LLM features."
    };
  }

  const model = getEffectiveLlmModel(settings);
  if (!model) {
    return {
      ok: false,
      kind: "missing-configuration",
      message: "Choose a non-empty OpenRouter model before using LLM features."
    };
  }

  return { ok: true, value: model };
}

export function requestTypeDisplayName(type: LLMRequestType): string {
  switch (type) {
    case "signal-extraction":
      return "Signal extraction";
    case "period-summary":
      return "Period summary";
    case "intervention-suggestions":
      return "Intervention suggestions";
  }
}

export function registryForRequestPayload(registry: DefinitionRegistry): DefinitionRegistry {
  return registry;
}
