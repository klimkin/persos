import { describe, expect, it } from "vitest";
import { Setting } from "obsidian";
import { cloneRegistry, DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { PersosSettingTab } from "../../../src/ui/settings/persos-setting-tab";
import { buildCallRecord, buildLlmSettings } from "../../support/llm-fixtures";

interface SettingRecord {
  name: string;
  desc: string;
  texts: Array<{
    inputEl: {
      type: string;
      focus: () => void;
      blur: () => void;
    };
  }>;
  toggles: Array<{
    change: (value: boolean) => Promise<void>;
  }>;
  extraButtons: Array<{
    click: () => unknown;
  }>;
}

function settingRecords(): SettingRecord[] {
  return (Setting as unknown as { records: SettingRecord[] }).records;
}

function buildPlugin() {
  const registry = cloneRegistry(DEFAULT_REGISTRY);
  const saved: unknown[] = [];
  return {
    settings: {
      registry,
      migrationCompletedFor: {},
      llm: buildLlmSettings()
    },
    getRegistry: () => registry,
    persistSettings: async () => {
      saved.push("settings");
    },
    persistRegistry: async () => {
      saved.push("registry");
    },
    definitionStore: {
      setFolders() {},
      setSignalThreshold() {},
      renameBucket() {},
      updateMetric() {},
      updateSignal() {},
      moveMetric() {},
      removeMetric() {},
      removeSignal() {},
      addSignal() {},
      addMetric() {},
      replaceRegistry() {}
    },
    context: {
      logger: {
        error() {}
      }
    },
    saved
  };
}

describe("PersosSettingTab LLM settings", () => {
  it("renders default-off LLM settings and privacy notice", () => {
    const plugin = buildPlugin();
    const tab = new PersosSettingTab({} as never, plugin as never);

    tab.display();

    const settingNames = settingRecords().map((record) => record.name);
    expect(settingNames).toContain("LLM");
    expect(settingNames).toContain("OpenRouter API key");
    expect(settingNames).toContain("Use custom model");
    expect(settingNames).toContain("Signal extraction");
    expect(settingNames).toContain("Period summaries");
    expect(settingNames).toContain("Intervention suggestions");
    expect(settingRecords().find((record) => record.name === "Privacy")?.desc).toContain("OpenRouter");
    expect(plugin.settings.llm.features).toEqual({
      signalExtraction: false,
      periodSummary: false,
      interventionSuggestions: false
    });
  });

  it("masks the API key while blurred and reveals it during focus", () => {
    const plugin = buildPlugin();
    plugin.settings.llm.openRouterApiKey = "sk-or-secret";
    const tab = new PersosSettingTab({} as never, plugin as never);

    tab.display();

    const keyInput = settingRecords().find((record) => record.name === "OpenRouter API key")?.texts[0];
    expect(keyInput?.inputEl.type).toBe("password");

    keyInput?.inputEl.focus();
    expect(keyInput?.inputEl.type).toBe("text");

    keyInput?.inputEl.blur();
    expect(keyInput?.inputEl.type).toBe("password");
  });

  it("persists model and feature changes without invoking LLM requests", async () => {
    const plugin = buildPlugin();
    const tab = new PersosSettingTab({} as never, plugin as never);

    tab.display();

    await settingRecords().find((record) => record.name === "Use custom model")?.toggles[0].change(true);
    await settingRecords().find((record) => record.name === "Signal extraction")?.toggles[0].change(true);

    expect(plugin.settings.llm.useCustomModel).toBe(true);
    expect(plugin.settings.llm.features.signalExtraction).toBe(true);
    expect(plugin.saved).toEqual(["settings", "settings"]);
  });

  it("renders at most ten recent activity records and clears them", async () => {
    const plugin = buildPlugin();
    plugin.settings.llm.callLog = Array.from({ length: 12 }, (_item, index) => buildCallRecord(index));
    const tab = new PersosSettingTab({} as never, plugin as never);

    tab.display();

    expect(settingRecords().filter((record) => record.name === "Signal extraction")).toHaveLength(11);

    await settingRecords().find((record) => record.name === "Recent LLM activity")?.extraButtons[0].click();

    expect(plugin.settings.llm.callLog).toEqual([]);
    expect(plugin.saved.at(-1)).toBe("settings");
  });
});
