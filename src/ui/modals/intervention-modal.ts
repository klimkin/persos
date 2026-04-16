import { ButtonComponent, Modal, Notice, Setting } from "obsidian";
import { InterventionEntry } from "../../domain/intervention";
import { uniqueId } from "../../domain/ids";
import type { PersosPlugin } from "../../plugin/lifecycle";

export class InterventionModal extends Modal {
  private description = "";
  private targetBucketId = "";
  private startDate = "";

  constructor(app: PersosPlugin["app"], private readonly plugin: PersosPlugin) {
    super(app);
    const registry = plugin.getRegistry();
    this.targetBucketId = registry.buckets.find((bucket) => bucket.kind === "scored")?.id ?? "";
    this.startDate = plugin.today();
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
          .getRegistry()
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
    new ButtonComponent(actionRow)
      .setButtonText("Save")
      .setCta()
      .onClick(() => void this.submit());
  }

  private async submit(): Promise<void> {
    if (!this.description.trim() || !this.targetBucketId.trim()) {
      new Notice("Description and target bucket are required.");
      return;
    }
    const bucket = this.plugin.getRegistry().buckets.find((item) => item.id === this.targetBucketId);
    const intervention: InterventionEntry = {
      meta: {
        schemaVersion: this.plugin.getRegistry().schemaVersion,
        entryType: "intervention",
        interventionId: uniqueId(
          `${this.startDate}-${this.description}`,
          (await this.plugin.repository.listInterventions()).map((item) => item.meta.interventionId)
        ),
        createdDate: this.plugin.today(),
        startDate: this.startDate,
        targetBucketId: this.targetBucketId,
        targetBucketNameSnapshot: bucket?.displayName ?? this.targetBucketId,
        description: this.description.trim(),
        status: "active",
        verdict: "insufficient-data",
        updatedAt: new Date().toISOString()
      },
      notes: ""
    };

    await this.plugin.repository.saveIntervention(intervention);
    await this.plugin.refreshViews();
    new Notice("PersOS intervention saved.");
    this.close();
  }
}
