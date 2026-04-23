import { describe, expect, it } from "vitest";
import { DEFAULT_LLM_MODEL } from "../../../src/llm";
import { loadPluginSettings, savePluginSettings } from "../../../src/storage/settings-store";
import { CURRENT_SCHEMA_VERSION } from "../../../src/storage/migrations";

class FakePlugin {
  saved: unknown[] = [];

  constructor(private readonly data: unknown) {}

  async loadData(): Promise<unknown> {
    return this.data;
  }

  async saveData(data: unknown): Promise<void> {
    this.saved.push(data);
  }
}

describe("settings store", () => {
  it("defaults missing migration metadata and current schema", async () => {
    const plugin = new FakePlugin(null);
    const settings = await loadPluginSettings(plugin as never);

    expect(settings.migrationCompletedFor).toEqual({});
    expect(settings.registry.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(settings.llm).toMatchObject({
      openRouterApiKey: "",
      model: DEFAULT_LLM_MODEL,
      useCustomModel: false,
      customModelName: "",
      features: {
        signalExtraction: false,
        periodSummary: false,
        interventionSuggestions: false
      },
      callLog: []
    });
    expect(plugin.saved).toHaveLength(1);
  });

  it("preserves migration metadata when saving settings", async () => {
    const plugin = new FakePlugin({
      migrationCompletedFor: { [CURRENT_SCHEMA_VERSION]: true }
    });
    const settings = await loadPluginSettings(plugin as never);

    await savePluginSettings(plugin as never, settings);

    expect(settings.migrationCompletedFor[CURRENT_SCHEMA_VERSION]).toBe(true);
    expect(plugin.saved.at(-1)).toMatchObject({
      migrationCompletedFor: { [CURRENT_SCHEMA_VERSION]: true },
      llm: {
        features: {
          signalExtraction: false,
          periodSummary: false,
          interventionSuggestions: false
        }
      }
    });
  });

  it("deep-merges partial LLM settings for upgraded vaults", async () => {
    const plugin = new FakePlugin({
      llm: {
        openRouterApiKey: "sk-or-existing",
        useCustomModel: true,
        customModelName: "custom/provider",
        features: {
          signalExtraction: true
        }
      }
    });

    const settings = await loadPluginSettings(plugin as never);

    expect(settings.llm.openRouterApiKey).toBe("sk-or-existing");
    expect(settings.llm.model).toBe(DEFAULT_LLM_MODEL);
    expect(settings.llm.useCustomModel).toBe(true);
    expect(settings.llm.customModelName).toBe("custom/provider");
    expect(settings.llm.features).toEqual({
      signalExtraction: true,
      periodSummary: false,
      interventionSuggestions: false
    });
  });

  it("preserves existing registry data while adding LLM defaults", async () => {
    const plugin = new FakePlugin({
      registry: {
        dailyNotesFolder: "Custom/daily",
        interventionsFolder: "Custom/interventions"
      }
    });

    const settings = await loadPluginSettings(plugin as never);

    expect(settings.registry.dailyNotesFolder).toBe("Custom/daily");
    expect(settings.registry.interventionsFolder).toBe("Custom/interventions");
    expect(settings.llm.features.signalExtraction).toBe(false);
  });
});
