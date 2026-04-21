import { describe, expect, it } from "vitest";
import { DailyCheckinModal } from "../../../src/ui/modals/daily-checkin-modal";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { RecordingLogger } from "../../support/recording-logger";

describe("DailyCheckinModal submit guard", () => {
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
});
