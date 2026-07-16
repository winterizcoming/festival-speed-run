import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { defaultFestival } from "../data/festivals";
import { compareTypedValue } from "../game/typing";
import type { FestivalArtist, FestivalMap } from "../types";
import ArtistText from "./ArtistText";

type PosterMapProps = {
  currentArtistIndex?: number;
  typedValue?: string;
  mode?: "game" | "preview" | "completed";
  map?: FestivalMap;
};

export default function PosterMap({ currentArtistIndex = -1, typedValue = "", mode = "game", map = defaultFestival }: PosterMapProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [cameraY, setCameraY] = useState(0);
  const currentArtist = map.lineup[currentArtistIndex];
  const currentRowKey = currentArtist ? `${currentArtist.day}-${currentArtist.row}` : null;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const updateScale = () => {
      const widthScale = frame.clientWidth / map.canvasWidth;
      setScale(mode === "game" ? Math.min(1.4, widthScale * 1.16) : Math.min(1.08, widthScale));
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [map.canvasWidth, mode]);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = frame?.querySelector<HTMLElement>(".poster-canvas");
    if (!frame || !canvas || mode !== "game" || !currentRowKey) {
      setCameraY(0);
      return;
    }

    const row = canvas.querySelector<HTMLElement>(`[data-row-key="${currentRowKey}"]`);
    if (!row) return;

    const canvasRect = canvas.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const rowCenterInCanvas = (rowRect.top + rowRect.height / 2 - canvasRect.top) / scale;
    const targetY = frame.clientHeight / 2 - rowCenterInCanvas * scale;
    const minY = Math.min(0, frame.clientHeight - map.canvasHeight * scale);
    setCameraY(Math.max(minY, Math.min(0, targetY)));
  }, [currentRowKey, map.canvasHeight, mode, scale]);

  const stateFor = (artist: FestivalArtist) => {
    if (mode === "completed") return "completed" as const;
    if (mode === "preview") return "pending" as const;
    if (artist.order < currentArtistIndex + 1) return "completed" as const;
    if (artist.order === currentArtistIndex + 1) return "active" as const;
    return "pending" as const;
  };

  const isArtistFilled = (artist: FestivalArtist) => {
    if (mode === "completed" || artist.order < currentArtistIndex + 1) return true;
    if (mode !== "game" || artist.order !== currentArtistIndex + 1) return false;
    return compareTypedValue(artist.name, typedValue).complete;
  };

  const scaleStyle = useMemo(() => ({ "--poster-scale": scale, "--poster-camera-y": `${cameraY}px` } as CSSProperties), [cameraY, scale]);

  const frameStyle = { aspectRatio: `${map.canvasWidth} / ${map.canvasHeight}` } as CSSProperties;
  const canvasStyle = {
    ...scaleStyle,
    "--poster-canvas-width": `${map.canvasWidth}px`,
    "--poster-canvas-height": `${map.canvasHeight}px`,
  } as CSSProperties;

  return (
    <div ref={frameRef} className={`poster-frame poster-frame--${map.id}${mode === "game" ? " poster-frame--game" : ""}`} style={frameStyle} aria-label={`${map.title} 라인업 포스터`}>
      <div className="poster-canvas" style={canvasStyle}>
        <img
          key={map.id}
          className="poster-canvas__image"
          src={map.image}
          alt={map.imageAlt}
          width={map.canvasWidth}
          height={map.canvasHeight}
          decoding="async"
          fetchPriority={mode === "preview" ? "high" : "auto"}
        />
        <div className={`poster-canvas__mask${map.id === "busan-rock-2026" ? " poster-canvas__mask--busan" : ""}`} aria-hidden="true">
          {map.posterMasks.map((mask, index) => <span key={index} style={{ left: mask.left, top: mask.top, width: mask.width, height: mask.height, background: mask.background }} />)}
        </div>
        <div className="poster-canvas__content" style={{ left: map.content.left, top: map.content.top, width: map.content.width, gap: map.content.gap }}>
          {map.dayOrderList.map((day) => (
            <section key={day} className={`poster-day poster-day--${day}`} aria-label={map.dayLabels[day]}>
              <h2 className={`poster-day__label${map.id === "busan-rock-2026" ? " poster-day__label--visible" : ""}`}>{map.dayLabels[day]}</h2>
              {map.lineupRows[day].map((row, rowIndex) => {
                const rowKey = `${day}-${rowIndex}`;
                return (
                  <div key={rowKey} data-row-key={rowKey} className={`poster-row poster-row--${row[0]?.variant ?? "regular"}`}>
                    {row.map((artist, artistIndex) => (
                      <span className="poster-row__item" key={artist.id}>
                        <ArtistText artist={artist} state={stateFor(artist)} typedValue={artist.order === currentArtistIndex + 1 ? typedValue : ""} />
                        {artistIndex < row.length - 1 && (
                          <span
                            className={`poster-row__dot poster-row__dot--${artist.variant}${isArtistFilled(artist) ? "" : " poster-row__dot--dim"}`}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    ))}
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
