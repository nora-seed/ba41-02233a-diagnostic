import { useState, type CSSProperties } from "react";
import { measurements } from "../data/measurements";
import { phases } from "../data/steps";
import { isStepReady } from "../lib/flow";
import type { Progress, Step } from "../types";
import { MeasurementInput } from "./MeasurementInput";

interface StepCardProps {
  step: Step;
  progress: Progress;
  onMeasurement: (id: string, value: number | undefined) => void;
  onPass: () => void;
  onFail: () => void;
  onSkip: () => void;
  onAnswer: (value: string) => void;
}

const KIND_LABELS: Record<Step["kind"], string> = {
  measure: "Ölçüm",
  observe: "Gözlem",
  action: "İşlem",
  choice: "Karar",
};

const STATUS_LABELS: Record<string, string> = {
  passed: "Geçildi",
  failed: "Takıldı",
  skipped: "Atlandı",
  pending: "Bekliyor",
};

export function StepCard({
  step,
  progress,
  onMeasurement,
  onPass,
  onFail,
  onSkip,
  onAnswer,
}: StepCardProps) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [selected, setSelected] = useState(progress.answers[step.id] ?? "");

  const phase = phases.find((item) => item.id === step.phase);
  const checklistDone =
    !step.checklist || step.checklist.every((_, index) => checked[index]);
  const choiceReady = step.kind !== "choice" || Boolean(selected);
  const ready =
    (step.kind === "choice" || isStepReady(step, progress)) &&
    checklistDone &&
    choiceReady;
  const status = progress.statuses[step.id] ?? "pending";
  const isBranch = Boolean(step.branch);

  const primaryLabel = isBranch
    ? "Dalı tamamladım, ana akışa dön"
    : step.kind === "choice"
      ? "Seçimi kaydet ve devam et"
      : step.kind === "measure"
        ? "Testi geçtim ✓"
        : "Tamamlandı, devam et";

  const failLabel = isBranch
    ? "Bu dalda tıkandım, devam et"
    : step.kind === "measure"
      ? "Testi geçemedim"
      : "Bu adımda takıldım";

  const showFail = isBranch || Boolean(step.onFail);
  const showSkip = Boolean(step.skippable) && !isBranch;

  return (
    <article
      className={`step-card ${isBranch ? "step-card--branch" : ""}`}
      style={{ "--phase-color": phase?.color ?? "#38bdf8" } as CSSProperties}
    >
      <div className="step-card__top">
        <span className="step-card__phase">
          {phase?.title ?? "Adım"}
          {isBranch ? " · Yan dal" : ""}
        </span>
        <span className="step-card__kind">{KIND_LABELS[step.kind]}</span>
        {status !== "pending" ? (
          <span className={`step-card__status step-card__status--${status}`}>
            {STATUS_LABELS[status]}
          </span>
        ) : null}
      </div>

      <h2 className="step-card__title">{step.title}</h2>
      <p className="step-card__summary">{step.summary}</p>

      {step.analogy ? (
        <div className="callout callout--analogy">
          <span className="callout__icon" aria-hidden="true">
            💡
          </span>
          <div>
            <strong>Benzetme</strong>
            <p>{step.analogy}</p>
          </div>
        </div>
      ) : null}

      <div className="step-card__facts">
        <section>
          <h3>Neden yapıyoruz?</h3>
          <p>{step.why}</p>
        </section>
        <section>
          <h3>Nerede?</h3>
          <p>{step.where}</p>
        </section>
        <section>
          <h3>Nasıl?</h3>
          <p>{step.how}</p>
        </section>
        <section>
          <h3>Beklenen sonuç</h3>
          <p className="step-card__expected">{step.expected}</p>
        </section>
      </div>

      {step.safety ? (
        <div className="callout callout--safety">
          <span className="callout__icon" aria-hidden="true">
            ⚠️
          </span>
          <div>
            <strong>Güvenlik</strong>
            <p>{step.safety}</p>
          </div>
        </div>
      ) : null}

      {step.measurementIds?.length ? (
        <section className="step-card__section" aria-label="Ölçümler">
          <div className="step-card__section-head">
            <h3>Ölçümleri gir</h3>
            <span className="step-card__section-note">
              Değerler normal aralıktaysa testi geçebilirsin.
            </span>
          </div>
          <div className="measurement-list">
            {step.measurementIds.map((id) => (
              <MeasurementInput
                key={id}
                spec={measurements[id]}
                value={progress.measurements[id]}
                onChange={(value) => onMeasurement(id, value)}
              />
            ))}
          </div>
          {!ready && step.kind === "measure" ? (
            <p className="step-card__gate">
              Testi geçmek için tüm ölçümlerin normal aralıkta olması gerekir.
              Aralık dışı bir değer varsa “{failLabel}” ile arıza dalına geç.
            </p>
          ) : null}
        </section>
      ) : null}

      {step.choices?.length ? (
        <section className="step-card__section" aria-label="Seçenekler">
          <h3>Durumunu seç</h3>
          <div className="choice-list">
            {step.choices.map((choice) => (
              <label
                key={choice.value}
                className={`choice choice--${choice.tone ?? "neutral"} ${
                  selected === choice.value ? "choice--selected" : ""
                }`}
              >
                <input
                  type="radio"
                  name={`choice-${step.id}`}
                  value={choice.value}
                  checked={selected === choice.value}
                  onChange={() => setSelected(choice.value)}
                />
                <span>{choice.label}</span>
              </label>
            ))}
          </div>
          {!selected ? (
            <p className="step-card__gate">
              Devam etmek için bir seçenek işaretle.
            </p>
          ) : null}
        </section>
      ) : null}

      {step.checklist?.length ? (
        <section className="step-card__section" aria-label="Kontrol listesi">
          <h3>Kontrol listesi</h3>
          <div className="checklist">
            {step.checklist.map((item, index) => (
              <label key={item} className="checklist__item">
                <input
                  type="checkbox"
                  checked={Boolean(checked[index])}
                  onChange={(event) =>
                    setChecked((current) => ({
                      ...current,
                      [index]: event.target.checked,
                    }))
                  }
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
          {!checklistDone ? (
            <p className="step-card__gate">
              Devam etmek için listedeki tüm maddeleri işaretle.
            </p>
          ) : null}
        </section>
      ) : null}

      {progress.expertMode && step.expert ? (
        <details className="expert-note">
          <summary>Uzman notu</summary>
          <p>{step.expert}</p>
        </details>
      ) : null}

      {isBranch ? (
        <div className="callout callout--branch">
          <span className="callout__icon" aria-hidden="true">
            ↩️
          </span>
          <div>
            <strong>Yan dal</strong>
            <p>
              Bu adım ana akıştan ayrılan bir onarım/inceleme dalıdır. Testi
              tamamlayınca{" "}
              {step.retryStepId
                ? "ilgili ölçüm adımına dönüp tekrar denersin."
                : "ana akışa dönersin."}
            </p>
          </div>
        </div>
      ) : null}

      <footer className="step-card__actions">
        <button
          type="button"
          className="btn btn--primary"
          disabled={!ready}
          onClick={() => {
            if (step.kind === "choice") {
              onAnswer(selected);
            } else {
              onPass();
            }
          }}
        >
          {primaryLabel}
        </button>

        {showFail ? (
          <button type="button" className="btn btn--danger" onClick={onFail}>
            {failLabel}
          </button>
        ) : null}

        {showSkip ? (
          <button type="button" className="btn btn--ghost" onClick={onSkip}>
            Bu adımı atla
          </button>
        ) : null}
      </footer>

      {!ready && step.kind === "measure" ? (
        <p className="step-card__pass-hint">
          “{primaryLabel}” düğmesi, ölçümler normal aralığa girince açılır.
        </p>
      ) : null}
    </article>
  );
}
