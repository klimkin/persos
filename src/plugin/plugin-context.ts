import type { App, Vault } from "obsidian";
import type { DefinitionRegistry } from "../domain/definitions";
import type { PersosPluginSettings } from "../storage/settings-store";
import type { VaultRepository } from "../storage/vault-repository";
import type { PersosLogger } from "./logger";

export interface PluginContext {
  app: App;
  vault: Vault;
  repository: VaultRepository;
  getSettings: () => PersosPluginSettings;
  getRegistry: () => DefinitionRegistry;
  today: () => string;
  now: () => string;
  logger: PersosLogger;
}

export interface PluginContextFactoryOptions {
  app: App;
  repository: VaultRepository;
  getSettings: () => PersosPluginSettings;
  getRegistry: () => DefinitionRegistry;
  logger: PersosLogger;
  today?: () => string;
  now?: () => string;
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function createPluginContext(options: PluginContextFactoryOptions): PluginContext {
  return {
    app: options.app,
    vault: options.app.vault,
    repository: options.repository,
    getSettings: options.getSettings,
    getRegistry: options.getRegistry,
    today: options.today ?? (() => isoDate(new Date())),
    now: options.now ?? (() => new Date().toISOString()),
    logger: options.logger
  };
}
