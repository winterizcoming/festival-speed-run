import { describe, expect, it } from "vitest";
import { festivalMaps } from "../data/festivals";
import { festivalLineups } from "../../netlify/functions/_shared/catalog";

describe("server lineup catalog", () => {
  it.each(festivalMaps)("keeps $id in sync with the client map", (festival) => {
    expect(festivalLineups[festival.id]).toEqual(festival.lineup.map((artist) => artist.name));
  });
});
