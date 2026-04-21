import { App, Notice, PluginSettingTab, Setting } from "obsidian";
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
          await this.persistRegistryChange(() => {
            this.plugin.definitionStore.setFolders(value, this.plugin.getRegistry().interventionsFolder);
          });
        })
      );

    new Setting(containerEl)
      .setName("Interventions folder")
      .addText((text) =>
        text.setValue(registry.interventionsFolder).onChange(async (value) => {
          await this.persistRegistryChange(() => {
            this.plugin.definitionStore.setFolders(this.plugin.getRegistry().dailyNotesFolder, value);
          });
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
            await this.persistRegistryChange(() => {
              this.plugin.definitionStore.setSignalThreshold(value);
            });
          })
      );

    for (const bucket of registry.buckets.filter((item) => item.kind === "scored")) {
      const section = containerEl.createDiv({ cls: "persos-settings-block persos-stack" });
      new Setting(section).setName(bucket.displayName).setHeading();
      new Setting(section)
        .setName("Bucket name")
        .addText((text) =>
          text.setValue(bucket.displayName).onChange(async (value) => {
            await this.persistRegistryChange(() => {
              this.plugin.definitionStore.renameBucket(bucket.id, value);
            });
          })
        );

      for (const metric of metricsForBucket(registry, bucket.id).filter((item) => !item.isComposite)) {
        const metricSetting = new Setting(section).setName(metric.displayName).setDesc(metric.hint);
        metricSetting
          .addText((text) =>
            text.setValue(metric.displayName).setPlaceholder("Metric name").onChange(async (value) => {
              await this.persistRegistryChange(() => {
                this.plugin.definitionStore.updateMetric(metric.id, {
                  displayName: value,
                  hint: metric.hint
                });
              });
            })
          )
          .addText((text) =>
            text.setValue(metric.hint).setPlaceholder("Hint").onChange(async (value) => {
              await this.persistRegistryChange(() => {
                this.plugin.definitionStore.updateMetric(metric.id, {
                  displayName: metric.displayName,
                  hint: value
                });
              });
            })
          )
          .addExtraButton((button) =>
            button.setIcon("up-chevron-glyph").setTooltip("Move up").onClick(async () => {
              await this.persistRegistryChange(() => {
                this.plugin.definitionStore.moveMetric(metric.id, -1);
              }, true);
            })
          )
          .addExtraButton((button) =>
            button.setIcon("down-chevron-glyph").setTooltip("Move down").onClick(async () => {
              await this.persistRegistryChange(() => {
                this.plugin.definitionStore.moveMetric(metric.id, 1);
              }, true);
            })
          )
          .addExtraButton((button) =>
            button.setIcon("trash").setTooltip("Remove metric").onClick(async () => {
              await this.persistRegistryChange(() => {
                this.plugin.definitionStore.removeMetric(metric.id);
              }, true);
            })
          );

        for (const signal of signalsForMetric(registry, metric.id)) {
          new Setting(section)
            .setName(`Signal: ${signal.displayName}`)
            .addText((text) =>
              text.setValue(signal.displayName).onChange(async (value) => {
                await this.persistRegistryChange(() => {
                  this.plugin.definitionStore.updateSignal(signal.id, value);
                });
              })
            )
            .addExtraButton((button) =>
              button.setIcon("trash").setTooltip("Remove signal").onClick(async () => {
                await this.persistRegistryChange(() => {
                  this.plugin.definitionStore.removeSignal(signal.id);
                }, true);
              })
            );
        }

        new Setting(section)
          .setName(`Add signal to ${metric.displayName}`)
          .addButton((button) =>
            button.setButtonText("Add Signal").onClick(async () => {
              await this.persistRegistryChange(() => {
                this.plugin.definitionStore.addSignal(metric.id, "New signal");
              }, true);
            })
          );
      }

      new Setting(section)
        .setName(`Add metric to ${bucket.displayName}`)
        .addButton((button) =>
          button.setButtonText("Add Metric").onClick(async () => {
            await this.persistRegistryChange(() => {
              this.plugin.definitionStore.addMetric(bucket.id, "New metric", "Add hint text");
            }, true);
          })
        );
    }
  }

  private async persistRegistryChange(apply: () => void, redisplay = false): Promise<void> {
    const previous = this.plugin.getRegistry();
    try {
      apply();
      await this.plugin.persistRegistry();
      if (redisplay) {
        this.display();
      }
    } catch (error) {
      this.plugin.definitionStore.replaceRegistry(previous);
      this.plugin.settings.registry = previous;
      this.plugin.context.logger.error("settings_persist_failed", {
        message: error instanceof Error ? error.message : String(error)
      });
      new Notice("PersOS could not save settings.");
      if (redisplay) {
        this.display();
      }
    }
  }
}
