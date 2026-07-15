import PosterMap from "./PosterMap";
import { formatPercentage, formatTime } from "../game/typing";
import type { BestRecord, GameState } from "../types";

type ResultScreenProps = { state: GameState; accuracy: number; speed: number; onRestart: () => void };

export default function ResultScreen({ state, accuracy, speed, onRestart }: ResultScreenProps) {
  const isNewRecord = state.bestRecord?.elapsedMs === state.elapsedMs;
  return (
    <main className="result-screen">
      <div className="result-screen__details">
        <div className="result-screen__header">
          <p className="result-screen__kicker">SPEED RUN COMPLETE</p>
          <p className="brand-mark">2026 INCHEON PENTAPORT</p>
          <h1>{formatTime(state.elapsedMs)}</h1>
          {isNewRecord && <span className="record-badge">NEW BEST</span>}
        </div>
        <div className="result-grid" aria-label="결과 통계">
          <div><span>ARTISTS</span><strong>58 / 58</strong></div>
          <div><span>ACCURACY</span><strong>{formatPercentage(accuracy)}</strong></div>
          <div><span>SPEED</span><strong>{Math.round(speed)} 타/분</strong></div>
          <div><span>ERRORS</span><strong>{state.errorCount}</strong></div>
        </div>
        <button className="primary-button primary-button--dark" type="button" onClick={onRestart}>PLAY AGAIN <span aria-hidden="true">↗</span></button>
      </div>
      <div className="result-screen__poster"><PosterMap mode="completed" /></div>
    </main>
  );
}
