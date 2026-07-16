import GameScreen from "./components/GameScreen";
import ResultScreen from "./components/ResultScreen";
import StartScreen from "./components/StartScreen";
import { defaultFestival, festivalMaps } from "./data/festivals";
import { useTypingGame } from "./game/useTypingGame";
import { useEffect, useState } from "react";
import type { FestivalMapId } from "./types";

export default function App() {
  return <GameApp />;
}

function GameApp() {
  const [selectedMapId, setSelectedMapId] = useState<FestivalMapId>(defaultFestival.id);
  const selectedMap = festivalMaps.find((festival) => festival.id === selectedMapId) ?? defaultFestival;
  const game = useTypingGame(selectedMap);

  useEffect(() => {
    window.render_game_to_text = () => JSON.stringify({
      screen: game.state.status === "idle" ? "start" : game.state.status === "completed" ? "result" : "game",
      festivalId: selectedMap.id,
      status: game.state.status,
      currentArtistIndex: game.state.currentArtistIndex,
      currentArtist: selectedMap.lineup[game.state.currentArtistIndex]?.name ?? null,
      elapsedMs: game.state.elapsedMs,
      leaderboardStatus: game.leaderboardRun.status,
    });
    window.advanceTime = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, Math.max(0, ms)));
    return () => {
      delete window.render_game_to_text;
      delete window.advanceTime;
    };
  }, [game.leaderboardRun.status, game.state.currentArtistIndex, game.state.elapsedMs, game.state.status, selectedMap.id, selectedMap.lineup]);

  useEffect(() => {
    festivalMaps.forEach((festival) => {
      const image = new Image();
      image.decoding = "async";
      image.src = festival.image;
    });
  }, []);

  if (game.state.status === "idle") {
    return <StartScreen bestRecord={game.state.bestRecord} festival={selectedMap} festivals={festivalMaps} onSelect={setSelectedMapId} onStart={game.start} />;
  }

  if (game.state.status === "completed") {
    return <ResultScreen state={game.state} map={selectedMap} accuracy={game.stats.accuracy} speed={game.stats.speed} onRestart={game.start} leaderboardRun={game.leaderboardRun} />;
  }

  return (
    <GameScreen
      state={game.state}
      map={selectedMap}
      accuracy={game.stats.accuracy}
      speed={game.stats.speed}
      inputRef={game.inputRef}
      onFocus={game.focusInput}
      onChange={game.handleChange}
      onCompositionStart={game.handleCompositionStart}
      onCompositionEnd={game.handleCompositionEnd}
      onSubmit={game.handleSubmit}
      onReset={game.reset}
    />
  );
}
