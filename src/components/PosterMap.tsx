import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import posterImage from "../assets/pentaport-2026-poster.jpg";
import { dayLabels, dayOrderList, lineup, lineupRows, posterMasks } from "../data/pentaport2026";
import { compareTypedValue } from "../game/typing";
import type { FestivalArtist } from "../types";
import ArtistText from "./ArtistText";

type PosterMapProps = {
  currentArtistIndex?: number;
  typedValue?: string;
  mode?: "game" | "preview" | "completed";
};

export default function PosterMap({ currentArtistIndex = -1, typedValue = "", mode = "game" }: PosterMapProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [cameraY, setCameraY] = useState(0);
  const currentArtist = lineup[currentArtistIndex];
  const currentRowKey = currentArtist ? `${currentArtist.day}-${currentArtist.row}` : null;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const updateScale = () => {
      const widthScale = frame.clientWidth / 969;
      setScale(mode === "game" ? Math.min(1.4, widthScale * 1.16) : Math.min(1.08, widthScale));
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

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
    const minY = Math.min(0, frame.clientHeight - 1211 * scale);
    setCameraY(Math.max(minY, Math.min(0, targetY)));
  }, [currentRowKey, mode, scale]);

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

  return (
    <div ref={frameRef} className={`poster-frame${mode === "game" ? " poster-frame--game" : ""}`} aria-label="2026 인천 펜타포트 라인업 포스터">
      <div className="poster-canvas" style={scaleStyle}>
        <img className="poster-canvas__image" src={posterImage} alt="인천 펜타포트 록 페스티벌 2026 포스터" />
        <div className="poster-canvas__mask" aria-hidden="true">
          {posterMasks.map((mask, index) => <span key={index} style={{ left: mask.left, top: mask.top, width: mask.width, height: mask.height }} />)}
        </div>
        <div className="poster-canvas__content">
          {dayOrderList.map((day) => (
            <section key={day} className={`poster-day poster-day--${day}`} aria-label={dayLabels[day]}>
              <h2 className="poster-day__label">{dayLabels[day]}</h2>
              {lineupRows[day].map((row, rowIndex) => {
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
