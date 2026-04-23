# Implementation Plan: LLM Infrastructure

**Branch**: `003-llm-infrastructure` | **Date**: 2026-04-21 | **Spec**: [/home/klimk/w/persos/specs/003-llm-infrastructure/spec.md](/home/klimk/w/persos/specs/003-llm-infrastructure/spec.md)
**Input**: Feature specification from `/home/klimk/w/persos/specs/003-llm-infrastructure/spec.md`

## Summary

Add optional OpenRouter-specific LLM infrastructure before exposing any
interpretation workflow. The implementation adds settings for API key,
model choice, and feature flags; a text-only OpenRouter client; privacy
scrubbing and request preparation for the three planned LLM use cases;
typed recoverable outcomes; local rate limiting; response validation;
and metadata-only recent activity logging. All LLM features remain off
by default and non-LLM PersOS workflows remain offline and unchanged.

## Technical Context

**Language/Version**: TypeScript 5.x  
**Primary Dependencies**: Obsidian plugin API (`Setting`, `requestUrl`, `Notice`), `yaml`, esbuild build pipeline, Bun package workflow, Vitest for unit tests  
**Storage**: Obsidian plugin settings via `loadData()` / `saveData()` for LLM settings, feature flags, rate-limit timestamp, and bounded metadata-only call log; existing vault-native Markdown notes remain unchanged  
**Testing**: Vitest for settings merge, privacy scrubbers, payload builders, response parsers, OpenRouter client status mapping, rate limiting, telemetry trimming, and settings UI persistence; manual validation in Obsidian desktop and Android  
**Target Platform**: Current stable Obsidian desktop and mobile releases (Android/iOS), with optional user-initiated OpenRouter network calls  
**Project Type**: Single-project Obsidian plugin  
**Performance Goals**: Settings load adds negligible startup work; privacy scrubbing and payload preparation remain synchronous and bounded by selected entries; period-summary story excerpts cap at 400 characters per entry; retained call log caps at 50 records and settings shows at most 10; local minimum interval prevents rapid repeated provider calls  
**Constraints**: No Node.js or Electron runtime APIs, no heavy UI framework, no image/base64/attachment LLM handling, feature flags default off, no outbound request without valid configuration and enabled feature gate, no raw prompts/responses/full stories/paths in settings or logs, and all provider failures return typed outcomes  
**Scale/Scope**: One shared `src/llm/` infrastructure module, LLM settings additions, settings-tab UI, contracts for three future request types, and focused unit tests; no story suggestion review, narrative summary view, or intervention suggestion UI workflow in this feature

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Gate status**: PASS. This feature complies with the amended optional
provider-integration policy: OpenRouter calls are disabled by default,
require user-supplied credentials and feature opt-in, never run during
startup, and preserve offline behavior for all non-LLM workflows.

- **Cross-Platform First**: PASS. Use Obsidian's `requestUrl`,
  settings UI primitives, browser-compatible TypeScript, and no
  Node.js or Electron APIs. The LLM client is text-only and should run
  on desktop and mobile Obsidian.
- **Vault-Native Data**: PASS. PersOS data remains Markdown and settings
  remain plugin data. Opted-in workflows may send selected, scrubbed
  wellbeing context to OpenRouter only for the user-initiated request;
  no external storage is introduced by PersOS itself.
- **Bottleneck-Driven Instrumentation**: PASS. Request preparation is
  constrained to existing metrics, signals, buckets, interventions,
  and daily stories needed for planned diagnostic workflows. No vanity
  metrics or unrelated telemetry are added.
- **Minimal Footprint**: PASS. Add small local TypeScript modules and
  no new runtime dependency. UI uses Obsidian `Setting` controls.
- **Single-Variable Change Discipline**: PASS. This feature provides
  infrastructure only. It does not surface recommendations or change
  the intervention workflow.
- **Platform Constraint - Network Access**: PASS. OpenRouter calls are
  blocked unless the user stores an API key, chooses a valid model,
  enables the relevant feature flag, and initiates a future LLM
  workflow. Existing PersOS workflows remain fully usable offline.

**Post-Design Re-Check**: PASS. `research.md`, `data-model.md`,
`quickstart.md`, and `contracts/` keep network behavior isolated to
`src/llm/openrouter-client.ts`, keep all feature flags disabled by
default, enforce data minimization before requests, prevent startup or
background provider calls, and prevent raw prompts/responses/story text
from being persisted.

## Project Structure

### Documentation (this feature)

```text
/home/klimk/w/persos/specs/003-llm-infrastructure/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── llm-request-preparation.md
│   ├── openrouter-client-and-outcomes.md
│   └── settings-and-activity.md
└── tasks.md              # Created by /speckit.tasks, not /speckit.plan
```

### Source Code (repository root)

```text
/home/klimk/w/persos/
├── main.ts
├── manifest.json
├── styles.css
├── src/
│   ├── analytics/
│   ├── domain/
│   ├── llm/
│   │   ├── index.ts
│   │   ├── openrouter-client.ts
│   │   ├── privacy.ts
│   │   ├── prompt-builder.ts
│   │   ├── response-parser.ts
│   │   ├── telemetry.ts
│   │   └── types.ts
│   ├── plugin/
│   ├── storage/
│   │   └── settings-store.ts
│   └── ui/
│       └── settings/
│           └── persos-setting-tab.ts
└── tests/
	    └── unit/
	        ├── llm/
	        ├── plugin/
	        ├── storage/
	        └── ui/
```

**Structure Decision**: Keep the current single-project Obsidian plugin
layout. Add provider and privacy behavior under `src/llm/`, extend the
existing settings store for persisted configuration, and update only the
existing settings tab for visible controls. Domain and analytics layers
remain pure and do not import OpenRouter or Obsidian networking.

## Complexity Tracking

No constitution violations remain after the optional provider integration
policy amendment. The feature still carries these scoped complexities:

| Concern | Why Needed | Simpler Alternative Rejected Because |
|---------|------------|-------------------------------------|
| Optional outbound OpenRouter calls | The feature specification explicitly chooses OpenRouter-specific LLM infrastructure as the next roadmap slice; later story, summary, and intervention workflows depend on a shared provider client and request contract | Keeping the plugin permanently offline would make the requested LLM infrastructure impossible; a provider-neutral stub would not satisfy the clarified OpenRouter requirement |
| Persisting an API key in plugin settings creates sensitive settings data | The spec requires persistence without a separate passphrase or re-entry after reload | Requiring re-entry every session or adding local encryption/passphrase UX violates FR-004 and would add complexity without a reliable mobile-safe secret store |
