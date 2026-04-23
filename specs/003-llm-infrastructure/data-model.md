# Data Model: LLM Infrastructure

## Overview

This feature adds optional LLM configuration, request preparation,
provider response handling, and metadata-only activity records. It does
not add new daily note formats, summary notes, recommendation records,
or interpretation workflow state.

Primary model changes:

1. LLM settings and feature flags in plugin settings
2. OpenRouter model selection
3. Sanitized outbound payloads for planned request types
4. Typed request outcomes
5. Bounded recent call metadata
6. Local rate-limit state

## Entity: LLMSettings

- **Purpose**: Persisted user-controlled OpenRouter configuration.
- **Fields**:
  - `openRouterApiKey`: string, default empty
  - `model`: string, default `z-ai/glm-5.1`
  - `useCustomModel`: boolean, default `false`
  - `customModelName`: string, default empty
  - `features`: `LLMFeatureFlags`
  - `callLog`: `LLMCallRecord[]`, default empty
  - `lastCallAt`: ISO timestamp string, optional
- **Relationships**:
  - Stored under `PersosPluginSettings.llm`
  - Read by `src/llm/` orchestrators and the settings tab
  - Saved through `PersosPlugin.persistSettings()`
- **Validation**:
  - Missing `llm` settings merge with defaults on load
  - Missing nested feature flags default to `false`
  - `callLog` is trimmed to the most recent 50 records
  - Empty API key is allowed and blocks outbound requests

## Entity: LLMFeatureFlags

- **Purpose**: Per-workflow opt-in gates for future LLM behavior.
- **Fields**:
  - `signalExtraction`: boolean, default `false`
  - `periodSummary`: boolean, default `false`
  - `interventionSuggestions`: boolean, default `false`
- **Relationships**:
  - Stored inside `LLMSettings`
  - Checked before the matching future request type can call OpenRouter
- **Validation**:
  - Fresh and upgraded vaults set every flag to `false`
  - Disabling a flag prevents later workflow calls for that feature
  - Flags do not delete historical metadata-only call records

## Entity: ModelSelection

- **Purpose**: Resolved OpenRouter model identifier for requests.
- **Fields**:
  - `defaultModel`: literal `z-ai/glm-5.1`
  - `model`: configured standard model string
  - `useCustomModel`: boolean
  - `customModelName`: user-entered string
  - `effectiveModel`: resolved non-empty model string
- **Relationships**:
  - Derived from `LLMSettings`
  - Included in OpenRouter request bodies and call metadata
- **Validation**:
  - If `useCustomModel` is `false`, `effectiveModel` is `model`
  - If `useCustomModel` is `true`, trimmed `customModelName` is used
  - Custom model mode with a blank name returns a configuration
    failure and sends no user data

## Entity: LLMRequestType

- **Purpose**: Stable category for request preparation, feature gating,
  parsing, and activity records.
- **Values**:
  - `signal-extraction`
  - `period-summary`
  - `intervention-suggestions`
- **Relationships**:
  - Maps to one `LLMFeatureFlags` key
  - Selects one prompt builder and one parser
  - Stored in `LLMCallRecord.feature`
- **Validation**:
  - Unknown request types are not accepted by public orchestrators
  - This feature defines preparation contracts only; no UI workflow is
    added for any request type

## Entity: SanitizedPayload

- **Purpose**: Whitelisted outbound wellbeing context prepared after
  privacy scrubbing.
- **Common fields**:
  - `requestType`: `LLMRequestType`
  - `schemaVersion`: current internal payload schema version
  - `wellbeingContext`: request-specific whitelisted data
- **Relationships**:
  - Built from existing daily entries, registry definitions, and
    intervention history
  - Converted into text system/user chat messages before OpenRouter
    submission
- **Validation**:
  - No vault path, note path, file identifier, device identifier, or
    plugin-internal file identifier
  - No raw full story text in period-summary payloads
  - Contact details, URLs, token-like secrets, and path-like strings
    are removed or replaced before outbound use
  - Only fields needed by the selected request type are included

## Entity: SignalExtractionPayload

- **Purpose**: Prepared input for future story-to-signal suggestions.
- **Fields**:
  - `storyExcerpt`: scrubbed story text
  - `candidateSignals`: array of allowed signal IDs, display names,
    bucket/metric context, and current descriptions
  - `alreadyFlaggedSignalIds`: current known signal IDs
