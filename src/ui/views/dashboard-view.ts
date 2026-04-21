import { ItemView, WorkspaceLeaf } from "obsidian";
import { buildSignalFrequencyFindings } from "../../analytics/signal-frequency";
import { bucketDisplayName, computeDashboardSummary } from "../../analytics/bucket-rollups";
import type PersosPlugin from "../../plugin/lifecycle";
import { DailyCheckinModal } from "../modals/daily-checkin-modal";
import { renderWithBoundary } from "./view-helpers";

export class DashboardView extends ItemView {
  constructor(leaf: WorkspaceLeaf, private readonly plugin: PersosPlugin) {
    super(leaf);
  }

  getViewType(): string {
    return "persos-dashboard";
  }

  getDisplayText(): string {
    return "PersOS Dashboard";
  }

  async onOpen(): Promise<void> {
    await this.refresh();
  }

  async refresh(): Promise<void> {
    const container = this.containerEl.children[1] as HTMLElement;
    await renderWithBoundary(container, async () => {
      const entries = await this.plugin.context.repository.listDailyEntries();
      const registry = this.plugin.context.getRegistry();
      const summary = computeDashboardSummary(entries, registry, this.plugin.context.today());

      if (!summary.todayEntry) {
        const empty = container.createDiv({ cls: "persos-empty persos-stack" });
        empty.createEl("h3", { text: "No check-in yet" });
        empty.createEl("p", { text: "Start today's check-in to populate the dashboard." });
        const button = empty.createEl("button", { text: "Start Daily Check-In" });
        button.addEventListener("click", () => {
          new DailyCheckinModal(this.plugin.app, this.plugin).open();
        });
        return;
      }

      const todayCard = container.createDiv({ cls: "persos-card persos-stack" });
      todayCard.createEl("h3", { text: "Today" });
      const scoreGrid = todayCard.createDiv({ cls: "persos-grid metrics" });
      summary.todayBucketScores.forEach((bucketScore) => {
        const card = scoreGrid.createDiv({ cls: "persos-card persos-stack" });
        card.createEl("h4", { text: bucketDisplayName(registry, bucketScore.bucketId) });
        card.createEl("p", { text: bucketScore.scoreAverage.toFixed(2) });
      });

      const weeklyCard = container.createDiv({ cls: "persos-card persos-stack" });
      weeklyCard.createEl("h3", { text: "7-day averages" });
      summary.weeklyBucketAverages.forEach((item) => {
        weeklyCard.createEl("p", {
          text: `${bucketDisplayName(registry, item.bucketId)}: ${item.average.toFixed(2)}`
        });
      });

      const signalCard = container.createDiv({ cls: "persos-card persos-stack" });
      signalCard.createEl("h3", { text: "Active signals this week" });
      const findings = buildSignalFrequencyFindings(entries.slice(-7), registry).slice(0, 5);
      if (!findings.length) {
        signalCard.createEl("p", { cls: "persos-muted", text: "No signals recorded this week." });
      } else {
        const pills = signalCard.createDiv({ cls: "persos-pill-row" });
        findings.forEach((finding) => {
          pills.createEl("span", {
            cls: "persos-pill",
            text: `${finding.signalId}: ${finding.totalCount}`
          });
        });
      }

      const bottleneckCard = container.createDiv({ cls: "persos-card persos-stack" });
      bottleneckCard.createEl("h3", { text: "Current bottleneck" });
      bottleneckCard.createEl("p", {
        text: summary.bottleneckBucketId
          ? bucketDisplayName(registry, summary.bottleneckBucketId)
          : "No bottleneck yet"
      });
      if (summary.recoveryPipelineBound) {
        bottleneckCard.createEl("p", {
          cls: "persos-muted",
          text: "Recovery-Pipeline-bound pattern detected."
        });
      }
    }, this.plugin.context.logger, "Dashboard");
  }
}
