import { describe, expect, it } from "vitest";
import { VaultRepository } from "../../../src/storage/vault-repository";
import { cloneRegistry, DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";
import { encodeDailyEntry } from "../../../src/storage/frontmatter-codec";
import { legacyFlatDailyEntry } from "../../fixtures/legacy/daily-entries";
import { RecordingLogger } from "../../support/recording-logger";

class FakeVault {
  private readonly files = new Map<string, string>();
  createCalls = 0;
  modifyCalls = 0;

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
    this.createCalls += 1;
    this.files.set(path, payload);
  }

  async modify(file: { path: string }, payload: string) {
    this.modifyCalls += 1;
    this.files.set(file.path, payload);
  }

  seed(path: string, payload: string) {
    this.files.set(path, payload);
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

  it("does not rewrite notes during read-only daily entry access", async () => {
    const vault = new FakeVault();
    vault.seed("PersOS/daily/2026-04-15.md", encodeDailyEntry(makeDailyEntry("2026-04-15", { "sleep-quality": 4 })));
    const app = { vault } as unknown as ConstructorParameters<typeof VaultRepository>[0];
    const repository = new VaultRepository(app, () => DEFAULT_REGISTRY);

    await expect(repository.getDailyEntry("2026-04-15")).resolves.not.toBeNull();
    await expect(repository.listDailyEntries()).resolves.toHaveLength(1);

    expect(vault.createCalls).toBe(0);
    expect(vault.modifyCalls).toBe(0);
  });

  it("passes current registry and logger into daily entry decode", async () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    registry.metrics = registry.metrics.filter((metric) => metric.id !== "sleep-quality");
    const logger = new RecordingLogger();
    const vault = new FakeVault();
    vault.seed("PersOS/daily/2026-04-15.md", legacyFlatDailyEntry);
    const app = { vault } as unknown as ConstructorParameters<typeof VaultRepository>[0];
    const repository = new VaultRepository(app, () => registry, () => logger);

    const entry = await repository.getDailyEntry("2026-04-15");

    expect(entry?.meta.scores["sleep-quality"]).toBeUndefined();
    expect(logger.events.some((event) => event.event === "orphan_metric_id")).toBe(true);
  });
});
