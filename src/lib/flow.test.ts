import { describe, expect, it } from "vitest";
import { mainSteps, stepById } from "../data/steps";
import {
  answerStep,
  createProgress,
  currentStep,
  failStep,
  goToStep,
  isStepReady,
  passStep,
  progressStats,
  RESULT_STEP_ID,
  skipStep,
} from "./flow";

const step = (id: string) => {
  const found = stepById(id);
  if (!found) throw new Error(`Missing step ${id}`);
  return found;
};

describe("flow", () => {
  it("starts at the safety step", () => {
    const progress = createProgress(new Date("2026-01-01T00:00:00Z"));
    expect(progress.currentStepId).toBe("p0-safety");
    expect(currentStep(progress)?.id).toBe("p0-safety");
    expect(progress.version).toBe(1);
  });

  it("advances on a passed step", () => {
    const progress = createProgress();
    const next = passStep(progress, step("p0-safety"));
    expect(next.statuses["p0-safety"]).toBe("passed");
    expect(next.currentStepId).toBe("p0-board");
  });

  it("follows the failure branch and returns to the retry step", () => {
    const progress = createProgress();
    const failed = failStep(progress, step("p0-visual"));
    expect(failed.statuses["p0-visual"]).toBe("failed");
    expect(failed.currentStepId).toBe("b-visual");

    const repaired = passStep(failed, step("b-visual"));
    expect(repaired.statuses["b-visual"]).toBe("passed");
    expect(repaired.currentStepId).toBe("p0-visual");
  });

  it("stores the board variant when the user answers", () => {
    const progress = createProgress();
    const answered = answerStep(progress, step("p0-board"), "dGPU");
    expect(answered.variant).toBe("dGPU");
    expect(answered.answers["p0-board"]).toBe("dGPU");
    expect(answered.currentStepId).toBe("p0-visual");
  });

  it("automatically skips the GPU step on a UMA board", () => {
    const progress = { ...createProgress(), variant: "UMA" as const };
    const moved = goToStep(progress, "p3-gpu");
    expect(moved.statuses["p3-gpu"]).toBe("skipped");
    expect(moved.currentStepId).toBe("p4-bios");
  });

  it("routes trigger answers to the protection branch", () => {
    const progress = createProgress();
    const answered = answerStep(progress, step("p3-trigger"), "cycles");
    expect(answered.answers["p3-trigger"]).toBe("cycles");
    expect(answered.currentStepId).toBe("b-protection");
  });

  it("routes a working external display to the panel path", () => {
    const progress = createProgress();
    const answered = answerStep(progress, step("p4-external"), "yes");
    expect(answered.currentStepId).toBe("p5-panel");
  });

  it("routes an untested RAM module to the RAM branch", () => {
    const progress = createProgress();
    const answered = answerStep(progress, step("p4-ram"), "not-done");
    expect(answered.currentStepId).toBe("b-ram");
  });

  it("marks a skipped step without claiming it passed", () => {
    const progress = createProgress();
    const skipped = skipStep(progress, step("p2-rsmrst"));
    expect(skipped.statuses["p2-rsmrst"]).toBe("skipped");
    expect(skipped.currentStepId).toBe("p2-cmos");
  });

  it("only enables a measurement step when all values are in range", () => {
    const progress = createProgress();
    const adapter = step("p1-adapter");
    expect(isStepReady(adapter, progress)).toBe(false);

    const good = {
      ...progress,
      measurements: { ...progress.measurements, adapterV: 19 },
    };
    expect(isStepReady(adapter, good)).toBe(true);

    const bad = {
      ...progress,
      measurements: { ...progress.measurements, adapterV: 17 },
    };
    expect(isStepReady(adapter, bad)).toBe(false);

    const aux = step("p3-cpu-aux");
    const partial = {
      ...progress,
      measurements: {
        ...progress.measurements,
        vccsa: 0.9,
        vccio: 1.05,
      },
    };
    expect(isStepReady(aux, partial)).toBe(false);
    const complete = {
      ...partial,
      measurements: { ...partial.measurements, vccpll: 1.5 },
    };
    expect(isStepReady(aux, complete)).toBe(true);
  });

  it("requires a choice answer before a choice step is ready", () => {
    const progress = createProgress();
    const external = step("p4-external");
    expect(isStepReady(external, progress)).toBe(false);
    expect(
      isStepReady(external, {
        ...progress,
        answers: { ...progress.answers, "p4-external": "no" },
      }),
    ).toBe(true);
  });

  it("reaches the result step when the flow ends", () => {
    const progress = createProgress();
    const finished = passStep(progress, step("p4-post-fail"));
    expect(finished.currentStepId).toBe(RESULT_STEP_ID);
    expect(finished.completedAt).toBeTruthy();
  });

  it("calculates progress and removes UMA-only steps from the total", () => {
    const progress = createProgress();
    const passed = passStep(progress, step("p0-safety"));
    const stats = progressStats(passed);
    expect(stats.total).toBe(mainSteps.length);
    expect(stats.passed).toBe(1);
    expect(stats.percent).toBeGreaterThan(0);

    const uma = progressStats({ ...passed, variant: "UMA" });
    expect(uma.total).toBe(mainSteps.length - 1);
  });

  it("does not mutate the previous progress object", () => {
    const progress = createProgress();
    const next = passStep(progress, step("p0-safety"));
    expect(progress.statuses["p0-safety"]).toBeUndefined();
    expect(next).not.toBe(progress);
  });
});
