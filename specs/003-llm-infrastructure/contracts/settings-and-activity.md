# Settings and Activity Contract

## Purpose

Define the plugin settings shape, settings UI behavior, and recent LLM
activity log required by LLM infrastructure.

## Settings Shape

`src/storage/settings-store.ts` extends `PersosPluginSettings`.

```ts
export interface PersosPluginSettings {
  registry: DefinitionRegistry;
  migrationCompletedFor: Record<string, true>;
  llm: LLMSettings;
}

export interface LLMSettings {
  openRouterApiKey: string;
  model: string;
  useCustomModel: boolean;
  customModelName: string;
  features: LLMFeatureFlags;
  callLog: LLMCallRecord[];
  lastCallAt?: string;
}

export interface LLMFeatureFlags {
  signalExtraction: boolean;
  periodSummary: boolean;
  interventionSuggestions: boolean;
}
```

Required defaults:

- `openRouterApiKey`: `""`
- `model`: `"z-ai/glm-5.1"`
- `useCustomModel`: `false`
- `customModelName`: `""`
- every feature flag: `false`
- `callLog`: `[]`
- `lastCallAt`: omitted

## Settings Merge Behavior

Required behavior:

- Fresh vaults receive all LLM defaults.
- Upgraded vaults keep existing `registry` and
  `migrationCompletedFor` settings.
- Loaded partial `llm` objects deep-merge with defaults.
- Loaded partial `llm.features` objects deep-merge with every feature
  flag defaulting to `false`.
- Invalid `callLog` data is treated as empty or filtered to valid
  metadata records.
- Saving settings uses the existing Obsidian `saveData()` path.

## Settings UI Behavior

`src/ui/settings/persos-setting-tab.ts` adds a dedicated LLM section.

Required controls:

- OpenRouter API key text input
- model text or standard selection defaulting to `z-ai/glm-5.1`
- `Use custom model` toggle
- conditional custom model text input
- toggles for:
  - signal extraction
  - period summaries
  - intervention suggestions
- privacy notice stating that opted-in LLM workflows send selected
  wellbeing context to OpenRouter
- recent activity list showing at most 10 records
- clear activity action

API key visibility behavior:

- The key field starts hidden from casual observation.
- The field shows its value while focused for editing.
- The field returns to hidden display on blur.
- Empty key is allowed and does not block non-LLM workflows.

Persistence behavior:

- Each setting change updates `plugin.settings.llm`.
- Changes persist through `plugin.persistSettings()`.
- Toggling feature flags never triggers an LLM request by itself.
- Opening settings never triggers an LLM request.

## Activity Record Shape

```ts
export interface LLMCallRecord {
  id: string;
  feature: "signal-extraction" | "period-summary" | "intervention-suggestions";
  model: string;
  startedAt: string;
  durationMs: number;
  approxRequestChars: number;
  approxResponseChars: number;
  outcome: {
    ok: boolean;
    kind: string;
  };
}
```

Required behavior:

- Record one metadata entry for every request attempt that reaches the
  shared LLM orchestration boundary.
- Retain no more than 50 most recent records.
- Show no more than 10 most recent records in settings.
- Clear activity removes all retained records and persists settings.
- Records must not contain:
  - raw prompts
  - raw responses
  - full stories
  - note paths
  - vault paths
  - device identifiers
  - provider API key

## Acceptance Checks

- Fresh settings load has every feature flag off.
- Loading settings without `llm` writes merged LLM defaults without
  changing registry definitions.
- Loading settings with one missing feature flag fills only the missing
  flag.
- API key input is hidden when blurred and visible when focused.
- Clearing activity persists an empty `llm.callLog`.
