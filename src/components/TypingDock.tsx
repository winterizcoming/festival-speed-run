import { useEffect, useRef } from "react";
import type { FestivalMap, GameState } from "../types";
import ArtistText from "./ArtistText";

type TypingDockProps = {
  map: FestivalMap;
  state: GameState;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFocus: () => void;
  onChange: (value: string, inputType?: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: (value: string) => void;
  onSubmit: (value: string, composing: boolean) => void;
};

export default function TypingDock({ map, state, inputRef, onFocus, onChange, onCompositionStart, onCompositionEnd, onSubmit }: TypingDockProps) {
  const inputShellRef = useRef<HTMLDivElement>(null);
  const current = map.lineup[state.currentArtistIndex];
  const previous = map.lineup[state.currentArtistIndex - 1];
  const next = map.lineup[state.currentArtistIndex + 1];

  useEffect(() => {
    if (state.status === "playing") inputRef.current?.focus({ preventScroll: true });
  }, [inputRef, state.currentArtistIndex, state.status]);

  return (
    <div className="typing-dock" role="group" aria-label="타이핑 입력 영역" onClick={onFocus}>
      <div className="typing-dock__side typing-dock__side--previous">
        <span className="typing-dock__side-name"><span className="typing-dock__arrow" aria-hidden="true">←</span>{previous?.name ?? "START"}</span>
      </div>
      <div ref={inputShellRef} className="typing-dock__current">
        {current ? <ArtistText artist={current} state="active" typedValue={state.typedValue} /> : <span className="typing-dock__placeholder">ALL DONE</span>}
        <input
          ref={inputRef}
          className="typing-dock__input"
          value={state.typedValue}
          onChange={(event) => onChange(event.target.value, (event.nativeEvent as InputEvent).inputType)}
          onBlur={() => {
            if (state.status === "playing") window.requestAnimationFrame(onFocus);
          }}
          onCompositionStart={onCompositionStart}
          onCompositionEnd={(event) => onCompositionEnd(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              onSubmit(event.currentTarget.value, event.nativeEvent.isComposing);
            } else if (event.key === "Enter") {
              event.preventDefault();
              onSubmit(event.currentTarget.value, true);
            }
          }}
          aria-label={current ? `${current.name} 입력` : "게임 완료"}
          autoFocus={state.status === "playing"}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          disabled={state.status !== "playing"}
        />
      </div>
      <div className="typing-dock__side typing-dock__side--next">
        <span className="typing-dock__side-name">{next?.name ?? "FINISH"}<span className="typing-dock__arrow" aria-hidden="true">→</span></span>
      </div>
    </div>
  );
}
