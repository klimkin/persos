import { ItemView, WorkspaceLeaf } from "obsidian";
import { buildCorrelationFindings, correlationLabel } from "../../analytics/correlations";
import type PersosPlugin from "../../plugin/lifecycle";
import { renderWithBoundary } from "./view-helpers";

export class CorrelationView extends ItemView {
  private days: 30 | 90 = 30;
  private keyword = "";

  constructor(leaf: WorkspaceLeaf, private readonly plugin: PersosPlugin) {
    super(leaf);
  }

  getViewType(): string {
    return "persos-correlation";
  }

  getDisplayText(): string {
    return "PersOS Correlation View";
  }

  async onOpen(): Promise<void> {
    await this.refresh();
  }

  async refresh(): Promise<void> {
    const container = this.containerEl.children[1] as HTMLElement;
    await renderWithBoundary(container, async () => {
      const entries = await this.plugin.context.repository.listDailyEntries();
      if (entries.length < 14) {
        container.createDiv({
          cls: "persos-empty",
          text: `Collecting data: ${14 - entries.length} day(s) remaining before correlation analysis.`
        });
        return;
      }

      const toolbar = container.createDiv({ cls: "persos-toolbar" });
      ([30, 90] as const).forEach((days) => {
        const button = toolbar.createEl("button", { text: `${days} days` });
        if (this.days === days) {
          button.addClass("mod-cta");
        }
        button.addEventListener("click", () => {
          this.days = days;
          void this.refresh();
        });
      });
      const input = toolbar.createEl("input", { type: "text", placeholder: "Story keyword" });
      input.value = this.keyword;
      input.addEventListener("change", () => {
        this.keyword = input.value;
        void this.refresh();
      });

      const registry = this.plugin.context.getRegistry();
      const findings = buildCorrelationFindings(entries, registry, this.days, this.keyword);
      if (!findings.length) {
        container.createDiv({ cls: "persos-empty", text: "No strong patterns detected." });
        return;
      }

      const card = container.createDiv({ cls: "persos-card persos-stack" });
      card.createEl("h3", { text: "Correlation findings" });
      findings.forEach((finding) => {
        card.createEl("p", {
          text: `${finding.kind}: ${correlationLabel(registry, finding.sourceId)} -> ${correlationLabel(registry, finding.targetId)} (lag ${finding.lagDays}d, ${(finding.matchRate * 100).toFixed(0)}%, n=${finding.supportCount})`
        });
      });
    }, this.plugin.context.logger, "Correlations");
  }
}
