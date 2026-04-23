# Research: LLM Infrastructure

## Decision 1: Build OpenRouter-specific infrastructure, not a provider-neutral adapter

- **Decision**: Implement `src/llm/` around OpenRouter chat
  completions and model identifiers, defaulting to `z-ai/glm-5.1`.
- **Rationale**: The feature clarification selected OpenRouter
  specifically, and the sibling nutrition plugin already proves the
  basic Obsidian `requestUrl` integration pattern. A provider-neutral
  abstraction would add indirection before any second provider exists.
- **Alternatives considered**:
  - Provider-neutral interface first: rejected because it would make
    settings, errors, and tests more abstract than the current feature
    requires.
  - No real client until later features: rejected because later
    workflows would duplicate configuration and failure handling.

## Decision 2: Use Obsidian `requestUrl` against OpenRouter chat completions

- **Decision**: Add `openrouter-client.ts` using Obsidian `requestUrl`
  with `POST https://openrouter.ai/api/v1/chat/completions`, bearer
  authorization, `Content-Type: application/json`, and app attribution
  headers such as `HTTP-Referer` and `X-OpenRouter-Title`.
- **Rationale**: `requestUrl` is the Obsidian-safe network primitive
  available in plugins, including mobile. OpenRouter's current
  official docs list the same chat completions endpoint, request body,
  `messages`, `model`, and normalized `choices[].message.content`
  response shape.
- **Alternatives considered**:
  - Browser `fetch`: rejected because Obsidian plugins conventionally
    use `requestUrl` to avoid platform-specific request behavior.
  - Reuse the sibling client verbatim: rejected because PersOS needs
    typed error classes, text-only message content, and `X-Title:
    PersOS`.

## Decision 3: Request JSON object mode and validate locally

- **Decision**: Send `response_format: { type: "json_object" }` for
  structured PersOS calls, then parse and validate the returned content
  locally for the expected shape.
- **Rationale**: OpenRouter documents `json_object` as basic JSON mode
  and `json_schema` as strict schema mode. The spec requires JSON-object
  response formatting, and local validation is still needed because
  provider/model support varies and responses can be malformed or
  wrapped in markdown.
- **Alternatives considered**:
  - Require `json_schema`: rejected for this feature because the spec
    names JSON-object mode and the default model choice should not be
    coupled to strict schema support.
  - Trust valid JSON without shape checks: rejected by FR-017 through
    FR-020.

## Decision 4: Persist the API key in Obsidian plugin settings with masked editing

- **Decision**: Extend `PersosPluginSettings` with an `llm` object that
  includes `openRouterApiKey`, model fields, feature flags, recent call
  metadata, and `lastCallAt`. Render the key field as password-style
  input when blurred and text while focused.
- **Rationale**: The specification requires persistence through plugin
  settings and explicitly rejects requiring re-entry after reload. The
  masked UI protects casual observation without adding an unreliable
  passphrase or platform-specific secret store.
- **Alternatives considered**:
  - Store the key in a vault Markdown note: rejected because it would be
    more visible and sync as user content.
  - Do not persist the key: rejected by FR-004.

## Decision 5: Deep-merge LLM defaults during settings load

- **Decision**: Add `DEFAULT_LLM_SETTINGS` and merge loaded settings at
  each nested level, especially `llm.features`, so upgrades preserve
  existing settings while adding new defaults.
- **Rationale**: Fresh and upgraded vaults must have all feature flags
  off by default without overwriting unrelated registry or migration
  settings. The existing settings store already normalizes plugin data
  on load.
- **Alternatives considered**:
  - Shallow spread of `llm`: rejected because missing nested feature
    flags would remain undefined.
  - Settings migration ladder only: rejected as more machinery than
    needed for default introduction in this feature.

## Decision 6: Make privacy scrubbing mandatory before any outbound payload

- **Decision**: Add pure privacy helpers that remove or replace emails,
  phone numbers, URLs, token-like secrets, vault/file paths, and device
  or note identifiers before request payloads can be built.
- **Rationale**: PersOS stores sensitive wellbeing notes. Centralizing
  scrubbing and whitelisting prevents future workflows from accidentally
  sending full note content or internal paths.
- **Alternatives considered**:
  - Leave scrubbing to each future feature: rejected because behavior
    would drift and be hard to audit.
  - Send complete daily entries and rely on prompts: rejected by
    FR-011 through FR-014.

## Decision 7: Return `LlmOutcome<T>` from orchestrators and never throw to UI callers

- **Decision**: Expose orchestrators that return
  `{ ok: true; value }` or `{ ok: false; kind; message; retryAt? }` for
  missing configuration, local rate limiting, network failure,
  authentication failure, provider failure, and invalid responses.
- **Rationale**: Later UI workflows need one recoverable contract. The
  provider client may throw typed internal errors, but the public
  infrastructure boundary converts them into user-suitable outcomes.
- **Alternatives considered**:
  - Throw and catch in every view/modal: rejected because it duplicates
    mapping and risks uncaught UI failures.
  - Return strings for failures: rejected because callers need stable
    categories for copy, retry behavior, and tests.

## Decision 8: Track metadata-only activity in a bounded settings ring buffer

- **Decision**: Record feature, model, timestamp, duration,
  approximate request/response character counts, and outcome summary
  for each attempted call. Retain at most 50 records and show at most
  10 in settings.
- **Rationale**: Users should be able to audit optional LLM use without
  PersOS storing a second copy of sensitive prompts, responses, or
  story text.
- **Alternatives considered**:
  - Persist full prompts and responses for debugging: rejected by
    FR-014 and FR-024.
  - No activity log: rejected by User Story 4.

## Decision 9: Keep this feature text-only and workflow-agnostic

- **Decision**: Accept only string message content and skip image,
  attachment, PDF, base64, streaming, and provider plugin support.
  Build request preparation contracts for story-to-signal suggestions,
  period summaries, and intervention suggestions, but do not expose the
  workflows in UI.
- **Rationale**: The clarification excluded multimodal support. Keeping
  the first slice infrastructure-only reduces risk and avoids adding
  user-facing interpretation before privacy and error contracts exist.
- **Alternatives considered**:
  - Port image utilities from the sibling plugin: rejected by FR-010a.
  - Add the first story-suggestion UI now: rejected by FR-025.

## Decision 10: Test pure logic broadly and manually validate Obsidian UI

- **Decision**: Cover settings merge, scrubbing, payload whitelists,
  parser normalization, unknown registry references, rate limiting,
  telemetry trimming, and client status mapping with Vitest. Manually
  verify masked settings UI and persistence on desktop and Android.
- **Rationale**: Most high-risk behavior is pure TypeScript and can be
  deterministic. Obsidian settings controls still require runtime
  inspection for focus/blur behavior and mobile layout.
- **Alternatives considered**:
  - Manual-only validation: rejected because privacy and failure
    handling regressions should be unit-tested.
  - Heavy Obsidian integration harness: rejected as too much
    infrastructure for this planning slice.

## Sources

- OpenRouter chat completion endpoint and response shape:
  https://openrouter.ai/docs/api/api-reference/chat/send-chat-completion-request
- OpenRouter API request format, structured outputs, and headers:
  https://openrouter.ai/docs/api/reference/overview
