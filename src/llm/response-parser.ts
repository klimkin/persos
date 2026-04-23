import { bucketMap, DefinitionRegistry, signalMap } from "../domain/definitions";
import {
  InterventionSuggestion,
  PeriodSummaryResult,
  SignalSuggestion
} from "./types";

export class LLMResponseParseError extends Error {}

export function parseSignalSuggestions(content: string, registry: DefinitionRegistry): SignalSuggestion[] {
  const payload = parseJsonObject(content);
  const rawSuggestions = arrayValue(payload, "suggestions") ?? arrayValue(payload, "signalSuggestions");
  if (!rawSuggestions) {
    throw new LLMResponseParseError("Missing signal suggestions.");
  }

  const knownSignals = signalMap(registry);
  const seen = new Set<string>();
  const suggestions: SignalSuggestion[] = [];

  for (const item of rawSuggestions) {
    if (!isRecord(item) || typeof item.signalId !== "string" || !knownSignals.has(item.signalId)) {
      continue;
    }
    if (seen.has(item.signalId)) {
      continue;
    }
    seen.add(item.signalId);
    suggestions.push({
      signalId: item.signalId,
      confidence: normalizeConfidence(item.confidence),
      ...(typeof item.rationale === "string" ? { rationale: item.rationale } : {})
    });
  }

  return suggestions;
}

export function parsePeriodSummary(content: string, registry: DefinitionRegistry): PeriodSummaryResult {
  const payload = parseJsonObject(content);
  if (typeof payload.summary !== "string" || !payload.summary.trim()) {
    throw new LLMResponseParseError("Missing period summary.");
  }

  const buckets = bucketMap(registry);
  const rawBucketIds = arrayValue(payload, "bottleneckBucketIds") ?? [];
  return {
    summary: payload.summary.trim(),
    keyPatterns: stringArray(payload.keyPatterns),
    bottleneckBucketIds: rawBucketIds.filter((id): id is string => typeof id === "string" && buckets.has(id))
  };
}

export function parseInterventionSuggestions(
  content: string,
  registry: DefinitionRegistry
): InterventionSuggestion[] {
  const payload = parseJsonObject(content);
  const rawSuggestions = arrayValue(payload, "suggestions") ?? arrayValue(payload, "interventionSuggestions");
  if (!rawSuggestions) {
    throw new LLMResponseParseError("Missing intervention suggestions.");
  }

  const buckets = bucketMap(registry);
  return rawSuggestions
    .map((item) => {
      if (!isRecord(item)) {
        return null;
      }
      const targetBucketId = typeof item.targetBucketId === "string" ? item.targetBucketId : "";
      if (!buckets.has(targetBucketId) || typeof item.title !== "string" || typeof item.rationale !== "string") {
        return null;
      }
      return {
        title: item.title.trim(),
        rationale: item.rationale.trim(),
        targetBucketId,
        confidence: normalizeConfidence(item.confidence)
      };
    })
    .filter((item): item is InterventionSuggestion => item !== null && item.title.length > 0);
}

export function stripMarkdownJsonFence(content: string): string {
  const trimmed = content.trim();
  const match = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return match ? match[1].trim() : trimmed;
}

function parseJsonObject(content: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(stripMarkdownJsonFence(content));
    if (!isRecord(parsed)) {
      throw new LLMResponseParseError("Expected JSON object.");
    }
    return parsed;
  } catch (error) {
    if (error instanceof LLMResponseParseError) {
      throw error;
    }
    throw new LLMResponseParseError("Could not parse LLM JSON response.");
  }
}

function arrayValue(record: Record<string, unknown>, key: string): unknown[] | null {
  const value = record[key];
  return Array.isArray(value) ? value : null;
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function normalizeConfidence(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) {
    return 0;
  }
  return Math.min(1, Math.max(0, number));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
