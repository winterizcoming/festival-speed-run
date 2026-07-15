import GameScreen from "./components/GameScreen";
import ResultScreen from "./components/ResultScreen";
import StartScreen from "./components/StartScreen";
import { useTypingGame } from "./game/useTypingGame";

export default function App() {
  const game = useTypingGame();

  if (game.state.status === "idle") {
    return <StartScreen bestRecord={game.state.bestRecord} onStart={game.start} />;
  }

  if (game.state.status === "completed") {
    return <ResultScreen state={game.state} accuracy={game.stats.accuracy} speed={game.stats.speed} onRestart={game.start} />;
  }

  return (
    <GameScreen
      state={game.state}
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
