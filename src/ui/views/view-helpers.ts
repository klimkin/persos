import { DailyEntry } from "../../domain/daily-entry";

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
}
