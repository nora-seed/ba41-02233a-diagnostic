import { evaluateMeasurement } from "../data/measurements";
import { firstStepId, mainSteps, stepById, steps } from "../data/steps";
import type { PhaseId, Progress, Step, StepStatus, Variant } from "../types";

export const RESULT_STEP_ID = "result";

export function createProgress(now: Date = new Date()): Progress {
  const iso = now.toISOString();
  return {
    version: 1,
    currentStepId: firstStepId,
    statuses: {},
    measurements: {},
    answers: {},
    variant: "unknown",
    expertMode: false,
    startedAt: iso,
    updatedAt: iso,
  };
}

function touch(progress: Progress, now: Date): Progress {
  return { ...progress, updatedAt: now.toISOString() };
}

function withStatus(
  progress: Progress,
  stepId: string,
  status: StepStatus,
): Progress {
  return {
    ...progress,
    statuses: { ...progress.statuses, [stepId]: status },
  };
}

/**
 * Moves to a step and automatically skips steps that do not apply to the
 * selected board variant (for example the discrete GPU rail on a UMA board).
 */
function moveTo(progress: Progress, targetId: string, now: Date): Progress {
  let next = progress;
  let id = targetId;
  const seen = new Set<string>();

  while (id !== RESULT_STEP_ID && !seen.has(id)) {
    seen.add(id);
    const step = stepById(id);
    if (!step) {
      id = RESULT_STEP_ID;
      break;
    }
    if (step.skipIfUMA && next.variant === "UMA") {
      next = withStatus(next, id, "skipped");
      id = step.next;
      continue;
    }
    break;
  }

  return touch(
    {
      ...next,
      currentStepId: id,
      completedAt:
        id === RESULT_STEP_ID
          ? (next.completedAt ?? now.toISOString())
          : undefined,
    },
    now,
  );
}

export function goToStep(
  progress: Progress,
  stepId: string,
  now: Date = new Date(),
): Progress {
  return moveTo(progress, stepId, now);
}

/** User approved the step (test passed / action completed). */
export function passStep(
  progress: Progress,
  step: Step,
  now: Date = new Date(),
): Progress {
  const target = step.branch
    ? (step.retryStepId ?? step.next)
    : step.next;
  return moveTo(withStatus(progress, step.id, "passed"), target, now);
}

/** User could not pass the test; follow the failure branch when available. */
export function failStep(
  progress: Progress,
  step: Step,
  now: Date = new Date(),
): Progress {
  const target = step.branch ? step.next : (step.onFail ?? step.id);
  return moveTo(withStatus(progress, step.id, "failed"), target, now);
}

/** Records a multiple-choice answer and follows its configured target. */
export function answerStep(
  progress: Progress,
  step: Step,
  value: string,
  now: Date = new Date(),
): Progress {
  const answers = { ...progress.answers, [step.id]: value };
  let variant: Variant = progress.variant;

  if (step.id === "p0-board") {
    if (value === "dGPU" || value === "UMA" || value === "unknown") {
      variant = value;
    }
  }

  const target = step.choiceNext?.[value] ?? step.next;
  return moveTo(
    withStatus({ ...progress, answers, variant }, step.id, "passed"),
    target,
    now,
  );
}

/** Marks a step as skipped without claiming it passed. */
export function skipStep(
  progress: Progress,
  step: Step,
  now: Date = new Date(),
): Progress {
  return moveTo(withStatus(progress, step.id, "skipped"), step.next, now);
}

export function isAutoSkipped(step: Step, variant: Variant): boolean {
  return Boolean(step.skipIfUMA && variant === "UMA");
}

/** True when all required numeric measurements are present and in range. */
export function isStepReady(step: Step, progress: Progress): boolean {
  if (step.kind === "measure") {
    if (!step.measurementIds?.length) return true;
    return step.measurementIds.every((id) => {
      const value = progress.measurements[id];
      if (typeof value !== "number" || !Number.isFinite(value)) return false;
      return evaluateMeasurement(id, value)?.ok === true;
    });
  }

  if (step.kind === "choice") {
    return Boolean(progress.answers[step.id]);
  }

  return true;
}

export interface ProgressStats {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  pending: number;
  percent: number;
}

export function progressStats(progress: Progress): ProgressStats {
  const counted = mainSteps.filter(
    (step) => !isAutoSkipped(step, progress.variant),
  );

  let passed = 0;
  let failed = 0;
  let skipped = 0;

  for (const step of counted) {
    const status = progress.statuses[step.id];
    if (status === "passed") passed += 1;
    else if (status === "failed") failed += 1;
    else if (status === "skipped") skipped += 1;
  }

  const done = passed + failed + skipped;
  const total = counted.length;

  return {
    total,
    passed,
    failed,
    skipped,
    pending: Math.max(0, total - done),
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

export interface PhaseProgress {
  id: PhaseId;
  total: number;
  done: number;
  percent: number;
}

export function phaseProgress(progress: Progress): Record<PhaseId, PhaseProgress> {
  const result = {} as Record<PhaseId, PhaseProgress>;

  for (const step of mainSteps) {
    const phase = result[step.phase] ?? {
      id: step.phase,
      total: 0,
      done: 0,
      percent: 0,
    };
    phase.total += 1;
    const status = progress.statuses[step.id];
    if (status === "passed" || status === "skipped") phase.done += 1;
    result[step.phase] = phase;
  }

  for (const phase of Object.values(result)) {
    phase.percent =
      phase.total === 0 ? 0 : Math.round((phase.done / phase.total) * 100);
  }

  return result;
}

export function currentStep(progress: Progress): Step | undefined {
  return stepById(progress.currentStepId);
}

export function stepNumber(stepId: string): number {
  const index = mainSteps.findIndex((step) => step.id === stepId);
  return index < 0 ? 0 : index + 1;
}

export function canVisit(progress: Progress, stepId: string): boolean {
  if (stepId === RESULT_STEP_ID) return true;
  if (progress.currentStepId === stepId) return true;
  return progress.statuses[stepId] !== undefined;
}

export function isBranchStep(stepId: string): boolean {
  return Boolean(stepById(stepId)?.branch);
}

export function allStepIds(): string[] {
  return steps.map((step) => step.id);
}
