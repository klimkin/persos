import { DailyEntry } from "../domain/daily-entry";
import {
  bucketMap,
  DefinitionRegistry,
  metricMap,
  metricsForBucket
} from "../domain/definitions";

export interface BucketDailyScore {
  entryDate: string;
  bucketId: string;
  scoreAverage: number;
  metricCount: number;
  missingMetricCount: number;
}

export interface DashboardSummary {
  todayEntry: DailyEntry | null;
  todayBucketScores: BucketDailyScore[];
  weeklyBucketAverages: Array<{ bucketId: string; average: number }>;
  bottleneckBucketId: string | null;
  recoveryPipelineBound: boolean;
}

export function buildBucketDailyScores(
  entries: DailyEntry[],
  registry: DefinitionRegistry
): BucketDailyScore[] {
  const metrics = metricMap(registry);
  const scoredBuckets = registry.buckets.filter((bucket) => bucket.kind === "scored");
  const results: BucketDailyScore[] = [];

  for (const entry of entries) {
    for (const bucket of scoredBuckets) {
      const bucketMetrics = metricsForBucket(registry, bucket.id).filter((metric) => !metric.isComposite);
      const values = bucketMetrics
        .map((metric) => entry.meta.scores[metric.id])
        .filter((value): value is number => typeof value === "number");

      const skipped = bucketMetrics.filter((metric) => entry.meta.skippedMetricIds.includes(metric.id)).length;
      const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
      results.push({
        entryDate: entry.meta.entryDate,
        bucketId: bucket.id,
        scoreAverage: average,
        metricCount: values.length,
        missingMetricCount: bucketMetrics.length - values.length + skipped
      });
    }
  }

  return results;
}

export function computeDashboardSummary(
  entries: DailyEntry[],
  registry: DefinitionRegistry,
  today: string
): DashboardSummary {
  const bucketScores = buildBucketDailyScores(entries, registry);
  const todayEntry = entries.find((entry) => entry.meta.entryDate === today) ?? null;
  const todayBucketScores = bucketScores.filter((score) => score.entryDate === today);
  const recentDates = new Set(entries.slice(-7).map((entry) => entry.meta.entryDate));
  const recentScores = bucketScores.filter((score) => recentDates.has(score.entryDate));
  const weeklyBucketAverages = registry.buckets
    .filter((bucket) => bucket.kind === "scored")
    .map((bucket) => {
      const values = recentScores
        .filter((score) => score.bucketId === bucket.id && score.metricCount > 0)
        .map((score) => score.scoreAverage);
      return {
        bucketId: bucket.id,
        average: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
      };
    });

  const bottleneck = [...weeklyBucketAverages]
    .filter((item) => item.average > 0)
    .sort((left, right) => left.average - right.average)[0];
  const overallMetric = registry.metrics.find((metric) => metric.isComposite);
  const overallValue = todayEntry && overallMetric ? todayEntry.meta.scores[overallMetric.id] : undefined;
  const recoveryPipelineBound =
    weeklyBucketAverages.every((item) => item.average >= 3) && (overallValue ?? 5) <= 2;

  return {
    todayEntry,
    todayBucketScores,
    weeklyBucketAverages,
    bottleneckBucketId: bottleneck?.bucketId ?? null,
    recoveryPipelineBound
  };
}

export function bucketDisplayName(registry: DefinitionRegistry, bucketId: string): string {
  return bucketMap(registry).get(bucketId)?.displayName ?? bucketId;
}
