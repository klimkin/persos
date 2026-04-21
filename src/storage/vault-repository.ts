import { App, normalizePath, TFile, Vault } from "obsidian";
import { DailyEntry } from "../domain/daily-entry";
import { DefinitionRegistry } from "../domain/definitions";
import { InterventionEntry } from "../domain/intervention";
import type { PersosLogger } from "../plugin/logger";
import {
  decodeDailyEntry,
  decodeIntervention,
  encodeDailyEntry,
  encodeIntervention
} from "./frontmatter-codec";

async function ensureFolder(vault: Vault, path: string): Promise<void> {
  const parts = normalizePath(path).split("/");
  let current = "";

  for (const part of parts) {
    current = current ? `${current}/${part}` : part;
    if (!vault.getAbstractFileByPath(current)) {
      await vault.createFolder(current);
    }
  }
}

function isFileLike(value: unknown): value is TFile {
  return typeof value === "object" && value !== null && "path" in value;
}

function todayFileName(entryDate: string): string {
  return `${entryDate}.md`;
}

export class VaultRepository {
  constructor(
    private readonly app: App,
    private readonly getRegistry: () => DefinitionRegistry,
    private readonly getLogger?: () => PersosLogger
  ) {}

  get dailyNotesFolder(): string {
    return normalizePath(this.getRegistry().dailyNotesFolder);
  }

  get interventionsFolder(): string {
    return normalizePath(this.getRegistry().interventionsFolder);
  }

  async ensureFolders(): Promise<void> {
    await ensureFolder(this.app.vault, this.dailyNotesFolder);
    await ensureFolder(this.app.vault, this.interventionsFolder);
  }

  async getDailyEntry(entryDate: string): Promise<DailyEntry | null> {
    const file = this.app.vault.getAbstractFileByPath(
      normalizePath(`${this.dailyNotesFolder}/${todayFileName(entryDate)}`)
    );
    if (!isFileLike(file)) {
      return null;
    }

    return decodeDailyEntry(await this.app.vault.read(file as TFile), {
      registry: this.getRegistry(),
      logger: this.getLogger?.()
    });
  }

  async saveDailyEntry(entry: DailyEntry): Promise<void> {
    await this.ensureFolders();
    const path = normalizePath(`${this.dailyNotesFolder}/${todayFileName(entry.meta.entryDate)}`);
    const existing = this.app.vault.getAbstractFileByPath(path);
    const payload = encodeDailyEntry(entry);
    if (isFileLike(existing)) {
      await this.app.vault.modify(existing as TFile, payload);
    } else {
      await this.app.vault.create(path, payload);
    }
  }

  async listDailyEntries(): Promise<DailyEntry[]> {
    const files = this.app.vault
      .getFiles()
      .filter((file) => file.path.startsWith(`${this.dailyNotesFolder}/`))
      .sort((left, right) => left.path.localeCompare(right.path));

    const entries = await Promise.all(
      files.map(async (file) =>
        decodeDailyEntry(await this.app.vault.read(file), {
          registry: this.getRegistry(),
          logger: this.getLogger?.()
        })
      )
    );
    return entries.sort((left, right) => left.meta.entryDate.localeCompare(right.meta.entryDate));
  }

  async saveIntervention(entry: InterventionEntry): Promise<void> {
    await this.ensureFolders();
    const path = normalizePath(`${this.interventionsFolder}/${entry.meta.interventionId}.md`);
    const existing = this.app.vault.getAbstractFileByPath(path);
    const payload = encodeIntervention(entry);
    if (isFileLike(existing)) {
      await this.app.vault.modify(existing as TFile, payload);
    } else {
      await this.app.vault.create(path, payload);
    }
  }

  async listInterventions(): Promise<InterventionEntry[]> {
    const files = this.app.vault
      .getFiles()
      .filter((file) => file.path.startsWith(`${this.interventionsFolder}/`))
      .sort((left, right) => left.path.localeCompare(right.path));

    const entries = await Promise.all(
      files.map(async (file) => decodeIntervention(await this.app.vault.read(file)))
    );
    return entries.sort((left, right) => left.meta.startDate.localeCompare(right.meta.startDate));
  }
}
