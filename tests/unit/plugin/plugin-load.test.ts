import { describe, expect, it } from "vitest";
import type { PluginManifest } from "obsidian";
import PersosPlugin from "../../../src/plugin/lifecycle";

class FakeVault {
  createFolderCalls = 0;

  on() {
    return () => {};
  }

  getAbstractFileByPath() {
    return null;
  }

  async createFolder() {
    this.createFolderCalls += 1;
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
});
