<!--
  Sync Impact Report
  ===================
  Version change: 2.0.0 -> 2.1.0 (Obsidian plugin validation guidance)
  
  Modified principles:
    - I. Cross-Platform First
    - IV. Minimal Footprint
    - Platform & Compatibility Constraints / Obsidian API
    - Development Workflow / Testing
  
  Added sections: N/A
  
  Removed sections: N/A
  
  Templates requiring updates:
    - .specify/templates/plan-template.md updated
    - .specify/templates/spec-template.md compatible (no changes needed)
    - .specify/templates/tasks-template.md updated
    - .specify/templates/commands/ not present
  
  Follow-up TODOs: none
-->

# PersOS Wellbeing Tracker Constitution

## Core Principles

### I. Cross-Platform First

PersOS is a single Obsidian plugin, so cross-platform support means one
plugin artifact that is compatible with current Obsidian desktop and
mobile runtimes. Runtime plugin code MUST use public Obsidian APIs and
Web APIs only; it MUST NOT use Node.js APIs (`fs`, `crypto`, `os`,
`path`, `child_process`) or Electron APIs. `isDesktopOnly` MUST be
`false` in `manifest.json`. Features MUST NOT require separate native
iOS/Android code, desktop-only APIs, or platform-specific bundles.
Platform-specific behavior MUST be gated behind `Platform.isAndroidApp`
/ `Platform.isIosApp` checks and MUST provide a compatible fallback.
Plans MUST define validation proportional to feature risk: automated or
manual runtime API review, live Obsidian desktop validation, and at
least one live mobile Obsidian validation for UI, storage, or network
behavior. iOS-specific validation is REQUIRED only when a change uses
iOS-gated logic, mobile OS behavior known to differ on iOS, or an
Obsidian API with known iOS-specific constraints.

### II. Vault-Native Data

All persisted user data MUST be stored as plain Markdown files inside
the user's Obsidian vault using the Vault adapter API. No external
databases, no binary blobs. Data MUST remain human-readable and
portable: a user who disables the plugin keeps full access to their
data. Settings use `this.loadData()` / `this.saveData()` only.
Optional provider integrations MUST NOT persist user data outside the
vault or plugin settings, and MUST minimize any outbound data to the
specific user-initiated request.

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
vault sync performance on mobile devices. Every feature plan MUST state
a bounded performance expectation appropriate to its scope, such as no
startup or background work, a concrete startup budget, bounded record
counts, capped payload sizes, or a manual mobile responsiveness check.
Tasks MUST include verification for any stated startup, sync, bundle,
or mobile responsiveness risk.

### V. Single-Variable Change Discipline

Features that surface analysis or recommendations MUST encourage
single-variable experimentation, not intervention stacking. When
presenting insights, the plugin SHOULD highlight the highest-probability
bottleneck and suggest one change at a time, consistent with the PersOS
optimization strategy.

## Platform & Compatibility Constraints

- **Obsidian API**: Target `minAppVersion` compatible with current
  Obsidian desktop and mobile releases. `manifest.json` MUST keep
  `isDesktopOnly` false unless a separate constitution amendment
  explicitly narrows platform support.
- **Build toolchain**: esbuild via Bun. Output is a single `main.js`
  bundle + `manifest.json` + optional `styles.css`.
- **Network access**: The plugin MUST NOT phone home, fetch remote
  resources during startup, or require internet connectivity for
  baseline functionality. Optional user-configured provider
  integrations MAY make outbound requests only after explicit user
  opt-in, valid user-supplied credentials, and a user-initiated
  workflow. Such requests MUST minimize outbound data, MUST avoid
  startup or background calls, and MUST preserve full offline behavior
  for all non-opted-in workflows.
- **File I/O**: Use `this.app.vault.adapter.read()` /
  `adapter.write()` and `this.app.vault.create()` /
  `vault.modify()`. Never `require('fs')`.
- **Crypto**: Use `window.crypto.subtle` if hashing or randomness is
  needed. Never `require('crypto')`.

## Development Workflow

- **Language**: TypeScript, compiled with esbuild.
- **Package manager**: Bun.
- **Testing**: Manual testing inside Obsidian desktop plus at least one
  mobile Obsidian runtime is the primary validation method for UI,
  storage, and networking behavior. Android validation plus mobile-safe
  API review is acceptable for ordinary plugin changes when iOS hardware
  is unavailable; iOS validation is mandatory for iOS-gated or
  iOS-risky behavior. Automated unit tests for pure logic functions are
  encouraged but MUST NOT depend on Node.js-only APIs.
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

**Version**: 2.1.0 | **Ratified**: 2026-04-15 | **Last Amended**: 2026-04-23
