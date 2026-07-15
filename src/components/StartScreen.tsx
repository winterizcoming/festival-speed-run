import PosterMap from "./PosterMap";
import { formatTime } from "../game/typing";
import type { BestRecord } from "../types";

type StartScreenProps = { bestRecord: BestRecord | null; onStart: () => void };

export default function StartScreen({ bestRecord, onStart }: StartScreenProps) {
  return (
    <main className="start-screen">
      <div className="start-screen__copy">
        <p className="brand-mark">INCHEON PENTAPORT / 2026</p>
        <h1>FESTIVAL<br /><em>SPEED RUN</em></h1>
        <p className="start-screen__instruction">페스티벌을 선택하고,<br />포스터의 라인업을 따라 스피드런을 완주하세요.</p>
        <button className="primary-button" type="button" onClick={onStart}>START GAME <span aria-hidden="true">↗</span></button>
        {bestRecord && <p className="best-record">BEST {formatTime(bestRecord.elapsedMs)}</p>}
      </div>
      <div className="start-screen__poster">
        <p className="start-screen__poster-label">SELECT FESTIVAL</p>
        <div className="start-screen__poster-nav">
          <button className="poster-nav-button" type="button" disabled aria-label="이전 페스티벌 맵">←</button>
          <div className="start-screen__poster-frame">
            <PosterMap mode="preview" />
            <p className="start-screen__poster-caption">INCHEON PENTAPORT 2026</p>
          </div>
          <button className="poster-nav-button" type="button" disabled aria-label="다음 페스티벌 맵">→</button>
        </div>
      </div>
    </main>
  );
}
