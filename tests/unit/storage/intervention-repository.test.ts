import { describe, expect, it } from "vitest";
import { VaultRepository } from "../../../src/storage/vault-repository";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { makeIntervention } from "../../fixtures/daily-entry-fixtures";
import { encodeIntervention } from "../../../src/storage/frontmatter-codec";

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

describe("VaultRepository interventions", () => {
  it("persists and reloads intervention notes", async () => {
    const app = { vault: new FakeVault() } as unknown as ConstructorParameters<typeof VaultRepository>[0];
    const repository = new VaultRepository(app, () => DEFAULT_REGISTRY);
    await repository.saveIntervention(makeIntervention("2026-04-15"));
    const interventions = await repository.listInterventions();
    expect(interventions).toHaveLength(1);
    expect(interventions[0]?.meta.targetBucketId).toBe("recovery-bound");
  });

  it("round-trips archived interventions with body notes", async () => {
    const app = { vault: new FakeVault() } as unknown as ConstructorParameters<typeof VaultRepository>[0];
    const repository = new VaultRepository(app, () => DEFAULT_REGISTRY);
    const intervention = makeIntervention("2026-04-15");
    intervention.meta.status = "archived";
    intervention.meta.verdict = "improved";
    intervention.notes = "## Closing Note\nClosed: 2026-04-20\nComputed verdict: improved\n\nStable improvement.";

    await repository.saveIntervention(intervention);
    const interventions = await repository.listInterventions();

    expect(interventions[0]?.meta.status).toBe("archived");
    expect(interventions[0]?.meta.verdict).toBe("improved");
    expect(interventions[0]?.notes).toContain("Stable improvement.");
  });

  it("does not rewrite notes during read-only intervention access", async () => {
    const vault = new FakeVault();
    vault.seed("PersOS/interventions/2026-04-15-caffeine-cutoff.md", encodeIntervention(makeIntervention("2026-04-15")));
    const app = { vault } as unknown as ConstructorParameters<typeof VaultRepository>[0];
    const repository = new VaultRepository(app, () => DEFAULT_REGISTRY);

    await expect(repository.listInterventions()).resolves.toHaveLength(1);

    expect(vault.createCalls).toBe(0);
    expect(vault.modifyCalls).toBe(0);
  });
});
