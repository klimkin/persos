<!--
  Sync Impact Report
  ===================
  Version change: 0.0.0 → 1.0.0 (initial ratification)
  
  Modified principles: N/A (initial version)
  
  Added sections:
    - Core Principles (5 principles)
    - Platform & Compatibility Constraints
    - Development Workflow
    - Governance
  
  Removed sections: N/A
  
  Templates requiring updates:
    - .specify/templates/plan-template.md ✅ compatible (no changes needed)
    - .specify/templates/spec-template.md ✅ compatible (no changes needed)
    - .specify/templates/tasks-template.md ✅ compatible (no changes needed)
  
  Follow-up TODOs: none
-->

# PersOS Wellbeing Tracker Constitution

## Core Principles

### I. Cross-Platform First

Every feature MUST run on desktop (Windows, macOS, Linux) AND mobile
(Android, iOS) Obsidian. Plugin code MUST NOT use Node.js APIs (`fs`,
`crypto`, `os`, `path`, `child_process`) or Electron APIs.
`isDesktopOnly` MUST be `false` in `manifest.json`. Use only Web APIs
and the Obsidian Vault/Plugin API. Platform-specific behavior MUST be
gated behind `Platform.isAndroidApp` / `Platform.isIosApp` checks.

### II. Vault-Native Data

All user data MUST be stored as plain Markdown files inside the user's
Obsidian vault using the Vault adapter API. No external databases, no
cloud services, no binary blobs. Data MUST remain human-readable and
portable — a user who disables the plugin keeps full access to their
data. Settings use `this.loadData()` / `this.saveData()` only.

### III. Bottleneck-Driven Instrumentation

The plugin implements the PersOS methodology: metrics MUST map to the
top-down capacity-loss buckets (Recovery-bound, Fuel-bound,
Stress-bound, Load-bound, Fault-bound). Every collected metric MUST
serve at least one diagnostic question. No vanity metrics, no
uncategorized data points. The goal is causality insight, not data
hoarding.

### IV. Minimal Footprint

The plugin MUST stay lightweight. No heavy frameworks (React, Svelte)
unless strictly justified. Prefer Obsidian's built-in UI components
(`Setting`, `Modal`, `ItemView`, `MarkdownRenderer`). Bundle size
MUST stay small — tree-shake aggressively, zero unnecessary
dependencies. The plugin MUST NOT degrade Obsidian startup time or
vault sync performance on mobile devices.

### V. Single-Variable Change Discipline

Features that surface analysis or recommendations MUST encourage
single-variable experimentation, not intervention stacking. When
presenting insights, the plugin SHOULD highlight the highest-probability
bottleneck and suggest one change at a time, consistent with the PersOS
optimization strategy.

## Platform & Compatibility Constraints

- **Obsidian API**: Target `minAppVersion` compatible with current
  Android/iOS Obsidian releases.
- **Build toolchain**: esbuild via Bun (or Node.js). Output is a single
  `main.js` bundle + `manifest.json` + optional `styles.css`.
- **No network calls**: The plugin MUST NOT phone home, fetch remote
  resources, or require internet connectivity. All functionality MUST
  work fully offline.
- **File I/O**: Use `this.app.vault.adapter.read()` /
  `adapter.write()` and `this.app.vault.create()` /
  `vault.modify()`. Never `require('fs')`.
- **Crypto**: Use `window.crypto.subtle` if hashing or randomness is
  needed. Never `require('crypto')`.

## Development Workflow

- **Language**: TypeScript, compiled with esbuild.
- **Package manager**: Bun (preferred) or npm.
- **Testing**: Manual testing inside Obsidian (desktop + Android) is the
  primary validation method. Automated unit tests for pure logic
  functions are encouraged but MUST NOT depend on Node.js-only APIs.
- **Releases**: GitHub Actions workflow producing `main.js`,
  `manifest.json`, `styles.css` as release assets.
- **One change at a time**: Match the PersOS philosophy — each PR
  addresses one concern. No multi-purpose PRs unless tightly coupled.

## Governance

This constitution defines the non-negotiable constraints for the PersOS
Wellbeing Tracker Obsidian plugin. All implementation decisions MUST
comply with these principles.

- **Amendments** require documented rationale and version bump.
- **Versioning** follows semantic versioning: MAJOR for principle
  removals or redefinitions, MINOR for new principles or sections,
  PATCH for clarifications.
- **Compliance** is verified during specification and plan reviews via
  the Constitution Check gate in plan documents.

**Version**: 1.0.0 | **Ratified**: 2026-04-15 | **Last Amended**: 2026-04-15
