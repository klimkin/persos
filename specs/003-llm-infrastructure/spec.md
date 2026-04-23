# Feature Specification: LLM Infrastructure

**Feature Branch**: `003-llm-infrastructure`

**Created**: 2026-04-21

**Status**: Draft

**Input**: User description: "Read the root plan.md, check the implemented part in specs/002-architecture-hardening first, and create the next spec. The completed 002 work covers architecture hardening, so this specification covers the next separately implementable feature from the plan: optional LLM settings and infrastructure before any interpretation workflows are exposed to users."

## Clarifications

### Session 2026-04-21

- Q: Should the LLM infrastructure for this feature be OpenRouter-specific, matching `obsidian-ai-nutrition-tracker-plugin/`, or provider-neutral? → A: OpenRouter-specific.
- Q: How should PersOS store the OpenRouter API key? → A: Persist in Obsidian plugin settings with masked settings UI.
- Q: Should this feature include multimodal image support from the reference plugin, or only text-based OpenRouter requests? → A: Text-only OpenRouter chat requests.
- Q: Which standard OpenRouter model choices should PersOS expose? → A: Provide a custom text model option and default to `z-ai/glm-5.1`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Configure Optional LLM Access (Priority: P1)

A user who wants future AI-assisted interpretation can add their own
OpenRouter API key, choose the OpenRouter model behavior, and opt into specific
future AI features from PersOS settings. A user who does not configure these
settings continues using PersOS exactly as an offline wellbeing tracker.

**Why this priority**: All later AI-assisted features depend on explicit,
user-controlled configuration. The default experience must remain private,
offline, and unchanged.

**Independent Test**: Open PersOS settings in a fresh vault, verify all LLM
features are off by default, add an OpenRouter API key, keep the default model
or enter a custom model, enable and disable each feature flag, reload the
plugin, and confirm the choices persist without triggering any interpretation
workflow.

**Acceptance Scenarios**:

1. **Given** a fresh or upgraded vault, **When** the user opens settings,
   **Then** all LLM feature flags are off and no OpenRouter API key is
   required.
2. **Given** the user enters an OpenRouter API key, **When** the key field is not
   focused, **Then** the key is visually hidden from casual observation.
3. **Given** the user leaves model settings unchanged, **When** settings are
   saved and reopened, **Then** `z-ai/glm-5.1` remains the active default model.
4. **Given** the user enables custom model mode, **When** a custom model name is
   provided and settings are saved, **Then** future LLM requests use the custom
   model selection.
5. **Given** custom model mode is enabled without a custom model name, **When**
   an LLM request is attempted, **Then** PersOS reports a configuration problem
   without sending user data.
6. **Given** the user has not enabled a specific LLM feature flag, **When** the
   corresponding future workflow is opened, **Then** the workflow has no active
   LLM behavior for that feature.

---

### User Story 2 - Protect Data Sent for LLM Processing (Priority: P2)

A privacy-conscious user can trust that PersOS sends only the minimum
wellbeing context needed for a requested interpretation. Personal contact
details, vault paths, file identifiers, and unrelated note content are excluded
before any outbound request is made.

**Why this priority**: PersOS stores personal wellbeing notes. Optional LLM use
is only acceptable if the infrastructure enforces data minimization before
later features build on it.

**Independent Test**: Run representative daily entries, stories, registry data,
and intervention history through each supported LLM request type and verify the
outbound payload contains only allowed wellbeing fields, scrubbed story text,
bounded excerpts where required, and no vault or file identifiers.

**Acceptance Scenarios**:

1. **Given** a story contains an email address, phone number, URL, or token-like
   secret, **When** PersOS prepares it for LLM processing, **Then** those values
   are removed or replaced before the request can be sent.
2. **Given** a period summary request includes multiple daily stories, **When**
   PersOS prepares the request, **Then** each story contribution is scrubbed and
   limited to a short excerpt.
3. **Given** PersOS prepares any outbound LLM request, **When** the payload is
   inspected, **Then** it contains no vault path, note path, device identifier,
   or plugin-internal file identifier.
4. **Given** a future feature needs registry context, **When** PersOS prepares
   the request, **Then** only the allowed display names, stable option IDs, and
   current wellbeing context needed for that request are included.

---

### User Story 3 - Return Recoverable LLM Outcomes (Priority: P3)

A user can initiate future AI-assisted workflows without PersOS becoming
unstable when the provider rejects a request, rate limits the vault, returns
malformed content, or the network is unavailable. Workflows receive a clear
success or failure result and can show a retryable message.

**Why this priority**: Later signal, summary, and intervention features should
depend on one consistent, non-crashing request contract rather than duplicating
provider error handling.

**Independent Test**: Simulate missing configuration, authentication failure,
rate limiting, network failure, provider failure, malformed responses, and valid
responses for each supported request type; verify the caller receives a typed
outcome and no exception escapes into the user interface.

**Acceptance Scenarios**:

1. **Given** no OpenRouter API key is configured, **When** an LLM request is
   attempted, **Then** PersOS returns a missing-configuration outcome without
   sending a request.
2. **Given** the provider reports an authentication, rate-limit, network, or
   server problem, **When** PersOS receives the failure, **Then** it returns a
   recoverable failure outcome with user-suitable wording.
3. **Given** the provider returns malformed or incomplete content, **When**
   PersOS validates the response, **Then** it rejects the content and returns a
   parse failure outcome.
4. **Given** a response references unknown metric, signal, or bucket options,
   **When** PersOS validates the response against the current registry, **Then**
   unknown references are rejected or filtered before any caller can use them.
5. **Given** two LLM requests are attempted too close together, **When** the
   second request is evaluated, **Then** PersOS blocks it locally and reports
   when the user can retry.

---

### User Story 4 - Review Recent LLM Activity (Priority: P4)

A user who opts into LLM features can inspect recent usage metadata, understand
which feature made calls, and clear the local activity list. PersOS never stores
raw prompts, raw responses, or full story text in the activity list.

**Why this priority**: Optional AI use should be observable and auditable
without creating a second copy of sensitive user content.

**Independent Test**: Record successful and failed LLM calls across all
supported request types, open settings, verify the recent activity list shows
metadata only, confirm the list retains the bounded recent history, and clear
the log.

**Acceptance Scenarios**:

1. **Given** LLM calls have occurred, **When** the user opens settings, **Then**
   they can see recent call metadata including feature, model, time, duration,
   size estimate, and outcome.
2. **Given** more than the retained number of calls have occurred, **When** the
   log is saved, **Then** only the most recent bounded history is retained.
3. **Given** the user clears recent LLM activity, **When** settings are saved
   and reopened, **Then** the activity list is empty.
4. **Given** a call involved story text or provider output, **When** the
   activity list is inspected, **Then** it contains no raw prompt, raw response,
   story text, note path, or vault identifier.

### Edge Cases

- The user upgrades from a vault with no LLM settings.
- The user saves settings while the OpenRouter API key field is empty.
- The user toggles a feature flag off after previous calls for that feature.
- Custom model mode is enabled but the model name is blank or whitespace.
- Provider responses include valid structured content wrapped in markdown
  formatting.
- Provider responses include confidence values outside the allowed range.
- Provider responses include unknown registry IDs or duplicate suggestions.
- The user is offline, rate-limited, or has an invalid OpenRouter API key.
- The local activity log already contains more than the retained limit.
- Sensitive-looking text appears in a story excerpt or intervention notes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST add a dedicated LLM settings area where users can
  manage OpenRouter access, model selection, feature flags, privacy
  information, and recent activity.
- **FR-002**: The system MUST default all LLM feature flags to off for fresh and
  upgraded vaults.
- **FR-003**: The system MUST allow users to store, edit, and clear an
  OpenRouter API key in Obsidian plugin settings without requiring the key for
  non-LLM PersOS workflows.
- **FR-004**: The system MUST visually hide the OpenRouter API key when the user
  is not actively editing it, and MUST NOT require a separate passphrase or
  re-entry after plugin reload.
- **FR-005**: The system MUST default the OpenRouter model to
  `z-ai/glm-5.1` and MUST provide a text option for users to enter a custom
  OpenRouter model identifier.
- **FR-006**: The system MUST treat enabled custom model mode with no custom
  model name as a configuration error and MUST NOT send user data in that case.
- **FR-007**: The system MUST allow users to independently enable or disable
  future LLM-assisted signal extraction, period summaries, and intervention
  suggestions.
- **FR-008**: The system MUST show a clear privacy notice explaining that opted-
  in LLM workflows send selected wellbeing context to the configured provider.
- **FR-009**: The system MUST preserve existing settings during upgrade and
  merge newly introduced LLM defaults without overwriting unrelated user
  preferences.
- **FR-010**: The system MUST provide request preparation for the three planned
  LLM request types: story-to-signal suggestions, period summaries, and
  intervention suggestions.
- **FR-010a**: The system MUST support text-only OpenRouter chat requests for
  this feature and MUST NOT include image, attachment, or base64 data handling
  in outbound LLM payloads.
- **FR-010b**: The system MUST send outbound LLM requests through OpenRouter's
  chat completions endpoint with text system/user messages and JSON-object
  response formatting.
- **FR-011**: The system MUST scrub personal contact details, URLs, token-like
  secrets, file paths, vault names, vault identifiers, note identifiers,
  plugin-internal file identifiers, and Obsidian links from text before it can
  be sent for LLM processing.
- **FR-012**: The system MUST limit period-summary story excerpts to no more
  than 400 characters per source entry after scrubbing.
- **FR-013**: The system MUST send only whitelisted wellbeing fields needed for
  the requested LLM task.
- **FR-013a**: The system MUST limit intervention suggestion history to no more
  than the 10 most recent relevant intervention records after scrubbing, and
  MUST include only metadata needed for the requested suggestion.
