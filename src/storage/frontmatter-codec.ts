import { stringify, parse } from "yaml";
import { DailyEntry, DailyEntryMeta } from "../domain/daily-entry";
import { InterventionEntry, InterventionMeta } from "../domain/intervention";

interface FrontmatterEnvelope<T> {
  persos: T;
}

const FRONTMATTER_PATTERN = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/;

function splitFrontmatter(content: string): { frontmatter: string; body: string } {
  const match = FRONTMATTER_PATTERN.exec(content);
  if (!match) {
    throw new Error("PersOS note is missing YAML frontmatter.");
  }

  return { frontmatter: match[1], body: match[2] ?? "" };
}

export function encodeDailyEntry(entry: DailyEntry): string {
  return `---\n${stringify({
    persos: entry.meta
  } satisfies FrontmatterEnvelope<DailyEntryMeta>).trimEnd()}\n---\n${entry.story ?? ""}`;
}

export function decodeDailyEntry(content: string): DailyEntry {
  const { frontmatter, body } = splitFrontmatter(content);
  const parsed = parse(frontmatter) as FrontmatterEnvelope<DailyEntryMeta>;
  return {
    meta: parsed.persos,
    story: body.trim()
  };
}

export function encodeIntervention(entry: InterventionEntry): string {
  return `---\n${stringify({
    persos: entry.meta
  } satisfies FrontmatterEnvelope<InterventionMeta>).trimEnd()}\n---\n${entry.notes ?? ""}`;
}

export function decodeIntervention(content: string): InterventionEntry {
  const { frontmatter, body } = splitFrontmatter(content);
  const parsed = parse(frontmatter) as FrontmatterEnvelope<InterventionMeta>;
  return {
    meta: parsed.persos,
    notes: body.trim()
  };
}
