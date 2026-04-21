import type { LogFields, PersosLogger } from "../../src/plugin/logger";

export interface RecordedLogEvent {
  level: "info" | "warn" | "error";
  event: string;
  fields?: LogFields;
}

export class RecordingLogger implements PersosLogger {
  readonly events: RecordedLogEvent[] = [];

  info(event: string, fields?: LogFields): void {
    this.events.push({ level: "info", event, fields });
  }

  warn(event: string, fields?: LogFields): void {
    this.events.push({ level: "warn", event, fields });
  }

  error(event: string, fields?: LogFields): void {
    this.events.push({ level: "error", event, fields });
  }
}
