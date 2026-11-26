import { describe, expect, it } from "vitest";
import { createProgress } from "./flow";
import {
  clearProgress,
  loadProgress,
  saveProgress,
  STORAGE_KEY,
  withMeasurement,
  type ProgressStorage,
} from "./storage";

class MemoryStorage implements ProgressStorage {
  private data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }
}

describe("storage", () => {
  it("returns null when nothing is stored", () => {
    expect(loadProgress(new MemoryStorage())).toBeNull();
  });

  it("round-trips a progress record", () => {
    const storage = new MemoryStorage();
    const progress = createProgress(new Date("2026-02-02T10:00:00Z"));
    progress.measurements.adapterV = 19;
    progress.answers["p0-board"] = "dGPU";
    progress.variant = "dGPU";
    progress.statuses["p0-safety"] = "passed";

    expect(saveProgress(progress, storage)).toBe(true);
    const loaded = loadProgress(storage);
    expect(loaded).toEqual(progress);
  });

  it("ignores corrupt JSON", () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, "{not-json");
    expect(loadProgress(storage)).toBeNull();
  });

  it("rejects an unknown version", () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 2 }));
    expect(loadProgress(storage)).toBeNull();
  });

  it("repairs unknown steps and invalid values", () => {
    const storage = new MemoryStorage();
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        currentStepId: "not-a-step",
        statuses: { "p0-safety": "passed", "bad-step": "passed" },
        measurements: { adapterV: 19, bad: "nope" },
        answers: { "p0-board": "UMA", bad: 7 },
        variant: "weird",
        expertMode: "yes",
        startedAt: "not-a-date",
        updatedAt: "not-a-date",
      }),
    );

    const loaded = loadProgress(storage);
    expect(loaded).not.toBeNull();
    expect(loaded?.currentStepId).toBe("p0-safety");
    expect(loaded?.statuses).toEqual({ "p0-safety": "passed" });
    expect(loaded?.measurements).toEqual({ adapterV: 19 });
    expect(loaded?.answers).toEqual({ "p0-board": "UMA" });
    expect(loaded?.variant).toBe("unknown");
    expect(loaded?.expertMode).toBe(false);
    expect(loaded?.startedAt).not.toBe("not-a-date");
  });

  it("clears stored progress", () => {
    const storage = new MemoryStorage();
    const progress = createProgress();
    saveProgress(progress, storage);
    expect(clearProgress(storage)).toBe(true);
    expect(loadProgress(storage)).toBeNull();
  });

  it("adds, replaces and removes a measurement", () => {
    const progress = createProgress();
    const added = withMeasurement(progress, "adapterV", 19);
    expect(added.measurements.adapterV).toBe(19);

    const replaced = withMeasurement(added, "adapterV", 18.9);
    expect(replaced.measurements.adapterV).toBe(18.9);

    const removed = withMeasurement(replaced, "adapterV", undefined);
    expect(removed.measurements.adapterV).toBeUndefined();
    expect(progress.measurements.adapterV).toBeUndefined();
  });

  it("does not throw when storage is unavailable", () => {
    expect(loadProgress(null)).toBeNull();
    expect(saveProgress(createProgress(), null)).toBe(false);
    expect(clearProgress(null)).toBe(false);
  });
});
