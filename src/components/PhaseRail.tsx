import { mainSteps, phases } from "../data/steps";
import {
  canVisit,
  phaseProgress,
  progressStats,
  stepNumber,
} from "../lib/flow";
import type { Progress, StepStatus } from "../types";
import { ProgressRing } from "./ProgressRing";

interface PhaseRailProps {
  progress: Progress;
  onJump: (stepId: string) => void;
  onShowResult: () => void;
}

const STATUS_ICONS: Record<StepStatus, string> = {
  pending: "•",
  passed: "✓",
  failed: "!",
  skipped: "–",
};

export function PhaseRail({ progress, onJump, onShowResult }: PhaseRailProps) {
  const stats = progressStats(progress);
  const perPhase = phaseProgress(progress);

  return (
    <aside className="phase-rail" aria-label="Adım listesi">
      <div className="phase-rail__head">
        <div>
          <h2>Yol haritası</h2>
          <p>
            {stats.passed + stats.skipped} / {stats.total} adım tamamlandı
          </p>
        </div>
        <ProgressRing percent={stats.percent} size={58} stroke={6} />
      </div>

      <div className="phase-rail__stats">
        <span>
          <strong>{stats.passed}</strong> geçildi
        </span>
        <span>
          <strong>{stats.failed}</strong> takıldı
        </span>
        <span>
          <strong>{stats.skipped}</strong> atlandı
        </span>
      </div>

      <nav className="phase-rail__phases">
        {phases.map((phase) => {
          const phaseSteps = mainSteps.filter((step) => step.phase === phase.id);
          const phaseStat = perPhase[phase.id];
          return (
            <section key={phase.id} className="phase-rail__phase">
              <div className="phase-rail__phase-head">
                <span
                  className="phase-rail__phase-dot"
                  style={{ background: phase.color }}
                />
                <div>
                  <h3>{phase.title}</h3>
                  <p>{phase.subtitle}</p>
                </div>
                <span className="phase-rail__phase-count">
                  {phaseStat.done}/{phaseStat.total}
                </span>
              </div>

              <ol className="phase-rail__steps">
                {phaseSteps.map((step) => {
                  const status = progress.statuses[step.id] ?? "pending";
                  const isCurrent = progress.currentStepId === step.id;
                  const allowed = canVisit(progress, step.id) || isCurrent;
                  return (
                    <li key={step.id}>
                      <button
                        type="button"
                        className={`phase-rail__step phase-rail__step--${status} ${
                          isCurrent ? "is-current" : ""
                        }`}
                        disabled={!allowed}
                        onClick={() => onJump(step.id)}
                        title={
                          allowed
                            ? step.title
                            : "Bu adıma gelmek için önceki adımları tamamla"
                        }
                      >
                        <span className="phase-rail__step-icon" aria-hidden="true">
                          {STATUS_ICONS[status]}
                        </span>
                        <span className="phase-rail__step-text">
                          <span className="phase-rail__step-title">
                            {step.title}
                          </span>
                          <span className="phase-rail__step-meta">
                            Adım {stepNumber(step.id)}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </nav>

      <button
        type="button"
        className="btn btn--ghost phase-rail__result"
        onClick={onShowResult}
      >
        Teşhis raporunu aç
      </button>
    </aside>
  );
}
