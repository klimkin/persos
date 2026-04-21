# Research: Architecture Hardening

## Decision 1: Add a lazy PluginContext instead of passing snapshots

- **Decision**: Introduce `src/plugin/plugin-context.ts` with access to
  the Obsidian app/vault, current settings, current registry, current
  date/time helpers, repository access where needed, and the logger.
  Values that can change during a session are exposed through accessors.
- **Rationale**: The spec requires later settings, registry, and clock
  changes to be observed without rebuilding the plugin. A narrow context
  object also removes repeated constructor plumbing while keeping
  domain and analytics modules free of Obsidian imports.
- **Alternatives considered**:
  - Freeze settings and registry at plugin startup: rejected because it
    violates FR-002 and would preserve the current stale-state risk.
  - Import the plugin singleton from views/storage: rejected because it
    couples modules tightly and makes unit tests harder.

## Decision 2: Use a semantic current schema version with migration ladders

- **Decision**: Add `CURRENT_SCHEMA_VERSION = "1.1.0"` and per-artifact
  migration ladders for settings/registry, daily entries, and
  interventions under `src/storage/migrations/`.
- **Rationale**: The current `0.1.0` plugin writes flat
  `persos-schema-version` frontmatter but has no upgrade path. A ladder
  makes every supported legacy input explicit and testable while
  allowing later versions to append steps without rewriting codecs.
- **Alternatives considered**:
  - Treat missing or old versions as hard errors: rejected because
    returning users must keep historical records readable.
  - One monolithic migration function: rejected because registry,
    daily-entry, and intervention records have different persistence
    rules.

## Decision 3: Migrate user notes lazily on decode and persist only on save

- **Decision**: Decode legacy daily entries and interventions into the
  current in-memory shape, but do not rewrite those files merely because
  they were read. The next user-initiated or workflow-initiated save
  persists the current schema.
- **Rationale**: This satisfies read compatibility while avoiding file
  timestamp churn, vault sync noise, and avoidable conflicts. It also
  matches the existing frontmatter codec model, where encode functions
  are the single path for persisted current records.
- **Alternatives considered**:
  - Rewrite every legacy note at startup: rejected by FR-005 and
    SC-002.
  - Keep legacy objects in downstream analytics: rejected because every
    consumer would need legacy branches.

## Decision 4: Track one-time sweep completion in plugin settings

- **Decision**: Store migration sweep completion by schema version in
  settings, for example `migrationCompletedFor: Record<string, true>`.
  The startup sweep lists managed records, decodes them to verify
  compatibility, logs warnings/errors, and emits one notice when it
  runs.
- **Rationale**: The sweep should catch unreadable records early and
  provide a clear user signal, but it must not repeat on every startup.
  Settings are the right place for vault-level migration metadata
  because they already use Obsidian plugin data.
- **Alternatives considered**:
  - Store a marker Markdown note in the vault: rejected because it adds
    user-visible bookkeeping unrelated to wellbeing data.
  - No sweep, only lazy decode on view open: rejected because users
    would receive fragmented failures across views and files.

## Decision 5: Validate registry references only when registry data is available

- **Decision**: Extend daily-entry decode to accept optional registry and
  logger inputs. When a registry is provided, unknown metric and signal
  IDs are filtered from current read models and distinct warnings are
  logged. Without a registry, decode remains load-only and
  non-destructive.
- **Rationale**: Storage tests and non-interactive callers should still
  decode records without constructing a full plugin context. Runtime
  workflows, however, need trustworthy current views based only on
  active definitions.
- **Alternatives considered**:
  - Always require a registry: rejected because it makes pure codec
    tests and standalone migration fixtures heavier.
  - Preserve unknown IDs in current analytics: rejected because it would
    pollute active scores and signal lists after definitions change.

## Decision 6: Use a small operational logger routed to console and Notice

- **Decision**: Add `src/plugin/logger.ts` with `info`, `warn`, and
  `error` methods that record structured event names plus fields.
  Warnings remain operational logs; user-impacting errors also create
  concise Obsidian notices.
- **Rationale**: The feature needs consistent warning/error recording
  without adding telemetry, network calls, or a storage subsystem. The
  logger can be mocked in tests and shared by repositories, codecs,
  views, and modals.
- **Alternatives considered**:
  - Direct `console.warn` / `new Notice` at every call site: rejected
    because behavior would drift and be harder to test.
  - Persist a full event log in the vault: rejected as unnecessary
    footprint for this hardening phase.

## Decision 7: Add recoverable UI boundaries around existing refreshes and submit flows

- **Decision**: Wrap each view `refresh()` render body with a
  `renderWithBoundary` helper in `src/ui/views/view-helpers.ts`.
  Modal submit actions use one guarded async path that logs failures,
  shows feedback, and writes only after all data has been assembled.
- **Rationale**: Existing views render directly into Obsidian containers.
  A small helper can clear inconsistent output, render fallback UI, and
  retry without introducing a framework. Submit guards protect against
  partial daily entry, intervention, or settings saves.
- **Alternatives considered**:
  - Framework-level error boundaries: rejected because React/Svelte
    would violate the minimal-footprint direction.
  - Let exceptions bubble to Obsidian: rejected because users can be
    left with blank or partially rendered panes.

## Decision 8: Keep verification focused on deterministic unit tests plus manual Obsidian checks

- **Decision**: Add Vitest coverage for context laziness, migrations,
  registry validation, logging, boundary retry, and modal submit failure
  behavior. Validate startup sweep notices and mobile UI behavior
  manually in Obsidian.
- **Rationale**: The risky logic is deterministic and can run outside
  Obsidian with the existing shim. Live plugin lifecycle and mobile
  behavior still require manual runtime checks.
- **Alternatives considered**:
  - Manual-only validation: rejected because migration and validation
    regressions are easy to cover automatically.
  - A heavy Obsidian integration harness: rejected for this phase
    because it adds more infrastructure than the feature needs.
