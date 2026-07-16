import { useEffect, useRef } from "react";
import type { FestivalMap, GameState } from "../types";
import PosterMap from "./PosterMap";
import StatsPanel from "./StatsPanel";
import TypingDock from "./TypingDock";

type GameScreenProps = {
  state: GameState;
  map: FestivalMap;
  accuracy: number;
  speed: number;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFocus: () => void;
  onChange: (value: string, inputType?: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: (value: string) => void;
  onSubmit: (value: string, composing: boolean) => void;
  onReset: () => void;
};

export default function GameScreen({ state, map, accuracy, speed, inputRef, onFocus, onChange, onCompositionStart, onCompositionEnd, onSubmit, onReset }: GameScreenProps) {
  const liveMessageRef = useRef<HTMLDivElement>(null);
  const currentArtist = map.lineup[state.currentArtistIndex];

  useEffect(() => {
    if (liveMessageRef.current && currentArtist) liveMessageRef.current.textContent = `${currentArtist.name} 입력 차례`;
  }, [currentArtist]);

  useEffect(() => {
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
    };
  }, []);

  return (
    <main className={`game-screen festival-theme--${map.id}`} onClick={onFocus}>
      <header className="game-header">
        <button className="game-header__home" type="button" onClick={onReset} aria-label="홈으로 이동">
          <p className="brand-mark">{map.title}</p>
          <h1>LINEUP / SPEED</h1>
        </button>
        <div className="game-header__actions">
          <StatsPanel current={state.currentArtistIndex} total={map.lineup.length} speed={speed} elapsedMs={state.elapsedMs} accuracy={accuracy} />
          <button className="game-header__reset" type="button" onClick={onReset}>RESET</button>
        </div>
      </header>
      <div className="sr-only" aria-live="polite" ref={liveMessageRef} />
      {state.status === "countdown" && state.countdownValue && (
        <div className="countdown-overlay" role="status" aria-live="assertive">
          <span className="countdown-overlay__label">GET READY</span>
          <span className="countdown-overlay__number">{state.countdownValue}</span>
        </div>
      )}
      <section className="game-poster-area" aria-label={`${currentArtist ? map.dayLabels[currentArtist.day] : map.title} 포스터 타이핑 맵`}>
        <PosterMap map={map} currentArtistIndex={state.currentArtistIndex} typedValue={state.typedValue} />
      </section>
      <TypingDock map={map} state={state} inputRef={inputRef} onFocus={onFocus} onChange={onChange} onCompositionStart={onCompositionStart} onCompositionEnd={onCompositionEnd} onSubmit={onSubmit} />
    </main>
  );
}
