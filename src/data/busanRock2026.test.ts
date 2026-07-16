import { describe, expect, it } from "vitest";
import { busanRock2026Map, lineup, lineupRows, totalArtists } from "./busanRock2026";

describe("Busan Rock Festival 2026 lineup", () => {
  it("contains the 41 requested artists in day order", () => {
    expect(totalArtists).toBe(41);
    expect(lineup[0].name).toBe("Avenged Sevenfold");
    expect(lineup[13].name).toBe("hathaw9y");
    expect(lineup[14].name).toBe("Megadeth");
    expect(lineup[25].name).toBe("프랭클리");
    expect(lineup[26].name).toBe("송골매");
    expect(lineup[40].name).toBe("카더가든");
    expect(busanRock2026Map.caption).toBe("BUSAN ROCK FESTIVAL 2026");
  });

  it("preserves the poster-style row grouping", () => {
    expect(lineupRows.fri).toHaveLength(4);
    expect(lineupRows.sat).toHaveLength(4);
    expect(lineupRows.sun).toHaveLength(4);
  });
});
