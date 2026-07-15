import { describe, expect, it } from "vitest";
import { lineup, lineupRows, totalArtists } from "./pentaport2026";

describe("Pentaport 2026 lineup", () => {
  it("contains the 58 Figma lineup text layers in order", () => {
    expect(totalArtists).toBe(58);
    expect(lineup[0].name).toBe("KHRUANGBIN");
    expect(lineup[17].name).toBe("QWER");
    expect(lineup[18].name).toBe("MASSIVE ATTACK");
    expect(lineup[39].name).toBe("할로우 잰");
    expect(lineup[37].name).toBe("TURTLE ISLAND");
    expect(lineup[40].name).toBe("PIXIES");
    expect(lineup[45].name).toBe("감귤서리단");
    expect(lineup[57].name).toBe("팻햄스터 & 강뉴");
  });

  it("preserves the visual row grouping", () => {
    expect(lineupRows.fri).toHaveLength(5);
    expect(lineupRows.sat).toHaveLength(6);
    expect(lineupRows.sun).toHaveLength(4);
  });
});
