export type InterventionStatus = "active" | "collecting" | "evaluated" | "archived";
export type InterventionVerdict =
  | "improved"
  | "no-change"
  | "worsened"
  | "insufficient-data";

export interface InterventionMeta {
  schemaVersion: string;
  entryType: "intervention";
  interventionId: string;
  createdDate: string;
  startDate: string;
  targetBucketId: string;
  targetBucketNameSnapshot: string;
  description: string;
  status: InterventionStatus;
  verdict: InterventionVerdict;
  updatedAt: string;
}

export interface InterventionEntry {
  meta: InterventionMeta;
  notes: string;
}
