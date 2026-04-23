# Tasks: LLM Infrastructure

**Input**: Design documents from `/home/klimk/w/persos/specs/003-llm-infrastructure/`
**Prerequisites**: [plan.md](/home/klimk/w/persos/specs/003-llm-infrastructure/plan.md), [spec.md](/home/klimk/w/persos/specs/003-llm-infrastructure/spec.md), [research.md](/home/klimk/w/persos/specs/003-llm-infrastructure/research.md), [data-model.md](/home/klimk/w/persos/specs/003-llm-infrastructure/data-model.md), [contracts/](/home/klimk/w/persos/specs/003-llm-infrastructure/contracts/)

**Tests**: Included because the feature specification requires independent tests and measurable fixture outcomes.

**Organization**: Tasks are grouped by user story so each story can be implemented and tested independently after the shared foundation.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel after phase prerequisites are complete because it touches different files or only depends on completed contracts/types
- **[Story]**: User story label for traceability
- Every task includes an exact repository path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the LLM module and test scaffolding without changing behavior.

- [X] T001 Create the LLM source directory and empty module files in `/home/klimk/w/persos/src/llm/`
- [X] T002 [P] Create the LLM unit test directory in `/home/klimk/w/persos/tests/unit/llm/`
- [X] T003 [P] Add reusable LLM fixture builders for settings, registry, entries, interventions, and provider responses in `/home/klimk/w/persos/tests/support/llm-fixtures.ts`
- [X] T004 [P] Extend the Obsidian test shim with enough `Setting`, text, toggle, dropdown, button, and extra-button behavior for settings UI tests in `/home/klimk/w/persos/tests/support/obsidian-shim.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Define shared types, constants, and settings shape required by every user story.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Define `LLMSettings`, `LLMFeatureFlags`, `LLMRequestType`, `LLMFailureKind` including authentication failure, `LLMOutcome`, `LLMCallRecord`, and request/response DTO types in `/home/klimk/w/persos/src/llm/types.ts`
- [X] T006 Define `DEFAULT_LLM_MODEL`, `MIN_LLM_CALL_INTERVAL_MS`, feature-to-flag mapping, and activity limits in `/home/klimk/w/persos/src/llm/types.ts`
- [X] T007 Export the public LLM module surface from `/home/klimk/w/persos/src/llm/index.ts`
- [X] T008 Extend `PersosPluginSettings`, `DEFAULT_SETTINGS`, and settings load/save normalization with a deep-merged `llm` object in `/home/klimk/w/persos/src/storage/settings-store.ts`
- [X] T009 Update existing settings-store tests for backward-compatible LLM defaults and unchanged registry preservation in `/home/klimk/w/persos/tests/unit/storage/settings-store.test.ts`

**Checkpoint**: Shared LLM types and settings defaults exist; story implementation can begin.

---

## Phase 3: User Story 1 - Configure Optional LLM Access (Priority: P1) MVP

**Goal**: Users can configure OpenRouter access, model behavior, and per-feature opt-in flags while non-LLM workflows remain usable without a key.

**Independent Test**: Open settings in a fresh or upgraded vault, verify all LLM feature flags are off, add/edit/clear API key, preserve `z-ai/glm-5.1` or custom model settings after reload, and confirm toggles do not trigger LLM requests.

### Tests for User Story 1

- [X] T010 [P] [US1] Add settings default and deep-merge tests for fresh, upgraded, and partial `llm.features` data in `/home/klimk/w/persos/tests/unit/storage/settings-store.test.ts`
- [X] T011 [P] [US1] Add model resolution tests for default model, custom model, and blank custom model configuration failure in `/home/klimk/w/persos/tests/unit/llm/model-selection.test.ts`
- [X] T012 [P] [US1] Add settings UI tests for API key focus/blur masking, model controls, feature toggles, and privacy notice in `/home/klimk/w/persos/tests/unit/ui/settings-tab-llm.test.ts`
- [X] T013 [P] [US1] Add startup regression tests proving plugin load and settings normalization keep all LLM feature flags off and never call `requestUrl` or the OpenRouter client in `/home/klimk/w/persos/tests/unit/plugin/plugin-startup-llm.test.ts`

### Implementation for User Story 1

- [X] T014 [US1] Implement `getEffectiveLlmModel` and `validateLlmConfiguration` helpers in `/home/klimk/w/persos/src/llm/types.ts`
- [X] T015 [US1] Add dedicated LLM settings rendering before the existing PersOS registry section in `/home/klimk/w/persos/src/ui/settings/persos-setting-tab.ts`
- [X] T016 [US1] Implement masked OpenRouter API key input with focus-to-text and blur-to-password behavior in `/home/klimk/w/persos/src/ui/settings/persos-setting-tab.ts`
- [X] T017 [US1] Implement default model display, custom model toggle, custom model text field, and three feature toggles in `/home/klimk/w/persos/src/ui/settings/persos-setting-tab.ts`
- [X] T018 [US1] Persist LLM settings changes through `plugin.persistSettings()` without calling any LLM module in `/home/klimk/w/persos/src/ui/settings/persos-setting-tab.ts`
- [X] T019 [US1] Add a concise LLM privacy notice to the settings UI in `/home/klimk/w/persos/src/ui/settings/persos-setting-tab.ts`

**Checkpoint**: User Story 1 is independently functional and can be validated without provider access.

---

## Phase 4: User Story 2 - Protect Data Sent for LLM Processing (Priority: P2)

**Goal**: Every planned LLM request type is prepared from whitelisted, scrubbed wellbeing context with no paths, identifiers, raw full stories, images, attachments, or base64 data.

**Independent Test**: Run representative entries, stories, registry data, and intervention history through each request preparation helper and verify scrubbed, bounded, request-specific payloads.

### Tests for User Story 2

- [X] T020 [P] [US2] Add privacy scrubber tests for emails, phone numbers, URLs, token-like secrets, file paths, vault names, vault identifiers, note identifiers, plugin-internal file identifiers, Obsidian links, and 400-character story excerpts in `/home/klimk/w/persos/tests/unit/llm/privacy.test.ts`
- [X] T021 [P] [US2] Add signal extraction payload tests for scrubbed story text, known registry candidates, excluded already-flagged IDs, and no path-like fields in `/home/klimk/w/persos/tests/unit/llm/prompt-builder.test.ts`
- [X] T022 [P] [US2] Add period summary payload tests for whitelisted entry fields, scrubbed 400-character excerpts, active intervention summaries, and no summary note creation in `/home/klimk/w/persos/tests/unit/llm/prompt-builder.test.ts`
- [X] T023 [P] [US2] Add intervention suggestion payload tests for known bottleneck bucket context, at most 10 scrubbed intervention history records, unknown registry filtering, and no raw note text in `/home/klimk/w/persos/tests/unit/llm/prompt-builder.test.ts`

### Implementation for User Story 2

- [X] T024 [US2] Implement `scrubTextForLLM` and `truncateStoryExcerpt`, including removal of vault names, vault identifiers, note identifiers, plugin-internal file identifiers, and Obsidian links, in `/home/klimk/w/persos/src/llm/privacy.ts`
- [X] T025 [US2] Implement registry whitelist helpers for metrics, signals, buckets, and intervention summaries in `/home/klimk/w/persos/src/llm/prompt-builder.ts`
- [X] T026 [US2] Implement `buildSignalExtractionPayload` and text-only prompt messages in `/home/klimk/w/persos/src/llm/prompt-builder.ts`
- [X] T027 [US2] Implement `buildPeriodSummaryPayload` with scrubbed 400-character story excerpts in `/home/klimk/w/persos/src/llm/prompt-builder.ts`
- [X] T028 [US2] Implement `buildInterventionSuggestionPayload` with at most 10 scrubbed intervention history records and current bottleneck context in `/home/klimk/w/persos/src/llm/prompt-builder.ts`
- [X] T029 [US2] Export privacy and prompt-builder helpers from `/home/klimk/w/persos/src/llm/index.ts`

**Checkpoint**: User Story 2 is independently testable through pure payload preparation tests.

---

## Phase 5: User Story 3 - Return Recoverable LLM Outcomes (Priority: P3)

**Goal**: Future workflows receive typed success or recoverable failure outcomes for configuration problems, feature gates, rate limits, network failures, provider failures, malformed responses, and registry-invalid responses.

**Independent Test**: Simulate missing configuration, authentication failure, rate limiting, network failure, provider failure, malformed responses, unknown registry references, rapid repeated calls, and valid responses for each supported request type.

### Tests for User Story 3

- [X] T030 [P] [US3] Add OpenRouter client tests for injected Obsidian `requestUrl` transport, endpoint, headers, JSON-object body, text-only messages, authentication/status mapping, malformed success body handling, and no Node/Electron API imports in `/home/klimk/w/persos/tests/unit/llm/openrouter-client.test.ts`
- [X] T031 [P] [US3] Add response parser tests for markdown fence stripping, shape validation, confidence normalization, duplicate handling, and unknown registry references in `/home/klimk/w/persos/tests/unit/llm/response-parser.test.ts`
- [X] T032 [P] [US3] Add orchestrator tests for missing key, blank custom model, feature-disabled, injected provider failures, valid successes, and no uncaught exceptions in `/home/klimk/w/persos/tests/unit/llm/orchestrators.test.ts`
- [X] T033 [P] [US3] Add local rate-limit tests for one provider attempt followed by a `rate-limited` outcome with `retryAt` in `/home/klimk/w/persos/tests/unit/llm/rate-limit.test.ts`

### Implementation for User Story 3

- [X] T034 [US3] Implement `sendOpenRouterRequest` using an injected Obsidian `requestUrl`-compatible transport and typed OpenRouter error classes in `/home/klimk/w/persos/src/llm/openrouter-client.ts`
- [X] T035 [US3] Implement markdown cleanup, JSON parsing, signal suggestion validation, period summary validation, intervention suggestion validation, and confidence normalization in `/home/klimk/w/persos/src/llm/response-parser.ts`
- [X] T036 [US3] Implement local feature-gate, configuration, and rate-limit guards in `/home/klimk/w/persos/src/llm/index.ts`
- [X] T037 [US3] Implement `suggestSignalsFromStory`, `summarizePeriod`, and `suggestInterventions` orchestrators returning `LLMOutcome<T>` in `/home/klimk/w/persos/src/llm/index.ts`
- [X] T038 [US3] Map OpenRouter authentication errors, rate-limit errors, network errors, parser errors, provider choice errors, provider failures, and unexpected exceptions to public failure outcomes in `/home/klimk/w/persos/src/llm/index.ts`
- [X] T039 [US3] Persist `settings.llm.lastCallAt` only after local configuration and feature checks allow an outbound attempt in `/home/klimk/w/persos/src/llm/index.ts`

**Checkpoint**: User Story 3 is independently testable with injected provider functions and no real OpenRouter key.

---

## Phase 6: User Story 4 - Review Recent LLM Activity (Priority: P4)

**Goal**: Users can inspect recent metadata-only LLM activity and clear it; PersOS retains at most 50 records and displays at most 10.

**Independent Test**: Record successful and failed request attempts, verify metadata-only retention and display limits, clear the log, reload settings, and confirm it remains empty.

### Tests for User Story 4

- [X] T040 [P] [US4] Add telemetry tests for metadata-only records, 50-record trimming, size estimates, outcome summaries, and secret/content exclusion in `/home/klimk/w/persos/tests/unit/llm/telemetry.test.ts`
- [X] T041 [P] [US4] Add settings UI tests for rendering the 10 most recent activity records and clearing persisted activity in `/home/klimk/w/persos/tests/unit/ui/settings-tab-llm.test.ts`
- [X] T042 [P] [US4] Add orchestrator activity tests for successful and failed attempts recording metadata without raw prompts or responses in `/home/klimk/w/persos/tests/unit/llm/orchestrators.test.ts`

### Implementation for User Story 4

- [X] T043 [US4] Implement `recordLlmCall`, `trimLlmCallLog`, `clearLlmCallLog`, and approximate size helpers in `/home/klimk/w/persos/src/llm/telemetry.ts`
- [X] T044 [US4] Call telemetry recording from all three orchestrators for success and failure outcomes in `/home/klimk/w/persos/src/llm/index.ts`
- [X] T045 [US4] Render recent LLM activity metadata and the clear activity action in `/home/klimk/w/persos/src/ui/settings/persos-setting-tab.ts`
- [X] T046 [US4] Export telemetry helpers from `/home/klimk/w/persos/src/llm/index.ts`

**Checkpoint**: User Story 4 is independently testable through telemetry and settings UI tests.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Validate the feature end-to-end and preserve the infrastructure-only boundary.

- [X] T047 [P] Verify no new story suggestion review, narrative summary view, intervention suggestion UI, image handling, attachment handling, base64 handling, OpenRouter plugin support, Node.js runtime API usage, or Electron runtime API usage was added in `/home/klimk/w/persos/src/`
- [X] T048 [P] Update manual validation notes for LLM infrastructure scenarios in `/home/klimk/w/persos/specs/003-llm-infrastructure/quickstart.md`
- [X] T049 Verify representative non-LLM PersOS workflows remain usable with no OpenRouter API key and all LLM feature flags off, including daily metrics, registry settings, and existing note persistence, documenting results in `/home/klimk/w/persos/specs/003-llm-infrastructure/quickstart.md`
- [X] T050 Run `bun run test` and fix any failures in `/home/klimk/w/persos/package.json`
- [X] T051 Run `bun run lint` and fix any TypeScript errors in `/home/klimk/w/persos/package.json`
- [X] T052 Run `bun run build` and fix any bundle or dist verification failures in `/home/klimk/w/persos/package.json`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 and blocks every user story.
- **User Story 1 (Phase 3)**: Depends on Phase 2.
- **User Story 2 (Phase 4)**: Depends on Phase 2; can run after or in parallel with US1 because it uses shared settings/types and pure builders.
- **User Story 3 (Phase 5)**: Depends on Phase 2 and benefits from US2 payload builders for full success-path coverage.
- **User Story 4 (Phase 6)**: Depends on Phase 2 and integrates with US3 orchestrators for full activity recording.
- **Polish (Phase 7)**: Depends on all desired user stories.

### User Story Dependencies

- **US1 Configure Optional LLM Access (P1)**: No dependency on other stories after foundation.
- **US2 Protect Data Sent for LLM Processing (P2)**: No dependency on US1 UI after foundation; it depends only on shared types and current registry/domain models.
- **US3 Return Recoverable LLM Outcomes (P3)**: Depends on shared types and should use US2 prompt builders for sanitized success-path requests.
- **US4 Review Recent LLM Activity (P4)**: Depends on shared settings shape and integrates most completely after US3 orchestrators exist.

### Within Each User Story

- Write the listed tests before implementation and confirm they fail for missing behavior.
- Implement pure helpers before UI or orchestration integration.
- Keep provider calls injectable so tests never require a real OpenRouter key.
- Validate the checkpoint before moving to the next priority story.

---

## Parallel Opportunities

- T002, T003, and T004 can run in parallel after T001.
- T010, T011, T012, and T013 can run in parallel after Phase 2.
- T020, T021, T022, and T023 can run in parallel after Phase 2.
- T030, T031, T032, and T033 can run in parallel after Phase 2.
- T040, T041, and T042 can run in parallel once Phase 2 is complete and the relevant target files exist.
- Different user stories can be implemented in parallel after Phase 2 if ownership avoids shared-file conflicts in `/home/klimk/w/persos/src/llm/index.ts` and `/home/klimk/w/persos/src/ui/settings/persos-setting-tab.ts`.

## Parallel Example: User Story 1

```text
Task: "T010 [US1] Add settings default and deep-merge tests in /home/klimk/w/persos/tests/unit/storage/settings-store.test.ts"
Task: "T011 [US1] Add model resolution tests in /home/klimk/w/persos/tests/unit/llm/model-selection.test.ts"
Task: "T012 [US1] Add settings UI tests in /home/klimk/w/persos/tests/unit/ui/settings-tab-llm.test.ts"
Task: "T013 [US1] Add startup no-outbound regression tests in /home/klimk/w/persos/tests/unit/plugin/plugin-startup-llm.test.ts"
```

## Parallel Example: User Story 2

```text
Task: "T020 [US2] Add privacy scrubber tests in /home/klimk/w/persos/tests/unit/llm/privacy.test.ts"
Task: "T021 [US2] Add signal extraction payload tests in /home/klimk/w/persos/tests/unit/llm/prompt-builder.test.ts"
Task: "T022 [US2] Add period summary payload tests in /home/klimk/w/persos/tests/unit/llm/prompt-builder.test.ts"
Task: "T023 [US2] Add intervention suggestion payload tests in /home/klimk/w/persos/tests/unit/llm/prompt-builder.test.ts"
```

## Parallel Example: User Story 3

```text
Task: "T030 [US3] Add OpenRouter client tests in /home/klimk/w/persos/tests/unit/llm/openrouter-client.test.ts"
Task: "T031 [US3] Add response parser tests in /home/klimk/w/persos/tests/unit/llm/response-parser.test.ts"
Task: "T032 [US3] Add orchestrator tests in /home/klimk/w/persos/tests/unit/llm/orchestrators.test.ts"
Task: "T033 [US3] Add local rate-limit tests in /home/klimk/w/persos/tests/unit/llm/rate-limit.test.ts"
```

## Parallel Example: User Story 4

```text
Task: "T040 [US4] Add telemetry tests in /home/klimk/w/persos/tests/unit/llm/telemetry.test.ts"
Task: "T041 [US4] Add settings UI activity tests in /home/klimk/w/persos/tests/unit/ui/settings-tab-llm.test.ts"
Task: "T042 [US4] Add orchestrator activity tests in /home/klimk/w/persos/tests/unit/llm/orchestrators.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 setup.
2. Complete Phase 2 shared types and settings defaults.
3. Complete Phase 3 User Story 1.
4. Stop and validate the settings workflow independently in tests and in Obsidian.

