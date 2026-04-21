import { describe, expect, it } from "vitest";
import { Notice, type PluginManifest } from "obsidian";
import PersosPlugin from "../../../src/plugin/lifecycle";
import { legacyFlatDailyEntry } from "../../fixtures/legacy/daily-entries";
import { legacyFlatIntervention } from "../../fixtures/legacy/interventions";
import { CURRENT_SCHEMA_VERSION } from "../../../src/storage/migrations";

const testNotice = Notice as unknown as { clear: () => void; messages: string[] };

class FakeVault {
  createFolderCalls = 0;
  createCalls = 0;
  modifyCalls = 0;
  private readonly files = new Map<string, string>();

  on() {
    return () => {};
  }

  getAbstractFileByPath() {
    return null;
  }

  getFiles() {
    return [...this.files.keys()].map((path) => ({ path }));
  }

  async read(file: { path: string }) {
    return this.files.get(file.path) ?? "";
  }

  async create(path: string, payload: string) {
    this.createCalls += 1;
    this.files.set(path, payload);
  }

  async modify(file: { path: string }, payload: string) {
    this.modifyCalls += 1;
    this.files.set(file.path, payload);
  }

  async createFolder() {
    this.createFolderCalls += 1;
  }

  seed(path: string, payload: string) {
    this.files.set(path, payload);
  }
}

class FakeWorkspace {
  getLeavesOfType() {
    return [];
  }

  getLeaf() {
    return {
      async setViewState() {},
      view: {}
    };
  }

  revealLeaf() {}
}

describe("PersosPlugin", () => {
  it("loads without creating vault folders during startup", async () => {
    const vault = new FakeVault();
    const app = {
      vault,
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

    await expect(plugin.onload()).resolves.toBeUndefined();
    expect(vault.createFolderCalls).toBe(0);
  });

  it("runs the compatibility sweep once without rewriting notes", async () => {
    const vault = new FakeVault();
    vault.seed("PersOS/daily/2026-04-15.md", legacyFlatDailyEntry);
    vault.seed("PersOS/interventions/2026-04-15-caffeine-cutoff.md", legacyFlatIntervention);
    const app = {
      vault,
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
    const saved: unknown[] = [];
    testNotice.clear();
    const plugin = new PersosPlugin(
      app as unknown as ConstructorParameters<typeof PersosPlugin>[0],
      manifest
    );
    plugin.loadData = async () => ({
      registry: {
        dailyNotesFolder: "PersOS/daily",
        interventionsFolder: "PersOS/interventions"
      }
    });
    plugin.saveData = async (data: unknown) => {
      saved.push(data);
    };

    await plugin.onload();

    expect(vault.createCalls).toBe(0);
    expect(vault.modifyCalls).toBe(0);
    expect(plugin.settings.migrationCompletedFor[CURRENT_SCHEMA_VERSION]).toBe(true);
    expect(testNotice.messages.filter((message) => message.includes("checking existing notes"))).toHaveLength(1);
    expect(saved.filter((item) => JSON.stringify(item).includes("migrationCompletedFor")).length).toBeGreaterThan(0);

    testNotice.clear();
    const reloaded = new PersosPlugin(
      app as unknown as ConstructorParameters<typeof PersosPlugin>[0],
      manifest
    );
    reloaded.loadData = async () => plugin.settings;
    reloaded.saveData = async (data: unknown) => {
      saved.push(data);
    };

    await reloaded.onload();

    expect(testNotice.messages.filter((message) => message.includes("checking existing notes"))).toHaveLength(0);
  });
});
