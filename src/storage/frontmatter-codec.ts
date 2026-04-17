import { stringify, parse } from "yaml";
import { DailyEntry, DailyEntryMeta } from "../domain/daily-entry";
import { InterventionEntry, InterventionMeta } from "../domain/intervention";

const FRONTMATTER_PATTERN = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;
const ROOT_KEY_PREFIX = "persos-";
const SCORE_KEY_PREFIX = `${ROOT_KEY_PREFIX}score-`;

const DAILY_ENTRY_KEYS = {
  schemaVersion: `${ROOT_KEY_PREFIX}schema-version`,
  entryType: `${ROOT_KEY_PREFIX}entry-type`,
  entryDate: `${ROOT_KEY_PREFIX}entry-date`,
  definitionVersion: `${ROOT_KEY_PREFIX}definition-version`,
  signalThreshold: `${ROOT_KEY_PREFIX}signal-threshold`,
  skippedMetricIds: `${ROOT_KEY_PREFIX}skipped-metric-ids`,
  flaggedSignalIds: `${ROOT_KEY_PREFIX}flagged-signal-ids`,
  updatedAt: `${ROOT_KEY_PREFIX}updated-at`
} as const;

const INTERVENTION_KEYS = {
  schemaVersion: `${ROOT_KEY_PREFIX}schema-version`,
  entryType: `${ROOT_KEY_PREFIX}entry-type`,
  interventionId: `${ROOT_KEY_PREFIX}intervention-id`,
  createdDate: `${ROOT_KEY_PREFIX}created-date`,
  startDate: `${ROOT_KEY_PREFIX}start-date`,
  targetBucketId: `${ROOT_KEY_PREFIX}target-bucket-id`,
  targetBucketNameSnapshot: `${ROOT_KEY_PREFIX}target-bucket-name-snapshot`,
  description: `${ROOT_KEY_PREFIX}description`,
  status: `${ROOT_KEY_PREFIX}status`,
  verdict: `${ROOT_KEY_PREFIX}verdict`,
  updatedAt: `${ROOT_KEY_PREFIX}updated-at`
} as const;

type FrontmatterRecord = Record<string, unknown>;

function splitFrontmatter(content: string): { frontmatter: string; body: string } {
  const match = FRONTMATTER_PATTERN.exec(content);
  if (!match) {
    throw new Error("PersOS note is missing YAML frontmatter.");
  }

  return { frontmatter: match[1], body: match[2] ?? "" };
}

function isRecord(value: unknown): value is FrontmatterRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseFrontmatter(frontmatter: string): FrontmatterRecord {
  const parsed = parse(frontmatter);
  if (!isRecord(parsed)) {
    throw new Error("PersOS note frontmatter must be a YAML object.");
  }
  if ("persos" in parsed) {
    throw new Error("Legacy nested PersOS frontmatter is no longer supported. Rewrite the note using flat persos-* properties.");
  }
  return parsed;
}

function readString(record: FrontmatterRecord, key: string): string {
  const value = record[key];
  if (typeof value !== "string") {
    throw new Error(`PersOS note is missing string property "${key}".`);
  }
  return value;
}

function readInteger(record: FrontmatterRecord, key: string): number {
  const value = record[key];
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new Error(`PersOS note is missing integer property "${key}".`);
  }
  return value;
}

function readStringArray(record: FrontmatterRecord, key: string): string[] {
  const value = record[key];
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`PersOS note is missing string-list property "${key}".`);
  }
  return [...value];
}

function collectScores(record: FrontmatterRecord): Record<string, number> {
  return Object.fromEntries(
    Object.entries(record)
      .filter(([key]) => key.startsWith(SCORE_KEY_PREFIX))
      .map(([key, value]) => {
        if (typeof value !== "number" || !Number.isInteger(value)) {
          throw new Error(`PersOS score property "${key}" must be an integer.`);
        }
        const metricId = key.slice(SCORE_KEY_PREFIX.length);
        if (!metricId) {
          throw new Error("PersOS score properties must include a metric id suffix.");
        }
        return [metricId, value];
      })
  );
}

