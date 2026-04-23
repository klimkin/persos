# Quickstart: LLM Infrastructure

## Purpose

Validate optional LLM infrastructure after implementation, with emphasis
on defaults, privacy, recoverable outcomes, local rate limiting, and
metadata-only activity logging.

## Prerequisites

- Bun installed locally
- Obsidian desktop and an Android test device or emulator
- A development vault with the plugin copied or symlinked into:
  `.obsidian/plugins/persos/`
- Optional OpenRouter API key for manual provider smoke testing
- Test fixture daily entries and interventions containing:
  - normal wellbeing scores and signals
  - story text with email, phone, URL, path, and token-like content
  - unknown metric, signal, and bucket IDs
  - more than 50 synthetic LLM activity records

## Expected Project Commands

```bash
bun install
bun run lint
bun run test
bun run build
```

## Automated Validation

1. Run `bun run test`.
2. Confirm unit coverage includes:
   - fresh LLM defaults and upgraded settings deep merge
   - API key settings persistence without requiring non-LLM workflows
   - custom model resolution and blank custom model failure
   - feature-disabled outcomes before request construction
   - privacy scrubbing for contact details, URLs, secrets, and paths
   - story excerpt cap at 400 characters for period summaries
   - payload whitelists for all three request types
   - OpenRouter request body and header construction through injected
     `requestFn`
   - HTTP status and malformed response mapping to typed outcomes
   - markdown fence stripping and JSON parsing
   - registry reference validation and confidence normalization
   - local rate limiting with `retryAt`
   - call-log trimming to 50 records
3. Run `bun run lint`.
4. Run `bun run build`.

## Implementation Validation Notes

- `bun run test` covers settings defaults, upgraded settings
  deep-merge, API key masking behavior, model selection, startup
  no-request behavior, privacy scrubbing, request payload whitelists,
  injected OpenRouter request construction, provider status mapping,
  response parsing, local rate limiting, and metadata-only telemetry.
- `bun run lint` runs TypeScript with `--noEmit` and verifies the LLM
  modules remain browser-compatible TypeScript with no Node.js or
  Electron runtime imports.
- `bun run build` type-checks, bundles through esbuild, and verifies the
  generated Obsidian plugin dist files.
- Source scan after implementation found no story suggestion review UI,
  narrative summary view, intervention suggestion UI, image handling,
  attachment handling, base64 handling, OpenRouter plugin support,
  Node.js runtime API usage, or Electron runtime API usage.

## Non-LLM Workflow Regression Notes

- Fresh and upgraded plugin settings keep all LLM feature flags disabled
  unless the user explicitly enables them.
- Plugin startup normalizes LLM settings without calling `requestUrl` or
  any OpenRouter orchestration function.
- Opening settings, editing the API key, changing model controls, and
  toggling feature flags persist through `plugin.persistSettings()`
  without constructing prompts or sending provider requests.
- Existing daily metrics, registry settings, note persistence,
  compatibility sweep, dashboard analytics, trends, correlations,
  signal frequency, and intervention tracking tests continue to pass
  without an OpenRouter API key.

## Scenario 1: Fresh Vault Defaults To Offline Behavior

1. Enable or reload PersOS in a fresh development vault.
2. Open settings.
3. Verify:
   - the LLM section is present
   - OpenRouter API key is blank
   - active model defaults to `z-ai/glm-5.1`
   - custom model mode is off
   - signal extraction, period summaries, and intervention suggestions
     are all off
   - no LLM request is made when opening settings
4. Use existing non-LLM PersOS flows.
5. Verify daily check-in, dashboard, trends, correlations, signal
   frequency, and intervention tracking still work without an API key.

## Scenario 2: Settings Persist Across Reload

1. Enter an OpenRouter API key in settings.
2. Confirm the key is visible while the field is focused.
3. Blur the field and confirm the key is hidden.
4. Keep default model or enable custom model and enter a custom
   OpenRouter model name.
5. Toggle each feature flag on and off.
6. Reload the plugin.
7. Verify the saved settings are restored and no interpretation
   workflow has run merely because settings changed.

## Scenario 3: Configuration Failures Send No Data

1. Clear the OpenRouter API key.
2. Attempt each shared LLM request through unit-level or debug harness
   calls.
3. Verify each returns `missing-configuration` and the injected
   `requestFn` is not called.
4. Enable custom model mode with a blank model name.
5. Attempt a request again.
6. Verify it returns `missing-configuration` and sends no data.
7. Disable each feature flag and verify the matching request returns
   `feature-disabled` before request construction.

## Scenario 4: Privacy Scrubbing And Payload Whitelists

1. Seed daily stories and intervention notes with sensitive-looking
   content.
2. Build signal extraction, period summary, and intervention suggestion
   payloads.
3. Verify:
   - emails, phone numbers, URLs, token-like strings, and paths are
     removed or replaced
   - period summary story excerpts are no more than 400 characters
   - no payload contains `path`, `file`, `vault`, adapter path, or
     device identifier fields
   - unknown registry IDs are filtered before prompt construction
   - no image, attachment, or base64 content is present

## Scenario 5: Provider Outcomes Are Recoverable

1. Use injected `requestFn` fixtures for:
   - `401`
   - `403`
   - `429`
   - network throw
   - `500`
   - malformed success body
   - valid markdown-fenced JSON
2. Verify public outcomes are:
   - `authentication` for auth failures
   - `rate-limited` for provider rate limit
   - `network` for request failures
   - `provider` for server failures
   - `invalid-response` for malformed content
   - success for valid fenced JSON after parser cleanup
3. Confirm no exception escapes to a UI caller.

## Scenario 6: Local Rate Limit Blocks Rapid Repeats

1. Configure a valid key and enabled feature flag in a test harness.
2. Make one request attempt.
3. Immediately make a second request attempt.
4. Verify:
   - the first request reaches the injected provider
   - the second request returns `rate-limited`
   - the second request includes `retryAt`
   - the second request does not call the provider

## Scenario 7: Recent Activity Is Metadata Only

1. Generate successful and failed request attempts in tests or a debug
   harness.
2. Open settings.
3. Verify:
   - at most 10 recent records are visible
   - retained settings contain at most 50 records
   - each record shows feature, model, time, duration, approximate
     sizes, and outcome
   - no record stores raw prompt, raw response, full story text, note
     path, vault path, or API key
4. Clear recent activity.
5. Reload settings and verify the list remains empty.

## Manual Provider Smoke Test

Run only after automated validation passes and only with an explicit
OpenRouter key in a development vault.

1. Enable one feature flag in settings.
2. Trigger the shared orchestration function from a temporary debug
   harness with scrubbed fixture data.
3. Verify the provider call returns either a validated success or a
   recoverable failure outcome.
4. Verify the call log stores metadata only.
5. Remove the temporary harness before release.

## Mobile Regression Checks

- Open settings on Android and verify the LLM controls are reachable
  and do not overlap.
- Focus and blur the API key field on mobile and verify visibility
  behavior.
- Confirm non-LLM PersOS workflows remain usable with airplane mode
  enabled.
- Confirm missing-key and feature-disabled paths do not require network
  connectivity.

## Constitution Note

This feature carries a documented exception to the current no-network
constitution constraint. Before implementation review, either amend the
constitution to allow explicit user-configured provider calls or keep
the exception visible in the implementation plan and PR description.
