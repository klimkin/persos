import type { DailyEntry } from "../domain/daily-entry";
import type { DefinitionRegistry } from "../domain/definitions";
import type { PersosLogger } from "../plugin/logger";

export interface RegistryValidationOptions {
  registry: DefinitionRegistry;
  logger?: PersosLogger;
}

function warnOnce(
  logger: PersosLogger | undefined,
  seen: Set<string>,
  event: "orphan_metric_id" | "orphan_signal_id",
  id: string,
  fields: Record<string, unknown>
): void {
  const key = `${event}:${id}`;
  if (seen.has(key)) {
    return;
  }
  seen.add(key);
  logger?.warn(event, { id, ...fields });
}

export function validateDailyEntryRegistryReferences(
  entry: DailyEntry,
  { registry, logger }: RegistryValidationOptions
): DailyEntry {
  const metricIds = new Set(registry.metrics.map((metric) => metric.id));
  const signalIds = new Set(registry.signals.map((signal) => signal.id));
  const seen = new Set<string>();
  const entryDate = entry.meta.entryDate;

  const scores = Object.fromEntries(
    Object.entries(entry.meta.scores).filter(([metricId]) => {
      const known = metricIds.has(metricId);
      if (!known) {
        warnOnce(logger, seen, "orphan_metric_id", metricId, { entryDate, source: "scores" });
      }
      return known;
    })
  );

  const skippedMetricIds = entry.meta.skippedMetricIds.filter((metricId) => {
    const known = metricIds.has(metricId);
    if (!known) {
      warnOnce(logger, seen, "orphan_metric_id", metricId, { entryDate, source: "skippedMetricIds" });
    }
    return known;
  });

  const flaggedSignalIds = entry.meta.flaggedSignalIds.filter((signalId) => {
    const known = signalIds.has(signalId);
    if (!known) {
      warnOnce(logger, seen, "orphan_signal_id", signalId, { entryDate, source: "flaggedSignalIds" });
    }
    return known;
  });

  return {
    ...entry,
    meta: {
      ...entry.meta,
      scores,
      skippedMetricIds,
      flaggedSignalIds
    }
  };
}
