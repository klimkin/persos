import { describe, expect, it } from "vitest";
import { registerPersosCommands } from "../../../src/plugin/commands";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { RecordingLogger } from "../../support/recording-logger";

describe("PersOS commands", () => {
  it("uses the current context date for daily check-in", async () => {
    const commands = new Map<string, { callback: () => Promise<void> | void }>();
    let requestedDate = "";
    const plugin = {
      app: { workspace: {} },
      addCommand(command: { id: string; callback: () => Promise<void> | void }) {
        commands.set(command.id, command);
      },
      context: {
        today: () => "2026-04-16",
        now: () => "2026-04-16T08:00:00.000Z",
        getRegistry: () => DEFAULT_REGISTRY,
        logger: new RecordingLogger(),
        repository: {
          async getDailyEntry(date: string) {
            requestedDate = date;
            return null;
          }
        }
      }
    };

    registerPersosCommands(plugin as never);
    await commands.get("start-daily-check-in")?.callback();

    expect(requestedDate).toBe("2026-04-16");
  });

  it("uses current context date and repository for intervention overlap", async () => {
    const commands = new Map<string, { callback: () => Promise<void> | void }>();
    let overlapDate = "";
    const plugin = {
      app: { workspace: {} },
      addCommand(command: { id: string; callback: () => Promise<void> | void }) {
        commands.set(command.id, command);
      },
      hasInterventionOverlap(_interventions: unknown[], date: string) {
        overlapDate = date;
        return false;
      },
      context: {
        today: () => "2026-04-17",
        now: () => "2026-04-17T08:00:00.000Z",
        getRegistry: () => DEFAULT_REGISTRY,
        logger: new RecordingLogger(),
        repository: {
          async listInterventions() {
            return [];
          }
        }
      }
    };

    registerPersosCommands(plugin as never);
    await commands.get("add-intervention")?.callback();

    expect(overlapDate).toBe("2026-04-17");
  });
});
