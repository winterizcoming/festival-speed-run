export type TraceEvent = {
  atMs: number;
  artistIndex: number;
  action: "insert" | "backspace" | "enter" | "composition-commit";
  value?: string;
  inputType?: string;
};

function normalize(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase("en-US").replace(/[‐‑‒–—―]/g, "-").replace(/\s+/g, " ").trim();
}

function graphemes(value: string) {
  return Array.from(new Intl.Segmenter(["ko", "en"], { granularity: "grapheme" }).segment(value), (part) => part.segment);
}

export function verifyTrace(lineup: readonly string[], trace: TraceEvent[], elapsedMs: number) {
  if (!Number.isInteger(elapsedMs) || elapsedMs < Math.max(3000, lineup.join("").length * 20)) throw new Error("IMPOSSIBLE_DURATION");
  if (!Array.isArray(trace) || trace.length < lineup.length || trace.length > 12_000) throw new Error("INVALID_TRACE_LENGTH");

  let lastAt = -1;
  let artistIndex = 0;
  let currentValue = "";
  let totalKeystrokes = 0;
  let correctKeystrokes = 0;
  let errorCount = 0;

  for (const event of trace) {
    if (!Number.isFinite(event.atMs) || event.atMs < lastAt || event.atMs > elapsedMs + 1500) throw new Error("INVALID_EVENT_TIME");
    if (event.artistIndex !== artistIndex) throw new Error("INVALID_ARTIST_ORDER");
    if (["insertFromPaste", "insertFromDrop", "insertReplacementText"].includes(event.inputType ?? "")) throw new Error("PASTE_NOT_ALLOWED");
    lastAt = event.atMs;

    if (event.action === "enter") {
      if (normalize(currentValue) !== normalize(lineup[artistIndex] ?? "")) throw new Error("INCORRECT_ENTER");
      artistIndex += 1;
      currentValue = "";
      continue;
    }

    if (event.action === "composition-commit" && event.value === currentValue) continue;
    if (typeof event.value !== "string" || event.value.length > 180) throw new Error("INVALID_INPUT");
    const before = graphemes(currentValue);
    const after = graphemes(event.value);
    const inserted = Math.max(0, after.length - before.length);
    if (inserted > 1 && event.inputType !== "insertCompositionText" && event.action !== "composition-commit") throw new Error("MULTI_INSERT_NOT_ALLOWED");
    if (inserted > 0) {
      const target = graphemes(lineup[artistIndex] ?? "");
      for (let index = 0; index < inserted; index += 1) {
        totalKeystrokes += 1;
        if (normalize(after[before.length + index] ?? "") === normalize(target[before.length + index] ?? "")) correctKeystrokes += 1;
        else errorCount += 1;
      }
    }
    currentValue = event.value;
  }

  if (artistIndex !== lineup.length || currentValue !== "") throw new Error("INCOMPLETE_RUN");
  return {
    accuracy: totalKeystrokes === 0 ? 100 : (correctKeystrokes / totalKeystrokes) * 100,
    speed: totalKeystrokes / elapsedMs * 60_000,
    errorCount,
    totalKeystrokes,
  };
}

