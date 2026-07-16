import PosterMap from "./PosterMap";
import { formatTime } from "../game/typing";
import type { BestRecord, FestivalMap, FestivalMapId } from "../types";

type StartScreenProps = {
  bestRecord: BestRecord | null;
  festival: FestivalMap;
  festivals: readonly FestivalMap[];
  onSelect: (id: FestivalMapId) => void;
  onStart: () => void;
};

export default function StartScreen({ bestRecord, festival, festivals, onSelect, onStart }: StartScreenProps) {
  const selectedIndex = festivals.findIndex((item) => item.id === festival.id);
  const previous = festivals[selectedIndex - 1];
  const next = festivals[selectedIndex + 1];

  return (
    <main className={`start-screen festival-theme--${festival.id}`}>
      <div className="start-screen__copy">
        <p className="brand-mark">{festival.title}</p>
        <h1>FESTIVAL<br /><em>SPEED RUN</em></h1>
        <p className="start-screen__instruction">페스티벌을 선택하고,<br />포스터의 라인업을 따라 스피드런을 완주하세요.</p>
        <button className="primary-button" type="button" onClick={onStart}>START GAME <span aria-hidden="true">↗</span></button>
        {bestRecord && <p className="best-record">BEST {formatTime(bestRecord.elapsedMs)}</p>}
      </div>
      <div className="start-screen__poster">
        <p className="start-screen__poster-label">SELECT FESTIVAL</p>
        <div className="start-screen__poster-nav">
          <button className="poster-nav-button" type="button" disabled={!previous} onClick={() => previous && onSelect(previous.id)} aria-label="이전 페스티벌 맵">←</button>
          <div className="start-screen__poster-frame">
            <PosterMap map={festival} mode="preview" />
            <p className="start-screen__poster-caption">{festival.caption}</p>
          </div>
          <button className="poster-nav-button" type="button" disabled={!next} onClick={() => next && onSelect(next.id)} aria-label="다음 페스티벌 맵">→</button>
        </div>
      </div>
    </main>
  );
}
