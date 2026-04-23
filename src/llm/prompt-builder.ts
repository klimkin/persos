import { buildBucketDailyScores } from "../analytics/bucket-rollups";
import type { DailyEntry } from "../domain/daily-entry";
import {
  bucketMap,
  DefinitionRegistry,
  metricMap,
  signalMap
} from "../domain/definitions";
import type { InterventionEntry } from "../domain/intervention";
import { scrubTextForLLM, truncateStoryExcerpt } from "./privacy";
import {
  InterventionSuggestionInput,
  OpenRouterMessage,
  PeriodSummaryInput,
  PreparedInterventionSuggestionPayload,
  PreparedInterventionSummary,
  PreparedLLMPayload,
  PreparedPeriodSummaryEntry,
  PreparedPeriodSummaryPayload,
  PreparedSignalExtractionPayload,
  SignalExtractionInput
} from "./types";

export function buildSignalExtractionPayload(
  input: SignalExtractionInput,
  registry: DefinitionRegistry
): PreparedSignalExtractionPayload {
  const signals = signalMap(registry);
  const metrics = metricMap(registry);
  const alreadyFlaggedSignalIds = input.alreadyFlaggedSignalIds.filter((id) => signals.has(id));
  const alreadyFlagged = new Set(alreadyFlaggedSignalIds);

  return {
    requestType: "signal-extraction",
    storyExcerpt: scrubTextForLLM(input.story),
    candidateSignals: registry.signals
      .filter((signal) => !alreadyFlagged.has(signal.id))
      .map((signal) => {
        const metric = metrics.get(signal.metricId);
        return metric
          ? {
              id: signal.id,
              name: signal.displayName,
              metricId: metric.id,
              bucketId: metric.bucketId,
              ...(signal.description ? { description: signal.description } : {})
            }
          : null;
      })
      .filter((item): item is PreparedSignalExtractionPayload["candidateSignals"][number] => item !== null),
    alreadyFlaggedSignalIds
  };
}

export function buildPeriodSummaryPayload(
  input: PeriodSummaryInput,
  registry: DefinitionRegistry
): PreparedPeriodSummaryPayload {
  return {
    requestType: "period-summary",
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    entries: input.entries.map((entry) => buildPreparedPeriodEntry(entry, registry)),
    activeInterventions: buildInterventionSummaries(input.activeInterventions, registry)
  };
}

export function buildInterventionSuggestionPayload(
  input: InterventionSuggestionInput,
  registry: DefinitionRegistry
): PreparedInterventionSuggestionPayload {
  const buckets = bucketMap(registry);
  const bottleneck = buckets.get(input.currentBottleneckBucketId);
  if (!bottleneck) {
    throw new Error("Unknown bottleneck bucket.");
  }

  const recentSignalIds = new Set(
    input.recentEntries.flatMap((entry) => entry.meta.flaggedSignalIds)
  );
  const metrics = metricMap(registry);

  return {
    requestType: "intervention-suggestions",
    currentBottleneck: {
      bucketId: bottleneck.id,
      bucketName: bottleneck.displayName,
      description: bottleneck.description
    },
    recentScores: input.recentEntries.map((entry) => ({
      entryDate: entry.meta.entryDate,
      scores: knownScores(entry, registry),
      bucketAverages: bucketAveragesForEntry(entry, registry)
    })),
    recentSignals: registry.signals
      .filter((signal) => recentSignalIds.has(signal.id))
      .map((signal) => {
        const metric = metrics.get(signal.metricId);
        return metric
          ? {
              id: signal.id,
              name: signal.displayName,
              metricId: metric.id,
              bucketId: metric.bucketId
            }
          : null;
      })
      .filter((item): item is PreparedInterventionSuggestionPayload["recentSignals"][number] => item !== null),
    interventionHistory: buildInterventionSummaries(input.recentInterventions, registry).slice(0, 10)
  };
}

export function buildPromptMessages(payload: PreparedLLMPayload): OpenRouterMessage[] {
  return [
    {
      role: "system",
      content: [
        "You are a PersOS wellbeing analysis helper.",
        "Return only one valid JSON object.",
        "Use only the metric, signal, bucket, and intervention identifiers supplied in the user message.",
        "Do not infer private identifiers, paths, attachments, images, or base64 data."
      ].join(" ")
    },
    {
      role: "user",
      content: JSON.stringify(payload)
    }
  ];
}

export function buildInterventionSummaries(
  interventions: InterventionEntry[],
  registry: DefinitionRegistry
): PreparedInterventionSummary[] {
  const buckets = bucketMap(registry);
  return interventions
    .filter((entry) => buckets.has(entry.meta.targetBucketId))
    .slice(0, 10)
    .map((entry) => ({
      interventionId: entry.meta.interventionId,
      targetBucketId: entry.meta.targetBucketId,
      targetBucketName: buckets.get(entry.meta.targetBucketId)?.displayName ?? entry.meta.targetBucketNameSnapshot,
      description: scrubTextForLLM(entry.meta.description),
      status: entry.meta.status,
      verdict: entry.meta.verdict,
      startDate: entry.meta.startDate
    }));
}

function buildPreparedPeriodEntry(entry: DailyEntry, registry: DefinitionRegistry): PreparedPeriodSummaryEntry {
  const storyExcerpt = truncateStoryExcerpt(entry.story);
  return {
    entryDate: entry.meta.entryDate,
    scores: knownScores(entry, registry),
    flaggedSignalIds: knownSignalIds(entry, registry),
    bucketAverages: bucketAveragesForEntry(entry, registry),
    ...(storyExcerpt ? { storyExcerpt } : {})
  };
}

function knownScores(entry: DailyEntry, registry: DefinitionRegistry): Record<string, number> {
  const metrics = metricMap(registry);
  return Object.fromEntries(
    Object.entries(entry.meta.scores).filter(([id, value]) => metrics.has(id) && typeof value === "number")
  );
}

function knownSignalIds(entry: DailyEntry, registry: DefinitionRegistry): string[] {
  const signals = signalMap(registry);
  return entry.meta.flaggedSignalIds.filter((id) => signals.has(id));
}

function bucketAveragesForEntry(entry: DailyEntry, registry: DefinitionRegistry): Record<string, number> {
  return Object.fromEntries(
    buildBucketDailyScores([entry], registry)
      .filter((score) => score.metricCount > 0)
      .map((score) => [score.bucketId, score.scoreAverage])
  );
}
