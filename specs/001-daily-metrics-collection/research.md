# Research: Daily Wellbeing Metrics Collection

## Decision 1: Use the standard Obsidian plugin stack

- **Decision**: Implement the feature as a TypeScript Obsidian plugin
  built with esbuild and a Bun-managed workflow.
- **Rationale**: The constitution already constrains the project toward
  a lightweight, cross-platform Obsidian plugin. TypeScript plus the
  official plugin API keeps the code portable across desktop and mobile
  while matching the standard sample-plugin workflow.
- **Alternatives considered**:
  - React/Svelte UI: rejected because it increases bundle size and
    complexity without improving the modal- and leaf-view-driven UX.
  - Desktop-only plugin APIs: rejected because mobile support is a
    constitutional requirement.

## Decision 2: Store all user-visible records as vault-native Markdown notes

- **Decision**: Persist daily entries and interventions as separate
  Markdown notes in configurable vault folders, with YAML frontmatter
  for structured fields and Markdown body text for freeform content.
- **Rationale**: Vault-native notes preserve sync behavior, keep data
  readable without the plugin, and align with the clarified user
  requirement to rely on Obsidian’s existing sync model instead of
  plugin-managed sync.
- **Alternatives considered**:
  - Plugin data JSON for interventions: rejected because it hides user
    data and does not benefit from Markdown-native sync and backups.
  - Single aggregate Markdown file: rejected because it increases merge
    conflicts and makes incremental editing and browsing harder.

## Decision 3: Use stable internal IDs for bucket, metric, signal, and root-cause definitions

- **Decision**: Keep user-editable display names in settings, but store
  immutable stable IDs for all diagnostic definitions and reference
  those IDs in persisted notes and analytics.
- **Rationale**: This preserves longitudinal analytics across renames,
  avoids rewriting history files, and keeps correlation and trend logic
  deterministic.
- **Alternatives considered**:
  - Name-as-identity: rejected because renames would split history and
    corrupt longitudinal analytics.
  - Rewrite old notes on rename: rejected because it adds file churn
    and increases sync conflict risk.

## Decision 4: Namespace frontmatter with flat `persos-*` keys

- **Decision**: Define a canonical frontmatter contract using flat
  root-level `persos-*` properties for schema version, note type, IDs,
  scores, skipped metrics, and flagged signal IDs.
- **Rationale**: A dedicated prefix avoids collisions with other
  frontmatter fields the user may already use while remaining editable
  in Obsidian's Properties UI, which does not support nested
  properties.
- **Alternatives considered**:
  - Nested `persos` object: rejected because Obsidian properties only
    surface nested values in source mode.
  - Markdown-only storage with no structured frontmatter: rejected
    because analytics and Dataview-style tooling need machine-readable
    fields.

## Decision 5: Compute analytics on demand with bounded in-memory passes

- **Decision**: Parse note data into domain models and compute bucket
  rollups, trends, signal frequency, correlation heuristics, and
  intervention evaluations on demand, scoped to the active date window.
- **Rationale**: The feature is single-user and bounded in scale, so
  in-memory passes over a few hundred daily notes are simpler and safer
  than maintaining background caches or a secondary datastore.
- **Alternatives considered**:
  - Precomputed cache files: rejected because cache invalidation and
    sync coherence add complexity without clear payoff at this scale.
  - Embedded database: rejected by the constitution’s vault-native
    storage rule.

## Decision 6: Use descriptive heuristics instead of inferential statistics

- **Decision**: Treat “strong patterns” as descriptive findings based on
  explicit support thresholds: minimum support of 3 matching
  occurrences, minimum rate of 60%, and lag search over 0-3 days.
- **Rationale**: The spec already defines the 60% rule and minimum data
  windows. Adding a small support floor filters obvious noise while
  keeping the implementation understandable and lightweight for a
  personal tracker.
- **Alternatives considered**:
  - Pearson/Spearman or significance testing: rejected because the spec
    frames this as personal decision support rather than scientific
    inference, and the constitution prioritizes minimal footprint.
  - Surfacing every weak pattern: rejected because it would dilute the
    bottleneck-first workflow with noise.

## Decision 7: Use native Obsidian UI primitives for all interaction surfaces

- **Decision**: Implement the adaptive check-in with `Modal`, settings
  with `PluginSettingTab`, and analytics screens as custom `ItemView`
  leaves registered in the workspace.
- **Rationale**: These primitives are built for desktop and mobile
  Obsidian, reduce styling overhead, and keep the plugin consistent
  with platform conventions.
- **Alternatives considered**:
  - One large markdown-rendered dashboard document: rejected because it
    makes live updates and multi-view navigation awkward.
  - Custom SPA shell: rejected because it conflicts with the minimal
    footprint principle.

## Decision 8: Test pure logic automatically and validate UX manually

- **Decision**: Cover analytics, frontmatter encoding/decoding, and
  identity rules with unit tests; validate check-in, settings, and view
  responsiveness manually in Obsidian desktop and Android.
- **Rationale**: Pure logic is deterministic and cheap to test, while
  plugin UX and mobile behavior depend on the live Obsidian runtime.
- **Alternatives considered**:
  - Manual-only testing: rejected because analytics and storage rules
    have enough logic to benefit from regression coverage.
  - Heavy integration harnesses: rejected because they add setup cost
    before core logic is implemented.
