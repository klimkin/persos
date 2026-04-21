import { stringify, parse } from "yaml";
import { DailyEntry } from "../domain/daily-entry";
import { DefinitionRegistry } from "../domain/definitions";
import { InterventionEntry } from "../domain/intervention";
import type { PersosLogger } from "../plugin/logger";
import { validateDailyEntryRegistryReferences } from "./registry-validation";
import { migrateDailyEntryFrontmatter } from "./migrations/daily-entry-migrations";
import { CURRENT_SCHEMA_VERSION } from "./migrations";
import { migrateInterventionFrontmatter } from "./migrations/intervention-migrations";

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

export interface DecodeDailyEntryOptions {
  registry?: DefinitionRegistry;
  logger?: PersosLogger;
}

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
  return parsed;
}

export function encodeDailyEntry(entry: DailyEntry): string {
  const frontmatter: FrontmatterRecord = {
    [DAILY_ENTRY_KEYS.schemaVersion]: CURRENT_SCHEMA_VERSION,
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

export function decodeDailyEntry(content: string, options: DecodeDailyEntryOptions = {}): DailyEntry {
  const { frontmatter, body } = splitFrontmatter(content);
  const parsed = parseFrontmatter(frontmatter);
  const entry = {
    meta: migrateDailyEntryFrontmatter(parsed),
    story: body.trim()
  };
  return options.registry
    ? validateDailyEntryRegistryReferences(entry, {
        registry: options.registry,
        logger: options.logger
      })
    : entry;
}

export function encodeIntervention(entry: InterventionEntry): string {
  const frontmatter: FrontmatterRecord = {
    [INTERVENTION_KEYS.schemaVersion]: CURRENT_SCHEMA_VERSION,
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
    meta: migrateInterventionFrontmatter(parsed),
    notes: body.trim()
  };
}
