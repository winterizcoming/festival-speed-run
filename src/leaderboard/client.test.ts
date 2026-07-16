import { beforeEach, describe, expect, it, vi } from "vitest";
import { getLeaderboard } from "./client";

beforeEach(() => window.localStorage.clear());

describe("leaderboard client contract", () => {
  it("uses the online API for listing runs", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      return new Response(JSON.stringify({ entries: [] }), { status: 200 });
    });
    const entries = await getLeaderboard("pentaport-2026");
    expect(entries).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fetchMock.mockRestore();
  });
});
