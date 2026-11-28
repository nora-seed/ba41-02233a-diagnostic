import { useState } from "react";
import { evaluateMeasurement, formatValue, measurements } from "../data/measurements";
import { stepById } from "../data/steps";
import { diagnose } from "../lib/diagnosis";
import { progressStats } from "../lib/flow";
import type { Diagnosis, Progress } from "../types";

interface DiagnosisViewProps {
  progress: Progress;
  onBack: () => void;
  onRestart: () => void;
}

const VARIANT_LABELS: Record<Progress["variant"], string> = {
  dGPU: "Ayrı GPU var",
  UMA: "UMA / ayrı GPU yok",
  unknown: "Henüz bilinmiyor",
};

function answerLabel(stepId: string, value: string): string {
  const step = stepById(stepId);
  const choice = step?.choices?.find((item) => item.value === value);
  return choice?.label ?? value;
}

function confidenceClass(confidence: Diagnosis["confidence"]): string {
  if (confidence === "yüksek") return "high";
  if (confidence === "orta") return "medium";
  return "low";
}

function buildReport(progress: Progress, diagnoses: Diagnosis[]): string {
  const stats = progressStats(progress);
  const lines: string[] = [
    "BA41-02243A Kart Doktoru — Teşhis raporu",
    `Tarih: ${new Date(progress.updatedAt).toLocaleString("tr-TR")}`,
    "Kart: Samsung NP270E5E / BA41-02243A (Lampard N14X Rev 1.0)",
    `Varyant: ${VARIANT_LABELS[progress.variant]}`,
    `İlerleme: ${stats.percent}% (${stats.passed} geçildi, ${stats.failed} takıldı, ${stats.skipped} atlandı)`,
    "",
    "Ölçümler:",
  ];

  const measured = Object.entries(progress.measurements);
  if (measured.length === 0) {
    lines.push("- Henüz ölçüm girilmedi");
  } else {
    for (const [id, value] of measured) {
      const spec = measurements[id];
      if (!spec) continue;
      const evaluation = evaluateMeasurement(id, value);
      lines.push(
        `- ${spec.label}: ${formatValue(id, value)} (${evaluation?.ok ? "normal" : "aralık dışı"})`,
      );
    }
  }

  lines.push("", "Yanıtlar:");
  const answers = Object.entries(progress.answers);
  if (answers.length === 0) {
    lines.push("- Henüz yanıt yok");
  } else {
    for (const [stepId, value] of answers) {
      lines.push(`- ${stepById(stepId)?.title ?? stepId}: ${answerLabel(stepId, value)}`);
    }
  }

  lines.push("", "Olası arızalar:");
  diagnoses.forEach((diagnosis, index) => {
    lines.push(
      `${index + 1}. ${diagnosis.title} [${diagnosis.confidence} olasılık]`,
      `   Neden: ${diagnosis.reason}`,
      `   Öneri: ${diagnosis.action}`,
    );
  });

  lines.push(
    "",
    "Not: Bu rapor ölçüm tabanlı bir teşhis rehberidir; kesin onarım talimatı değildir.",
  );

  return lines.join("\n");
}

