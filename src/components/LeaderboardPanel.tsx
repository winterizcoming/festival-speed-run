import { useCallback, useEffect, useMemo, useState } from "react";
import { getLeaderboard, registerLeaderboardEntry } from "../leaderboard/client";
import type { FestivalMap, GameState } from "../types";
import type { LeaderboardEntry, LeaderboardRun, VerifiedRun } from "../leaderboard/types";
import { formatPercentage, formatTime } from "../game/typing";

type Props = {
  map: FestivalMap;
  state: GameState;
  accuracy: number;
  speed: number;
  run: LeaderboardRun;
};

function validateNickname(value: string) {
  const nickname = value.trim();
  const length = Array.from(nickname).length;
  if (length < 2 || length > 16) return "닉네임은 2~16자로 입력해 주세요.";
  if (/\p{Cc}/u.test(nickname)) return "사용할 수 없는 문자가 포함되어 있습니다.";
  return null;
}

export default function LeaderboardPanel({ map, state, accuracy, speed, run }: Props) {
  const [nickname, setNickname] = useState("");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [rank, setRank] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const error = useMemo(() => nickname ? validateNickname(nickname) : null, [nickname]);

  const refresh = useCallback(async () => {
    try {
      setEntries(await getLeaderboard(map.id));
    } catch {
      setMessage("순위를 불러오지 못했습니다.");
    }
  }, [map.id]);

  useEffect(() => { void refresh(); }, [refresh]);

  const verifiedRun: VerifiedRun = {
    festivalId: map.id,
    lineupVersion: run.session?.lineupVersion ?? "2026-lineup-v1",
    elapsedMs: state.elapsedMs,
    accuracy,
    speed,
    errorCount: state.errorCount,
    trace: [],
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationError = validateNickname(nickname);
    if (validationError || !run.ticket) {
      setMessage(validationError ?? "기록 검증이 끝난 뒤 등록할 수 있습니다.");
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const result = await registerLeaderboardEntry(run.ticket, nickname.trim(), verifiedRun);
      setRank(result.rank);
      setMessage(`${result.rank}위로 등록되었습니다.`);
      await refresh();
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "등록하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const registrationDisabled = run.status === "verifying" || run.status === "starting" || !run.ticket || submitting;

  return (
    <section className="leaderboard-panel" aria-labelledby="leaderboard-title">
      <div className="leaderboard-panel__intro">
        <h2 id="leaderboard-title">LEADERBOARD</h2>
        <p>자신의 기록을 남겨보세요!</p>
      </div>
      <form className="leaderboard-form" onSubmit={handleSubmit}>
        <label htmlFor="leaderboard-nickname">PLAYER ID</label>
        <div className="leaderboard-form__row">
          <input
            id="leaderboard-nickname"
            value={nickname}
            onChange={(event) => setNickname(event.target.value.slice(0, 16))}
            placeholder="닉네임 입력"
            autoComplete="nickname"
            aria-invalid={Boolean(error)}
          />
          <button type="submit" disabled={registrationDisabled}>REGISTER <span aria-hidden="true">↗</span></button>
        </div>
        <div className="leaderboard-form__meta">
          <span>{Array.from(nickname).length} / 16</span>
          {run.status === "verifying" && <span>기록 검증 중…</span>}
          {error && <span className="leaderboard-form__error">{error}</span>}
          {message && <span className="leaderboard-form__message" role="status">{message}</span>}
          {rank && <strong>MY RANK #{rank}</strong>}
        </div>
      </form>
      <div className="leaderboard-list" aria-label={`${map.caption} 리더보드`}>
        <div className="leaderboard-list__header"><span>RANK</span><span>PLAYER</span><span>TIME</span><span>ACC.</span></div>
        {entries.length === 0 ? (
          <p className="leaderboard-list__empty">아직 등록된 기록이 없습니다. 첫 번째 러너가 되어보세요.</p>
        ) : entries.slice(0, 8).map((entry, index) => (
          <div className={`leaderboard-list__row${entry.isMine ? " leaderboard-list__row--mine" : ""}`} key={entry.id}>
            <strong>{String(index + 1).padStart(2, "0")}</strong>
            <span>{entry.nickname}</span>
            <span>{formatTime(entry.elapsedMs)}</span>
            <span>{formatPercentage(entry.accuracy)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