export function encodeDailyEntry(entry: DailyEntry): string {
  const frontmatter: FrontmatterRecord = {
    [DAILY_ENTRY_KEYS.schemaVersion]: entry.meta.schemaVersion,
    [DAILY_ENTRY_KEYS.entryType]: entry.meta.entryType,
    [DAILY_ENTRY_KEYS.entryDate]: entry.meta.entryDate,
    [DAILY_ENTRY_KEYS.definitionVersion]: entry.meta.definitionVersion,
    [DAILY_ENTRY_KEYS.signalThreshold]: entry.meta.signalThreshold,
    [DAILY_ENTRY_KEYS.skippedMetricIds]: entry.meta.skippedMetricIds,
    [DAILY_ENTRY_KEYS.flaggedSignalIds]: entry.meta.flaggedSignalIds,
    [DAILY_ENTRY_KEYS.updatedAt]: entry.meta.updatedAt
  };

  for (const [metricId, score] of Object.entries(entry.meta.scores)) {
    frontmatter[`${SCORE_KEY_PREFIX}${metricId}`] = score;
  }

  return `---\n${stringify(frontmatter).trimEnd()}\n---\n${entry.story ?? ""}`;
}

export function decodeDailyEntry(content: string): DailyEntry {
  const { frontmatter, body } = splitFrontmatter(content);
  const parsed = parseFrontmatter(frontmatter);
  return {
    meta: {
      schemaVersion: readString(parsed, DAILY_ENTRY_KEYS.schemaVersion),
      entryType: readString(parsed, DAILY_ENTRY_KEYS.entryType) as DailyEntryMeta["entryType"],
      entryDate: readString(parsed, DAILY_ENTRY_KEYS.entryDate),
      definitionVersion: readInteger(parsed, DAILY_ENTRY_KEYS.definitionVersion),
      signalThreshold: readInteger(parsed, DAILY_ENTRY_KEYS.signalThreshold),
      scores: collectScores(parsed),
      skippedMetricIds: readStringArray(parsed, DAILY_ENTRY_KEYS.skippedMetricIds),
      flaggedSignalIds: readStringArray(parsed, DAILY_ENTRY_KEYS.flaggedSignalIds),
      updatedAt: readString(parsed, DAILY_ENTRY_KEYS.updatedAt)
    },
    story: body.trim()
  };
}

export function encodeIntervention(entry: InterventionEntry): string {
  const frontmatter: FrontmatterRecord = {
    [INTERVENTION_KEYS.schemaVersion]: entry.meta.schemaVersion,
    [INTERVENTION_KEYS.entryType]: entry.meta.entryType,
    [INTERVENTION_KEYS.interventionId]: entry.meta.interventionId,
    [INTERVENTION_KEYS.createdDate]: entry.meta.createdDate,
    [INTERVENTION_KEYS.startDate]: entry.meta.startDate,
    [INTERVENTION_KEYS.targetBucketId]: entry.meta.targetBucketId,
    [INTERVENTION_KEYS.targetBucketNameSnapshot]: entry.meta.targetBucketNameSnapshot,
    [INTERVENTION_KEYS.description]: entry.meta.description,
    [INTERVENTION_KEYS.status]: entry.meta.status,
    [INTERVENTION_KEYS.verdict]: entry.meta.verdict,
    [INTERVENTION_KEYS.updatedAt]: entry.meta.updatedAt
  };

  return `---\n${stringify(frontmatter).trimEnd()}\n---\n${entry.notes ?? ""}`;
}

export function decodeIntervention(content: string): InterventionEntry {
  const { frontmatter, body } = splitFrontmatter(content);
  const parsed = parseFrontmatter(frontmatter);
  return {
    meta: {
      schemaVersion: readString(parsed, INTERVENTION_KEYS.schemaVersion),
      entryType: readString(parsed, INTERVENTION_KEYS.entryType) as InterventionMeta["entryType"],
      interventionId: readString(parsed, INTERVENTION_KEYS.interventionId),
      createdDate: readString(parsed, INTERVENTION_KEYS.createdDate),
      startDate: readString(parsed, INTERVENTION_KEYS.startDate),
      targetBucketId: readString(parsed, INTERVENTION_KEYS.targetBucketId),
      targetBucketNameSnapshot: readString(parsed, INTERVENTION_KEYS.targetBucketNameSnapshot),
      description: readString(parsed, INTERVENTION_KEYS.description),
      status: readString(parsed, INTERVENTION_KEYS.status) as InterventionMeta["status"],
      verdict: readString(parsed, INTERVENTION_KEYS.verdict) as InterventionMeta["verdict"],
      updatedAt: readString(parsed, INTERVENTION_KEYS.updatedAt)
    },
    notes: body.trim()
  };
}
