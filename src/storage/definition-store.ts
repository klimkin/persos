import {
  cloneRegistry,
  DefinitionRegistry,
  MetricDefinition,
  SignalDefinition,
  upsertMetric
} from "../domain/definitions";
import { uniqueId } from "../domain/ids";

export class DefinitionStore {
  private registry: DefinitionRegistry;

  constructor(registry: DefinitionRegistry) {
    this.registry = cloneRegistry(registry);
  }

  getRegistry(): DefinitionRegistry {
    return cloneRegistry(this.registry);
  }

  replaceRegistry(registry: DefinitionRegistry): void {
    this.registry = cloneRegistry(registry);
  }

  setFolders(dailyNotesFolder: string, interventionsFolder: string): void {
    this.registry.dailyNotesFolder = dailyNotesFolder;
    this.registry.interventionsFolder = interventionsFolder;
    this.bump();
  }

  setSignalThreshold(value: number): void {
    this.registry.signalThreshold = Math.max(1, Math.min(5, value));
    this.bump();
  }

  renameBucket(bucketId: string, displayName: string): void {
    const bucket = this.registry.buckets.find((item) => item.id === bucketId);
    if (!bucket) {
      return;
    }
    bucket.displayName = displayName.trim() || bucket.displayName;
    this.bump();
  }

  addMetric(bucketId: string, displayName: string, hint: string): MetricDefinition {
    this.registry = upsertMetric(this.registry, bucketId, { displayName, hint });
    return this.registry.metrics[this.registry.metrics.length - 1];
  }

  updateMetric(metricId: string, patch: Pick<MetricDefinition, "displayName" | "hint">): void {
    const metric = this.registry.metrics.find((item) => item.id === metricId);
    if (!metric) {
      return;
    }
    metric.displayName = patch.displayName.trim() || metric.displayName;
    metric.hint = patch.hint.trim() || metric.hint;
    this.bump();
  }

  removeMetric(metricId: string): void {
    const metric = this.registry.metrics.find((item) => item.id === metricId);
    if (!metric) {
      return;
    }
    this.registry.metrics = this.registry.metrics.filter((item) => item.id !== metricId);
    this.registry.signals = this.registry.signals.filter((signal) => signal.metricId !== metricId);
    const bucket = this.registry.buckets.find((item) => item.id === metric.bucketId);
    if (bucket) {
      bucket.metricIds = bucket.metricIds.filter((item) => item !== metricId);
    }
    this.resequenceMetrics(metric.bucketId);
    this.bump();
  }

  moveMetric(metricId: string, direction: -1 | 1): void {
    const metric = this.registry.metrics.find((item) => item.id === metricId);
    if (!metric) {
      return;
    }
    const bucketMetrics = this.registry.metrics
      .filter((item) => item.bucketId === metric.bucketId)
      .sort((left, right) => left.order - right.order);
    const index = bucketMetrics.findIndex((item) => item.id === metricId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= bucketMetrics.length) {
      return;
    }
    const [target] = bucketMetrics.splice(index, 1);
    bucketMetrics.splice(nextIndex, 0, target);
    bucketMetrics.forEach((item, order) => {
      const stored = this.registry.metrics.find((metricItem) => metricItem.id === item.id);
      if (stored) {
        stored.order = order;
      }
    });
    this.bump();
  }

  addSignal(metricId: string, displayName: string): SignalDefinition {
    const signal: SignalDefinition = {
      id: uniqueId(displayName, this.registry.signals.map((item) => item.id)),
      metricId,
      displayName,
      order: this.registry.signals.filter((item) => item.metricId === metricId).length,
      rootCauseIds: []
    };
    this.registry.signals.push(signal);
    const metric = this.registry.metrics.find((item) => item.id === metricId);
    metric?.signalIds.push(signal.id);
    this.bump();
    return signal;
  }

  updateSignal(signalId: string, displayName: string): void {
    const signal = this.registry.signals.find((item) => item.id === signalId);
    if (!signal) {
      return;
    }
    signal.displayName = displayName.trim() || signal.displayName;
    this.bump();
  }

  removeSignal(signalId: string): void {
    const signal = this.registry.signals.find((item) => item.id === signalId);
    if (!signal) {
      return;
    }
    this.registry.signals = this.registry.signals.filter((item) => item.id !== signalId);
    const metric = this.registry.metrics.find((item) => item.id === signal.metricId);
    if (metric) {
      metric.signalIds = metric.signalIds.filter((item) => item !== signalId);
    }
    this.resequenceSignals(signal.metricId);
    this.bump();
  }

  private resequenceMetrics(bucketId: string): void {
    this.registry.metrics
      .filter((item) => item.bucketId === bucketId)
      .sort((left, right) => left.order - right.order)
      .forEach((metric, order) => {
        metric.order = order;
      });
  }

  private resequenceSignals(metricId: string): void {
    this.registry.signals
      .filter((item) => item.metricId === metricId)
      .sort((left, right) => left.order - right.order)
      .forEach((signal, order) => {
        signal.order = order;
      });
  }

  private bump(): void {
    this.registry.definitionVersion += 1;
  }
}
