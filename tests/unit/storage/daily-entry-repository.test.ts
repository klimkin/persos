import { describe, expect, it } from "vitest";
import { VaultRepository } from "../../../src/storage/vault-repository";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";

class FakeVault {
  private readonly files = new Map<string, string>();

  getFiles() {
    return [...this.files.keys()].map((path) => ({ path }));
  }

  getAbstractFileByPath(path: string) {
    if (!this.files.has(path)) {
      return null;
    }
    return { path };
  }

  async createFolder() {}

  async read(file: { path: string }) {
    return this.files.get(file.path) ?? "";
  }

  async create(path: string, payload: string) {
    this.files.set(path, payload);
  }

  async modify(file: { path: string }, payload: string) {
    this.files.set(file.path, payload);
  }
}

describe("VaultRepository daily entries", () => {
  it("persists and reloads daily entries", async () => {
    const app = { vault: new FakeVault() } as unknown as ConstructorParameters<typeof VaultRepository>[0];
    const repository = new VaultRepository(app, () => DEFAULT_REGISTRY);
    await repository.saveDailyEntry(makeDailyEntry("2026-04-15", { "sleep-quality": 4 }));
    const entry = await repository.getDailyEntry("2026-04-15");
    expect(entry?.meta.scores["sleep-quality"]).toBe(4);
  });
});
