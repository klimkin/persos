# Quickstart: Architecture Hardening

## Purpose

Validate architecture hardening after implementation, with emphasis on
safe upgrades, registry drift handling, recoverable UI failures, and
current runtime state.

## Prerequisites

- Bun installed locally
- Obsidian desktop and an Android test device or emulator
- A development vault with the plugin copied or symlinked into:
  `.obsidian/plugins/persos/`
- Legacy fixture notes under test-only fixture paths, including:
  - flat frontmatter from the current `0.1.0` implementation
  - supported legacy nested PersOS frontmatter
  - malformed records that still contain user-entered story or notes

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
   - lazy `PluginContext` registry, settings, and date access
   - settings and registry migration defaults
   - daily-entry and intervention migration ladders
   - no file rewrites on read-only repository calls
   - unknown metric and signal filtering when registry is provided
   - decode preservation when registry is omitted
   - logger routing for info, warning, and error events
   - view boundary fallback and retry
   - modal submit failure with no partial save
3. Run `bun run lint`.
4. Run `bun run build`.

## Scenario 1: Legacy Vault Opens Safely

1. Seed the development vault with supported legacy daily entries,
   interventions, and plugin settings.
2. Enable or reload the plugin in Obsidian.
3. Verify:
   - legacy records are readable in dashboard, trends, signal
     frequency, correlations, and intervention tracker
   - the plugin shows at most one upgrade notice for the startup sweep
   - no daily-entry or intervention file timestamp changes solely
     because the plugin read it
   - the sweep completion is remembered after reload

## Scenario 2: Save Persists Current Schema

1. Open a legacy daily entry by starting a check-in for that date.
2. Change one user-entered value and submit.
3. Inspect the note.
4. Verify:
   - frontmatter uses the current flat `persos-*` schema
   - story content is preserved
   - obsolete legacy-only fields are not reintroduced
5. Repeat with a legacy intervention note.

## Scenario 3: Registry Drift Is Ignored In Current Views

1. Seed a daily entry with unknown metric IDs in score and skipped
   fields.
2. Seed the same entry with unknown signal IDs.
3. Load the plugin with a registry that does not contain those IDs.
4. Verify:
   - current views and calculations exclude unknown metric scores
   - current signal lists exclude unknown signals
   - the note remains readable
   - warnings are recorded for each distinct unknown metric and signal
5. Run a pure decode path without passing a registry and verify IDs are
   preserved in the decoded record.

## Scenario 4: View Render Failure Recovers

1. Inject or force a controlled render failure in each PersOS view.
2. Open the affected view.
3. Verify:
   - the pane is not blank
   - inconsistent partial output is cleared
   - the fallback names the failure concisely
   - Retry calls the render path again
4. Remove the controlled failure and press Retry.
5. Verify the view renders normally without restarting the plugin.

## Scenario 5: Modal Submit Failure Is Atomic

1. Force repository save failure during daily check-in submit.
2. Submit the modal.
3. Verify:
   - no partial daily entry is created or modified
   - an operational error event is logged
   - the user receives concise feedback
4. Repeat for intervention creation, close-intervention submit, and
   settings persistence where applicable.

## Scenario 6: Runtime State Is Current

1. Open the dashboard.
2. Change registry definitions or signal threshold in settings.
3. Create or edit a daily entry without rebuilding the plugin.
4. Verify all affected commands, repositories, modals, and views use the
   updated registry/settings.
5. In unit tests, freeze the context date, create date-based records,
   advance the date helper, and verify later workflows observe the new
   date.

## Mobile Regression Checks

- Open every view on Android and confirm the fallback UI is usable with
  touch.
- Confirm the startup sweep does not block normal navigation in a vault
  with hundreds of PersOS-managed files.
- Confirm all behavior works offline and no network permission or API
  key is introduced.

## Implementation Validation Notes

Automated validation completed on 2026-04-21:

- `bun run test` passed: 20 test files, 57 tests.
- `bun run lint` passed.
- `bun run build` passed.

Mobile-safe API audit:

- `src/plugin/plugin-context.ts`, `src/plugin/logger.ts`,
  `src/storage/vault-repository.ts`, `src/ui/views/view-helpers.ts`,
  and `src/ui/modals/modal-submit-guard.ts` use Obsidian plugin
  primitives, browser DOM operations, and console/Notice routing only.
- No network calls, Node.js runtime APIs, Electron APIs, or filesystem
  APIs outside the Obsidian Vault abstraction were introduced.

Manual validation still required before release:

- Desktop Obsidian reload with seeded legacy daily/intervention notes.
- Android view fallback and modal retry behavior.
- Large-vault compatibility sweep timing with hundreds of managed
  PersOS notes.
