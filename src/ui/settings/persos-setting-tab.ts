import { App, PluginSettingTab, Setting } from "obsidian";
import { metricsForBucket, signalsForMetric } from "../../domain/definitions";
import type PersosPlugin from "../../plugin/lifecycle";

export class PersosSettingTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: PersosPlugin) {
    super(app, plugin);
  }

  override display(): void {
    const { containerEl } = this;
    containerEl.empty();
    new Setting(containerEl).setName("PersOS").setHeading();

    const registry = this.plugin.getRegistry();

    new Setting(containerEl)
      .setName("Daily notes folder")
      .addText((text) =>
        text.setValue(registry.dailyNotesFolder).onChange(async (value) => {
          this.plugin.definitionStore.setFolders(value, this.plugin.getRegistry().interventionsFolder);
          await this.plugin.persistRegistry();
        })
      );

    new Setting(containerEl)
      .setName("Interventions folder")
      .addText((text) =>
        text.setValue(registry.interventionsFolder).onChange(async (value) => {
          this.plugin.definitionStore.setFolders(this.plugin.getRegistry().dailyNotesFolder, value);
          await this.plugin.persistRegistry();
        })
      );

    new Setting(containerEl)
      .setName("Signal threshold")
      .setDesc("Signals appear for scores at or below this value.")
      .addSlider((slider) =>
        slider
          .setLimits(1, 5, 1)
          .setValue(registry.signalThreshold)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.definitionStore.setSignalThreshold(value);
            await this.plugin.persistRegistry();
          })
      );

    for (const bucket of registry.buckets.filter((item) => item.kind === "scored")) {
      const section = containerEl.createDiv({ cls: "persos-settings-block persos-stack" });
      new Setting(section).setName(bucket.displayName).setHeading();
      new Setting(section)
        .setName("Bucket name")
        .addText((text) =>
          text.setValue(bucket.displayName).onChange(async (value) => {
            this.plugin.definitionStore.renameBucket(bucket.id, value);
            await this.plugin.persistRegistry();
          })
        );

      for (const metric of metricsForBucket(registry, bucket.id).filter((item) => !item.isComposite)) {
        const metricSetting = new Setting(section).setName(metric.displayName).setDesc(metric.hint);
        metricSetting
          .addText((text) =>
            text.setValue(metric.displayName).setPlaceholder("Metric name").onChange(async (value) => {
              this.plugin.definitionStore.updateMetric(metric.id, {
                displayName: value,
                hint: metric.hint
              });
              await this.plugin.persistRegistry();
            })
          )
          .addText((text) =>
            text.setValue(metric.hint).setPlaceholder("Hint").onChange(async (value) => {
              this.plugin.definitionStore.updateMetric(metric.id, {
                displayName: metric.displayName,
                hint: value
              });
              await this.plugin.persistRegistry();
            })
          )
          .addExtraButton((button) =>
            button.setIcon("up-chevron-glyph").setTooltip("Move up").onClick(async () => {
              this.plugin.definitionStore.moveMetric(metric.id, -1);
              await this.plugin.persistRegistry();
              this.display();
            })
          )
          .addExtraButton((button) =>
            button.setIcon("down-chevron-glyph").setTooltip("Move down").onClick(async () => {
              this.plugin.definitionStore.moveMetric(metric.id, 1);
              await this.plugin.persistRegistry();
              this.display();
            })
          )
          .addExtraButton((button) =>
            button.setIcon("trash").setTooltip("Remove metric").onClick(async () => {
              this.plugin.definitionStore.removeMetric(metric.id);
              await this.plugin.persistRegistry();
              this.display();
            })
          );

        for (const signal of signalsForMetric(registry, metric.id)) {
          new Setting(section)
            .setName(`Signal: ${signal.displayName}`)
            .addText((text) =>
              text.setValue(signal.displayName).onChange(async (value) => {
                this.plugin.definitionStore.updateSignal(signal.id, value);
                await this.plugin.persistRegistry();
              })
            )
            .addExtraButton((button) =>
              button.setIcon("trash").setTooltip("Remove signal").onClick(async () => {
                this.plugin.definitionStore.removeSignal(signal.id);
                await this.plugin.persistRegistry();
                this.display();
              })
            );
        }

        new Setting(section)
          .setName(`Add signal to ${metric.displayName}`)
          .addButton((button) =>
            button.setButtonText("Add Signal").onClick(async () => {
              this.plugin.definitionStore.addSignal(metric.id, "New signal");
              await this.plugin.persistRegistry();
              this.display();
            })
          );
      }

      new Setting(section)
        .setName(`Add metric to ${bucket.displayName}`)
        .addButton((button) =>
          button.setButtonText("Add Metric").onClick(async () => {
            this.plugin.definitionStore.addMetric(bucket.id, "New metric", "Add hint text");
            await this.plugin.persistRegistry();
            this.display();
          })
        );
    }
  }
}
