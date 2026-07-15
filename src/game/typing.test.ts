import { describe, expect, it } from "vitest";
import { calculateAccuracy, calculateSpeed, compareTypedValue, formatTime, normalizeTypingText, normalizeTypingUnit, splitGraphemes } from "./typing";

describe("typing helpers", () => {
  it("keeps Korean syllables as individual graphemes", () => {
    expect(splitGraphemes("더 발룬티어스")).toEqual(["더", " ", "발", "룬", "티", "어", "스"]);
  });

  it("normalizes case, unicode, whitespace, and dash variants", () => {
    expect(normalizeTypingText("  The Jesus – Mary Chain  ")).toBe("the jesus - mary chain");
  });

  it("accepts case-insensitive English input", () => {
    expect(compareTypedValue("KHRUANGBIN", "khruangbin").complete).toBe(true);
    expect(normalizeTypingUnit("K")).toBe(normalizeTypingUnit("k"));
  });

  it("reports the first incorrect prefix position", () => {
    expect(compareTypedValue("KHRUANGBIN", "KHRUANH")).toMatchObject({ complete: false, mismatchIndex: 6, matchedLength: 6 });
  });

  it("calculates result metrics", () => {
    expect(calculateAccuracy(97, 100)).toBe(97);
    expect(calculateSpeed(300, 60000)).toBe(300);
    expect(formatTime(138420)).toBe("02:18.42");
  });
});
