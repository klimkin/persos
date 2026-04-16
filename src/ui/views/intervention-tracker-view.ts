import { ItemView, WorkspaceLeaf } from "obsidian";
import { evaluateIntervention } from "../../analytics/interventions";
import type { PersosPlugin } from "../../plugin/lifecycle";
import { InterventionModal } from "../modals/intervention-modal";

export class InterventionTrackerView extends ItemView {
  constructor(leaf: WorkspaceLeaf, private readonly plugin: PersosPlugin) {
    super(leaf);
  }

  getViewType(): string {
    return "persos-intervention-tracker";
  }

  getDisplayText(): string {
    return "PersOS Intervention Tracker";
  }

  async onOpen(): Promise<void> {
    await this.refresh();
  }

  async refresh(): Promise<void> {
    const container = this.containerEl.children[1] as HTMLElement;
    container.empty();
    container.addClass("persos-stack");
    const [entries, interventions] = await Promise.all([
      this.plugin.repository.listDailyEntries(),
      this.plugin.repository.listInterventions()
    ]);
    if (!interventions.length) {
      const empty = container.createDiv({ cls: "persos-empty persos-stack" });
      empty.createEl("h3", { text: "No interventions yet" });
      const button = empty.createEl("button", { text: "Add Intervention" });
      button.addEventListener("click", () => {
        new InterventionModal(this.plugin.app, this.plugin).open();
      });
      return;
    }

    for (const intervention of interventions) {
      const evaluation = evaluateIntervention(entries, this.plugin.getRegistry(), intervention);
      const card = container.createDiv({ cls: "persos-card persos-stack" });
      card.createEl("h3", { text: intervention.meta.description });
      card.createEl("p", { text: `Target bucket: ${intervention.meta.targetBucketNameSnapshot}` });
      card.createEl("p", { text: `Start date: ${intervention.meta.startDate}` });
      card.createEl("p", {
        text: `Baseline ${evaluation.baselineAverage.toFixed(2)} -> Post ${evaluation.postAverage.toFixed(2)}`
      });
      card.createEl("p", { text: `Delta: ${evaluation.delta.toFixed(2)} | Verdict: ${evaluation.verdict}` });
      if (evaluation.daysRemaining > 0) {
        card.createEl("p", {
          cls: "persos-muted",
          text: `Still collecting data: ${evaluation.daysRemaining} day(s) remaining`
        });
      }
    }
  }
}
