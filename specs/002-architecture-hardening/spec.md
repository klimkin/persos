# Feature Specification: Architecture Hardening

**Feature Branch**: `002-architecture-hardening`  
**Created**: 2026-04-20  
**Status**: Draft  
**Input**: User description: "Read plan.md and create a set of features for separate implementation with spec kit. This specification covers the first separately implementable feature from the plan: architecture hardening before optional LLM features."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Preserve Existing Vault Data (Priority: P1)

A returning user opens a vault containing older PersOS daily entries,
interventions, or settings and continues using the plugin without manually
editing files or losing historical information.

**Why this priority**: Safe upgrades are the foundation for every later feature.
Users trust the plugin because their vault-native history remains readable and
usable across releases.

**Independent Test**: Load a vault with legacy PersOS files, open the plugin,
create or edit a current entry, and verify the old records remain available,
current records save successfully, and the user sees at most one upgrade notice.

**Acceptance Scenarios**:

1. **Given** a vault with PersOS records from an older schema, **When** the user
   opens the plugin, **Then** the records are readable in the current plugin
   without manual conversion.
2. **Given** a legacy record has been read but not edited, **When** the plugin
   finishes loading, **Then** the record's file timestamp is not changed solely
   because it was read.
3. **Given** a legacy record is later saved by the user, **When** the save
   completes, **Then** the record is stored in the current schema while
   preserving its user-entered content.
4. **Given** the vault requires an upgrade sweep, **When** the plugin performs
   that sweep, **Then** the user receives a single clear notice rather than a
   notice for every file.

---

### User Story 2 - Ignore Invalid Registry References (Priority: P2)

A user renames or removes metrics and signals over time. Existing notes may
still reference old IDs, but current check-ins, dashboards, and analysis should
continue to show trustworthy results based only on active registry definitions.

**Why this priority**: PersOS stores data directly in user-editable notes.
Registry drift must not corrupt current wellbeing views or require users to
repair old frontmatter before continuing.

**Independent Test**: Add unknown metric and signal IDs to a daily note, open
the plugin with the current registry, and verify the unknown IDs are excluded
from current views while the note remains readable.

**Acceptance Scenarios**:

1. **Given** a daily entry contains metric IDs that are no longer in the
   registry, **When** the plugin reads that entry with registry validation
   available, **Then** those unknown metrics are excluded from current scores
   and a warning is recorded.
2. **Given** a daily entry contains signal IDs that are no longer in the
   registry, **When** the plugin reads that entry with registry validation
   available, **Then** those unknown signals are excluded from current signal
   lists and a warning is recorded.
3. **Given** registry validation is not available in a non-interactive context,
   **When** a record is decoded, **Then** the record remains loadable without
   destructive filtering.

---

### User Story 3 - Recover From UI Failures (Priority: P3)

A user opens PersOS views and modals during normal use. If a view or submit
action encounters unexpected data or runtime failure, the user sees a clear
fallback and can retry instead of being left with a blank pane or interrupted
workflow.

**Why this priority**: Future interpretation features will add more failure
modes. The plugin needs a consistent recovery experience before that surface
area grows.

**Independent Test**: Force a controlled rendering or submit failure in a view
or modal and verify the user sees a recoverable error state, receives a concise
notice where appropriate, and can retry without restarting the plugin.

**Acceptance Scenarios**:

1. **Given** a PersOS view encounters an unexpected rendering failure, **When**
   the view refreshes, **Then** it displays a fallback message with a retry
   action instead of a blank or partially rendered pane.
2. **Given** the user retries after a recoverable view failure, **When** the
   underlying issue is no longer present, **Then** the view renders normally.
3. **Given** a modal submit action fails, **When** the failure occurs, **Then**
   the plugin records the error, shows user-facing feedback, and avoids saving
   a partial record.

---

### User Story 4 - Use Current Runtime State Consistently (Priority: P4)

A user changes settings, registry definitions, or the current date context
during a session and expects PersOS views, commands, repositories, and modals to
use the latest available state.

**Why this priority**: Consistent state access reduces user-visible drift across
screens and creates the prerequisite for later optional interpretation features.

**Independent Test**: Change registry definitions or the effective date during a
session, then invoke multiple PersOS workflows and verify each uses the updated
state without rebuilding the plugin.

**Acceptance Scenarios**:

1. **Given** the registry changes after plugin startup, **When** a user opens a
   view or saves a record, **Then** the workflow uses the current registry
   definitions.
2. **Given** the effective current date is controlled for testing or user
   workflow purposes, **When** a PersOS command creates date-based records,
   **Then** all affected workflows use the same current date value.
3. **Given** settings change during the session, **When** a later workflow reads
   settings, **Then** it observes the current settings rather than a stale
   startup snapshot.

