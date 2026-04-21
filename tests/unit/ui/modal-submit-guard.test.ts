import { describe, expect, it } from "vitest";
import { ModalSubmitGuard } from "../../../src/ui/modals/modal-submit-guard";
import { RecordingLogger } from "../../support/recording-logger";

describe("ModalSubmitGuard", () => {
  it("logs failures and lets callers avoid partial writes", async () => {
    const logger = new RecordingLogger();
    const writes: string[] = [];

    await new ModalSubmitGuard().run({
      event: "submit_failed",
      logger,
      failureNotice: "failed",
      action: async () => {
        const payload = "assembled";
        throw new Error(payload);
        writes.push(payload);
      }
    });

    expect(writes).toEqual([]);
    expect(logger.events[0]).toMatchObject({ level: "error", event: "submit_failed" });
  });

  it("guards duplicate submits while a save is in progress", async () => {
    const logger = new RecordingLogger();
    const guard = new ModalSubmitGuard();
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    let calls = 0;
    const options = {
      event: "save_failed",
      logger,
      failureNotice: "failed",
      action: async () => {
        calls += 1;
        await pending;
      }
    };

    const first = guard.run(options);
    const second = guard.run(options);
    release();
    await Promise.all([first, second]);

    expect(calls).toBe(1);
  });
});
