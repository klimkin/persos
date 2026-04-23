import { Plugin } from "obsidian";
import {
  cloneRegistry,
  DEFAULT_REGISTRY,
  DefinitionRegistry
} from "../domain/definitions";
import {
  cloneDefaultLlmSettings,
  DEFAULT_LLM_FEATURES,
  LLMCallRecord,
  LLMSettings
} from "../llm/types";
import { trimLlmCallLog } from "../llm/telemetry";
import { CURRENT_SCHEMA_VERSION } from "./migrations";

export interface PersosPluginSettings {
  registry: DefinitionRegistry;
  migrationCompletedFor: Record<string, true>;
  llm: LLMSettings;
}

export const DEFAULT_SETTINGS: PersosPluginSettings = {
  registry: cloneRegistry(DEFAULT_REGISTRY),
  migrationCompletedFor: {},
  llm: cloneDefaultLlmSettings()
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
      : {},
    llm: mergeLlmSettings(raw.llm)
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

export function mergeLlmSettings(value: unknown): LLMSettings {
  const raw = isRecord(value) ? value : {};
  const defaults = cloneDefaultLlmSettings();
  const rawFeatures = isRecord(raw.features) ? raw.features : {};
  const rawCallLog = Array.isArray(raw.callLog) ? raw.callLog : [];
  const lastCallAt = typeof raw.lastCallAt === "string" ? raw.lastCallAt : undefined;

  return {
    openRouterApiKey: typeof raw.openRouterApiKey === "string" ? raw.openRouterApiKey : defaults.openRouterApiKey,
    model: typeof raw.model === "string" && raw.model.trim() ? raw.model : defaults.model,
    useCustomModel: typeof raw.useCustomModel === "boolean" ? raw.useCustomModel : defaults.useCustomModel,
    customModelName: typeof raw.customModelName === "string" ? raw.customModelName : defaults.customModelName,
    features: {
      signalExtraction:
        typeof rawFeatures.signalExtraction === "boolean"
          ? rawFeatures.signalExtraction
          : DEFAULT_LLM_FEATURES.signalExtraction,
      periodSummary:
        typeof rawFeatures.periodSummary === "boolean"
          ? rawFeatures.periodSummary
          : DEFAULT_LLM_FEATURES.periodSummary,
      interventionSuggestions:
        typeof rawFeatures.interventionSuggestions === "boolean"
          ? rawFeatures.interventionSuggestions
          : DEFAULT_LLM_FEATURES.interventionSuggestions
    },
    callLog: trimLlmCallLog(rawCallLog as LLMCallRecord[]),
    ...(lastCallAt ? { lastCallAt } : {})
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringTrueRecord(value: unknown): value is Record<string, true> {
  return isRecord(value) && Object.values(value).every((item) => item === true);
}
