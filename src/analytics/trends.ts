import { DailyEntry } from "../domain/daily-entry";
import { DefinitionRegistry, metricsForBucket } from "../domain/definitions";
import { buildBucketDailyScores } from "./bucket-rollups";

export interface TrendPoint {
  seriesId: string;
  entryDate: string;
  value: number;
  isSustainedLow: boolean;
}

export function buildBucketTrendPoints(
  entries: DailyEntry[],
  registry: DefinitionRegistry,
  days: number
): TrendPoint[] {
  const relevantEntries = entries.slice(-days);
  return buildBucketDailyScores(relevantEntries, registry).map((score) => ({
    seriesId: score.bucketId,
    entryDate: score.entryDate,
    value: score.scoreAverage,
    isSustainedLow: false
  }));
}

export function buildMetricTrendPoints(
  entries: DailyEntry[],
  registry: DefinitionRegistry,
  days: number
): TrendPoint[] {
  const relevantEntries = entries.slice(-days);
  const metricIds = registry.buckets
    .flatMap((bucket) => metricsForBucket(registry, bucket.id))
    .map((metric) => metric.id);
  const results: TrendPoint[] = [];

  for (const metricId of metricIds) {
    const points = relevantEntries
      .map((entry) => ({
        seriesId: metricId,
        entryDate: entry.meta.entryDate,
        value: entry.meta.scores[metricId]
      }))
      .filter((point): point is TrendPoint => typeof point.value === "number")
      .sort((left, right) => left.entryDate.localeCompare(right.entryDate))
      .map((point) => ({ ...point, isSustainedLow: false }));

    for (let index = 0; index < points.length; index += 1) {
      const window = points.slice(index, index + 3);
      if (window.length === 3 && window.every((item) => item.value <= 2)) {
        window.forEach((item) => {
          item.isSustainedLow = true;
        });
      }
    }
    results.push(...points);
  }

  return results;
}
