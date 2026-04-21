import { Notice } from "obsidian";
import type { PersosLogger } from "../../plugin/logger";

interface DisableableButton {
  setDisabled(disabled: boolean): unknown;
}

export interface GuardedSubmitOptions {
  event: string;
  logger: PersosLogger;
  button?: DisableableButton;
  successNotice?: string;
  failureNotice: string;
  action: () => Promise<void>;
  onSuccess?: () => void;
}

export class ModalSubmitGuard {
  private saving = false;

  async run(options: GuardedSubmitOptions): Promise<void> {
    if (this.saving) {
      return;
    }
    this.saving = true;
    options.button?.setDisabled(true);

    try {
      await options.action();
      if (options.successNotice) {
        new Notice(options.successNotice);
      }
      options.onSuccess?.();
    } catch (error) {
      options.logger.error(options.event, {
        message: error instanceof Error ? error.message : String(error)
      });
      new Notice(options.failureNotice);
    } finally {
      this.saving = false;
      options.button?.setDisabled(false);
    }
  }
}