- **Validation**:
  - Candidate and already-flagged IDs must exist in current registry
  - Prompt must instruct the model to use only supplied signal IDs
  - No daily note path or source file identifier is included

## Entity: PeriodSummaryPayload

- **Purpose**: Prepared input for future period summary generation.
- **Fields**:
  - `periodStart`: ISO date
  - `periodEnd`: ISO date
  - `entries`: array of scrubbed entry summaries
  - `activeInterventions`: whitelisted intervention context
- **Entry fields**:
  - `entryDate`: ISO date
  - `scores`: known metric scores
  - `flaggedSignalIds`: known signal IDs
  - `bucketAverages`: derived bucket values when available
  - `storyExcerpt`: scrubbed string capped at 400 characters
- **Validation**:
  - Each `storyExcerpt` is scrubbed before truncation is considered
    complete
  - No full daily story or note path is included
  - Registry references are current known IDs only

## Entity: InterventionSuggestionPayload

- **Purpose**: Prepared input for future intervention suggestions.
- **Fields**:
  - `currentBottleneck`: allowed bucket ID or display name context
  - `recentScores`: whitelisted metric/bucket summaries
  - `recentSignals`: known signal IDs and display names
  - `interventionHistory`: bounded metadata about recent experiments
- **Validation**:
  - Intervention notes are summarized without raw note text or paths
  - Unknown bucket, metric, or signal references are excluded
  - Payload stays focused on one most relevant bottleneck context

## Entity: OpenRouterChatRequest

- **Purpose**: Provider request sent by `openrouter-client.ts`.
- **Fields**:
  - `model`: effective OpenRouter model string
  - `messages`: text-only system/user chat messages
  - `response_format`: `{ type: "json_object" }`
  - `max_tokens`: bounded integer
  - `temperature`: bounded number
- **Relationships**:
  - Built from `SanitizedPayload`
  - Sent with Authorization bearer token and app attribution headers
- **Validation**:
  - Message content is string-only; no image, attachment, or base64
    content parts
  - Request is not built until configuration and feature gate checks
    pass

## Entity: LLMRequestOutcome

- **Purpose**: Recoverable result returned to future workflows.
- **Shape**:
  - Success: `{ ok: true; value: T }`
  - Failure: `{ ok: false; kind: LLMFailureKind; message: string; retryAt?: string }`
- **Failure kinds**:
  - `missing-configuration`
  - `feature-disabled`
  - `rate-limited`
  - `authentication`
  - `network`
  - `provider`
  - `invalid-response`
- **Validation**:
  - Public orchestrators never throw provider, network, parse, or
    validation errors to UI callers
  - Failure messages are user-suitable and do not include raw prompts
    or raw provider response content

## Entity: ParsedLLMResponse

- **Purpose**: Validated structured data returned by parser helpers.
- **Fields**:
  - Request-specific success data for signal suggestions, period
    summary, or intervention suggestions
  - Normalized confidence values where responses include confidence
  - Known registry IDs only
- **Validation**:
  - Common markdown code fences are stripped before JSON parsing
  - Expected top-level shape and field types are checked
  - Unknown metric, signal, or bucket references are rejected or
    filtered before exposure
  - Confidence values are clamped to the allowed range

## Entity: LLMCallRecord

- **Purpose**: Metadata-only audit record for recent LLM activity.
- **Fields**:
  - `id`: local generated stable record ID
  - `feature`: `LLMRequestType`
  - `model`: effective model string
  - `startedAt`: ISO timestamp
  - `durationMs`: non-negative integer
  - `approxRequestChars`: non-negative integer
  - `approxResponseChars`: non-negative integer
  - `outcome`: success/failure category summary
- **Relationships**:
  - Stored in `LLMSettings.callLog`
  - Displayed in settings as the 10 most recent records
- **Validation**:
  - No raw prompt, raw response, full story text, note path, or vault
    identifier
  - Retain at most 50 most recent records
  - Clearing recent activity removes all retained records

## Entity: LocalRateLimit

- **Purpose**: Local cooldown preventing rapid repeated calls.
- **Fields**:
  - `lastCallAt`: ISO timestamp
  - `minimumIntervalMs`: implementation constant, initially 30000
  - `retryAt`: ISO timestamp when blocked
- **Relationships**:
  - Stored through `LLMSettings.lastCallAt`
  - Checked before outbound OpenRouter requests
- **Validation**:
  - A blocked request returns `rate-limited` without contacting
    OpenRouter
  - Successful and failed provider attempts update `lastCallAt` only
    after the local gate allows the attempt
