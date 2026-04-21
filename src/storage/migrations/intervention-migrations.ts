import type { InterventionMeta } from "../../domain/intervention";
import { CURRENT_SCHEMA_VERSION } from "./index";
import type { FrontmatterRecord } from "./daily-entry-migrations";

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

function interventionRecordFrom(record: FrontmatterRecord): FrontmatterRecord {
  const nested = record.persos;
  if (isRecord(nested)) {
    return nested;
  }
  return record;
}

function normalizeStatus(value: string): InterventionMeta["status"] {
  if (["active", "collecting", "evaluated", "archived"].includes(value)) {
    return value as InterventionMeta["status"];
  }
  return "active";
}

function normalizeVerdict(value: string): InterventionMeta["verdict"] {
  if (["improved", "no-change", "worsened", "insufficient-data"].includes(value)) {
    return value as InterventionMeta["verdict"];
  }
  return "insufficient-data";
}

export function migrateInterventionFrontmatter(record: FrontmatterRecord): InterventionMeta {
  const source = interventionRecordFrom(record);
  const entryType = readString(source, ["persos-entry-type", "entryType", "entry-type"], "intervention");
  if (entryType !== "intervention") {
    throw new Error(`PersOS note has unsupported entry type "${entryType}".`);
  }

  const startDate = readString(source, ["persos-start-date", "startDate", "start-date", "date"]);
  const description = readString(source, ["persos-description", "description", "title"], "Untitled intervention");
  const interventionId = readString(
    source,
    ["persos-intervention-id", "interventionId", "intervention-id", "id"],
    `${startDate}-${description.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`
  );
  const targetBucketId = readString(
    source,
    ["persos-target-bucket-id", "targetBucketId", "target-bucket-id", "bucketId", "bucket-id"],
    "unknown"
  );

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    entryType: "intervention",
    interventionId,
    createdDate: readString(source, ["persos-created-date", "createdDate", "created-date"], startDate),
    startDate,
    targetBucketId,
    targetBucketNameSnapshot: readString(
      source,
      [
        "persos-target-bucket-name-snapshot",
        "targetBucketNameSnapshot",
        "target-bucket-name-snapshot",
        "bucketName",
        "bucket-name"
      ],
      targetBucketId
    ),
    description,
    status: normalizeStatus(readString(source, ["persos-status", "status"], "active")),
    verdict: normalizeVerdict(readString(source, ["persos-verdict", "verdict"], "insufficient-data")),
    updatedAt: readString(source, ["persos-updated-at", "updatedAt", "updated-at"], `${startDate}T00:00:00.000Z`)
  };
}
