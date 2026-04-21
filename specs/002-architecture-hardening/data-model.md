# Data Model: Architecture Hardening

## Overview

This feature adds hardening metadata and runtime support around the
existing PersOS model. It does not add new wellbeing metrics,
interpretation features, cloud storage, or network-facing data.

Primary model changes:

1. Runtime context for current plugin state
2. Schema versions and migration completion metadata
3. Registry validation warnings
4. Operational log events
5. Recoverable UI boundary state

## Entity: RuntimeContext

- **Purpose**: Current operational state used by PersOS workflows.
- **Fields**:
  - `app`: Obsidian `App`
  - `vault`: Obsidian `Vault`
  - `getSettings`: function returning current `PersosPluginSettings`
  - `getRegistry`: function returning current `DefinitionRegistry`
  - `today`: function returning ISO date `YYYY-MM-DD`
  - `now`: function returning ISO timestamp
  - `logger`: `PersosLogger`
- **Relationships**:
  - Created by `PersosPlugin` during `onload`
  - Passed to repositories, commands, views, modals, and settings UI
- **Validation**:
  - Mutable state must be returned lazily through functions
  - Domain and analytics modules must not import `RuntimeContext`

## Entity: PersosPluginSettings

- **Purpose**: Plugin data persisted through Obsidian `loadData()` /
  `saveData()`.
- **Fields**:
  - `registry`: `DefinitionRegistry`
  - `migrationCompletedFor`: map from schema version string to boolean
- **Validation**:
  - Missing settings merge with defaults
  - Missing `migrationCompletedFor` defaults to an empty map
  - Registry migration runs before settings are returned to the plugin
- **State transitions**:
  - `loaded`: raw plugin data read from Obsidian
  - `migrated`: registry/settings defaults and schema updates applied
  - `saved`: persisted after registry migration or sweep completion

## Entity: SchemaVersion

- **Purpose**: Marker identifying the schema used by persisted PersOS
  settings, daily entries, interventions, and registry data.
- **Fields**:
  - `current`: literal current version, initially `1.1.0`
  - `artifactType`: enum `settings | registry | daily-entry | intervention`
  - `fromVersion`: semver string or `legacy-unknown`
  - `toVersion`: semver string
- **Validation**:
  - Current encoded records must use `CURRENT_SCHEMA_VERSION`
  - Migration ladders must either produce the current version or throw a
    logged decode error
  - Unknown future versions remain readable only if they satisfy the
    current required fields

## Entity: MigrationCompletionRecord

- **Purpose**: Settings metadata recording which full-vault sweeps have
  already completed.
- **Fields**:
  - `schemaVersion`: semver string
  - `completedAt`: ISO timestamp, optional if stored as a boolean map
  - `recordCount`: integer, optional diagnostic count
- **Relationships**:
  - Stored inside `PersosPluginSettings.migrationCompletedFor`
  - Updated after startup sweep finishes for the current schema version
- **Validation**:
  - One completion record per schema version
  - Completion is written only after the sweep attempt has finished
- **State transitions**:
  - `not-started`
  - `running`
  - `completed`
  - `failed-and-will-retry`

## Entity: DailyEntry

- **Purpose**: Existing vault-native wellbeing record, now decoded
  through migration and optional registry validation.
- **Fields**:
  - Existing fields from `DailyEntryMeta`
  - `schemaVersion`: upgraded in memory to current version
  - `scores`: map of current metric IDs to score integers
  - `skippedMetricIds`: current metric IDs when registry validation is
    available
  - `flaggedSignalIds`: current signal IDs when registry validation is
    available
- **Validation**:
  - Legacy flat or supported legacy nested frontmatter migrates to the
    current flat model
  - Reading a record never modifies the source file
  - When registry is provided, unknown metric IDs are excluded from
    `scores` and `skippedMetricIds`
  - When registry is provided, unknown signal IDs are excluded from
    `flaggedSignalIds`
  - When registry is omitted, IDs are preserved so non-interactive
    decode remains loadable
- **State transitions**:
  - `legacy-on-disk`
  - `current-in-memory`
  - `current-on-disk` after an explicit save

## Entity: Intervention

- **Purpose**: Existing vault-native experiment record, now decoded
  through migration.
- **Fields**:
  - Existing fields from `InterventionMeta`
  - `schemaVersion`: upgraded in memory to current version
- **Validation**:
  - Legacy intervention notes migrate to the current in-memory shape
  - Reading does not rewrite the note
  - Historical bucket IDs remain loadable even if the current registry
    no longer contains the bucket
- **State transitions**:
  - `legacy-on-disk`
  - `current-in-memory`
  - `current-on-disk` after an explicit save

## Entity: RegistryDefinition

- **Purpose**: Current active definitions used to validate daily-entry
  references and render current views.
- **Fields**:
  - Existing `DefinitionRegistry` fields
  - `schemaVersion`: current schema version after settings migration
- **Validation**:
  - Metric IDs used in current views must exist in `registry.metrics`
  - Signal IDs used in current views must exist in `registry.signals`
  - Removing a definition must not rewrite historical notes

## Entity: OperationalLogEvent

- **Purpose**: Structured record of warnings and errors generated by
  hardening behavior.
- **Fields**:
  - `level`: enum `info | warn | error`
  - `event`: stable string event name
  - `message`: human-readable summary
  - `fields`: serializable context map
  - `occurredAt`: ISO timestamp
- **Validation**:
  - Event names must be stable enough for tests
  - No raw story text or unnecessary vault paths are required in warning
    fields
  - User-impacting errors produce an Obsidian notice

## Entity: RegistryValidationWarning

- **Purpose**: Operational warning for an unknown current registry
  reference found in persisted data.
- **Fields**:
  - `kind`: enum `metric | signal`
  - `id`: unknown registry ID
  - `entryDate`: ISO date if available
  - `source`: enum `score | skippedMetricIds | flaggedSignalIds`
- **Relationships**:
  - Emitted through `OperationalLogEvent`
  - Produced during daily-entry decode when registry validation is
    available
- **Validation**:
  - Log one warning per distinct unknown ID per decode operation
  - Do not throw solely because an ID is unknown

## Entity: ViewRenderBoundary

- **Purpose**: Recoverable UI state used when a PersOS view render
  throws unexpectedly.
- **Fields**:
  - `label`: view or render operation name
  - `lastError`: error summary, not shown with stack details
  - `retry`: callback that invokes the view refresh again
- **Validation**:
  - Container is cleared before fallback is rendered
  - Fallback includes a retry action
  - Retry can render normally once the underlying failure is resolved

## Entity: ModalSubmitTransaction

- **Purpose**: Guarded submit flow for daily entry, intervention, and
  settings writes.
- **Fields**:
  - `modalType`: enum `daily-checkin | intervention | close-intervention | settings`
  - `status`: enum `idle | saving | saved | failed`
  - `errorEvent`: optional `OperationalLogEvent`
- **Validation**:
  - Validation and payload assembly complete before any vault write
  - Failures log an error and show user-facing feedback
  - Failed submits do not create partial records
