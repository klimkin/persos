export interface DailyEntryMeta {
  schemaVersion: string;
  entryType: "daily-entry";
  entryDate: string;
  definitionVersion: number;
  signalThreshold: number;
  scores: Record<string, number>;
  skippedMetricIds: string[];
  flaggedSignalIds: string[];
  updatedAt: string;
}

export interface DailyEntry {
  meta: DailyEntryMeta;
  story: string;
}
