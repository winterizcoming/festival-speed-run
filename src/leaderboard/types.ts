import type { FestivalMapId } from "../types";

export type LeaderboardRunStatus = "idle" | "starting" | "playing" | "verifying" | "eligible" | "registered" | "unavailable";

export type TypingTraceEvent = {
  atMs: number;
  artistIndex: number;
  action: "insert" | "backspace" | "enter" | "composition-commit";
  value?: string;
  inputType?: string;
};

export type LeaderboardRunSession = {
  runId: string;
  token: string;
  festivalId: FestivalMapId;
  lineupVersion: string;
  eligibleStartAt: number;
  expiresAt: number;
  mode: "online";
};

export type VerifiedRun = {
  festivalId: FestivalMapId;
  lineupVersion: string;
  elapsedMs: number;
  accuracy: number;
  speed: number;
  errorCount: number;
  trace: TypingTraceEvent[];
};

export type RegistrationTicket = {
  ticket: string;
  runId: string;
  expiresAt: number;
  mode: "online";
};

export type LeaderboardEntry = {
  id: string;
  festivalId: FestivalMapId;
  lineupVersion: string;
  nickname: string;
  elapsedMs: number;
  accuracy: number;
  speed: number;
  errorCount: number;
  createdAt: string;
  isMine?: boolean;
};

export type LeaderboardRun = {
  status: LeaderboardRunStatus;
  session: LeaderboardRunSession | null;
  ticket: RegistrationTicket | null;
  error: string | null;
};
