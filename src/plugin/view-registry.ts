import { ItemView, WorkspaceLeaf } from "obsidian";
import type PersosPlugin from "./lifecycle";
import { DashboardView } from "../ui/views/dashboard-view";
import { TrendView } from "../ui/views/trend-view";
import { CorrelationView } from "../ui/views/correlation-view";
import { SignalFrequencyView } from "../ui/views/signal-frequency-view";
import { InterventionTrackerView } from "../ui/views/intervention-tracker-view";

export const DASHBOARD_VIEW_TYPE = "persos-dashboard";
export const TREND_VIEW_TYPE = "persos-trend";
export const CORRELATION_VIEW_TYPE = "persos-correlation";
export const SIGNAL_FREQUENCY_VIEW_TYPE = "persos-signal-frequency";
export const INTERVENTION_TRACKER_VIEW_TYPE = "persos-intervention-tracker";

type PersosRefreshableView = ItemView & { refresh?: () => Promise<void> | void };

export function registerPersosViews(plugin: PersosPlugin): void {
  plugin.registerView(
    DASHBOARD_VIEW_TYPE,
    (leaf: WorkspaceLeaf) => new DashboardView(leaf, plugin)
  );
  plugin.registerView(
    TREND_VIEW_TYPE,
    (leaf: WorkspaceLeaf) => new TrendView(leaf, plugin)
  );
  plugin.registerView(
    CORRELATION_VIEW_TYPE,
    (leaf: WorkspaceLeaf) => new CorrelationView(leaf, plugin)
  );
  plugin.registerView(
    SIGNAL_FREQUENCY_VIEW_TYPE,
    (leaf: WorkspaceLeaf) => new SignalFrequencyView(leaf, plugin)
  );
  plugin.registerView(
    INTERVENTION_TRACKER_VIEW_TYPE,
    (leaf: WorkspaceLeaf) => new InterventionTrackerView(leaf, plugin)
  );
}

export async function refreshOpenViews(plugin: PersosPlugin): Promise<void> {
  const viewTypes = [
    DASHBOARD_VIEW_TYPE,
    TREND_VIEW_TYPE,
    CORRELATION_VIEW_TYPE,
    SIGNAL_FREQUENCY_VIEW_TYPE,
    INTERVENTION_TRACKER_VIEW_TYPE
  ];

  for (const viewType of viewTypes) {
    for (const leaf of plugin.app.workspace.getLeavesOfType(viewType)) {
      const view = leaf.view as PersosRefreshableView;
      await view.refresh?.();
    }
  }
}
