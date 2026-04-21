import { ItemView, WorkspaceLeaf } from "obsidian";
import { buildBucketTrendPoints, buildMetricTrendPoints } from "../../analytics/trends";
import { bucketDisplayName } from "../../analytics/bucket-rollups";
import type PersosPlugin from "../../plugin/lifecycle";
import { renderEntrySummary, renderWithBoundary, sparkline } from "./view-helpers";

export class TrendView extends ItemView {
  private days: 14 | 30 | 90 = 30;
  private selectedDate: string | null = null;

  constructor(leaf: WorkspaceLeaf, private readonly plugin: PersosPlugin) {
    super(leaf);
  }

  getViewType(): string {
    return "persos-trend";
  }

  getDisplayText(): string {
    return "PersOS Trend View";
  }

  async onOpen(): Promise<void> {
    await this.refresh();
  }

  async refresh(): Promise<void> {
    const container = this.containerEl.children[1] as HTMLElement;
    await renderWithBoundary(container, async () => {
      const entries = await this.plugin.context.repository.listDailyEntries();
      if (entries.length < 3) {
        container.createDiv({ cls: "persos-empty", text: "Not enough data for trend view." });
        return;
      }

      const toolbar = container.createDiv({ cls: "persos-toolbar" });
      ([14, 30, 90] as const).forEach((days) => {
        const button = toolbar.createEl("button", { text: `${days} days` });
        if (this.days === days) {
          button.addClass("mod-cta");
        }
        button.addEventListener("click", () => {
          this.days = days;
          void this.refresh();
        });
      });

      const registry = this.plugin.context.getRegistry();
      const bucketCard = container.createDiv({ cls: "persos-card persos-stack" });
      bucketCard.createEl("h3", { text: "Bucket trends" });
      const bucketPoints = buildBucketTrendPoints(entries, registry, this.days);
      registry.buckets
        .filter((bucket) => bucket.kind === "scored")
        .forEach((bucket) => {
          const series = bucketPoints.filter((point) => point.seriesId === bucket.id).map((point) => point.value);
          bucketCard.createEl("p", {
            text: `${bucketDisplayName(registry, bucket.id)}: ${sparkline(series)}`
          });
        });

      const metricCard = container.createDiv({ cls: "persos-card persos-stack" });
      metricCard.createEl("h3", { text: "Metric trends" });
      const metricPoints = buildMetricTrendPoints(entries, registry, this.days);
      registry.metrics.slice(0, 12).forEach((metric) => {
        const series = metricPoints.filter((point) => point.seriesId === metric.id);
        if (!series.length) {
          return;
        }
        const text = `${metric.displayName}: ${sparkline(series.map((point) => point.value))}${series.some((point) => point.isSustainedLow) ? "  low streak" : ""}`;
        metricCard.createEl("p", { text });
      });

      const daysCard = container.createDiv({ cls: "persos-card persos-stack" });
      daysCard.createEl("h3", { text: "Inspect a day" });
      const dayList = daysCard.createDiv({ cls: "persos-pill-row" });
      entries.slice(-this.days).forEach((entry) => {
        const button = dayList.createEl("button", {
          cls: "persos-inline-button",
          text: entry.meta.entryDate
        });
        button.addEventListener("click", () => {
          this.selectedDate = entry.meta.entryDate;
          void this.refresh();
        });
      });

      if (this.selectedDate) {
        const selected = entries.find((entry) => entry.meta.entryDate === this.selectedDate);
        if (selected) {
          const detail = daysCard.createDiv({ cls: "persos-detail" });
          renderEntrySummary(detail, selected);
        }
      }
    }, this.plugin.context.logger, "Trends");
  }
}
