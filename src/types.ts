export type FestivalDay = "fri" | "sat" | "sun";
export type ArtistVariant = "headliner" | "sub" | "regular";
export type FestivalMapId =
  | "pentaport-2026"
  | "busan-rock-2026"
  | "one-universe-2026"
  | "jeonju-ultimate-2026"
  | "sound-berry-festa-2026";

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

export type PosterMask = {
  left: number;
  top: number;
  width: number;
  height: number;
  background?: string;
};

export type FestivalMap = {
  id: FestivalMapId;
  title: string;
  caption: string;
  image: string;
  imageAlt: string;
  canvasWidth: number;
  canvasHeight: number;
  content: {
    left: number;
    top: number;
    width: number;
    gap: number;
  };
  dayLabels: Record<FestivalDay, string>;
  dayOrderList: FestivalDay[];
  lineup: FestivalArtist[];
  lineupRows: Record<FestivalDay, FestivalArtist[][]>;
  posterMasks: readonly PosterMask[];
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
