import type { DailyEntryMeta } from "../../domain/daily-entry";
import { CURRENT_SCHEMA_VERSION } from "./index";

export type FrontmatterRecord = Record<string, unknown>;

const ROOT_KEY_PREFIX = "persos-";
const SCORE_KEY_PREFIX = `${ROOT_KEY_PREFIX}score-`;

function isRecord(value: unknown): value is FrontmatterRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function first(record: FrontmatterRecord, keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] !== undefined) {
      return record[key];
    }
  }
  return undefined;
}

function readString(record: FrontmatterRecord, keys: string[], fallback?: string): string {
  const value = first(record, keys);
  if (value instanceof Date) {
    return keys.some((key) => key.toLowerCase().includes("updated"))
      ? value.toISOString()
      : value.toISOString().slice(0, 10);
  }
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (fallback !== undefined) {
    return fallback;
  }
  throw new Error(`PersOS note is missing string property "${keys[0]}".`);
}

function readInteger(record: FrontmatterRecord, keys: string[], fallback?: number): number {
  const value = first(record, keys);
  if (typeof value === "number" && Number.isInteger(value)) {
    return value;
  }
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    return Number(value);
  }
  if (fallback !== undefined) {
    return fallback;
  }
  throw new Error(`PersOS note is missing integer property "${keys[0]}".`);
}

function readStringArray(record: FrontmatterRecord, keys: string[], fallback: string[] = []): string[] {
  const value = first(record, keys);
  if (value === undefined || value === null) {
    return [...fallback];
  }
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).filter((item) => item.length > 0);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  return [...fallback];
}

function collectFlatScores(record: FrontmatterRecord): Record<string, number> {
  return Object.fromEntries(
    Object.entries(record)
      .filter(([key]) => key.startsWith(SCORE_KEY_PREFIX))
      .map(([key, value]) => {
        const score = typeof value === "string" ? Number(value) : value;
        if (typeof score !== "number" || !Number.isInteger(score)) {
          throw new Error(`PersOS score property "${key}" must be an integer.`);
        }
        const metricId = key.slice(SCORE_KEY_PREFIX.length);
        if (!metricId) {
          throw new Error("PersOS score properties must include a metric id suffix.");
        }
        return [metricId, score];
      })
  );
}

function collectNestedScores(record: FrontmatterRecord): Record<string, number> {
  const raw = first(record, ["scores", "metricScores", "metric-scores"]);
  if (!isRecord(raw)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(raw).map(([metricId, value]) => {
      const score = typeof value === "string" ? Number(value) : value;
      if (typeof score !== "number" || !Number.isInteger(score)) {
        throw new Error(`PersOS score "${metricId}" must be an integer.`);
      }
      return [metricId, score];
    })
  );
}

function dailyRecordFrom(record: FrontmatterRecord): FrontmatterRecord {
  const nested = record.persos;
  if (isRecord(nested)) {
    return nested;
  }
  return record;
}

export function migrateDailyEntryFrontmatter(record: FrontmatterRecord): DailyEntryMeta {
  const source = dailyRecordFrom(record);
  const entryType = readString(source, ["persos-entry-type", "entryType", "entry-type"], "daily-entry");
  if (entryType !== "daily-entry") {
    throw new Error(`PersOS note has unsupported entry type "${entryType}".`);
  }

  const entryDate = readString(source, ["persos-entry-date", "entryDate", "entry-date", "date"]);
  const scores = isRecord(source.persos) ? collectNestedScores(source) : {
    ...collectNestedScores(source),
    ...collectFlatScores(source)
  };

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    entryType: "daily-entry",
    entryDate,
    definitionVersion: readInteger(source, ["persos-definition-version", "definitionVersion", "definition-version"], 1),
    signalThreshold: readInteger(source, ["persos-signal-threshold", "signalThreshold", "signal-threshold"], 2),
    scores,
    skippedMetricIds: readStringArray(source, ["persos-skipped-metric-ids", "skippedMetricIds", "skipped-metric-ids"]),
    flaggedSignalIds: readStringArray(source, ["persos-flagged-signal-ids", "flaggedSignalIds", "flagged-signal-ids"]),
    updatedAt: readString(
      source,
      ["persos-updated-at", "updatedAt", "updated-at"],
      `${entryDate}T00:00:00.000Z`
    )
  };
}
