import { ItemView, WorkspaceLeaf } from "obsidian";
import { buildSignalFrequencyFindings } from "../../analytics/signal-frequency";
import type PersosPlugin from "../../plugin/lifecycle";
import { renderWithBoundary } from "./view-helpers";

export class SignalFrequencyView extends ItemView {
  private rangeScope: "all" | "30" = "all";
  private selectedSignalId: string | null = null;

  constructor(leaf: WorkspaceLeaf, private readonly plugin: PersosPlugin) {
    super(leaf);
  }

  getViewType(): string {
    return "persos-signal-frequency";
  }

  getDisplayText(): string {
    return "PersOS Signal Frequency";
  }

  async onOpen(): Promise<void> {
    await this.refresh();
  }

  async refresh(): Promise<void> {
    const container = this.containerEl.children[1] as HTMLElement;
    await renderWithBoundary(container, async () => {
      const entries = await this.plugin.context.repository.listDailyEntries();
      const findings = buildSignalFrequencyFindings(entries, this.plugin.context.getRegistry());
      if (!findings.length) {
        container.createDiv({ cls: "persos-empty", text: "No signals recorded yet." });
        return;
      }

      const toolbar = container.createDiv({ cls: "persos-toolbar" });
      ["all", "30"].forEach((scope) => {
        const button = toolbar.createEl("button", { text: scope === "all" ? "All time" : "Last 30 days" });
        if (scope === this.rangeScope) {
          button.addClass("mod-cta");
        }
        button.addEventListener("click", () => {
          this.rangeScope = scope as "all" | "30";
          void this.refresh();
        });
      });

      const card = container.createDiv({ cls: "persos-card persos-stack" });
      findings.forEach((finding) => {
        const count = this.rangeScope === "all" ? finding.totalCount : finding.last30DaysCount;
        const row = card.createDiv({ cls: "persos-list-item" });
        const button = row.createEl("button", {
          cls: "persos-inline-button",
          text: `${finding.signalId} (${count})`
        });
        button.addEventListener("click", () => {
          this.selectedSignalId = finding.signalId;
          void this.refresh();
        });
      });

      const selected = findings.find((finding) => finding.signalId === this.selectedSignalId) ?? findings[0];
      if (selected) {
        const detail = container.createDiv({ cls: "persos-card persos-stack" });
        detail.createEl("h3", { text: selected.signalId });
        detail.createEl("p", { text: `All time: ${selected.totalCount}` });
        detail.createEl("p", { text: `Last 30 days: ${selected.last30DaysCount}` });
        detail.createEl("p", {
          text: `Co-occurs with: ${selected.cooccurringSignalIds.join(", ") || "none"}`
        });
        detail.createEl("p", {
          text: `Root causes: ${selected.rootCauseIds.join(", ") || "none"}`
        });
      }
    }, this.plugin.context.logger, "Signal frequency");
  }
}
