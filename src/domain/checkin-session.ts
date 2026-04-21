import { DailyEntry } from "./daily-entry";
import { DefinitionRegistry, orderedCheckinMetrics, signalsForMetric } from "./definitions";
import { CURRENT_SCHEMA_VERSION } from "../storage/migrations";

type SessionStage = "score" | "signals" | "story";

interface SessionState {
  index: number;
  stage: SessionStage;
}

export class CheckinSession {
  private readonly history: SessionState[] = [];
  private readonly metrics;
  private readonly scores = new Map<string, number>();
  private readonly skipped = new Set<string>();
  private readonly signalSelections = new Map<string, Set<string>>();
  private current: SessionState = { index: 0, stage: "score" };
  private story = "";

  constructor(
    private readonly registry: DefinitionRegistry,
    existingEntry?: DailyEntry | null
  ) {
    this.metrics = orderedCheckinMetrics(this.registry);
    if (!existingEntry) {
      return;
    }
    this.story = existingEntry.story;
    for (const [metricId, score] of Object.entries(existingEntry.meta.scores)) {
      this.scores.set(metricId, score);
    }
    existingEntry.meta.skippedMetricIds.forEach((metricId) => this.skipped.add(metricId));
    for (const signalId of existingEntry.meta.flaggedSignalIds) {
      const metric = this.registry.metrics.find((item) => item.signalIds.includes(signalId));
      if (!metric) {
        continue;
      }
      const set = this.signalSelections.get(metric.id) ?? new Set<string>();
      set.add(signalId);
      this.signalSelections.set(metric.id, set);
    }
  }

  getCurrentMetric() {
    return this.metrics[this.current.index] ?? null;
  }

  getStage(): SessionStage {
    return this.current.stage;
  }

  getStory(): string {
    return this.story;
  }

  setStory(value: string): void {
    this.story = value;
  }

  getScore(metricId: string): number | undefined {
    return this.scores.get(metricId);
  }

  getSkippedMetricIds(): string[] {
    return [...this.skipped];
  }

  getSelectedSignals(metricId: string): string[] {
    return [...(this.signalSelections.get(metricId) ?? new Set<string>())];
  }

  setScore(metricId: string, score: number): void {
    this.scores.set(metricId, score);
    this.skipped.delete(metricId);
    const threshold = this.registry.signalThreshold;
    if (score > threshold) {
      this.signalSelections.delete(metricId);
    }
  }

  skipCurrent(): void {
    const metric = this.getCurrentMetric();
    if (!metric) {
      return;
    }
    this.skipped.add(metric.id);
    this.scores.delete(metric.id);
    this.signalSelections.delete(metric.id);
    this.advance();
  }

  toggleSignal(metricId: string, signalId: string, checked: boolean): void {
    const set = this.signalSelections.get(metricId) ?? new Set<string>();
    if (checked) {
      set.add(signalId);
    } else {
      set.delete(signalId);
    }
    this.signalSelections.set(metricId, set);
  }

  availableSignals(metricId: string) {
    return signalsForMetric(this.registry, metricId);
  }

  canGoBack(): boolean {
    return this.history.length > 0;
  }

  goBack(): void {
    const previous = this.history.pop();
    if (previous) {
      this.current = previous;
    }
  }

  advance(): void {
    const metric = this.getCurrentMetric();
    if (!metric) {
      return;
    }
    if (this.current.stage === "score") {
      const score = this.scores.get(metric.id);
      if (typeof score === "number" && score <= this.registry.signalThreshold && this.availableSignals(metric.id).length) {
        this.history.push({ ...this.current });
        this.current = { index: this.current.index, stage: "signals" };
        return;
      }
    }

    this.history.push({ ...this.current });
    const nextIndex = this.current.index + 1;
    if (nextIndex >= this.metrics.length) {
      this.current = { index: this.metrics.length, stage: "story" };
    } else {
      this.current = { index: nextIndex, stage: "score" };
    }
  }

  isComplete(): boolean {
    return this.current.stage === "story";
  }

  buildEntry(entryDate: string, updatedAt = new Date().toISOString()): DailyEntry {
    const flaggedSignalIds = [...this.signalSelections.values()].flatMap((set) => [...set]);
    return {
      meta: {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        entryType: "daily-entry",
        entryDate,
        definitionVersion: this.registry.definitionVersion,
        signalThreshold: this.registry.signalThreshold,
        scores: Object.fromEntries(this.scores),
        skippedMetricIds: [...this.skipped],
        flaggedSignalIds,
        updatedAt
      },
      story: this.story.trim()
    };
  }
}
