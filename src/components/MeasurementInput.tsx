import { useEffect, useRef, useState } from "react";
import { evaluateMeasurement } from "../data/measurements";
import type { MeasurementSpec } from "../types";

interface MeasurementInputProps {
  spec: MeasurementSpec;
  value?: number;
  onChange: (value: number | undefined) => void;
  disabled?: boolean;
}

function toText(value: number | undefined): string {
  if (value === undefined) return "";
  return String(value).replace(".", ",");
}

function parseText(text: string): number | undefined {
  const normalized = text.trim().replace(",", ".");
  if (normalized === "" || normalized === "-" || normalized === ".") {
    return undefined;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function MeasurementInput({
  spec,
  value,
  onChange,
  disabled = false,
}: MeasurementInputProps) {
  const [text, setText] = useState(() => toText(value));
  const lastEmitted = useRef<number | undefined>(value);

  useEffect(() => {
    if (value !== lastEmitted.current) {
      lastEmitted.current = value;
      setText(toText(value));
    }
  }, [value]);

  const evaluation =
    value === undefined ? null : evaluateMeasurement(spec.id, value);
  const status = evaluation?.severity ?? "idle";

  const handleChange = (raw: string) => {
    setText(raw);
    const parsed = parseText(raw);
    lastEmitted.current = parsed;
    onChange(parsed);
  };

  return (
    <div className={`measurement measurement--${status}`}>
      <div className="measurement__head">
        <label className="measurement__label" htmlFor={`measure-${spec.id}`}>
          {spec.label}
        </label>
        <span className="measurement__range">{spec.normal}</span>
      </div>

      <div className="measurement__row">
        <div className="measurement__input-wrap">
          <input
            id={`measure-${spec.id}`}
            className="measurement__input"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            value={text}
            placeholder={spec.placeholder}
            disabled={disabled}
            onChange={(event) => handleChange(event.target.value)}
            aria-describedby={`measure-hint-${spec.id}`}
          />
          <span className="measurement__unit">
            {spec.unit === "diyot" ? "V (diyot)" : spec.unit}
          </span>
          {text && !disabled ? (
            <button
              type="button"
              className="measurement__clear"
              onClick={() => handleChange("")}
              aria-label={`${spec.label} değerini temizle`}
            >
              ×
            </button>
          ) : null}
        </div>

        <span className={`measurement__badge measurement__badge--${status}`}>
          {value === undefined
            ? "Bekliyor"
            : status === "ok"
              ? "Normal"
              : status === "warn"
                ? "Sınırda"
                : "Aralık dışı"}
        </span>
      </div>

      <p className="measurement__hint" id={`measure-hint-${spec.id}`}>
        {spec.hint}
      </p>

      {evaluation && !evaluation.ok ? (
        <p className="measurement__danger">
          {evaluation.message} {spec.danger ? `→ ${spec.danger}` : ""}
        </p>
      ) : null}
    </div>
  );
}
