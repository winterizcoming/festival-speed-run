import { formatPercentage, formatTime } from "../game/typing";

type StatsPanelProps = {
  current: number;
  total: number;
  speed: number;
  elapsedMs: number;
  accuracy: number;
};

export default function StatsPanel({ current, total, speed, elapsedMs, accuracy }: StatsPanelProps) {
  return (
    <div className="stats-panel" aria-label="게임 통계">
      <div><span>PROGRESS</span><strong>{current} / {total}</strong></div>
      <div><span>SPEED</span><strong>{Math.round(speed)} 타/분</strong></div>
      <div><span>TIME</span><strong>{formatTime(elapsedMs)}</strong></div>
      <div><span>ACCURACY</span><strong>{formatPercentage(accuracy)}</strong></div>
    </div>
  );
}
