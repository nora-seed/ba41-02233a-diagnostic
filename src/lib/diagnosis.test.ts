import { describe, expect, it } from "vitest";
import { createProgress } from "./flow";
import { diagnose, diagnosisSummary, topDiagnosis } from "./diagnosis";
import type { Progress } from "../types";

function measured(values: Record<string, number>): Progress {
  const progress = createProgress();
  progress.measurements = { ...progress.measurements, ...values };
  return progress;
}

describe("diagnosis", () => {
  it("asks for more data when nothing has been measured", () => {
    const diagnoses = diagnose(createProgress());
    expect(diagnoses).toHaveLength(1);
    expect(diagnoses[0].id).toBe("not-enough-data");
    expect(diagnoses[0].confidence).toBe("düşük");
  });

  it("ranks a 19V short first", () => {
    const diagnoses = diagnose(measured({ diode19: 0 }));
    expect(diagnoses[0].id).toBe("short-19v");
    expect(diagnoses[0].confidence).toBe("yüksek");
    expect(diagnoses[0].evidence[0]).toContain("0.000 V");
  });

  it("detects a low adapter voltage", () => {
    const diagnoses = diagnose(measured({ adapterV: 17 }));
    expect(diagnoses.map((item) => item.id)).toContain("adapter");
  });

  it("detects a 3.3V short", () => {
    const diagnoses = diagnose(measured({ diode3v3: 0.01 }));
    expect(diagnoses[0].id).toBe("short-3v3");
  });

  it("detects a missing 3.3V standby rail", () => {
    const diagnoses = diagnose(measured({ rail3v3: 0 }));
    expect(diagnoses.map((item) => item.id)).toContain("no-3v3");
  });

  it("interprets a pulsing current as a protection loop", () => {
    const progress = createProgress();
    progress.answers["p3-trigger"] = "cycles";
    const diagnoses = diagnose(progress);
    expect(diagnoses[0].id).toBe("protection-loop");
    expect(diagnoses[0].confidence).toBe("yüksek");
  });

  it("uses an external display answer to point at the panel", () => {
    const progress = createProgress();
    progress.answers["p4-external"] = "yes";
    const diagnoses = diagnose(progress);
    expect(diagnoses[0].id).toBe("panel-cable");
  });

  it("adds a resolved repair branch as strong evidence", () => {
    const progress = createProgress();
    progress.statuses["b-short19"] = "passed";
    const diagnoses = diagnose(progress);
    expect(diagnoses.map((item) => item.id)).toContain("resolved-b-short19");
    expect(diagnoses[0].confidence).toBe("yüksek");
  });

  it("keeps specific rail failures ahead of the generic protection loop", () => {
    const progress = measured({ diode19: 0 });
    progress.answers["p3-trigger"] = "cycles";
    const diagnoses = diagnose(progress);
    expect(diagnoses[0].id).toBe("short-19v");
    expect(diagnoses.map((item) => item.id)).toContain("protection-loop");
  });

  it("returns at most seven diagnoses", () => {
    const progress = measured({
      diode19: 0,
      diode3v3: 0,
      diode5v: 0,
      standbyCurrent: 1,
      rail3v3: 0,
      rail5v: 0,
      cmosV: 2,
      lcdVcc: 0,
      backlightV: 0,
    });
    expect(diagnose(progress).length).toBeLessThanOrEqual(7);
  });

  it("provides a short summary", () => {
    const progress = measured({ diode19: 0 });
    expect(diagnosisSummary(progress)).toContain("19V");
    expect(topDiagnosis(progress)?.id).toBe("short-19v");
  });
});
