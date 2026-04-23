import {
  LLM_ACTIVITY_DISPLAY_LIMIT,
  LLM_CALL_LOG_LIMIT,
  LLMCallRecord,
  LLMOutcome,
  LLMRequestType
} from "./types";

export interface LLMCallRecordInput {
  feature: LLMRequestType;
  model: string;
  startedAt: string;
  finishedAt: string;
  approxRequestChars: number;
  approxResponseChars: number;
  outcome: LLMOutcome<unknown>;
}

export function recordLlmCall(existing: LLMCallRecord[], input: LLMCallRecordInput): LLMCallRecord[] {
  return trimLlmCallLog([
    ...existing,
    {
      id: buildRecordId(input.feature, input.startedAt, existing.length),
      feature: input.feature,
      model: input.model,
      startedAt: input.startedAt,
      durationMs: Math.max(0, Date.parse(input.finishedAt) - Date.parse(input.startedAt)),
      approxRequestChars: Math.max(0, Math.trunc(input.approxRequestChars)),
      approxResponseChars: Math.max(0, Math.trunc(input.approxResponseChars)),
      outcome: {
        ok: input.outcome.ok,
        kind: input.outcome.ok ? "success" : input.outcome.kind
      }
    }
  ]);
}

export function trimLlmCallLog(records: LLMCallRecord[], limit = LLM_CALL_LOG_LIMIT): LLMCallRecord[] {
  return records.filter(isValidLlmCallRecord).slice(-limit);
}

export function recentLlmCallLog(records: LLMCallRecord[], limit = LLM_ACTIVITY_DISPLAY_LIMIT): LLMCallRecord[] {
  return trimLlmCallLog(records).slice(-limit).reverse();
}

export function clearLlmCallLog(): LLMCallRecord[] {
  return [];
}

export function approximatePayloadSize(value: unknown): number {
  return JSON.stringify(value)?.length ?? 0;
}

export function approximateTextSize(value: unknown): number {
  return typeof value === "string" ? value.length : approximatePayloadSize(value);
}

export function isValidLlmCallRecord(value: unknown): value is LLMCallRecord {
  if (!isRecord(value) || !isRecord(value.outcome)) {
    return false;
  }
  return (
    typeof value.id === "string" &&
    isRequestType(value.feature) &&
    typeof value.model === "string" &&
    typeof value.startedAt === "string" &&
    typeof value.durationMs === "number" &&
    typeof value.approxRequestChars === "number" &&
    typeof value.approxResponseChars === "number" &&
    typeof value.outcome.ok === "boolean" &&
    typeof value.outcome.kind === "string"
  );
}

function buildRecordId(feature: LLMRequestType, startedAt: string, index: number): string {
  return `${feature}-${startedAt.replace(/[^0-9A-Za-z]/g, "")}-${index}`;
}

function isRequestType(value: unknown): value is LLMRequestType {
  return value === "signal-extraction" || value === "period-summary" || value === "intervention-suggestions";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
