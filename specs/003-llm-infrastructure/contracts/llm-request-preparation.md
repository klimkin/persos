# LLM Request Preparation Contract

## Purpose

Define the privacy, whitelisting, and prompt-preparation boundary for
the three planned LLM request types. This feature prepares shared
infrastructure only; it does not expose the future workflows in UI.

## Request Types

```ts
export type LLMRequestType =
  | "signal-extraction"
  | "period-summary"
  | "intervention-suggestions";
```

Each request type maps to one feature flag:

| Request type | Required feature flag |
|--------------|-----------------------|
| `signal-extraction` | `settings.llm.features.signalExtraction` |
| `period-summary` | `settings.llm.features.periodSummary` |
| `intervention-suggestions` | `settings.llm.features.interventionSuggestions` |

If the matching flag is disabled, the orchestration boundary returns a
`feature-disabled` outcome without building an OpenRouter request.

## Privacy Scrubber

`src/llm/privacy.ts` exposes pure helpers.

```ts
export function scrubTextForLLM(text: string): string;
export function truncateStoryExcerpt(text: string, limit?: number): string;
```

Required scrub targets:

- email addresses
- phone numbers
- URLs
- token-like secrets
- absolute or vault-like file paths
- Obsidian note paths and Markdown link targets where they reveal paths
- obvious device or file identifiers

Required behavior:

- Scrubbing runs before outbound prompt construction.
- Period summary story excerpts are no more than 400 characters after
  scrubbing.
- Scrubbers are deterministic and unit-testable.
- Scrubbing must not require Node.js APIs.

## Shared Payload Rules

All prepared payloads must exclude:

- raw note path
- vault path
- `TFile.path`
- adapter path
- device identifier
- plugin-internal file identifier
- OpenRouter API key
- raw full prompt
- raw provider response

All prepared payloads may include only request-needed wellbeing fields:

- ISO dates
- known metric IDs and display names
- known signal IDs and display names
- known bucket IDs and display names
- numeric scores and derived bucket averages
- scrubbed story excerpts
- bounded intervention metadata relevant to the request

## Signal Extraction Input

```ts
export interface SignalExtractionInput {
  story: string;
  alreadyFlaggedSignalIds: string[];
}

export interface PreparedSignalExtractionPayload {
  requestType: "signal-extraction";
  storyExcerpt: string;
  candidateSignals: Array<{
    id: string;
    name: string;
    metricId: string;
    bucketId: string;
    description?: string;
  }>;
  alreadyFlaggedSignalIds: string[];
}
```

Required behavior:

- `storyExcerpt` is scrubbed.
- `candidateSignals` comes from the current registry.
- Unknown `alreadyFlaggedSignalIds` are excluded.
- Already-flagged IDs are not offered as candidates.
- Prompt instructions require using only supplied signal IDs.

## Period Summary Input

```ts
export interface PeriodSummaryInput {
  periodStart: string;
  periodEnd: string;
  entries: DailyEntry[];
  activeInterventions: Intervention[];
}

export interface PreparedPeriodSummaryEntry {
  entryDate: string;
  scores: Record<string, number>;
  flaggedSignalIds: string[];
  bucketAverages: Record<string, number>;
  storyExcerpt?: string;
}
```

Required behavior:

- Each story contribution is scrubbed and capped at 400 characters.
- Unknown metric, signal, and bucket IDs are excluded.
- Active intervention context is summarized as display labels and
  bounded status metadata only.
- No summary note is created by this infrastructure feature.

## Intervention Suggestions Input

```ts
export interface InterventionSuggestionInput {
  currentBottleneckBucketId: string;
  recentEntries: DailyEntry[];
  recentInterventions: Intervention[];
}
```

Required behavior:

- The bottleneck bucket must exist in the current registry.
- Recent entries are reduced to current metrics, bucket averages, known
  signals, and scrubbed excerpts only where needed.
- Intervention history excludes raw notes and paths.
- Payload stays focused on the requested bottleneck context.

## Prompt Message Contract

OpenRouter messages are text-only:

```ts
export interface OpenRouterMessage {
  role: "system" | "user" | "assistant";
  content: string;
}
```

Required behavior:

- No image content parts.
- No base64 data.
- No attachments.
- No OpenRouter plugins.
- System messages describe the role and strict JSON requirement.
- User messages contain only sanitized payload JSON or concise
  sanitized text derived from the payload.

## Acceptance Checks

- A story containing an email, phone number, URL, path, and token-like
  string has each sensitive value removed or replaced before prompt
  construction.
- A period summary payload with long stories caps every story excerpt at
  400 characters after scrubbing.
- Payload fixtures contain no path-like fields.
- Feature-disabled calls do not invoke `requestUrl`.
- Unknown registry IDs are filtered before payloads reach prompt
  builders.
