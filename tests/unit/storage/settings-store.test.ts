import { describe, expect, it } from "vitest";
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
      migrationCompletedFor: { [CURRENT_SCHEMA_VERSION]: true }
    });
  });
});
