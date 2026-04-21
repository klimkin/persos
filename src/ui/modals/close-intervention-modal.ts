import { ButtonComponent, Modal } from "obsidian";
import {
  closeInterventionEntry,
  evaluateIntervention
} from "../../analytics/interventions";
import type { InterventionEntry } from "../../domain/intervention";
import type PersosPlugin from "../../plugin/lifecycle";
import { ModalSubmitGuard } from "./modal-submit-guard";

export class CloseInterventionModal extends Modal {
  private note = "";
  private readonly submitGuard = new ModalSubmitGuard();

  constructor(
    app: PersosPlugin["app"],
    private readonly plugin: PersosPlugin,
    private readonly intervention: InterventionEntry
  ) {
    super(app);
  }

  override onOpen(): void {
    void this.render();
  }

  private async render(): Promise<void> {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("persos-stack");

    const entries = await this.plugin.context.repository.listDailyEntries();
    const evaluation = evaluateIntervention(entries, this.plugin.context.getRegistry(), this.intervention);

    contentEl.createEl("h3", { text: "Close Intervention" });
    contentEl.createEl("p", { text: this.intervention.meta.description });
    contentEl.createEl("p", { text: `Target bucket: ${this.intervention.meta.targetBucketNameSnapshot}` });

    const summary = contentEl.createDiv({ cls: "persos-card persos-stack" });
    summary.createEl("p", {
      text: `Baseline ${evaluation.baselineAverage.toFixed(2)} -> Post ${evaluation.postAverage.toFixed(2)}`
    });
    summary.createEl("p", {
      text: `Delta: ${evaluation.delta.toFixed(2)} | Computed verdict: ${evaluation.verdict}`
    });
    if (evaluation.daysRemaining > 0) {
      summary.createEl("p", {
        cls: "persos-muted",
        text: `This closes early with ${evaluation.daysRemaining} post day(s) still remaining.`
      });
    }

    const noteCard = contentEl.createDiv({ cls: "persos-card persos-stack persos-story-input" });
    noteCard.createEl("h4", { text: "Verdict note" });
    noteCard.createEl("p", {
      cls: "persos-muted",
      text: "Optional. Add context about why you are closing this intervention or what you observed."
    });
    const textarea = noteCard.createEl("textarea");
    textarea.value = this.note;
    textarea.addEventListener("input", () => {
      this.note = textarea.value;
    });

    const actions = contentEl.createDiv({ cls: "persos-action-row" });
    new ButtonComponent(actions).setButtonText("Cancel").onClick(() => this.close());
    const closeButton = new ButtonComponent(actions)
      .setButtonText("Close Intervention")
      .setCta()
      .onClick(() => void this.submit(closeButton));
  }

  private async submit(button?: ButtonComponent): Promise<void> {
    await this.submitGuard.run({
      event: "close_intervention_submit_failed",
      logger: this.plugin.context.logger,
      button,
      successNotice: "PersOS intervention archived.",
      failureNotice: "PersOS could not archive this intervention.",
      action: async () => {
        const entries = await this.plugin.context.repository.listDailyEntries();
        const evaluation = evaluateIntervention(entries, this.plugin.context.getRegistry(), this.intervention);
        const archived = closeInterventionEntry(this.intervention, evaluation, {
          closedAt: this.plugin.context.now(),
          note: this.note
        });

        await this.plugin.context.repository.saveIntervention(archived);
        await this.plugin.refreshViews();
      },
      onSuccess: () => this.close()
    });
  }
}
