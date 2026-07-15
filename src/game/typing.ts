export type Comparison = {
  complete: boolean;
  mismatchIndex: number;
  matchedLength: number;
};

export function splitGraphemes(value: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const Segmenter = Intl.Segmenter as unknown as new (locales?: string[], options?: { granularity: "grapheme" }) => {
      segment(value: string): Iterable<{ segment: string }>;
    };
    return Array.from(new Segmenter(["ko", "en"], { granularity: "grapheme" }).segment(value), (part) => part.segment);
  }
  return Array.from(value);
}

export function normalizeTypingText(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en-US")
    .replace(/[‐‑‒–—―]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeTypingUnit(value: string): string {
  return value.normalize("NFKC").toLocaleLowerCase("en-US");
}

export function compareTypedValue(target: string, typed: string): Comparison {
  const normalizedTarget = normalizeTypingText(target);
  const normalizedTyped = normalizeTypingText(typed);
  const targetUnits = splitGraphemes(normalizedTarget);
  const typedUnits = splitGraphemes(normalizedTyped);
  const limit = Math.min(targetUnits.length, typedUnits.length);
  let matchedLength = 0;

  while (matchedLength < limit && targetUnits[matchedLength] === typedUnits[matchedLength]) {
    matchedLength += 1;
  }

  const mismatchIndex = matchedLength;
  return {
    complete: matchedLength === targetUnits.length && typedUnits.length === targetUnits.length,
    mismatchIndex,
    matchedLength,
  };
}

export function formatTime(elapsedMs: number): string {
  const minutes = Math.floor(elapsedMs / 60000);
  const seconds = Math.floor((elapsedMs % 60000) / 1000);
  const centiseconds = Math.floor((elapsedMs % 1000) / 10);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
}

export function calculateAccuracy(correctKeystrokes: number, totalKeystrokes: number): number {
  if (totalKeystrokes === 0) return 100;
  return (correctKeystrokes / totalKeystrokes) * 100;
}

export function calculateSpeed(totalKeystrokes: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return (totalKeystrokes / elapsedMs) * 60000;
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}