- **FR-014**: The system MUST avoid storing raw prompts, raw responses, full
  stories, file paths, or vault identifiers in settings or activity logs.
- **FR-015**: The system MUST return a structured success or failure outcome for
  every LLM request attempt and MUST NOT allow provider, network, validation, or
  parsing failures to escape into the user interface as uncaught errors.
- **FR-016**: The system MUST distinguish at least these failure categories:
  missing configuration, authentication failure, rate limited, network failure,
  invalid response, and provider failure.
- **FR-017**: The system MUST validate LLM responses for the expected shape
  before any future user workflow can display or apply them.
- **FR-018**: The system MUST validate registry references in LLM responses
  against the current registry and reject or filter unknown metric, signal, or
  bucket references.
- **FR-019**: The system MUST normalize confidence values from LLM responses to
  the allowed range before they are exposed to callers.
- **FR-020**: The system MUST support valid structured responses even when the
  provider wraps them in common markdown formatting.
- **FR-021**: The system MUST enforce a local minimum interval between outbound
  LLM calls and return a recoverable wait outcome when a request is attempted
  too soon.
- **FR-022**: The system MUST record metadata for each attempted LLM call,
  including feature, model, time, duration, approximate request and response
  sizes, and outcome. Approximate request and response sizes MUST be calculated
  as character counts over persisted-safe summaries and MUST NOT require storing
  raw prompts or raw responses.
- **FR-023**: The system MUST retain no more than the 50 most recent LLM call
  records.
- **FR-024**: The system MUST show no more than the 10 most recent LLM call
  records in settings and allow the user to clear the retained log.
- **FR-025**: The system MUST keep this feature limited to settings,
  sanitization, request/response infrastructure, failure handling, and metadata
  logging; it MUST NOT add story suggestion review, narrative summary views, or
  intervention suggestion UI workflows.

### Key Entities *(include if feature involves data)*

- **LLM Settings**: User-controlled configuration persisted through Obsidian
  plugin settings, including OpenRouter API key, model selection, custom model
  name, enabled feature flags, recent call metadata, and the timestamp of the
  latest call.
- **Feature Flag**: A per-workflow opt-in switch controlling whether a future
  LLM-assisted workflow may use the shared infrastructure.
- **Model Selection**: The active OpenRouter model identifier, defaulting to
  `z-ai/glm-5.1` unless the user provides a custom text value.
- **Sanitized Payload**: The outbound wellbeing context prepared for a specific
  text-only LLM task after personal data, paths, and unrelated fields have been
  removed.
- **LLM Request Outcome**: A structured result indicating either validated
  success data or a recoverable failure category and message.
- **Response Validation Result**: The accepted, normalized data extracted from a
  provider response after shape checks and registry-reference checks.
- **LLM Call Record**: Metadata about a recent request attempt, excluding raw
  prompts, raw responses, story text, paths, and identifiers.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of fresh and upgraded vaults open with all LLM feature flags
  off and no outbound LLM request attempted during startup.
- **SC-002**: 100% of settings changes for OpenRouter API key, default
  `z-ai/glm-5.1` model choice, custom model mode, custom model name, and feature
  flags persist after plugin reload.
- **SC-003**: In privacy fixture tests, 100% of emails, phone numbers, URLs,
  token-like secrets, note paths, and vault identifiers are absent from prepared
  LLM payloads.
- **SC-004**: 100% of period-summary source story excerpts are 400 characters or
  fewer after scrubbing.
- **SC-005**: 100% of simulated missing-key, invalid-custom-model, rate-limit,
  network, provider, and malformed-response cases return structured recoverable
  outcomes without uncaught user-interface errors.
- **SC-006**: 100% of malformed or registry-invalid response fixtures are
  rejected or filtered before reaching a future workflow caller.
- **SC-007**: The local interval guard blocks a second outbound request made
  within 30 seconds in 100% of controlled tests.
- **SC-008**: After 75 recorded LLM call attempts, exactly the 50 most recent
  metadata records are retained, no raw prompt or response content is retained,
  and settings displays no more than the 10 most recent records.
- **SC-009**: Non-LLM PersOS workflows remain usable with no OpenRouter API key
  and complete with the same user-visible behavior as before this feature.

## Assumptions

- Architecture hardening from `specs/002-architecture-hardening` is complete and
  available, including current runtime context, settings migration support,
  registry validation, logger behavior, and recoverable UI boundaries.
- This feature corresponds to Phase 2 of the root improvement plan only.
- The user supplies and manages their own OpenRouter API key outside PersOS.
- Later specs will expose user-facing story-to-signal extraction, period
  narrative summaries, and intervention suggestion workflows.
- LLM features remain optional and require both a configured OpenRouter API key
  and an enabled feature flag before a future workflow can attempt a request.
- Activity metadata is useful for transparency, but raw wellbeing content is
  intentionally excluded even when it would help debug provider behavior.