### Incremental Delivery

1. Add US1 settings and model configuration.
2. Add US2 privacy and payload preparation.
3. Add US3 provider client, parsers, orchestrators, and recoverable outcomes.
4. Add US4 metadata-only activity logging and settings review.
5. Run the full quickstart validation.

### Parallel Team Strategy

1. Complete setup and foundation together.
2. Split ownership by file to avoid conflicts:
   - Settings owner: `/home/klimk/w/persos/src/storage/settings-store.ts` and `/home/klimk/w/persos/src/ui/settings/persos-setting-tab.ts`
   - Privacy/prompt owner: `/home/klimk/w/persos/src/llm/privacy.ts` and `/home/klimk/w/persos/src/llm/prompt-builder.ts`
   - Provider/outcome owner: `/home/klimk/w/persos/src/llm/openrouter-client.ts`, `/home/klimk/w/persos/src/llm/response-parser.ts`, and `/home/klimk/w/persos/src/llm/index.ts`
   - Activity owner: `/home/klimk/w/persos/src/llm/telemetry.ts` and activity UI in `/home/klimk/w/persos/src/ui/settings/persos-setting-tab.ts`

## Notes

- Keep LLM behavior optional and feature-flagged.
- Keep all provider calls injectable for tests.
- Do not store raw prompts, raw responses, full stories, file paths, vault paths, or API keys in call records.
- Do not add user-facing interpretation workflows in this feature.