function DiagnosisCard({
  diagnosis,
  index,
}: {
  diagnosis: Diagnosis;
  index: number;
}) {
  const level = confidenceClass(diagnosis.confidence);
  return (
    <article className={`diagnosis diagnosis--${level}`}>
      <div className="diagnosis__rank" aria-hidden="true">
        {index + 1}
      </div>
      <div className="diagnosis__body">
        <div className="diagnosis__head">
          <h3>{diagnosis.title}</h3>
          <span className={`badge badge--${level}`}>
            {diagnosis.confidence} olasılık
          </span>
        </div>
        <p className="diagnosis__reason">{diagnosis.reason}</p>

        <div className="diagnosis__action">
          <strong>Ne yapmalı?</strong>
          <p>{diagnosis.action}</p>
        </div>

        {diagnosis.evidence.length > 0 ? (
          <ul className="diagnosis__evidence">
            {diagnosis.evidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

export function DiagnosisPreview({
  progress,
  onOpen,
}: {
  progress: Progress;
  onOpen: () => void;
}) {
  const diagnoses = diagnose(progress).slice(0, 2);

  return (
    <section className="diagnosis-preview">
      <div className="diagnosis-preview__head">
        <div>
          <h3>Şu ana kadarki olasılıklar</h3>
          <p>Ölçümler girdikçe bu liste güncellenir.</p>
        </div>
        <button type="button" className="btn btn--small" onClick={onOpen}>
          Raporu aç
        </button>
      </div>
      <div className="diagnosis-preview__list">
        {diagnoses.map((diagnosis, index) => (
          <div
            key={diagnosis.id}
            className={`diagnosis-preview__item diagnosis-preview__item--${confidenceClass(
              diagnosis.confidence,
            )}`}
          >
            <span className="diagnosis-preview__rank">{index + 1}</span>
            <div>
              <strong>{diagnosis.title}</strong>
              <p>{diagnosis.reason}</p>
            </div>
            <span className="diagnosis-preview__confidence">
              {diagnosis.confidence}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DiagnosisView({
  progress,
  onBack,
  onRestart,
}: DiagnosisViewProps) {
  const diagnoses = diagnose(progress);
  const stats = progressStats(progress);
  const [copied, setCopied] = useState(false);
  const measured = Object.entries(progress.measurements);
  const answers = Object.entries(progress.answers);

  const copyReport = async () => {
    const text = buildReport(progress, diagnoses);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="result-view">
      <header className="result-view__hero">
        <div>
          <span className="eyebrow">Teşhis raporu</span>
          <h2>
            {diagnoses[0]?.title ?? "Henüz teşhis için yeterli veri yok"}
          </h2>
          <p>
            Bu rapor, girdiğin ölçüm ve yanıtlara göre sıralanmış olasılıkları
            gösterir. Kesin onarım talimatı değildir.
          </p>
        </div>
        <div className="result-view__score">
          <strong>{stats.percent}%</strong>
          <span>tamamlandı</span>
        </div>
      </header>

      <div className="result-view__summary">
        <div>
          <span>Kart</span>
          <strong>NP270E5E · BA41-02243A</strong>
        </div>
        <div>
          <span>Varyant</span>
          <strong>{VARIANT_LABELS[progress.variant]}</strong>
        </div>
        <div>
          <span>Adımlar</span>
          <strong>
            {stats.passed} geçildi · {stats.failed} takıldı · {stats.skipped}{" "}
            atlandı
          </strong>
        </div>
        <div>
          <span>Son güncelleme</span>
          <strong>
            {new Date(progress.updatedAt).toLocaleString("tr-TR", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </strong>
        </div>
      </div>

      <section className="result-view__section">
        <div className="result-view__section-head">
          <h3>Olası arızalar</h3>
          <span>En güçlü olasılıktan başlar</span>
        </div>
        <div className="diagnosis-list">
          {diagnoses.map((diagnosis, index) => (
            <DiagnosisCard
              key={diagnosis.id}
              diagnosis={diagnosis}
              index={index}
            />
          ))}
        </div>
      </section>

      <div className="result-view__columns">
        <section className="result-view__section">
          <div className="result-view__section-head">
            <h3>Ölçüm özeti</h3>
            <span>{measured.length} değer</span>
          </div>
          {measured.length === 0 ? (
            <p className="empty-state">Henüz ölçüm girilmedi.</p>
          ) : (
            <div className="measurement-table-wrap">
              <table className="measurement-table">
                <thead>
                  <tr>
                    <th>Ölçüm</th>
                    <th>Değer</th>
                    <th>Durum</th>
                  </tr>
                </thead>
                <tbody>
                  {measured.map(([id, value]) => {
                    const spec = measurements[id];
                    if (!spec) return null;
                    const evaluation = evaluateMeasurement(id, value);
                    return (
                      <tr key={id}>
                        <td>{spec.label}</td>
                        <td>{formatValue(id, value)}</td>
                        <td>
                          <span
                            className={`badge badge--${
                              evaluation?.ok ? "high" : "low"
                            }`}
                          >
                            {evaluation?.ok ? "Normal" : "Aralık dışı"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="result-view__section">
          <div className="result-view__section-head">
            <h3>Yanıtlar</h3>
            <span>{answers.length} yanıt</span>
          </div>
          {answers.length === 0 ? (
            <p className="empty-state">Henüz yanıt yok.</p>
          ) : (
            <ul className="answer-list">
              {answers.map(([stepId, value]) => (
                <li key={stepId}>
                  <span>{stepById(stepId)?.title ?? stepId}</span>
                  <strong>{answerLabel(stepId, value)}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="result-view__actions">
        <button type="button" className="btn btn--primary" onClick={onBack}>
          Adımlara dön
        </button>
        <button type="button" className="btn" onClick={copyReport}>
          {copied ? "Kopyalandı ✓" : "Raporu kopyala"}
        </button>
        <button type="button" className="btn btn--danger" onClick={onRestart}>
          Baştan başla
        </button>
      </div>

      <p className="result-view__disclaimer">
        Bu uygulama bir eğitim/teşhis rehberidir. Ölçümler ve yorumlar garanti
        değildir; kart revizyonuna göre test noktaları değişebilir. Yüksek
        voltaj ve lehim işlemlerinde deneyimli değilsen bir tamirciye danış.
      </p>
    </div>
  );
}