### Edge Cases

- A vault contains a mix of current and legacy records.
- A legacy record is malformed but still contains user-entered wellbeing data.
- A registry migration changes settings but the user closes the plugin before
  creating or editing a daily entry.
- Multiple old records require migration during the same plugin startup.
- A removed registry ID appears in many historical notes.
- A view fails while the plugin is already showing partially rendered content.
- Retry is selected after a failure but the original cause still exists.
- A settings change occurs after one view has already been opened.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide a single current runtime context for
  PersOS workflows that need vault access, settings, registry definitions,
  current date, current time, and operational logging.
- **FR-002**: The runtime context MUST expose current values at the time a
  workflow uses them, so later settings, registry, or clock changes are
  observable without recreating the plugin.
- **FR-003**: The system MUST assign and recognize a current schema version for
  persisted PersOS settings, daily entries, interventions, and registry data.
- **FR-004**: The system MUST upgrade older persisted PersOS data to the current
  schema when needed while preserving user-entered content.
- **FR-005**: The system MUST avoid rewriting daily entries and interventions
  solely because they were read; upgraded record contents are persisted on the
  next user-initiated or workflow-initiated save.
- **FR-006**: The system MUST perform a one-time vault upgrade sweep per schema
  version and remember completion so the same sweep is not repeatedly performed.
- **FR-007**: The system MUST notify the user once when a startup upgrade sweep
  runs, regardless of how many records are examined.
- **FR-008**: The system MUST validate daily-entry metric IDs against the current
  registry when registry definitions are available.
- **FR-009**: The system MUST validate daily-entry signal IDs against the current
  registry when registry definitions are available.
- **FR-010**: The system MUST exclude unknown registry IDs from current views,
  calculations, and saved current-state records when validation is available.
- **FR-011**: The system MUST record a warning for each distinct unknown registry
  ID encountered during validation, including whether it was a metric or signal
  reference.
- **FR-012**: The system MUST keep records loadable in contexts where registry
  validation is unavailable.
- **FR-013**: The system MUST wrap PersOS view refreshes in a recoverable
  boundary that clears inconsistent output, shows a fallback state, and offers a
  retry action after unexpected failures.
- **FR-014**: The system MUST prevent modal submit failures from creating
  partially saved daily entries, interventions, or settings.
- **FR-015**: The system MUST route informational, warning, and error events to a
  consistent operational log and provide user-facing notice for errors that
  affect user workflows.
- **FR-016**: The system MUST keep the hardening changes independent of optional
  interpretation features; no story interpretation, period summaries, or
  intervention suggestions are included in this feature.

### Key Entities *(include if feature involves data)*

- **Runtime Context**: The current operational state used by PersOS workflows,
  including vault access, settings, registry definitions, time helpers, and
  logging.
- **Schema Version**: The version marker that identifies whether persisted
  PersOS data is current or requires upgrade.
- **Daily Entry**: A vault-native wellbeing record containing date, scores,
  flagged signals, skipped metrics, and optional story content.
- **Intervention**: A vault-native record of an action or experiment intended to
  improve a wellbeing bucket.
- **Registry Definition**: The user's active definitions for metrics, signals,
  buckets, and managed PersOS locations.
- **Migration Completion Record**: Settings data that records which schema
  upgrade sweeps have already completed for the vault.
- **Operational Log Event**: A structured record of notable behavior, warning
  conditions, and user-impacting errors.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of supported legacy fixture records open successfully in the
  current plugin and preserve user-entered wellbeing content after save.
- **SC-002**: Reading 100 legacy daily entries without editing them changes zero
  daily-entry file modification timestamps.
- **SC-003**: A startup upgrade sweep over 500 PersOS-managed records completes
  with no more than one user-facing upgrade notice.
- **SC-004**: 100% of unknown metric and signal IDs in validation test records
  are excluded from current views and calculations while the records remain
  loadable.
- **SC-005**: 100% of controlled view-render failures display a retryable
  fallback state instead of a blank pane.
- **SC-006**: 100% of controlled modal-submit failures avoid partial record
  saves and produce an operational error event.
- **SC-007**: In session-state tests, registry, settings, and current-date
  changes made after startup are observed by every exercised PersOS workflow.

## Assumptions

- This feature covers Phase 1 from the root improvement plan only.
- Later specs should cover these separately implementable features: LLM
  settings and infrastructure, story-to-signal extraction, period narrative
  summaries, and root-cause intervention suggestions.
- Existing user-edited vault files are considered the source of truth and must
  remain readable even when they contain obsolete registry references.
- Upgrade behavior should be conservative: read compatibility is immediate, and
  content rewrites occur only when a record or settings object must be saved.
- The feature must not introduce optional LLM behavior, outbound data sharing,
  or interpretation features.
