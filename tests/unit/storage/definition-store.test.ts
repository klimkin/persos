import { describe, expect, it } from "vitest";
import { DEFAULT_REGISTRY } from "../../../src/domain/definitions";
import { DefinitionStore } from "../../../src/storage/definition-store";

describe("DefinitionStore", () => {
  it("keeps metric ids stable when renaming", () => {
    const store = new DefinitionStore(DEFAULT_REGISTRY);
    store.updateMetric("sleep-quality", { displayName: "Sleep Score", hint: "Updated" });
    const metric = store.getRegistry().metrics.find((item) => item.id === "sleep-quality");
    expect(metric?.displayName).toBe("Sleep Score");
    expect(metric?.id).toBe("sleep-quality");
  });

  it("supports moving metrics within a bucket", () => {
    const store = new DefinitionStore(DEFAULT_REGISTRY);
    store.moveMetric("sleep-duration", -1);
    const metrics = store.getRegistry().metrics
      .filter((item) => item.bucketId === "recovery-bound" && !item.isComposite)
      .sort((left, right) => left.order - right.order);
    expect(metrics[0]?.id).toBe("sleep-duration");
  });
});
