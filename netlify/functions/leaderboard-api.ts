import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";
import { festivalLineups, isFestivalId, LINEUP_VERSION, type FestivalId } from "./_shared/catalog";
import { verifyTrace, type TraceEvent } from "./_shared/verify";

type Session = {
  runId: string;
  festivalId: FestivalId;
  lineupVersion: string;
  tokenHash: string;
  installationHash: string;
  eligibleStartAt: number;
  expiresAt: number;
  status: "pending" | "verified" | "registered" | "rejected";
  elapsedMs?: number;
  accuracy?: number;
  speed?: number;
  errorCount?: number;
  verificationReason?: string;
};

type Ticket = { runId: string; consumed: boolean; expiresAt: number };
type Entry = {
  id: string;
  festivalId: FestivalId;
  lineupVersion: string;
  nickname: string;
  installationHash: string;
  elapsedMs: number;
  accuracy: number;
  speed: number;
  errorCount: number;
  createdAt: string;
};

const store = getStore({ name: "festival-speed-leaderboard", consistency: "strong" });

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

async function parseBody(request: Request) {
  const text = await request.text();
  if (text.length > 1_000_000) throw new Error("BODY_TOO_LARGE");
  return JSON.parse(text) as Record<string, unknown>;
}

function randomToken() {
  return `${crypto.randomUUID()}${crypto.randomUUID()}`.replaceAll("-", "");
}

