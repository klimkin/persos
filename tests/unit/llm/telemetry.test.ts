import { describe, expect, it } from "vitest";
import {
  approximatePayloadSize,
  clearLlmCallLog,
  recordLlmCall,
  recentLlmCallLog,
  trimLlmCallLog
} from "../../../src/llm";
import { buildCallRecord } from "../../support/llm-fixtures";

describe("LLM telemetry", () => {
  it("records metadata-only call outcomes and approximate sizes", () => {
    const records = recordLlmCall([], {
      feature: "signal-extraction",
      model: "z-ai/glm-5.1",
      startedAt: "2026-04-20T08:00:00.000Z",
      finishedAt: "2026-04-20T08:00:02.000Z",
      approxRequestChars: approximatePayloadSize({ sanitized: true }),
      approxResponseChars: 42,
      outcome: { ok: false, kind: "network", message: "offline" }
    });

    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      feature: "signal-extraction",
      durationMs: 2000,
      approxResponseChars: 42,
      outcome: { ok: false, kind: "network" }
    });
    expect(JSON.stringify(records)).not.toContain("prompt");
    expect(JSON.stringify(records)).not.toContain("response");
    expect(JSON.stringify(records)).not.toContain("sk-or");
  });

  it("trims retained records to 50 and displays the 10 most recent first", () => {
    const records = Array.from({ length: 55 }, (_item, index) => buildCallRecord(index));

    expect(trimLlmCallLog(records)).toHaveLength(50);
    expect(trimLlmCallLog(records)[0].id).toBe("record-5");
    expect(recentLlmCallLog(records)).toHaveLength(10);
    expect(recentLlmCallLog(records)[0].id).toBe("record-54");
  });

  it("clears retained activity", () => {
    expect(clearLlmCallLog()).toEqual([]);
  });
});
