import { describe, expect, it } from "vitest";
import { renderEntrySummary, renderWithBoundary } from "../../../src/ui/views/view-helpers";
import { RecordingLogger } from "../../support/recording-logger";
import { makeDailyEntry } from "../../fixtures/daily-entry-fixtures";

class FakeElement {
  children: FakeElement[] = [];
  text = "";
  listeners = new Map<string, () => void>();

  empty() {
    this.children = [];
  }

  addClass() {}

  createDiv(options?: { text?: string }) {
    return this.createEl("div", options);
  }

  createEl(_tag: string, options?: { text?: string }) {
    const child = new FakeElement();
    child.text = options?.text ?? "";
    this.children.push(child);
    return child;
  }

  addEventListener(event: string, handler: () => void) {
    this.listeners.set(event, handler);
  }
}

describe("renderWithBoundary", () => {
  it("includes flagged signals in the day summary", () => {
    const container = new FakeElement();
    const entry = makeDailyEntry("2026-04-15", { "sleep-quality": 5 }, ["afternoon-crash"]);

    renderEntrySummary(container as never, entry);

    expect(container.children.map((child) => child.text)).toContain("Flagged signals: afternoon-crash");
  });

  it("renders success output", async () => {
    const container = new FakeElement();

    await renderWithBoundary(container as never, () => {
      container.createEl("p", { text: "ok" });
    }, new RecordingLogger(), "test view");

    expect(container.children.map((child) => child.text)).toEqual(["ok"]);
  });

  it("renders fallback and logs when rendering fails", async () => {
    const container = new FakeElement();
    const logger = new RecordingLogger();

    await renderWithBoundary(container as never, () => {
      throw new Error("boom");
    }, logger, "test view");

    expect(logger.events[0]).toMatchObject({ level: "error", event: "view_render_failed" });
    expect(container.children[0]?.children.map((child) => child.text)).toContain("Retry");
  });

  it("retries and replaces fallback after the failure is removed", async () => {
    const container = new FakeElement();
    let shouldFail = true;

    await renderWithBoundary(container as never, () => {
      if (shouldFail) {
        throw new Error("boom");
      }
      container.createEl("p", { text: "recovered" });
    }, new RecordingLogger(), "test view");

    shouldFail = false;
    const retry = container.children[0]?.children.find((child) => child.text === "Retry");
    retry?.listeners.get("click")?.();
    await Promise.resolve();

    expect(container.children.map((child) => child.text)).toEqual(["recovered"]);
  });

  it("keeps fallback and logs again when retry fails", async () => {
    const container = new FakeElement();
    const logger = new RecordingLogger();

    await renderWithBoundary(container as never, () => {
      throw new Error("still broken");
    }, logger, "test view");

    const retry = container.children[0]?.children.find((child) => child.text === "Retry");
    retry?.listeners.get("click")?.();
    await Promise.resolve();

    expect(logger.events.filter((event) => event.event === "view_render_failed")).toHaveLength(2);
    expect(container.children[0]?.children.map((child) => child.text)).toContain("Retry");
  });
});
