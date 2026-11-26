import { useEffect, useMemo, useState } from "react";
import {
  glossaryCategories,
  searchGlossary,
  type GlossaryCategory,
} from "../data/glossary";

interface GlossaryProps {
  open: boolean;
  onClose: () => void;
}

export function Glossary({ open, onClose }: GlossaryProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<GlossaryCategory | "Tümü">("Tümü");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setCategory("Tümü");
    }
  }, [open]);

  const results = useMemo(() => {
    const searched = searchGlossary(query);
    return category === "Tümü"
      ? searched
      : searched.filter((entry) => entry.category === category);
  }, [query, category]);

  if (!open) return null;

  return (
    <div
      className="glossary-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="glossary"
        role="dialog"
        aria-modal="true"
        aria-labelledby="glossary-title"
      >
        <header className="glossary__head">
          <div>
            <span className="eyebrow">Mini sözlük</span>
            <h2 id="glossary-title">Anlamadığın terimi ara</h2>
            <p>Çocuk diliyle kısa açıklamalar ve teknik ayrıntılar.</p>
          </div>
          <button
            type="button"
            className="glossary__close"
            onClick={onClose}
            aria-label="Sözlüğü kapat"
          >
            ×
          </button>
        </header>

        <div className="glossary__controls">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Örn. VCORE, kısa devre, BIOS…"
            aria-label="Sözlükte ara"
          />
          <div className="glossary__filters" role="group" aria-label="Kategori">
            {(["Tümü", ...glossaryCategories] as const).map((item) => (
              <button
                key={item}
                type="button"
                className={`chip ${category === item ? "is-active" : ""}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="glossary__list">
          {results.length === 0 ? (
            <p className="empty-state">
              “{query}” için sonuç yok. Başka bir kelime dene.
            </p>
          ) : (
            results.map((entry) => (
              <details key={entry.term} className="glossary__item">
                <summary>
                  <span>{entry.term}</span>
                  <span className="glossary__category">{entry.category}</span>
                </summary>
                <p className="glossary__short">{entry.short}</p>
                <p>{entry.detail}</p>
              </details>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
