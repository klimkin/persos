import { Plugin } from "obsidian";
import {
  cloneRegistry,
  DEFAULT_REGISTRY,
  DefinitionRegistry
} from "../domain/definitions";

export interface PersosPluginSettings {
  registry: DefinitionRegistry;
}

export const DEFAULT_SETTINGS: PersosPluginSettings = {
  registry: cloneRegistry(DEFAULT_REGISTRY)
};

export async function loadPluginSettings(plugin: Plugin): Promise<PersosPluginSettings> {
  const loaded = await plugin.loadData();
  const registry = loaded?.registry
    ? mergeRegistry(loaded.registry as Partial<DefinitionRegistry>)
    : cloneRegistry(DEFAULT_REGISTRY);

  return { registry };
}

export async function savePluginSettings(plugin: Plugin, settings: PersosPluginSettings): Promise<void> {
  await plugin.saveData(settings);
}

export function mergeRegistry(partial: Partial<DefinitionRegistry>): DefinitionRegistry {
  const merged = cloneRegistry(DEFAULT_REGISTRY);
  return {
    ...merged,
    ...partial,
    buckets: partial.buckets ?? merged.buckets,
    metrics: partial.metrics ?? merged.metrics,
    signals: partial.signals ?? merged.signals,
    rootCauses: partial.rootCauses ?? merged.rootCauses
  };
}
