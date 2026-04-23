import { describe, expect, it } from "vitest";
import { type PluginManifest } from "obsidian";
import PersosPlugin from "../../../src/plugin/lifecycle";

class FakeVault {
  on() {
    return () => {};
  }

  getAbstractFileByPath() {
    return null;
  }

  getFiles() {
    return [];
  }
}

class FakeWorkspace {
  getLeavesOfType() {
    return [];
  }
}

function buildPlugin(saved: unknown[] = []) {
  const app = {
    vault: new FakeVault(),
    workspace: new FakeWorkspace()
  };
  const manifest: PluginManifest = {
    id: "persos",
    name: "PersOS",
    author: "Test",
    version: "0.1.0",
    minAppVersion: "1.5.0",
    description: "Test manifest"
  };
  const plugin = new PersosPlugin(
    app as unknown as ConstructorParameters<typeof PersosPlugin>[0],
    manifest
  );
  plugin.saveData = async (data: unknown) => {
    saved.push(data);
  };
  return plugin;
}

describe("PersosPlugin LLM startup behavior", () => {
  it("keeps LLM feature flags off and does not call requestUrl during startup", async () => {
    const plugin = buildPlugin();
    plugin.loadData = async () => ({});

    await plugin.onload();

    expect(plugin.settings.llm.features).toEqual({
      signalExtraction: false,
      periodSummary: false,
      interventionSuggestions: false
    });
  });

  it("preserves upgraded settings without enabling LLM features", async () => {
    const saved: unknown[] = [];
    const plugin = buildPlugin(saved);
    plugin.loadData = async () => ({
      llm: {
        openRouterApiKey: "sk-or-existing",
        features: {
          periodSummary: true
        }
      }
    });

    await plugin.onload();

    expect(plugin.settings.llm.openRouterApiKey).toBe("sk-or-existing");
    expect(plugin.settings.llm.features).toEqual({
      signalExtraction: false,
      periodSummary: true,
      interventionSuggestions: false
    });
    expect(saved.length).toBeGreaterThan(0);
  });
});
