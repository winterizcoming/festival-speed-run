import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

const storage = new Map<string, string>();
Object.defineProperty(window, "localStorage", {
  configurable: true,
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, String(value)),
    removeItem: (key: string) => storage.delete(key),
    clear: () => storage.clear(),
  },
});

class ResizeObserverStub {
  observe() {}
  disconnect() {}
}
Object.defineProperty(window, "ResizeObserver", { configurable: true, value: ResizeObserverStub });
Object.defineProperty(globalThis, "ResizeObserver", { configurable: true, value: ResizeObserverStub });
Element.prototype.scrollIntoView = () => {};

vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
  const url = String(input);
  if (url.endsWith("/runs/start")) {
    return new Response(JSON.stringify({
      runId: "test-run",
      token: "test-token",
      festivalId: "pentaport-2026",
      lineupVersion: "2026-lineup-v1",
      eligibleStartAt: Date.now(),
      expiresAt: Date.now() + 30 * 60_000,
      mode: "online",
    }), { status: 200 });
  }
  if (url.endsWith("/runs/complete")) {
    return new Response(JSON.stringify({ ticket: "test-ticket", runId: "test-run", expiresAt: Date.now() + 15 * 60_000, mode: "online" }), { status: 200 });
  }
  if (url.endsWith("/leaderboards/register")) {
    return new Response(JSON.stringify({ entry: { id: "test-entry", festivalId: "pentaport-2026", lineupVersion: "2026-lineup-v1", nickname: "TEST", elapsedMs: 120000, accuracy: 98, speed: 300, errorCount: 2, createdAt: new Date().toISOString() }, rank: 1 }), { status: 200 });
  }
  return new Response(JSON.stringify({ entries: [] }), { status: 200 });
}));
