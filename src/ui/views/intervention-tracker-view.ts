import { ItemView, WorkspaceLeaf } from "obsidian";
import { evaluateIntervention } from "../../analytics/interventions";
import type PersosPlugin from "../../plugin/lifecycle";
import { CloseInterventionModal } from "../modals/close-intervention-modal";
import { InterventionModal } from "../modals/intervention-modal";
import type { InterventionEntry } from "../../domain/intervention";
import { renderWithBoundary } from "./view-helpers";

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
    await renderWithBoundary(container, async () => {
      const [entries, interventions] = await Promise.all([
        this.plugin.context.repository.listDailyEntries(),
        this.plugin.context.repository.listInterventions()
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

      const current = interventions.filter((intervention) => intervention.meta.status !== "archived");
      const archived = interventions.filter((intervention) => intervention.meta.status === "archived");

      if (current.length) {
        container.createEl("h3", { text: "Current interventions" });
        current.forEach((intervention) => this.renderInterventionCard(container, entries, intervention, true));
      }

      if (archived.length) {
        container.createEl("h3", { text: "Archived history" });
        archived.forEach((intervention) => this.renderInterventionCard(container, entries, intervention, false));
      }
    }, this.plugin.context.logger, "Intervention tracker");
  }

  private renderInterventionCard(
    container: HTMLElement,
    entries: Awaited<ReturnType<PersosPlugin["repository"]["listDailyEntries"]>>,
    intervention: InterventionEntry,
    isClosable: boolean
  ): void {
    const evaluation = evaluateIntervention(entries, this.plugin.context.getRegistry(), intervention);
    const card = container.createDiv({ cls: "persos-card persos-stack" });
    card.createEl("h3", { text: intervention.meta.description });
    card.createEl("p", { text: `Target bucket: ${intervention.meta.targetBucketNameSnapshot}` });
    card.createEl("p", { text: `Start date: ${intervention.meta.startDate}` });
    card.createEl("p", {
      text: `Baseline ${evaluation.baselineAverage.toFixed(2)} -> Post ${evaluation.postAverage.toFixed(2)}`
    });
    card.createEl("p", { text: `Delta: ${evaluation.delta.toFixed(2)} | Verdict: ${evaluation.verdict}` });
    if (intervention.meta.status === "archived") {
      card.createEl("p", {
        cls: "persos-muted",
        text: `Archived on: ${intervention.meta.updatedAt.slice(0, 10)}`
      });
    } else if (evaluation.daysRemaining > 0) {
      card.createEl("p", {
        cls: "persos-muted",
        text: `Still collecting data: ${evaluation.daysRemaining} day(s) remaining`
      });
    }

    if (isClosable) {
      const actions = card.createDiv({ cls: "persos-action-row" });
      const button = actions.createEl("button", { text: "Close" });
      button.addEventListener("click", () => {
        new CloseInterventionModal(this.plugin.app, this.plugin, intervention).open();
      });
    }
  }
}
