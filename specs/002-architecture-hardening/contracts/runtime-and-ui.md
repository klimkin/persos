# Runtime and UI Contracts

## Purpose

This contract defines the runtime state, logging, view recovery, and
modal submit behavior required by architecture hardening.

## PluginContext Contract

`src/plugin/plugin-context.ts` exposes current runtime services.

```ts
export interface PluginContext {
  app: App;
  vault: Vault;
  getSettings: () => PersosPluginSettings;
  getRegistry: () => DefinitionRegistry;
  today: () => string;
  now: () => string;
  logger: PersosLogger;
}
```

Required behavior:

- `getSettings()` returns the latest plugin settings object.
- `getRegistry()` returns the latest registry from `DefinitionStore`.
- `today()` and `now()` are replaceable or controllable in tests.
- Context consumers must not cache registry/settings snapshots when the
  workflow requires current state.
- Domain and analytics modules remain independent of this interface.

## Logger Contract

`src/plugin/logger.ts` exposes structured operational logging.

```ts
export interface PersosLogger {
  info(event: string, fields?: Record<string, unknown>): void;
  warn(event: string, fields?: Record<string, unknown>): void;
  error(event: string, fields?: Record<string, unknown>): void;
}
```

Required behavior:

- `info` routes to console-level informational output.
- `warn` routes to console-level warning output.
- `error` routes to console-level error output and shows a concise
  Obsidian `Notice` for user-impacting workflow failures.
- Tests can inject a logger implementation that records events without
  touching console or Notice.
- Logger fields must be serializable and should avoid raw story text.

## View Boundary Contract

`renderWithBoundary(container, render, logger, label)` wraps PersOS view
refreshes.

Required behavior:

- Clear the container before attempting render.
- If render succeeds, no fallback UI remains.
- If render throws:
  - log an error event with the view label
  - clear inconsistent partial output
  - render a fallback state
  - render a Retry action
- Retry invokes the render path again.
- If retry succeeds, the normal view replaces the fallback.
- If retry fails, the fallback remains and another error is logged.

Fallback UI requirements:

- Use Obsidian DOM primitives and existing CSS classes where possible.
- Explain that the view could not be rendered.
- Avoid stack traces or raw exception details in visible UI.
- Work on desktop and mobile.

## Modal Submit Contract

Daily check-in, intervention creation, close-intervention, and settings
submit/persist paths use guarded async saves.

Required behavior:

- Build and validate the full payload before the first write.
- Disable or guard duplicate submits while a save is in progress.
- On success, write exactly the intended record/settings and close or
  refresh according to current behavior.
- On failure:
  - log an error event
  - show user-facing feedback
  - keep the modal recoverable when possible
  - avoid creating or modifying a partial record

## Command and View Behavior

No new command IDs are required for this feature.

Existing commands must keep their public behavior:

| Command ID | Hardening requirement |
|-----------|-----------------------|
| `persos:start-daily-checkin` | Uses current date, settings, registry, logger, and atomic submit behavior |
| `persos:open-dashboard` | Opens a view protected by the render boundary |
| `persos:open-trends` | Opens a view protected by the render boundary |
| `persos:open-correlations` | Opens a view protected by the render boundary |
| `persos:open-signal-frequency` | Opens a view protected by the render boundary |
| `persos:add-intervention` | Uses current registry/date and atomic submit behavior |
| `persos:open-intervention-tracker` | Opens a view protected by the render boundary |

Existing view IDs must keep their public behavior:

| View ID | Hardening requirement |
|--------|-----------------------|
| `persos-dashboard` | Filters unknown registry IDs from current output |
| `persos-trend` | Filters unknown metric IDs from current calculations |
| `persos-correlation` | Filters unknown metric and signal IDs from current findings |
| `persos-signal-frequency` | Filters unknown signal IDs from current ranking |
| `persos-intervention-tracker` | Keeps historical target bucket snapshots readable |

## User Notice Contract

Notices introduced by this feature:

- One upgrade notice when a startup compatibility sweep runs.
- One concise error notice for a view or modal workflow failure that
  affects the user.

Notices prohibited by this feature:

- One notice per migrated or examined file.
- Notices for each unknown registry ID encountered during normal view
  reads.
- Notices for optional LLM or network behavior, because this feature
  does not include those capabilities.
