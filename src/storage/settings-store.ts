import { Plugin } from "obsidian";
import {
  cloneRegistry,
  DEFAULT_REGISTRY,
  DefinitionRegistry
} from "../domain/definitions";
import { CURRENT_SCHEMA_VERSION } from "./migrations";

export interface PersosPluginSettings {
  registry: DefinitionRegistry;
  migrationCompletedFor: Record<string, true>;
}

export const DEFAULT_SETTINGS: PersosPluginSettings = {
  registry: cloneRegistry(DEFAULT_REGISTRY),
  migrationCompletedFor: {}
};

export async function loadPluginSettings(plugin: Plugin): Promise<PersosPluginSettings> {
  const loaded = await plugin.loadData();
  const raw = isRecord(loaded) ? loaded : {};
  const registry = raw.registry
    ? mergeRegistry(raw.registry as Partial<DefinitionRegistry>)
    : cloneRegistry(DEFAULT_REGISTRY);
  const settings = {
    registry,
    migrationCompletedFor: isStringTrueRecord(raw.migrationCompletedFor)
      ? { ...raw.migrationCompletedFor }
      : {}
  };

  if (JSON.stringify(settings) !== JSON.stringify(raw)) {
    await plugin.saveData(settings);
  }

  return settings;
}

export async function savePluginSettings(plugin: Plugin, settings: PersosPluginSettings): Promise<void> {
  await plugin.saveData(settings);
}

export function mergeRegistry(partial: Partial<DefinitionRegistry>): DefinitionRegistry {
  const merged = cloneRegistry(DEFAULT_REGISTRY);
  return {
    ...merged,
    ...partial,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    buckets: partial.buckets ?? merged.buckets,
    metrics: partial.metrics ?? merged.metrics,
    signals: partial.signals ?? merged.signals,
    rootCauses: partial.rootCauses ?? merged.rootCauses
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringTrueRecord(value: unknown): value is Record<string, true> {
  return isRecord(value) && Object.values(value).every((item) => item === true);
}
