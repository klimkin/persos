import { ButtonComponent, Modal } from "obsidian";
import { DailyEntry } from "../../domain/daily-entry";
import type PersosPlugin from "../../plugin/lifecycle";
import { CheckinSession } from "../../domain/checkin-session";
import { ModalSubmitGuard } from "./modal-submit-guard";

export class DailyCheckinModal extends Modal {
  private readonly session: CheckinSession;
  private readonly submitGuard = new ModalSubmitGuard();

  constructor(app: PersosPlugin["app"], private readonly plugin: PersosPlugin, existingEntry: DailyEntry | null = null) {
    super(app);
    this.session = new CheckinSession(this.plugin.context.getRegistry(), existingEntry);
  }

  override onOpen(): void {
    this.modalEl.addClass("persos-modal");
    void this.render();
  }

  private async render(): Promise<void> {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("persos-stack");

    if (this.session.isComplete()) {
      this.renderStoryStep(contentEl);
      return;
    }

    const metric = this.session.getCurrentMetric();
    if (!metric) {
      this.renderStoryStep(contentEl);
      return;
    }

    const card = contentEl.createDiv({ cls: "persos-card persos-stack" });
    card.createEl("h3", { text: metric.displayName });
    card.createEl("p", { cls: "persos-muted", text: metric.hint });
    this.renderScoreStep(card, metric.id);
  }

  private renderScoreStep(container: HTMLElement, metricId: string): void {
    const scores = container.createDiv({ cls: "persos-score-buttons" });
    const currentScore = this.session.getScore(metricId);
    for (let score = 1; score <= 5; score += 1) {
      const button = new ButtonComponent(scores)
        .setButtonText(`${score}`)
        .onClick(() => {
          this.session.setScore(metricId, score);
          void this.render();
        });
      button.buttonEl.addClass("persos-score-button");
      if (currentScore === score) {
        button.buttonEl.addClass("is-selected");
      }
    }

    const signals = this.session.availableSignals(metricId);
    if (signals.length > 0) {
      container.createEl("p", {
        cls: "persos-muted",
        text: "Optional cues: flag any signals that fit before you continue."
      });
      const selected = new Set(this.session.getSelectedSignals(metricId));
      const signalList = container.createDiv({ cls: "persos-list persos-checkin-signals" });
      signals.forEach((signal) => {
        const row = signalList.createDiv({ cls: "persos-list-item persos-checkin-signal-row" });
        const input = row.createEl("input", { type: "checkbox" });
        input.checked = selected.has(signal.id);
        input.addEventListener("change", () => {
          this.session.toggleSignal(metricId, signal.id, input.checked);
        });
        row.createSpan({ text: signal.displayName });
      });
    }

    const actions = container.createDiv({ cls: "persos-action-row" });
    new ButtonComponent(actions)
      .setButtonText("Back")
      .setDisabled(!this.session.canGoBack())
      .onClick(() => {
        this.session.goBack();
        void this.render();
      });
    new ButtonComponent(actions)
      .setButtonText("Skip")
      .onClick(() => {
        this.session.skipCurrent();
        void this.render();
      });
    new ButtonComponent(actions)
      .setButtonText("Next")
      .setCta()
      .setDisabled(typeof currentScore !== "number")
      .onClick(() => {
        this.session.advance();
        void this.render();
      });
  }

  private renderStoryStep(container: HTMLElement): void {
    const card = container.createDiv({ cls: "persos-card persos-stack persos-story-input" });
    card.createEl("h3", { text: "Story" });
    card.createEl("p", {
      cls: "persos-muted",
      text: "Capture any context that might explain the day."
    });
    const textarea = card.createEl("textarea");
    textarea.value = this.session.getStory();
    textarea.addEventListener("input", () => this.session.setStory(textarea.value));

    const actions = card.createDiv({ cls: "persos-action-row" });
    new ButtonComponent(actions)
      .setButtonText("Back")
      .setDisabled(!this.session.canGoBack())
      .onClick(() => {
        this.session.goBack();
        void this.render();
      });
    const submitButton = new ButtonComponent(actions)
      .setButtonText("Submit")
      .setCta()
      .onClick(() => void this.submit(submitButton));
  }

  private async submit(button?: ButtonComponent): Promise<void> {
    const entry = this.session.buildEntry(this.plugin.context.today(), this.plugin.context.now());
    await this.submitGuard.run({
      event: "daily_checkin_submit_failed",
      logger: this.plugin.context.logger,
      button,
      successNotice: "PersOS daily check-in saved.",
      failureNotice: "PersOS could not save this check-in.",
      action: async () => {
        await this.plugin.context.repository.saveDailyEntry(entry);
        await this.plugin.refreshViews();
      },
      onSuccess: () => this.close()
    });
  }
}
