# PersOS

Vault-native daily wellbeing tracking and PersOS diagnostics for
Obsidian.

## Overview

PersOS is an Obsidian plugin for lightweight daily check-ins and
personal pattern tracking. It is built around a simple idea: capture a
small amount of structured daily data, keep it in your vault as plain
Markdown, and use that history to spot bottlenecks, trends, and useful
interventions.

## Features

- Adaptive daily check-in modal with 1-5 scoring
- Signal prompts when a metric scores below threshold
- Configurable metrics, signals, buckets, and threshold
- Dashboard, trend, correlation, and signal frequency views
- Intervention tracker with before/after evaluation
- Vault-native Markdown storage with no telemetry

## Install In Obsidian

1. Build the plugin:

```bash
bun install
bun run build
```

2. Copy or symlink this repository into your vault’s plugin directory:

```text
<your-vault>/.obsidian/plugins/persos
```

3. In Obsidian, enable the plugin:

```text
Settings → Community Plugins → Reload plugins → Enable "PersOS"
```

## Data

PersOS stores data as plain Markdown files inside your vault.

- daily check-ins are saved in the configured daily folder
- interventions are saved in the configured interventions folder
- no external service is required

## Build Output

The plugin uses:

- `main.js`
- `manifest.json`
- `styles.css`

## Development

See [DEVELOPMENT.md](DEVELOPMENT.md).
