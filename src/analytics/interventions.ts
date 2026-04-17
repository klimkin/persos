import { DailyEntry } from "../domain/daily-entry";
import { DefinitionRegistry } from "../domain/definitions";
import { InterventionEntry, InterventionVerdict } from "../domain/intervention";
import { buildBucketDailyScores } from "./bucket-rollups";

export interface InterventionEvaluation {
  interventionId: string;
  targetBucketId: string;
  baselineAverage: number;
  postAverage: number;
  delta: number;
  verdict: InterventionVerdict;
  daysRemaining: number;
}

export interface CloseInterventionOptions {
  closedAt: string;
  note: string;
}

export function evaluateIntervention(
  entries: DailyEntry[],
  registry: DefinitionRegistry,
  intervention: InterventionEntry
): InterventionEvaluation {
  const scores = buildBucketDailyScores(entries, registry).filter(
    (score) => score.bucketId === intervention.meta.targetBucketId
  );
  const index = scores.findIndex((score) => score.entryDate >= intervention.meta.startDate);
  const baseline = index > 0 ? scores.slice(Math.max(0, index - 7), index) : [];
  const post = index >= 0 ? scores.slice(index, index + 7) : [];

  const baselineAverage = baseline.length
    ? baseline.reduce((sum, item) => sum + item.scoreAverage, 0) / baseline.length
    : 0;
  const postAverage = post.length ? post.reduce((sum, item) => sum + item.scoreAverage, 0) / post.length : 0;
  const delta = postAverage - baselineAverage;
  const daysRemaining = Math.max(0, 7 - post.length);
  let verdict: InterventionVerdict = "insufficient-data";

  if (daysRemaining === 0) {
    if (delta >= 0.5) {
      verdict = "improved";
    } else if (delta <= -0.5) {
      verdict = "worsened";
    } else {
      verdict = "no-change";
    }
  }

  return {
    interventionId: intervention.meta.interventionId,
    targetBucketId: intervention.meta.targetBucketId,
    baselineAverage,
    postAverage,
    delta,
    verdict,
    daysRemaining
  };
}

export function appendInterventionClosureNote(
  existingNotes: string,
  verdict: InterventionVerdict,
  { closedAt, note }: CloseInterventionOptions
): string {
  const trimmedNote = note.trim();
  if (!trimmedNote) {
    return existingNotes;
  }

  const closingSection = [
    "## Closing Note",
    `Closed: ${closedAt.slice(0, 10)}`,
    `Computed verdict: ${verdict}`,
    "",
    trimmedNote
  ].join("\n");

  const trimmedExisting = existingNotes.trim();
  return trimmedExisting ? `${trimmedExisting}\n\n${closingSection}` : closingSection;
}

export function closeInterventionEntry(
  intervention: InterventionEntry,
  evaluation: InterventionEvaluation,
  options: CloseInterventionOptions
): InterventionEntry {
  return {
    ...intervention,
    meta: {
      ...intervention.meta,
      status: "archived",
      verdict: evaluation.verdict,
      updatedAt: options.closedAt
    },
    notes: appendInterventionClosureNote(intervention.notes, evaluation.verdict, options)
  };
}

export function hasInterventionOverlap(interventions: InterventionEntry[], startDate: string): boolean {
  return interventions.some((entry) => {
    const start = new Date(entry.meta.startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const candidate = new Date(startDate);
    return candidate >= start && candidate <= end && entry.meta.status !== "archived";
  });
}
