import { Notice } from "obsidian";

export type LogFields = Record<string, unknown>;

export interface PersosLogger {
  info(event: string, fields?: LogFields): void;
  warn(event: string, fields?: LogFields): void;
  error(event: string, fields?: LogFields): void;
}

function format(event: string, fields?: LogFields): [string, LogFields?] {
  return fields ? [`[PersOS] ${event}`, fields] : [`[PersOS] ${event}`];
}

export class ConsolePersosLogger implements PersosLogger {
  info(event: string, fields?: LogFields): void {
    console.info(...format(event, fields));
  }

  warn(event: string, fields?: LogFields): void {
    console.warn(...format(event, fields));
  }

  error(event: string, fields?: LogFields): void {
    console.error(...format(event, fields));
    new Notice("PersOS ran into a problem. Check the console for details.");
  }
}
