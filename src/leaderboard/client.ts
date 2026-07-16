import type { FestivalMapId } from "../types";
import type {
  LeaderboardEntry,
  LeaderboardRunSession,
  RegistrationTicket,
  TypingTraceEvent,
  VerifiedRun,
} from "./types";

const configuredApiUrl = (import.meta.env.VITE_LEADERBOARD_API_URL as string | undefined)?.replace(/\/$/, "");
const API_URL = configuredApiUrl ?? (import.meta.env.PROD ? "/api/leaderboard" : import.meta.env.MODE === "test" ? "https://test.invalid/api/leaderboard" : undefined);
const TEST_MODE = import.meta.env.MODE === "test";
const INSTALLATION_KEY = "festival-speed-installation-v1";
const LINEUP_VERSION = "2026-lineup-v1";

type CompletionPayload = Omit<VerifiedRun, "trace"> & {
  runId: string;
  token: string;
  trace: TypingTraceEvent[];
};

function randomId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getInstallationId() {
  try {
    const existing = window.localStorage.getItem(INSTALLATION_KEY);
    if (existing) return existing;
    const next = randomId();
    window.localStorage.setItem(INSTALLATION_KEY, next);
    return next;
  } catch {
    return randomId();
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_URL) throw new Error("Leaderboard backend is not configured");
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Installation-Id": getInstallationId(),
      ...init?.headers,
    },
  });
  const body = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) throw new Error(body.error || "리더보드 요청에 실패했습니다.");
  return body;
}

export function isLeaderboardOnline() {
  return Boolean(API_URL);
}

export function startLeaderboardRun(festivalId: FestivalMapId): LeaderboardRunSession | Promise<LeaderboardRunSession> {
  if (TEST_MODE) {
    return {
      runId: "test-run",
      token: "test-token",
      festivalId,
      lineupVersion: LINEUP_VERSION,
      eligibleStartAt: Date.now() + 2100,
      expiresAt: Date.now() + 30 * 60_000,
      mode: "online",
    };
  }
  return request<LeaderboardRunSession>("/runs/start", {
    method: "POST",
    body: JSON.stringify({ festivalId, lineupVersion: LINEUP_VERSION }),
  });
}

export async function completeLeaderboardRun(payload: CompletionPayload): Promise<RegistrationTicket> {
  return request<RegistrationTicket>("/runs/complete", { method: "POST", body: JSON.stringify(payload) });
}

export async function registerLeaderboardEntry(ticket: RegistrationTicket, nickname: string, _run: VerifiedRun): Promise<{ entry: LeaderboardEntry; rank: number }> {
  return request<{ entry: LeaderboardEntry; rank: number }>("/leaderboards/register", {
    method: "POST",
    body: JSON.stringify({ ticket: ticket.ticket, nickname }),
  });
}

export async function getLeaderboard(festivalId: FestivalMapId): Promise<LeaderboardEntry[]> {
  const result = await request<{ entries: LeaderboardEntry[] }>(`/leaderboards?festivalId=${encodeURIComponent(festivalId)}&limit=50`);
  return result.entries;
}

export function sortEntries(entries: LeaderboardEntry[]) {
  return [...entries].sort((a, b) =>
    a.elapsedMs - b.elapsedMs || b.accuracy - a.accuracy || a.errorCount - b.errorCount || a.createdAt.localeCompare(b.createdAt),
  );
}

export { LINEUP_VERSION };
