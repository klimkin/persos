import { Plugin } from "obsidian";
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

export class PersosPlugin extends Plugin {
  settings!: PersosPluginSettings;
  definitionStore!: DefinitionStore;
  repository!: VaultRepository;

  async onload(): Promise<void> {
    this.settings = await loadPluginSettings(this);
    this.definitionStore = new DefinitionStore(this.settings.registry);
    this.repository = new VaultRepository(this.app, () => this.getRegistry());
    await this.repository.ensureFolders();

    registerPersosViews(this);
    registerPersosCommands(this);
    this.addSettingTab(new PersosSettingTab(this.app, this));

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
    return isoDate(new Date());
  }

  getRegistry(): DefinitionRegistry {
    return this.definitionStore.getRegistry();
  }

  async persistRegistry(): Promise<void> {
    this.settings.registry = this.definitionStore.getRegistry();
    await savePluginSettings(this, this.settings);
    await this.refreshViews();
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
}
