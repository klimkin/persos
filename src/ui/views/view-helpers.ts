import { DailyEntry } from "../../domain/daily-entry";
import type { PersosLogger } from "../../plugin/logger";

const BARS = ["▁", "▂", "▃", "▄", "▅", "▆", "▇", "█"];

export function sparkline(values: number[]): string {
  if (!values.length) {
    return "—";
  }
  const max = Math.max(...values, 1);
  return values
    .map((value) => {
      const index = Math.min(BARS.length - 1, Math.max(0, Math.round((value / max) * (BARS.length - 1))));
      return BARS[index];
    })
    .join("");
}

export function renderEntrySummary(container: HTMLElement, entry: DailyEntry): void {
  container.createEl("h4", { text: entry.meta.entryDate });
  const scoreList = container.createEl("ul");
  Object.entries(entry.meta.scores)
    .sort(([left], [right]) => left.localeCompare(right))
    .forEach(([metricId, score]) => {
      scoreList.createEl("li", { text: `${metricId}: ${score}` });
    });

  if (entry.meta.skippedMetricIds.length) {
    container.createEl("p", {
      cls: "persos-muted",
      text: `Skipped: ${entry.meta.skippedMetricIds.join(", ")}`
    });
  }
  if (entry.story) {
    container.createEl("p", { text: entry.story });
  }
  if (entry.meta.flaggedSignalIds.length) {
    container.createEl("p", {
      cls: "persos-muted",
      text: `Flagged signals: ${entry.meta.flaggedSignalIds.join(", ")}`
    });
  }
}

export async function renderWithBoundary(
  container: HTMLElement,
  render: () => Promise<void> | void,
  logger: PersosLogger,
  label: string
): Promise<void> {
  container.empty();
  container.addClass("persos-stack");
  try {
    await render();
  } catch (error) {
    logger.error("view_render_failed", {
      label,
      message: error instanceof Error ? error.message : String(error)
    });
    renderFallback(container, render, logger, label);
  }
}

function renderFallback(
  container: HTMLElement,
  render: () => Promise<void> | void,
  logger: PersosLogger,
  label: string
): void {
  container.empty();
  container.addClass("persos-stack");
  const fallback = container.createDiv({ cls: "persos-view-fallback persos-stack" });
  fallback.createEl("h3", { text: "PersOS view could not be rendered" });
  fallback.createEl("p", {
    cls: "persos-muted",
    text: label
  });
  const retry = fallback.createEl("button", { text: "Retry" });
  retry.addEventListener("click", () => {
    void renderWithBoundary(container, render, logger, label);
  });
}
