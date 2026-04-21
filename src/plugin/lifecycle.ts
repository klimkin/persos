import { Notice, Plugin } from "obsidian";
import { DefinitionRegistry } from "../domain/definitions";
import { hasInterventionOverlap } from "../analytics/interventions";
import { DefinitionStore } from "../storage/definition-store";
import {
  loadPluginSettings,
  PersosPluginSettings,
  savePluginSettings
} from "../storage/settings-store";
import { VaultRepository } from "../storage/vault-repository";
import { registerPersosCommands } from "./commands";
import { refreshOpenViews, registerPersosViews } from "./view-registry";
import { PersosSettingTab } from "../ui/settings/persos-setting-tab";
import { isoDate } from "../domain/ids";
import { ConsolePersosLogger, PersosLogger } from "./logger";
import { createPluginContext, PluginContext } from "./plugin-context";
import { CURRENT_SCHEMA_VERSION } from "../storage/migrations";

export default class PersosPlugin extends Plugin {
  settings!: PersosPluginSettings;
  definitionStore!: DefinitionStore;
  repository!: VaultRepository;
  logger!: PersosLogger;
  context!: PluginContext;

  private todayProvider = () => isoDate(new Date());
  private nowProvider = () => new Date().toISOString();

  async onload(): Promise<void> {
    this.settings = await loadPluginSettings(this);
    this.definitionStore = new DefinitionStore(this.settings.registry);
    this.logger = new ConsolePersosLogger();
    this.repository = new VaultRepository(this.app, () => this.getRegistry(), () => this.logger);
    this.context = createPluginContext({
      app: this.app,
      repository: this.repository,
      getSettings: () => this.settings,
      getRegistry: () => this.getRegistry(),
      logger: this.logger,
      today: () => this.today(),
      now: () => this.now()
    });

    registerPersosViews(this);
    registerPersosCommands(this);
    this.addSettingTab(new PersosSettingTab(this.app, this));
    await this.runCompatibilitySweep();

    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (this.isPersosManagedPath(file.path)) {
          void this.refreshViews();
        }
      })
    );
    this.registerEvent(
      this.app.vault.on("create", (file) => {
        if (this.isPersosManagedPath(file.path)) {
          void this.refreshViews();
        }
      })
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        if (this.isPersosManagedPath(file.path)) {
          void this.refreshViews();
        }
      })
    );
  }

  today(): string {
    return this.todayProvider();
  }

  now(): string {
    return this.nowProvider();
  }

  setClockForTests(today: () => string, now: () => string): void {
    this.todayProvider = today;
    this.nowProvider = now;
  }

  getRegistry(): DefinitionRegistry {
    return this.definitionStore.getRegistry();
  }

  async persistRegistry(): Promise<void> {
    this.settings.registry = this.definitionStore.getRegistry();
    await savePluginSettings(this, this.settings);
    await this.refreshViews();
  }

  async persistSettings(): Promise<void> {
    await savePluginSettings(this, this.settings);
  }

  async refreshViews(): Promise<void> {
    await refreshOpenViews(this);
  }

  isPersosManagedPath(path: string): boolean {
    const registry = this.getRegistry();
    return (
      path.startsWith(`${registry.dailyNotesFolder}/`) ||
      path.startsWith(`${registry.interventionsFolder}/`)
    );
  }

  hasInterventionOverlap = hasInterventionOverlap;

  private async runCompatibilitySweep(): Promise<void> {
    if (this.settings.migrationCompletedFor[CURRENT_SCHEMA_VERSION]) {
      return;
    }
    const vault = this.app.vault as unknown as { getFiles?: () => unknown[] };
    if (typeof vault.getFiles !== "function") {
      return;
    }

    new Notice("PersOS is checking existing notes for compatibility.");
    try {
      await Promise.all([
        this.repository.listDailyEntries(),
        this.repository.listInterventions()
      ]);
      this.settings.migrationCompletedFor[CURRENT_SCHEMA_VERSION] = true;
      await this.persistSettings();
      this.logger.info("compatibility_sweep_completed", {
        schemaVersion: CURRENT_SCHEMA_VERSION
      });
    } catch (error) {
      this.logger.error("compatibility_sweep_failed", {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        message: error instanceof Error ? error.message : String(error)
      });
    }
  }
}
