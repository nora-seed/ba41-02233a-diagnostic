import { firstStepId, stepById } from "../data/steps";
import type { Progress, StepStatus, Variant } from "../types";
import { createProgress, RESULT_STEP_ID } from "./flow";

export const STORAGE_KEY = "ba41-02233a-progress-v1";

export interface ProgressStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStorage(): ProgressStorage | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
    if (typeof localStorage !== "undefined" && localStorage) {
      return localStorage;
    }
    return null;
  } catch {
    return null;
  }
}

const STATUSES: StepStatus[] = ["pending", "passed", "failed", "skipped"];
const VARIANTS: Variant[] = ["dGPU", "UMA", "unknown"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanStatuses(value: unknown): Record<string, StepStatus> {
  if (!isRecord(value)) return {};
  const result: Record<string, StepStatus> = {};
  for (const [id, status] of Object.entries(value)) {
    if (
      stepById(id) &&
      typeof status === "string" &&
      STATUSES.includes(status as StepStatus)
    ) {
      result[id] = status as StepStatus;
    }
  }
  return result;
}

function cleanMeasurements(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const result: Record<string, number> = {};
  for (const [id, raw] of Object.entries(value)) {
    if (typeof raw === "number" && Number.isFinite(raw)) {
      result[id] = raw;
    }
  }
  return result;
}

function cleanAnswers(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  const result: Record<string, string> = {};
  for (const [id, raw] of Object.entries(value)) {
    if (typeof raw === "string") result[id] = raw;
  }
  return result;
}

function cleanVariant(value: unknown): Variant {
  return typeof value === "string" && VARIANTS.includes(value as Variant)
    ? (value as Variant)
    : "unknown";
}

function cleanStepId(value: unknown): string {
  if (value === RESULT_STEP_ID) return RESULT_STEP_ID;
  if (typeof value === "string" && stepById(value)) return value;
  return firstStepId;
}

function cleanDate(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  return Number.isNaN(Date.parse(value)) ? fallback : value;
}

/**
 * Reads progress from localStorage. Corrupt or partial records are repaired
 * instead of crashing the app; unknown steps and invalid values are dropped.
 */
export function loadProgress(
  storage: ProgressStorage | null = defaultStorage(),
): Progress | null {
  if (!storage) return null;

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1) return null;

    const base = createProgress();
    const startedAt = cleanDate(parsed.startedAt, base.startedAt);
    const updatedAt = cleanDate(parsed.updatedAt, startedAt);

    const progress: Progress = {
      version: 1,
      currentStepId: cleanStepId(parsed.currentStepId),
      statuses: cleanStatuses(parsed.statuses),
      measurements: cleanMeasurements(parsed.measurements),
      answers: cleanAnswers(parsed.answers),
      variant: cleanVariant(parsed.variant),
      expertMode: parsed.expertMode === true,
      startedAt,
      updatedAt,
    };

    if (typeof parsed.completedAt === "string") {
      const completedAt = cleanDate(parsed.completedAt, "");
      if (completedAt) progress.completedAt = completedAt;
    }

    return progress;
  } catch {
    return null;
  }
}

export function saveProgress(
  progress: Progress,
  storage: ProgressStorage | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(
  storage: ProgressStorage | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/** Small helper used by the UI when only one measurement changes. */
export function withMeasurement(
  progress: Progress,
  measurementId: string,
  value: number | undefined,
  now: Date = new Date(),
): Progress {
  const measurements = { ...progress.measurements };
  if (typeof value === "number" && Number.isFinite(value)) {
    measurements[measurementId] = value;
  } else {
    delete measurements[measurementId];
  }
  return { ...progress, measurements, updatedAt: now.toISOString() };
}
