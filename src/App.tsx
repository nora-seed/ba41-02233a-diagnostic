import { useEffect, useState } from "react";
import { BoardMap } from "./components/BoardMap";
import { DiagnosisPreview, DiagnosisView } from "./components/DiagnosisView";
import { Glossary } from "./components/Glossary";
import { Intro } from "./components/Intro";
import { PhaseRail } from "./components/PhaseRail";
import { ProgressRing } from "./components/ProgressRing";
import { StepCard } from "./components/StepCard";
import { mainSteps, stepById } from "./data/steps";
import {
  answerStep,
  createProgress,
  currentStep,
  failStep,
  goToStep,
  passStep,
  progressStats,
  RESULT_STEP_ID,
  skipStep,
  stepNumber,
} from "./lib/flow";
import { clearProgress, loadProgress, saveProgress, withMeasurement } from "./lib/storage";
import type { Progress } from "./types";

type Screen = "intro" | "workspace";
type Tab = "steps" | "diagnosis";

export default function App() {
  const [savedProgress] = useState<Progress | null>(() => loadProgress());
  const [progress, setProgress] = useState<Progress>(
    () => savedProgress ?? createProgress(),
  );
  const [hasSaved, setHasSaved] = useState(() => Boolean(savedProgress));
  const [screen, setScreen] = useState<Screen>(() =>
    savedProgress ? "workspace" : "intro",
  );
  const [tab, setTab] = useState<Tab>(() =>
    savedProgress?.currentStepId === RESULT_STEP_ID ? "diagnosis" : "steps",
  );
  const [lastStepId, setLastStepId] = useState(() => {
    const id = savedProgress?.currentStepId;
    return id && id !== RESULT_STEP_ID ? id : "p0-safety";
  });
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    if (!hasSaved) return;
    setStorageError(!saveProgress(progress));
  }, [progress, hasSaved]);

  useEffect(() => {
    if (progress.currentStepId !== RESULT_STEP_ID) {
      setLastStepId(progress.currentStepId);
    }
  }, [progress.currentStepId]);

  const stats = progressStats(progress);
  const step = currentStep(progress);

  const updateCurrent = (updater: (p: Progress, s: NonNullable<typeof step>) => Progress) => {
    setProgress((current) => {
      const active = currentStep(current);
      return active ? updater(current, active) : current;
    });
  };

  const start = () => {
    setHasSaved(true);
    setScreen("workspace");
    setTab(progress.currentStepId === RESULT_STEP_ID ? "diagnosis" : "steps");
    setProgress((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
    }));
  };

  const restart = () => {
    const confirmed =
      typeof window === "undefined" ||
      window.confirm("Tüm ilerleme, ölçümler ve yanıtlar silinsin mi?");
    if (!confirmed) return;
    clearProgress();
    setProgress(createProgress());
    setHasSaved(false);
    setScreen("intro");
    setTab("steps");
    setLastStepId("p0-safety");
  };

  const showResult = () => setTab("diagnosis");

  const backToSteps = () => {
    if (progress.currentStepId === RESULT_STEP_ID) {
      setProgress((current) => goToStep(current, lastStepId));
    }
    setTab("steps");
  };

  const jumpTo = (stepId: string) => {
    setProgress((current) => goToStep(current, stepId));
    setTab("steps");
  };

  return (
    <div className="app">
      <header className="topbar">
        <button
          type="button"
          className="brand"
          onClick={() => {
            if (screen === "workspace") backToSteps();
          }}
          aria-label="Kart Doktoru ana sayfa"
        >
          <span className="brand__mark" aria-hidden="true">
            <span />
          </span>
          <span className="brand__text">
            <strong>Kart Doktoru</strong>
            <small>BA41-02243A · NP270E5E</small>
          </span>
        </button>

        {screen === "workspace" ? (
          <nav className="topbar__nav" aria-label="Ana menü">
            <button
              type="button"
              className={`topbar__tab ${tab === "steps" ? "is-active" : ""}`}
              onClick={backToSteps}
            >
              Adımlar
            </button>
            <button
              type="button"
              className={`topbar__tab ${tab === "diagnosis" ? "is-active" : ""}`}
              onClick={showResult}
            >
              Teşhis
              {stats.failed > 0 ? (
                <span className="topbar__dot" aria-label="Takılan adım var" />
              ) : null}
            </button>
          </nav>
        ) : null}

        <div className="topbar__actions">
          {screen === "workspace" ? (
            <>
              <label className="switch" title="Uzman notlarını göster">
                <input
                  type="checkbox"
                  checked={progress.expertMode}
                  onChange={(event) =>
                    setProgress((current) => ({
                      ...current,
                      expertMode: event.target.checked,
                      updatedAt: new Date().toISOString(),
                    }))
                  }
                />
                <span className="switch__track" aria-hidden="true" />
                <span className="switch__label">Uzman</span>
              </label>
              <ProgressRing percent={stats.percent} size={42} stroke={5} />
            </>
          ) : null}
          <button
            type="button"
            className="btn btn--small btn--ghost"
            onClick={() => setGlossaryOpen(true)}
          >
            Sözlük
          </button>
          {screen === "workspace" ? (
            <button
              type="button"
              className="icon-btn"
              onClick={restart}
              title="Baştan başla"
              aria-label="Baştan başla"
            >
              ↺
            </button>
          ) : null}
        </div>
      </header>

      {storageError ? (
        <div className="banner banner--warning" role="status">
          İlerleme tarayıcıya kaydedilemiyor. Gizli mod veya depolama kısıtlaması
          olabilir; sayfayı kapatmadan önce raporu kopyala.
        </div>
      ) : null}

      {screen === "intro" ? (
        <main className="app__main">
          <Intro
            hasSaved={hasSaved}
            onStart={start}
            onGlossary={() => setGlossaryOpen(true)}
            onReset={restart}
          />
        </main>
      ) : (
        <main className="workspace">
          <PhaseRail
            progress={progress}
            onJump={jumpTo}
            onShowResult={showResult}
          />

          <div className="workspace__main">
            {tab === "diagnosis" ? (
              <DiagnosisView
                progress={progress}
                onBack={backToSteps}
                onRestart={restart}
              />
            ) : step ? (
              <>
                <div className="workspace__crumb">
                  <span>
                    Adım {stepNumber(step.id)} / {mainSteps.length}
                  </span>
                  <span className="workspace__crumb-sep">·</span>
                  <span>{step.branch ? "Yan dal" : "Ana akış"}</span>
                  {step.skippable ? (
                    <span className="workspace__crumb-note">
                      Gerekirse atlanabilir
                    </span>
                  ) : null}
                </div>

                <div className="step-layout">
                  <StepCard
                    key={step.id}
                    step={step}
                    progress={progress}
                    onMeasurement={(id, value) =>
                      setProgress((current) =>
                        withMeasurement(current, id, value),
                      )
                    }
                    onPass={() =>
                      updateCurrent((current, active) =>
                        passStep(current, active),
                      )
                    }
                    onFail={() =>
                      updateCurrent((current, active) =>
                        failStep(current, active),
                      )
                    }
                    onSkip={() =>
                      updateCurrent((current, active) =>
                        skipStep(current, active),
                      )
                    }
                    onAnswer={(value) =>
                      updateCurrent((current, active) =>
                        answerStep(current, active, value),
                      )
                    }
                  />

                  <div className="step-layout__side">
                    <BoardMap step={step} />
                    <DiagnosisPreview
                      progress={progress}
                      onOpen={showResult}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-state empty-state--large">
                <h2>Akış tamamlandı</h2>
                <p>Teşhis raporunu açarak olası arızaları görebilirsin.</p>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={showResult}
                >
                  Teşhis raporunu aç
                </button>
              </div>
            )}
          </div>
        </main>
      )}

      <footer className="footer">
        <span>BA41-02243A Kart Doktoru</span>
        <span>
          Eğitim amaçlı teşhis rehberi · Görseller kullanıcının kendi kartından
        </span>
        <button type="button" onClick={() => setGlossaryOpen(true)}>
          Sözlük
        </button>
      </footer>

      <Glossary open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}
