import { DailyEntry } from "../domain/daily-entry";
import { DefinitionRegistry, metricMap, signalMap } from "../domain/definitions";
import { buildBucketDailyScores } from "./bucket-rollups";

export interface CorrelationFinding {
  sourceId: string;
  targetId: string;
  kind: "bucket-lag" | "signal-outcome" | "story-keyword";
  lagDays: number;
  supportCount: number;
  matchRate: number;
  windowDays: number;
}

export function buildCorrelationFindings(
  entries: DailyEntry[],
  registry: DefinitionRegistry,
  windowDays: 30 | 90,
  keyword?: string
): CorrelationFinding[] {
  const relevant = entries.slice(-windowDays);
  const bucketScores = buildBucketDailyScores(relevant, registry);
  const results: CorrelationFinding[] = [];

  for (const bucket of registry.buckets.filter((item) => item.kind === "scored")) {
    for (const target of registry.buckets.filter((item) => item.kind === "scored" && item.id !== bucket.id)) {
      for (let lagDays = 0; lagDays <= 3; lagDays += 1) {
        let supportCount = 0;
        let matches = 0;
        for (let index = 0; index < relevant.length - lagDays; index += 1) {
          const sourceDay = relevant[index];
          const targetDay = relevant[index + lagDays];
          const sourceScore = bucketScores.find(
            (item) => item.entryDate === sourceDay.meta.entryDate && item.bucketId === bucket.id
          );
          const targetScore = bucketScores.find(
            (item) => item.entryDate === targetDay.meta.entryDate && item.bucketId === target.id
          );
          if (sourceScore && targetScore && sourceScore.scoreAverage <= 2) {
            supportCount += 1;
            if (targetScore.scoreAverage <= 2) {
              matches += 1;
            }
          }
        }
        const matchRate = supportCount > 0 ? matches / supportCount : 0;
        if (supportCount >= 3 && matchRate >= 0.6) {
          results.push({
            sourceId: bucket.id,
            targetId: target.id,
            kind: "bucket-lag",
            lagDays,
            supportCount,
            matchRate,
            windowDays
          });
        }
      }
    }
  }

  const metrics = metricMap(registry);
  for (const signal of registry.signals) {
    const metric = metrics.get(signal.metricId);
    if (!metric) {
      continue;
    }
    for (let lagDays = 0; lagDays <= 3; lagDays += 1) {
      let supportCount = 0;
      let matches = 0;
      for (let index = 0; index < relevant.length - lagDays; index += 1) {
        const sourceDay = relevant[index];
        const targetDay = relevant[index + lagDays];
        if (sourceDay.meta.flaggedSignalIds.includes(signal.id)) {
          supportCount += 1;
          if ((targetDay.meta.scores[metric.id] ?? 5) <= 2) {
            matches += 1;
          }
        }
      }
      const matchRate = supportCount > 0 ? matches / supportCount : 0;
      if (supportCount >= 3 && matchRate >= 0.6) {
        results.push({
          sourceId: signal.id,
          targetId: metric.id,
          kind: "signal-outcome",
          lagDays,
          supportCount,
          matchRate,
          windowDays
        });
      }
    }
  }

  if (keyword?.trim()) {
    const normalized = keyword.trim().toLowerCase();
    for (const entry of relevant) {
      if (entry.story.toLowerCase().includes(normalized)) {
        results.push({
          sourceId: normalized,
          targetId: entry.meta.entryDate,
          kind: "story-keyword",
          lagDays: 0,
          supportCount: 1,
          matchRate: 1,
          windowDays
        });
      }
    }
  }

  return results.sort((left, right) => right.matchRate - left.matchRate);
}

export function correlationLabel(registry: DefinitionRegistry, sourceId: string): string {
  return signalMap(registry).get(sourceId)?.displayName ?? metricMap(registry).get(sourceId)?.displayName ?? sourceId;
}
