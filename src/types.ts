export type FestivalDay = "fri" | "sat" | "sun";
export type ArtistVariant = "headliner" | "sub" | "regular";

export type ArtistAnchor = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type FestivalArtist = {
  id: string;
  name: string;
  day: FestivalDay;
  order: number;
  row: number;
  variant: ArtistVariant;
  anchor: ArtistAnchor;
};

export type BestRecord = {
  elapsedMs: number;
  accuracy: number;
  speed: number;
  errorCount: number;
};

export type GameStatus = "idle" | "countdown" | "playing" | "completed";

export type GameState = {
  status: GameStatus;
  currentArtistIndex: number;
  typedValue: string;
  isComposing: boolean;
  startedAt: number | null;
  elapsedMs: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  errorCount: number;
  bestRecord: BestRecord | null;
  countdownValue: 3 | 2 | 1 | null;
};
