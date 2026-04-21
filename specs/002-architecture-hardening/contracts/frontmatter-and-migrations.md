# Frontmatter and Migration Contracts

## Purpose

This contract defines the persisted-data behavior required by
architecture hardening. It covers settings, registry, daily-entry, and
intervention compatibility. It does not add new note types.

## Current Schema Version

- Current schema version: `1.1.0`
- Encoded current daily entries MUST write:
  - `persos-schema-version: "1.1.0"`
  - `persos-entry-type: daily-entry`
- Encoded current interventions MUST write:
  - `persos-schema-version: "1.1.0"`
  - `persos-entry-type: intervention`
- Current registry/settings data MUST carry or normalize to schema
  version `1.1.0`.

## Decode Contract: Daily Entry

`decodeDailyEntry(content, options?)` returns a current `DailyEntry`.

Supported options:

```ts
interface DecodeDailyEntryOptions {
  registry?: DefinitionRegistry;
  logger?: PersosLogger;
}
```

Required behavior:

- Supported legacy daily-entry shapes migrate to the current in-memory
  `DailyEntry` shape.
- Decode MUST NOT write to the vault or mutate the source content.
- Missing frontmatter or unrecoverable malformed required fields throw a
  decode error that callers can log.
- When `registry` is omitted, metric and signal IDs are preserved.
- When `registry` is provided:
  - `scores` entries with unknown metric IDs are excluded
  - `skippedMetricIds` entries with unknown metric IDs are excluded
  - `flaggedSignalIds` entries with unknown signal IDs are excluded
  - one warning is logged for each distinct unknown ID in that decode
    call

Warning event names:

| Event | Meaning |
|-------|---------|
| `orphan_metric_id` | Unknown metric ID found in scores or skipped metric IDs |
| `orphan_signal_id` | Unknown signal ID found in flagged signal IDs |

## Decode Contract: Intervention

`decodeIntervention(content, options?)` returns a current
`InterventionEntry`.

Required behavior:

- Supported legacy intervention shapes migrate to the current in-memory
  `InterventionEntry` shape.
- Decode MUST NOT write to the vault or mutate the source content.
- Historical `targetBucketId` values remain loadable even when the
  current registry no longer contains the bucket.
- Missing frontmatter or unrecoverable malformed required fields throw a
  decode error that callers can log.

## Encode Contract

`encodeDailyEntry(entry)` and `encodeIntervention(entry)` are the only
paths that persist current note schema.

Required behavior:

- Encoded output uses flat root-level `persos-*` YAML keys.
- Encoded output does not write legacy nested `persos` objects.
- Encoded daily entries preserve story Markdown body text.
- Encoded interventions preserve notes Markdown body text.
- Encoded output uses `CURRENT_SCHEMA_VERSION`.

## Settings Migration Contract

`loadPluginSettings(plugin)` returns current settings.

Required behavior:

- Missing plugin data merges with `DEFAULT_SETTINGS`.
- Partial registry data merges with the current default registry
  structure.
- Missing `migrationCompletedFor` defaults to `{}`.
- If settings or registry data migrate during load, the plugin persists
  the migrated settings once during startup.

## Startup Sweep Contract

The plugin performs one compatibility sweep per schema version.

Required behavior:

- The sweep runs only when
  `settings.migrationCompletedFor[CURRENT_SCHEMA_VERSION]` is absent.
- The sweep examines PersOS-managed daily and intervention notes.
- The sweep decodes records to validate migration compatibility.
- The sweep does not rewrite daily-entry or intervention files.
- The user receives no more than one upgrade notice for the sweep.
- Completion is saved in plugin settings after the sweep finishes.
- If the sweep fails, completion is not recorded and a later startup may
  retry.

## Repository Contract

`VaultRepository` reads and writes through `RuntimeContext`.

Required behavior:

- Folder paths are read from the current registry when each operation
  runs.
- Daily-entry reads pass current registry and logger into decode.
- Save paths encode current schema.
- Read operations never call `vault.modify()` or `vault.create()` for an
  existing note.

## Compatibility Fixtures

Implementation tasks should add fixtures for:

- current flat daily entry
- current flat intervention
- legacy daily entry with older schema version
- legacy intervention with older schema version
- supported nested PersOS frontmatter from pre-hardening plans
- malformed legacy note with recoverable body content
- daily entry containing unknown score metric, skipped metric, and
  flagged signal IDs
