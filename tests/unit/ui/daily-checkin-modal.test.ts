import { describe, expect, it } from "vitest";
import { DailyCheckinModal } from "../../../src/ui/modals/daily-checkin-modal";
import { cloneRegistry, DEFAULT_REGISTRY, type DefinitionRegistry } from "../../../src/domain/definitions";
import { RecordingLogger } from "../../support/recording-logger";

interface ShimElement {
  tag: string;
  text: string;
  cls: string;
  checked: boolean;
  disabled: boolean;
  children: ShimElement[];
  click: () => void;
  dispatchEvent: (event: { type: string }) => boolean;
}

function createPlugin(registry: DefinitionRegistry = DEFAULT_REGISTRY) {
  return {
    app: {},
    context: {
      today: () => "2026-04-15",
      now: () => "2026-04-15T08:00:00.000Z",
      getRegistry: () => registry,
      logger: new RecordingLogger(),
      repository: {
        async saveDailyEntry() {}
      }
    },
    async refreshViews() {}
  };
}

function flatten(root: ShimElement): ShimElement[] {
  return [root, ...root.children.flatMap((child) => flatten(child))];
}

function findButton(root: ShimElement, text: string): ShimElement {
  const button = flatten(root).find((element) => element.tag === "button" && element.text === text);
  if (!button) {
    throw new Error(`Expected button "${text}"`);
  }
  return button;
}

function findCheckboxRow(root: ShimElement, text: string): ShimElement {
  const row = flatten(root).find(
    (element) => element.children.some((child) => child.tag === "span" && child.text === text)
  );
  if (!row) {
    throw new Error(`Expected checkbox row "${text}"`);
  }
  return row;
}

function checkboxForRow(row: ShimElement): ShimElement {
  const input = row.children.find((child) => child.tag === "input");
  if (!input) {
    throw new Error("Expected checkbox input");
  }
  return input;
}

describe("DailyCheckinModal", () => {
  it("logs save failures without recording a successful write", async () => {
    const logger = new RecordingLogger();
    let successfulWrites = 0;
    const plugin = {
      app: {},
      context: {
        today: () => "2026-04-15",
        now: () => "2026-04-15T08:00:00.000Z",
        getRegistry: () => DEFAULT_REGISTRY,
        logger,
        repository: {
          async saveDailyEntry() {
            throw new Error("vault write failed");
            successfulWrites += 1;
          }
        }
      },
      async refreshViews() {}
    };

    const modal = new DailyCheckinModal(plugin.app as never, plugin as never);
    await (modal as unknown as { submit: () => Promise<void> }).submit();

    expect(successfulWrites).toBe(0);
    expect(logger.events[0]).toMatchObject({
      level: "error",
      event: "daily_checkin_submit_failed"
    });
  });

  it("omits the signal section for metrics that have no associated cues", async () => {
    const registry = cloneRegistry(DEFAULT_REGISTRY);
    registry.signals = registry.signals.filter((signal) => signal.metricId !== "sleep-quality");
    const sleepQuality = registry.metrics.find((metric) => metric.id === "sleep-quality");
    sleepQuality!.signalIds = [];

    const modal = new DailyCheckinModal({} as never, createPlugin(registry) as never);
    await (modal as unknown as { render: () => Promise<void> }).render();

    const content = modal.contentEl as unknown as ShimElement;

    expect(flatten(content).some((element) => element.text.includes("Optional cues"))).toBe(false);
    expect(flatten(content).some((element) => element.tag === "input")).toBe(false);
  });

  it("keeps signal checkboxes visible and checked after score changes and back navigation", async () => {
    const modal = new DailyCheckinModal({} as never, createPlugin() as never);
    await (modal as unknown as { render: () => Promise<void> }).render();

    let content = modal.contentEl as unknown as ShimElement;
    expect(flatten(content).some((element) => element.text.includes("Optional cues"))).toBe(true);

    let signalRow = findCheckboxRow(content, "Afternoon Crash");
    let checkbox = checkboxForRow(signalRow);
    checkbox.checked = true;
    checkbox.dispatchEvent({ type: "change" });

    findButton(content, "5").click();
    await Promise.resolve();

    content = modal.contentEl as unknown as ShimElement;
    signalRow = findCheckboxRow(content, "Afternoon Crash");
    checkbox = checkboxForRow(signalRow);
    expect(checkbox.checked).toBe(true);

    findButton(content, "Next").click();
    await Promise.resolve();
    content = modal.contentEl as unknown as ShimElement;
    findButton(content, "Back").click();
    await Promise.resolve();

    content = modal.contentEl as unknown as ShimElement;
    signalRow = findCheckboxRow(content, "Afternoon Crash");
    checkbox = checkboxForRow(signalRow);
    expect(checkbox.checked).toBe(true);
  });
});
