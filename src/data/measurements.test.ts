import { describe, expect, it } from "vitest";
import {
  evaluateMeasurement,
  formatValue,
  measurements,
} from "../data/measurements";

describe("measurements", () => {
  it("accepts a value inside the tolerance window", () => {
    const result = evaluateMeasurement("adapterV", 19);
    expect(result?.ok).toBe(true);
    expect(result?.severity).toBe("ok");
  });

  it("rejects a value below the minimum", () => {
    const result = evaluateMeasurement("adapterV", 17.9);
    expect(result?.ok).toBe(false);
    expect(result?.severity).toBe("bad");
    expect(result?.message).toContain("düşük");
  });

  it("rejects a value above the maximum", () => {
    const result = evaluateMeasurement("rail3v3", 3.7);
    expect(result?.ok).toBe(false);
    expect(result?.message).toContain("yüksek");
  });

  it("treats a zero diode reading as a short", () => {
    const result = evaluateMeasurement("diode19", 0);
    expect(result?.ok).toBe(false);
    expect(result?.message).toContain("düşük");
  });

  it("formats diode readings as volts", () => {
    expect(formatValue("diode19", 0.45)).toBe("0.450 V");
    expect(formatValue("rail3v3", 3.3)).toBe("3.30 V");
    expect(formatValue("standbyCurrent", 0.02)).toBe("0.020 A");
  });

  it("has sane ranges and placeholders for every spec", () => {
    for (const [id, spec] of Object.entries(measurements)) {
      expect(spec.id, id).toBe(id);
      expect(spec.label.length, id).toBeGreaterThan(2);
      expect(spec.normal.length, id).toBeGreaterThan(0);
      expect(spec.decimals, id).toBeGreaterThanOrEqual(0);
      expect(spec.decimals, id).toBeLessThanOrEqual(3);
      expect(Number.isFinite(Number(spec.placeholder.replace(",", "."))), id).toBe(
        true,
      );
      if (spec.min !== undefined && spec.max !== undefined) {
        expect(spec.min, id).toBeLessThan(spec.max);
      }
    }
  });

  it("returns null for an unknown measurement", () => {
    expect(evaluateMeasurement("does-not-exist", 1)).toBeNull();
  });
});