function getPepper() {
  const value = Netlify.env.get("LEADERBOARD_HASH_PEPPER");
  if (value) return value;
  if (Netlify.env.get("NETLIFY_LOCAL") === "true" || Netlify.env.get("CONTEXT") === "dev") return "netlify-local-development-only";
  throw new Error("MISSING_SERVER_SECRET");
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(`${getPepper()}:${value}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function identity(request: Request, context: Context) {
  const installationId = request.headers.get("x-installation-id")?.trim();
  if (!installationId || installationId.length > 128) throw new Error("INVALID_INSTALLATION");
  return {
    installationHash: await sha256(installationId),
    ipHash: await sha256(context.ip || "unknown"),
  };
}

async function enforceRateLimit(installationHash: string, ipHash: string) {
  const minute = Math.floor(Date.now() / 60_000);
  const keys = await Promise.all([
    store.list({ prefix: `rate/install/${installationHash}/${minute}/` }),
    store.list({ prefix: `rate/ip/${ipHash}/${minute}/` }),
  ]);
  if (keys[0].blobs.length >= 8 || keys[1].blobs.length >= 30) throw new Error("RATE_LIMITED");
  const nonce = crypto.randomUUID();
  await Promise.all([
    store.set(`rate/install/${installationHash}/${minute}/${nonce}`, "1", { onlyIfNew: true }),
    store.set(`rate/ip/${ipHash}/${minute}/${nonce}`, "1", { onlyIfNew: true }),
  ]);
}

function publicEntry(entry: Entry, installationHash: string) {
  const { installationHash: _private, ...safe } = entry;
  return { ...safe, isMine: entry.installationHash === installationHash };
}

async function startRun(request: Request, context: Context) {
  const body = await parseBody(request);
  const festivalId = String(body.festivalId ?? "");
  if (!isFestivalId(festivalId) || body.lineupVersion !== LINEUP_VERSION) return json({ error: "지원하지 않는 페스티벌입니다." }, 400);
  const requestIdentity = await identity(request, context);
  await enforceRateLimit(requestIdentity.installationHash, requestIdentity.ipHash);
  const runId = crypto.randomUUID();
  const token = randomToken();
  const eligibleStartAt = Date.now() + 2100;
  const expiresAt = Date.now() + 30 * 60_000;
  const session: Session = {
    runId,
    festivalId,
    lineupVersion: LINEUP_VERSION,
    tokenHash: await sha256(token),
    installationHash: requestIdentity.installationHash,
    eligibleStartAt,
    expiresAt,
    status: "pending",
  };
  const result = await store.setJSON(`session/${runId}`, session, { onlyIfNew: true });
  if (!result.modified) throw new Error("SESSION_COLLISION");
  return json({ runId, token, festivalId, lineupVersion: LINEUP_VERSION, eligibleStartAt, expiresAt, mode: "online" });
}

async function completeRun(request: Request) {
  const body = await parseBody(request);
  const runId = String(body.runId ?? "");
  const result = await store.getWithMetadata(`session/${runId}`, { type: "json", consistency: "strong" }) as { data: Session; etag: string } | null;
  if (!result || result.data.tokenHash !== await sha256(String(body.token ?? ""))) return json({ error: "유효하지 않은 플레이 세션입니다." }, 401);
  const session = result.data;
  if (session.status !== "pending" || session.expiresAt < Date.now()) return json({ error: "만료되었거나 이미 사용한 세션입니다." }, 409);
  const elapsedMs = Number(body.elapsedMs);
  if (Math.abs(Date.now() - session.eligibleStartAt - elapsedMs) > 5000) return json({ error: "플레이 시간을 검증하지 못했습니다." }, 422);

  try {
    const computed = verifyTrace(festivalLineups[session.festivalId], body.trace as TraceEvent[], elapsedMs);
    const ticket = randomToken();
    const ticketHash = await sha256(ticket);
    const ticketData: Ticket = { runId, consumed: false, expiresAt: Date.now() + 15 * 60_000 };
    const verified: Session = { ...session, status: "verified", elapsedMs, accuracy: computed.accuracy, speed: computed.speed, errorCount: computed.errorCount };
    const update = await store.setJSON(`session/${runId}`, verified, { onlyIfMatch: result.etag });
    if (!update.modified) return json({ error: "이미 처리된 플레이입니다." }, 409);
    await store.setJSON(`ticket/${ticketHash}`, ticketData, { onlyIfNew: true });
    return json({ ticket, runId, expiresAt: ticketData.expiresAt, mode: "online" });
  } catch (error) {
    const rejected: Session = { ...session, status: "rejected", verificationReason: error instanceof Error ? error.message : "VERIFY_FAILED" };
    await store.setJSON(`session/${runId}`, rejected, { onlyIfMatch: result.etag });
    return json({ error: "입력 기록을 검증하지 못했습니다." }, 422);
  }
}

async function updateLeaderboard(festivalId: FestivalId, installationHash: string, nextEntry: Entry) {
  const key = `leaderboard/${festivalId}/${LINEUP_VERSION}`;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await store.getWithMetadata(key, { type: "json", consistency: "strong" }) as { data: Entry[]; etag: string } | null;
    const entries = current?.data ?? [];
    const previous = entries.find((entry) => entry.installationHash === installationHash);
    const selected = previous && previous.elapsedMs <= nextEntry.elapsedMs ? { ...previous, nickname: nextEntry.nickname } : nextEntry;
    const updated = [...entries.filter((entry) => entry.installationHash !== installationHash), selected]
      .sort((a, b) => a.elapsedMs - b.elapsedMs || b.accuracy - a.accuracy || a.errorCount - b.errorCount || a.createdAt.localeCompare(b.createdAt))
      .slice(0, 1000);
    const write = await store.setJSON(key, updated, current ? { onlyIfMatch: current.etag } : { onlyIfNew: true });
    if (write.modified) return { selected, updated };
  }
  throw new Error("LEADERBOARD_WRITE_CONFLICT");
}

async function register(request: Request, context: Context) {
  const body = await parseBody(request);
  const nickname = String(body.nickname ?? "").normalize("NFKC").trim();
  const length = Array.from(new Intl.Segmenter(["ko", "en"], { granularity: "grapheme" }).segment(nickname)).length;
  if (length < 2 || length > 16 || /\p{Cc}/u.test(nickname)) return json({ error: "닉네임은 2~16자로 입력해 주세요." }, 400);
  const ticketHash = await sha256(String(body.ticket ?? ""));
  const ticketResult = await store.getWithMetadata(`ticket/${ticketHash}`, { type: "json", consistency: "strong" }) as { data: Ticket; etag: string } | null;
  if (!ticketResult || ticketResult.data.consumed || ticketResult.data.expiresAt < Date.now()) return json({ error: "등록 티켓이 만료되었거나 이미 사용되었습니다." }, 409);
  const sessionResult = await store.getWithMetadata(`session/${ticketResult.data.runId}`, { type: "json", consistency: "strong" }) as { data: Session; etag: string } | null;
  if (!sessionResult || sessionResult.data.status !== "verified") return json({ error: "검증되지 않은 기록입니다." }, 409);
  const session = sessionResult.data;
  const entry: Entry = {
    id: crypto.randomUUID(),
    festivalId: session.festivalId,
    lineupVersion: session.lineupVersion,
    nickname,
    installationHash: session.installationHash,
    elapsedMs: session.elapsedMs!,
    accuracy: session.accuracy!,
    speed: session.speed!,
    errorCount: session.errorCount!,
    createdAt: new Date().toISOString(),
  };
  const { selected, updated } = await updateLeaderboard(session.festivalId, session.installationHash, entry);
  const consumed = await store.setJSON(`ticket/${ticketHash}`, { ...ticketResult.data, consumed: true }, { onlyIfMatch: ticketResult.etag });
  if (!consumed.modified) return json({ error: "이미 사용된 등록 티켓입니다." }, 409);
  await store.setJSON(`session/${session.runId}`, { ...session, status: "registered" }, { onlyIfMatch: sessionResult.etag });
  const rank = updated.findIndex((item) => item.installationHash === session.installationHash) + 1;
  return json({ entry: publicEntry(selected, session.installationHash), rank });
}

async function listLeaderboard(request: Request, context: Context) {
  const requestUrl = new URL(request.url);
  const festivalId = requestUrl.searchParams.get("festivalId") ?? "";
  if (!isFestivalId(festivalId)) return json({ error: "지원하지 않는 페스티벌입니다." }, 400);
  const requestIdentity = await identity(request, context);
  const entries = await store.get(`leaderboard/${festivalId}/${LINEUP_VERSION}`, { type: "json", consistency: "strong" }) as Entry[] | null;
  return json({ entries: (entries ?? []).slice(0, 50).map((entry) => publicEntry(entry, requestIdentity.installationHash)) });
}

export default async (request: Request, context: Context) => {
  const origin = request.headers.get("origin");
  const sameOrigin = !origin || origin === new URL(request.url).origin;
  const allowed = (Netlify.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((item) => item.trim()).includes(origin ?? "");
  if (!sameOrigin && !allowed) return json({ error: "허용되지 않은 출처입니다." }, 403);
  try {
    const path = new URL(request.url).pathname;
    if (request.method === "POST" && path.endsWith("/runs/start")) return await startRun(request, context);
    if (request.method === "POST" && path.endsWith("/runs/complete")) return await completeRun(request);
    if (request.method === "POST" && path.endsWith("/leaderboards/register")) return await register(request, context);
    if (request.method === "GET" && path.endsWith("/leaderboards")) return await listLeaderboard(request, context);
    return json({ error: "Not found" }, 404);
  } catch (error) {
    const code = error instanceof Error ? error.message : "SERVER_ERROR";
    console.error(code);
    return json({ error: code === "RATE_LIMITED" ? "잠시 후 다시 시도해 주세요." : "리더보드 서버 오류가 발생했습니다." }, code === "RATE_LIMITED" ? 429 : 500);
  }
};

export const config: Config = {
  path: "/api/leaderboard/*",
  method: ["GET", "POST"],
};

