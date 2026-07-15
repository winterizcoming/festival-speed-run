import { useEffect, useRef } from "react";
import { dayLabels, lineup, totalArtists } from "../data/pentaport2026";
import type { GameState } from "../types";
import PosterMap from "./PosterMap";
import StatsPanel from "./StatsPanel";
import TypingDock from "./TypingDock";

type GameScreenProps = {
  state: GameState;
  accuracy: number;
  speed: number;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFocus: () => void;
  onChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: (value: string) => void;
  onSubmit: (value: string, composing: boolean) => void;
  onReset: () => void;
};

export default function GameScreen({ state, accuracy, speed, inputRef, onFocus, onChange, onCompositionStart, onCompositionEnd, onSubmit, onReset }: GameScreenProps) {
  const liveMessageRef = useRef<HTMLDivElement>(null);
  const currentArtist = lineup[state.currentArtistIndex];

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
    <main className="game-screen" onClick={onFocus}>
      <header className="game-header">
        <button className="game-header__home" type="button" onClick={onReset} aria-label="홈으로 이동">
          <p className="brand-mark">2026 INCHEON PENTAPORT</p>
          <h1>LINEUP / SPEED</h1>
        </button>
        <div className="game-header__actions">
          <StatsPanel current={state.currentArtistIndex} total={totalArtists} speed={speed} elapsedMs={state.elapsedMs} accuracy={accuracy} />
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
      <section className="game-poster-area" aria-label={`${currentArtist ? dayLabels[currentArtist.day] : "PENTAPORT"} 포스터 타이핑 맵`}>
        <PosterMap currentArtistIndex={state.currentArtistIndex} typedValue={state.typedValue} />
      </section>
      <TypingDock state={state} inputRef={inputRef} onFocus={onFocus} onChange={onChange} onCompositionStart={onCompositionStart} onCompositionEnd={onCompositionEnd} onSubmit={onSubmit} />
    </main>
  );
}
