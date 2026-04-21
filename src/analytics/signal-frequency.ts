import { DailyEntry } from "../domain/daily-entry";
import { DefinitionRegistry, rootCausesBySignal, signalMap } from "../domain/definitions";

export interface SignalFrequencyFinding {
  signalId: string;
  totalCount: number;
  last30DaysCount: number;
  cooccurringSignalIds: string[];
  rootCauseIds: string[];
}

function trailingEntries(entries: DailyEntry[], days: number): DailyEntry[] {
  return entries.slice(-days);
}

export function buildSignalFrequencyFindings(
  entries: DailyEntry[],
  registry: DefinitionRegistry
): SignalFrequencyFinding[] {
  const knownSignals = signalMap(registry);
  const signalIds = new Set(entries.flatMap((entry) => entry.meta.flaggedSignalIds).filter((id) => knownSignals.has(id)));
  const recent = trailingEntries(entries, 30);
  const signalCounts = [...signalIds].map((signalId) => {
    const totalCount = entries.filter((entry) => entry.meta.flaggedSignalIds.includes(signalId)).length;
    const last30DaysCount = recent.filter((entry) => entry.meta.flaggedSignalIds.includes(signalId)).length;
    const peers = [...signalIds].filter((candidate) => candidate !== signalId);
    const cooccurringSignalIds = peers.filter((candidate) => {
      const sameDay = entries.filter(
        (entry) =>
          entry.meta.flaggedSignalIds.includes(signalId) &&
          entry.meta.flaggedSignalIds.includes(candidate)
      ).length;
      return totalCount > 0 && sameDay / totalCount >= 0.5;
    });
    return {
      signalId,
      totalCount,
      last30DaysCount,
      cooccurringSignalIds,
      rootCauseIds: rootCausesBySignal(registry, signalId)
    };
  });

  return signalCounts.sort((left, right) => right.totalCount - left.totalCount);
}

export function signalDisplayName(registry: DefinitionRegistry, signalId: string): string {
  return signalMap(registry).get(signalId)?.displayName ?? signalId;
}
