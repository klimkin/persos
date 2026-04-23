import { DEFAULT_REGISTRY, cloneRegistry } from "../../src/domain/definitions";
import type { DailyEntry } from "../../src/domain/daily-entry";
import type { InterventionEntry } from "../../src/domain/intervention";
import {
  cloneDefaultLlmSettings,
  LLMCallRecord,
  LLMSettings,
  OpenRouterRequestTransport
} from "../../src/llm";
import { CURRENT_SCHEMA_VERSION } from "../../src/storage/migrations";

export function buildLlmSettings(partial: Partial<LLMSettings> = {}): LLMSettings {
  const defaults = cloneDefaultLlmSettings();
  return {
    ...defaults,
    ...partial,
    features: {
      ...defaults.features,
      ...partial.features
    },
    callLog: partial.callLog ?? defaults.callLog
  };
}

export function buildEnabledLlmSettings(partial: Partial<LLMSettings> = {}): LLMSettings {
  return buildLlmSettings({
    openRouterApiKey: "sk-or-test-key",
    features: {
      signalExtraction: true,
      periodSummary: true,
      interventionSuggestions: true
    },
    ...partial
  });
}

export function buildDailyEntry(partial: Partial<DailyEntry> = {}): DailyEntry {
  const registry = cloneRegistry(DEFAULT_REGISTRY);
  const entry: DailyEntry = {
    meta: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      entryType: "daily-entry",
      entryDate: "2026-04-20",
      definitionVersion: registry.definitionVersion,
      signalThreshold: registry.signalThreshold,
      scores: {
        "sleep-quality": 2,
        "sleep-duration": 3,
        "stress-level": 1
      },
      skippedMetricIds: [],
      flaggedSignalIds: ["non-restorative-sleep", "brain-fog"],
      updatedAt: "2026-04-20T08:00:00.000Z"
    },
    story: "Long day. Email me@example.com, phone 555-123-4567, path /home/me/Vault/Daily.md"
  };
  return {
    ...entry,
    ...partial,
    meta: {
      ...entry.meta,
      ...partial.meta
    }
  };
}

export function buildIntervention(partial: Partial<InterventionEntry> = {}): InterventionEntry {
  const entry: InterventionEntry = {
    meta: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      entryType: "intervention",
      interventionId: "morning-walk",
      createdDate: "2026-04-01",
      startDate: "2026-04-02",
      targetBucketId: "recovery-bound",
      targetBucketNameSnapshot: "Recovery-bound",
      description: "Morning walk with note path PersOS/interventions/private.md and token=abcdef1234567890",
      status: "active",
      verdict: "insufficient-data",
      updatedAt: "2026-04-02T08:00:00.000Z"
    },
    notes: "Private notes should not be included."
  };
  return {
    ...entry,
    ...partial,
    meta: {
      ...entry.meta,
      ...partial.meta
    }
  };
}

export function buildCallRecord(index: number, partial: Partial<LLMCallRecord> = {}): LLMCallRecord {
  return {
    id: `record-${index}`,
    feature: "signal-extraction",
    model: "z-ai/glm-5.1",
    startedAt: `2026-04-20T08:${String(index).padStart(2, "0")}:00.000Z`,
    durationMs: index,
    approxRequestChars: 100 + index,
    approxResponseChars: 10 + index,
    outcome: {
      ok: true,
      kind: "success"
    },
    ...partial
  };
}

export function successfulOpenRouterJson(content: string): unknown {
  return {
    choices: [
      {
        message: {
          role: "assistant",
          content
        }
      }
    ]
  };
}

export function createRecordingRequestTransport(response: {
  status?: number;
  headers?: Record<string, string>;
  json?: unknown;
  text?: string;
} = {}): OpenRouterRequestTransport & { calls: Parameters<OpenRouterRequestTransport>[0][] } {
  const calls: Parameters<OpenRouterRequestTransport>[0][] = [];
  const transport = (async (request: Parameters<OpenRouterRequestTransport>[0]) => {
    calls.push(request);
    return {
      status: response.status ?? 200,
      headers: response.headers ?? {},
      json: response.json ?? successfulOpenRouterJson("{\"suggestions\":[]}"),
      text: response.text ?? JSON.stringify(response.json ?? {})
    };
  }) as OpenRouterRequestTransport & { calls: Parameters<OpenRouterRequestTransport>[0][] };
  transport.calls = calls;
  return transport;
}
