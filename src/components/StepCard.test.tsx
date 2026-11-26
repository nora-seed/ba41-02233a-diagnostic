import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { stepById } from "../data/steps";
import { createProgress } from "../lib/flow";
import { withMeasurement } from "../lib/storage";
import { StepCard } from "./StepCard";

function Harness({
  stepId,
  onPass = vi.fn(),
  onFail = vi.fn(),
  onSkip = vi.fn(),
  onAnswer = vi.fn(),
}: {
  stepId: string;
  onPass?: () => void;
  onFail?: () => void;
  onSkip?: () => void;
  onAnswer?: (value: string) => void;
}) {
  const [progress, setProgress] = useState(createProgress());
  const step = stepById(stepId);
  if (!step) throw new Error(`Missing step ${stepId}`);

  return (
    <StepCard
      step={step}
      progress={progress}
      onMeasurement={(id, value) =>
        setProgress((current) => withMeasurement(current, id, value))
      }
      onPass={onPass}
      onFail={onFail}
      onSkip={onSkip}
      onAnswer={onAnswer}
    />
  );
}

describe("StepCard", () => {
  it("keeps the pass button disabled until the measurement is in range", async () => {
    const user = userEvent.setup();
    const onPass = vi.fn();
    render(<Harness stepId="p1-adapter" onPass={onPass} />);

    const pass = screen.getByRole("button", { name: "Testi geçtim ✓" });
    expect(pass).toBeDisabled();

    await user.type(screen.getByLabelText("Adaptör çıkış voltajı"), "19");
    expect(pass).toBeEnabled();

    await user.click(pass);
    expect(onPass).toHaveBeenCalledTimes(1);
  });

  it("offers the failure branch for an out-of-range value", async () => {
    const user = userEvent.setup();
    const onFail = vi.fn();
    render(<Harness stepId="p1-adapter" onFail={onFail} />);

    await user.type(screen.getByLabelText("Adaptör çıkış voltajı"), "17");

    expect(
      screen.getByRole("button", { name: "Testi geçtim ✓" }),
    ).toBeDisabled();
    expect(screen.getByText(/beklenenden düşük/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Testi geçemedim" }));
    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it("requires a choice before continuing", async () => {
    const user = userEvent.setup();
    const onAnswer = vi.fn();
    render(<Harness stepId="p4-external" onAnswer={onAnswer} />);

    const next = screen.getByRole("button", {
      name: "Seçimi kaydet ve devam et",
    });
    expect(next).toBeDisabled();

    await user.click(
      screen.getByLabelText("Evet, harici monitörde görüntü var"),
    );
    expect(next).toBeEnabled();

    await user.click(next);
    expect(onAnswer).toHaveBeenCalledWith("yes");
  });

  it("requires every checklist item before an observation passes", async () => {
    const user = userEvent.setup();
    render(<Harness stepId="p0-safety" />);

    const pass = screen.getByRole("button", {
      name: "Tamamlandı, devam et",
    });
    expect(pass).toBeDisabled();

    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(5);
    for (const box of boxes) {
      await user.click(box);
    }

    expect(pass).toBeEnabled();
  });

  it("shows branch-specific actions", () => {
    render(<Harness stepId="b-visual" />);
    expect(
      screen.getByRole("button", {
        name: "Dalı tamamladım, ana akışa dön",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Bu dalda tıkandım, devam et",
      }),
    ).toBeInTheDocument();
  });

  it("shows the expert note only when expert mode is on", () => {
    const step = stepById("p1-adapter");
    if (!step) throw new Error("missing step");

    const { rerender } = render(
      <StepCard
        step={step}
        progress={createProgress()}
        onMeasurement={vi.fn()}
        onPass={vi.fn()}
        onFail={vi.fn()}
        onSkip={vi.fn()}
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.queryByText("Uzman notu")).not.toBeInTheDocument();

    const progress = createProgress();
    progress.expertMode = true;
    rerender(
      <StepCard
        step={step}
        progress={progress}
        onMeasurement={vi.fn()}
        onPass={vi.fn()}
        onFail={vi.fn()}
        onSkip={vi.fn()}
        onAnswer={vi.fn()}
      />,
    );
    expect(screen.getByText("Uzman notu")).toBeInTheDocument();
  });
});
