import { describe, expect, it } from "vitest";
import { createPluginContext } from "../../../src/plugin/plugin-context";
import { cloneRegistry, DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { RecordingLogger } from "../../support/recording-logger";
import { cloneDefaultLlmSettings } from "../../../src/llm";

describe("PluginContext", () => {
  it("reads settings, registry, date, and time lazily", () => {
    let settings = {
      registry: cloneRegistry(DEFAULT_REGISTRY),
      migrationCompletedFor: {},
      llm: cloneDefaultLlmSettings()
    };
    let registry = cloneRegistry(DEFAULT_REGISTRY);
    let today = "2026-04-15";
    let now = "2026-04-15T08:00:00.000Z";
    const app = { vault: {} };
    const repository = {};

    const context = createPluginContext({
      app: app as never,
      repository: repository as never,
      getSettings: () => settings,
      getRegistry: () => registry,
      logger: new RecordingLogger(),
      today: () => today,
      now: () => now
    });

    settings = { ...settings, migrationCompletedFor: { "1.1.0": true } };
    registry = { ...registry, definitionVersion: 42 };
    today = "2026-04-16";
    now = "2026-04-16T09:00:00.000Z";

    expect(context.getSettings().migrationCompletedFor["1.1.0"]).toBe(true);
    expect(context.getRegistry().definitionVersion).toBe(42);
    expect(context.today()).toBe("2026-04-16");
    expect(context.now()).toBe("2026-04-16T09:00:00.000Z");
  });
});
