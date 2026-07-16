import { describe, expect, it } from "vitest";
import { verifyTrace, type TraceEvent } from "../../netlify/functions/_shared/verify";

const validTrace: TraceEvent[] = [
  { atMs: 100, artistIndex: 0, action: "insert", value: "a", inputType: "insertText" },
  { atMs: 200, artistIndex: 0, action: "enter", value: "a" },
  { atMs: 300, artistIndex: 1, action: "insert", value: "나", inputType: "insertCompositionText" },
  { atMs: 301, artistIndex: 1, action: "composition-commit", value: "나", inputType: "insertCompositionText" },
  { atMs: 400, artistIndex: 1, action: "enter", value: "나" },
];

describe("server trace verifier", () => {
  it("replays case-insensitive English and Korean IME input", () => {
    expect(verifyTrace(["A", "나"], validTrace, 4000)).toMatchObject({ accuracy: 100, errorCount: 0, totalKeystrokes: 2 });
  });

  it("rejects paste events", () => {
    const pasted = validTrace.map((event, index) => index === 0 ? { ...event, inputType: "insertFromPaste" } : event);
    expect(() => verifyTrace(["A", "나"], pasted, 4000)).toThrow("PASTE_NOT_ALLOWED");
  });

  it("rejects artists completed out of order", () => {
    const invalid = validTrace.map((event, index) => index === 0 ? { ...event, artistIndex: 1 } : event);
    expect(() => verifyTrace(["A", "나"], invalid, 4000)).toThrow("INVALID_ARTIST_ORDER");
  });
});

