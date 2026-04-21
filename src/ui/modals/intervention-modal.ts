import { ButtonComponent, Modal, Notice, Setting } from "obsidian";
import { InterventionEntry } from "../../domain/intervention";
import { uniqueId } from "../../domain/ids";
import type PersosPlugin from "../../plugin/lifecycle";
import { CURRENT_SCHEMA_VERSION } from "../../storage/migrations";
import { ModalSubmitGuard } from "./modal-submit-guard";

export class InterventionModal extends Modal {
  private description = "";
  private targetBucketId = "";
  private startDate = "";
  private readonly submitGuard = new ModalSubmitGuard();

  constructor(app: PersosPlugin["app"], private readonly plugin: PersosPlugin) {
    super(app);
    const registry = plugin.context.getRegistry();
    this.targetBucketId = registry.buckets.find((bucket) => bucket.kind === "scored")?.id ?? "";
    this.startDate = plugin.context.today();
  }

  override onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("persos-stack");
    contentEl.createEl("h3", { text: "Add Intervention" });

    new Setting(contentEl)
      .setName("Description")
      .addText((text) =>
        text.setPlaceholder("e.g. caffeine cutoff at 2pm").onChange((value) => {
          this.description = value;
        })
      );

    new Setting(contentEl)
      .setName("Target bucket")
      .addDropdown((dropdown) => {
        this.plugin
          .context.getRegistry()
          .buckets.filter((bucket) => bucket.kind === "scored")
          .forEach((bucket) => dropdown.addOption(bucket.id, bucket.displayName));
        dropdown.setValue(this.targetBucketId).onChange((value) => {
          this.targetBucketId = value;
        });
      });

    new Setting(contentEl)
      .setName("Start date")
      .addText((text) =>
        text.setPlaceholder("YYYY-MM-DD").setValue(this.startDate).onChange((value) => {
          this.startDate = value;
        })
      );

    const actionRow = contentEl.createDiv({ cls: "persos-action-row" });
    new ButtonComponent(actionRow).setButtonText("Cancel").onClick(() => this.close());
    const saveButton = new ButtonComponent(actionRow)
      .setButtonText("Save")
      .setCta()
      .onClick(() => void this.submit(saveButton));
  }

  private async submit(button?: ButtonComponent): Promise<void> {
    if (!this.description.trim() || !this.targetBucketId.trim()) {
      new Notice("Description and target bucket are required.");
      return;
    }
    await this.submitGuard.run({
      event: "intervention_submit_failed",
      logger: this.plugin.context.logger,
      button,
      successNotice: "PersOS intervention saved.",
      failureNotice: "PersOS could not save this intervention.",
      action: async () => {
        const registry = this.plugin.context.getRegistry();
        const bucket = registry.buckets.find((item) => item.id === this.targetBucketId);
        const existingIds = (await this.plugin.context.repository.listInterventions()).map((item) => item.meta.interventionId);
        const intervention: InterventionEntry = {
          meta: {
            schemaVersion: CURRENT_SCHEMA_VERSION,
            entryType: "intervention",
            interventionId: uniqueId(
              `${this.startDate}-${this.description}`,
              existingIds
            ),
            createdDate: this.plugin.context.today(),
            startDate: this.startDate,
            targetBucketId: this.targetBucketId,
            targetBucketNameSnapshot: bucket?.displayName ?? this.targetBucketId,
            description: this.description.trim(),
            status: "active",
            verdict: "insufficient-data",
            updatedAt: this.plugin.context.now()
          },
          notes: ""
        };
        await this.plugin.context.repository.saveIntervention(intervention);
        await this.plugin.refreshViews();
      },
      onSuccess: () => this.close()
    });
  }
}
