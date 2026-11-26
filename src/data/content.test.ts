import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { boardViews, markers } from "./board";
import { measurements } from "./measurements";
import { mainSteps, phases, stepById, steps } from "./steps";

const stepIds = new Set(steps.map((step) => step.id));
const markerIds = new Set(markers.map((marker) => marker.id));

function expectTarget(target: string, label: string) {
  if (target === "result") return;
  expect(stepIds.has(target), `${label} -> ${target}`).toBe(true);
}

describe("content", () => {
  it("has unique step ids", () => {
    expect(stepIds.size).toBe(steps.length);
  });

  it("has unique phase and marker ids", () => {
    expect(new Set(phases.map((phase) => phase.id)).size).toBe(phases.length);
    expect(markerIds.size).toBe(markers.length);
  });

  it("links every navigation target to a real step", () => {
    for (const step of steps) {
      expectTarget(step.next, `${step.id}.next`);
      if (step.onFail) expectTarget(step.onFail, `${step.id}.onFail`);
      if (step.retryStepId) {
        expectTarget(step.retryStepId, `${step.id}.retryStepId`);
      }
      for (const [choice, target] of Object.entries(step.choiceNext ?? {})) {
        expect(
          step.choices?.some((option) => option.value === choice),
          `${step.id} choice ${choice}`,
        ).toBe(true);
        expectTarget(target, `${step.id}.choiceNext.${choice}`);
      }
    }
  });

  it("keeps every step attached to a known phase", () => {
    const phaseIds = new Set(phases.map((phase) => phase.id));
    for (const step of steps) {
      expect(phaseIds.has(step.phase), step.id).toBe(true);
    }
  });

  it("requires measurement specs and a failure branch for measure steps", () => {
    for (const step of steps.filter((item) => item.kind === "measure")) {
      expect(step.measurementIds?.length, step.id).toBeGreaterThan(0);
      expect(step.onFail, step.id).toBeTruthy();
      for (const id of step.measurementIds ?? []) {
        expect(measurements[id], `${step.id} -> ${id}`).toBeTruthy();
      }
    }
  });

  it("requires markers to exist and belong to a real step", () => {
    for (const step of steps) {
      for (const id of step.markerIds ?? []) {
        expect(markerIds.has(id), `${step.id} -> ${id}`).toBe(true);
      }
    }
    for (const marker of markers) {
      expect(marker.stepIds.length, marker.id).toBeGreaterThan(0);
      for (const id of marker.stepIds) {
        expect(stepIds.has(id), `${marker.id} -> ${id}`).toBe(true);
      }
      expect(marker.x, marker.id).toBeGreaterThanOrEqual(0);
      expect(marker.x, marker.id).toBeLessThanOrEqual(100);
      expect(marker.y, marker.id).toBeGreaterThanOrEqual(0);
      expect(marker.y, marker.id).toBeLessThanOrEqual(100);
    }
  });

  it("gives every branch a retry target", () => {
    for (const step of steps.filter((item) => item.branch)) {
      expect(step.retryStepId, step.id).toBeTruthy();
    }
  });

  it("fills the required explanatory fields", () => {
    for (const step of steps) {
      for (const key of [
        "title",
        "summary",
        "why",
        "where",
        "how",
        "expected",
        "passText",
        "failText",
      ] as const) {
        expect(step[key].trim().length, `${step.id}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("has enough main steps and ends with a report", () => {
    expect(mainSteps.length).toBeGreaterThanOrEqual(30);
    expect(stepById("p4-post-fail")?.next).toBe("result");
    expect(stepById("p5-panel-cable")?.next).toBe("result");
  });

  it("ships the real board images referenced by the map", () => {
    for (const view of boardViews) {
      expect(view.width).toBeGreaterThan(0);
      expect(view.height).toBeGreaterThan(0);
      expect(view.image.endsWith(".webp"), view.image).toBe(true);
      const file = resolve(process.cwd(), "public", view.image);
      expect(existsSync(file), file).toBe(true);
    }
  });

  it("has unique measurement ids and labels", () => {
    const labels = Object.values(measurements).map((spec) => spec.label);
    expect(new Set(labels).size).toBe(labels.length);
    for (const [id, spec] of Object.entries(measurements)) {
      expect(spec.id).toBe(id);
    }
  });
});
