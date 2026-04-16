import { Notice, WorkspaceLeaf } from "obsidian";
import { DailyEntry } from "../domain/daily-entry";
import { DailyCheckinModal } from "../ui/modals/daily-checkin-modal";
import { InterventionModal } from "../ui/modals/intervention-modal";
import type { PersosPlugin } from "./lifecycle";
import {
  CORRELATION_VIEW_TYPE,
  DASHBOARD_VIEW_TYPE,
  INTERVENTION_TRACKER_VIEW_TYPE,
  SIGNAL_FREQUENCY_VIEW_TYPE,
  TREND_VIEW_TYPE
} from "./view-registry";

async function openView(plugin: PersosPlugin, viewType: string): Promise<void> {
  const leaf = plugin.app.workspace.getLeavesOfType(viewType)[0] ?? plugin.app.workspace.getLeaf(true);
  await leaf.setViewState({
    type: viewType,
    active: true
  });
  plugin.app.workspace.revealLeaf(leaf);
}

export function registerPersosCommands(plugin: PersosPlugin): void {
  plugin.addCommand({
    id: "persos:start-daily-checkin",
    name: "Start Daily Check-In",
    callback: async () => {
      const today = plugin.today();
      const existing = (await plugin.repository.getDailyEntry(today)) as DailyEntry | null;
      new DailyCheckinModal(plugin.app, plugin, existing).open();
    }
  });

  plugin.addCommand({
    id: "persos:open-dashboard",
    name: "Open PersOS Dashboard",
    callback: () => void openView(plugin, DASHBOARD_VIEW_TYPE)
  });

  plugin.addCommand({
    id: "persos:open-trends",
    name: "Open PersOS Trends",
    callback: () => void openView(plugin, TREND_VIEW_TYPE)
  });

  plugin.addCommand({
    id: "persos:open-correlations",
    name: "Open PersOS Correlations",
    callback: () => void openView(plugin, CORRELATION_VIEW_TYPE)
  });

  plugin.addCommand({
    id: "persos:open-signal-frequency",
    name: "Open Signal Frequency",
    callback: () => void openView(plugin, SIGNAL_FREQUENCY_VIEW_TYPE)
  });

  plugin.addCommand({
    id: "persos:add-intervention",
    name: "Add Intervention",
    callback: async () => {
      const interventions = await plugin.repository.listInterventions();
      const hasOverlap = plugin.hasInterventionOverlap(interventions, plugin.today());
      if (hasOverlap) {
        new Notice("An active intervention is still in its 7-day evaluation window.");
      }
      new InterventionModal(plugin.app, plugin).open();
    }
  });

  plugin.addCommand({
    id: "persos:open-intervention-tracker",
    name: "Open Intervention Tracker",
    callback: () => void openView(plugin, INTERVENTION_TRACKER_VIEW_TYPE)
  });
}
