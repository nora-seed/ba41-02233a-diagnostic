import { useEffect, useMemo, useState } from "react";
import { boardViews, markerById, markers, viewById } from "../data/board";
import type { BoardView, Marker, Step } from "../types";

interface BoardMapProps {
  step?: Step;
}

const TONE_LABELS: Record<NonNullable<Marker["tone"]>, string> = {
  power: "Güç",
  data: "Veri",
  chip: "Çip",
  connector: "Konnektör",
};

function isMarker(marker: Marker | undefined): marker is Marker {
  return Boolean(marker);
}

export function BoardMap({ step }: BoardMapProps) {
  const stepMarkerIds = step?.markerIds ?? [];
  const stepMarkers = useMemo(
    () => stepMarkerIds.map((id) => markerById(id)).filter(isMarker),
    // The id list belongs to the step; recalculating on step change is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step?.id],
  );

  const [view, setView] = useState<BoardView["id"]>(
    stepMarkers[0]?.view ?? "top",
  );
  const [selectedId, setSelectedId] = useState<string | undefined>(
    stepMarkers[0]?.id,
  );
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const first = stepMarkers[0];
    if (first) {
      setView(first.view);
      setSelectedId(first.id);
    }
    setImageError(false);
  }, [step?.id, stepMarkers]);

  const currentView = viewById(view);
  const visibleMarkers = markers.filter((marker) => marker.view === view);
  const selected = selectedId ? markerById(selectedId) : undefined;
  const activeIds = new Set(stepMarkerIds);

  const handleSelect = (marker: Marker) => {
    setSelectedId(marker.id);
  };

  return (
    <section className="board-map" aria-label="Anakart haritası">
      <div className="board-map__head">
        <div>
          <h3>Kart haritası</h3>
          <p>Gerçek anakart fotoğrafı · işaretli ölçüm noktaları</p>
        </div>
        <span className="board-map__count">
          {visibleMarkers.length} nokta
        </span>
      </div>

      <div className="board-map__tabs" role="tablist" aria-label="Kart görünümü">
        {boardViews.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={view === item.id}
            className={`board-map__tab ${view === item.id ? "is-active" : ""}`}
            onClick={() => setView(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="board-map__frame">
        {imageError ? (
          <div className="board-map__fallback">
            Görsel yüklenemedi. Kart fotoğrafını{" "}
            <code>public/images/{currentView.image.split("/").pop()}</code>{" "}
            konumundan kontrol et.
          </div>
        ) : (
          <div
            className="board-map__canvas"
            style={{
              aspectRatio: `${currentView.width} / ${currentView.height}`,
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}${currentView.image}`}
              alt={`${currentView.label} anakart fotoğrafı`}
              width={currentView.width}
              height={currentView.height}
              loading="lazy"
              onError={() => setImageError(true)}
            />
            {visibleMarkers.map((marker) => {
              const isActive = activeIds.has(marker.id);
              const isSelected = selectedId === marker.id;
              return (
                <button
                  key={marker.id}
                  type="button"
                  className={`board-map__marker board-map__marker--${
                    marker.tone ?? "power"
                  } ${isActive ? "is-step" : ""} ${
                    isSelected ? "is-selected" : ""
                  }`}
                  style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                  onClick={() => handleSelect(marker)}
                  aria-label={`${marker.label}: ${marker.detail}`}
                  aria-pressed={isSelected}
                >
                  <span className="board-map__dot" />
                  <span className="board-map__tag">{marker.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p className="board-map__caption">{currentView.caption}</p>

      <div className="board-map__legend">
        {(Object.keys(TONE_LABELS) as Array<keyof typeof TONE_LABELS>).map(
          (tone) => (
            <span key={tone} className="board-map__legend-item">
              <i className={`board-map__legend-dot board-map__legend-dot--${tone}`} />
              {TONE_LABELS[tone]}
            </span>
          ),
        )}
      </div>

      {selected ? (
        <div className="board-map__detail">
          <div className="board-map__detail-head">
            <strong>{selected.label}</strong>
            <span>{viewById(selected.view).label}</span>
          </div>
          <p>{selected.detail}</p>
          {selected.stepIds.includes(step?.id ?? "") ? (
            <span className="board-map__detail-badge">Bu adımın noktası</span>
          ) : null}
        </div>
      ) : (
        <p className="board-map__hint">
          Haritadaki bir işarete dokun; ölçüm noktasının açıklaması burada
          görünür.
        </p>
      )}

      <p className="board-map__disclaimer">
        Fotoğraflar kullanıcının kendi kartından çekildi. Boardview olmadığı
        için işaretler işlevsel/yaklaşık konumu gösterir; küçük parça numaraları
        revizyona göre değişebilir.
      </p>
    </section>
  );
}
