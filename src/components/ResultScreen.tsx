import PosterMap from "./PosterMap";
import { formatPercentage, formatTime } from "../game/typing";
import type { FestivalMap, GameState } from "../types";
import type { LeaderboardRun } from "../leaderboard/types";
import LeaderboardPanel from "./LeaderboardPanel";

type ResultScreenProps = { state: GameState; map: FestivalMap; accuracy: number; speed: number; onRestart: () => void; leaderboardRun: LeaderboardRun };

export default function ResultScreen({ state, map, accuracy, speed, onRestart, leaderboardRun }: ResultScreenProps) {
  const isNewRecord = state.bestRecord?.elapsedMs === state.elapsedMs;
  return (
    <main className={`result-screen festival-theme--${map.id}`}>
      <div className="result-screen__details">
        <div className="result-screen__header">
          <p className="result-screen__kicker">SPEED RUN COMPLETE</p>
          <p className="brand-mark">{map.title}</p>
          <h1>{formatTime(state.elapsedMs)}</h1>
          {isNewRecord && <span className="record-badge">NEW BEST</span>}
        </div>
        <div className="result-grid" aria-label="결과 통계">
          <div><span>ARTISTS</span><strong>{map.lineup.length} / {map.lineup.length}</strong></div>
          <div><span>ACCURACY</span><strong>{formatPercentage(accuracy)}</strong></div>
          <div><span>SPEED</span><strong>{Math.round(speed)} 타/분</strong></div>
          <div><span>ERRORS</span><strong>{state.errorCount}</strong></div>
        </div>
        <button className="primary-button primary-button--dark" type="button" onClick={onRestart}>PLAY AGAIN <span aria-hidden="true">↗</span></button>
        <LeaderboardPanel map={map} state={state} accuracy={accuracy} speed={speed} run={leaderboardRun} />
      </div>
      <div className="result-screen__poster"><PosterMap map={map} mode="completed" /></div>
    </main>
  );
}
