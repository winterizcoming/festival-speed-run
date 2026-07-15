import type { BestRecord } from "../types";

const BEST_RECORD_KEY = "pentaport-2026-speed-best-v1";

export function loadBestRecord(): BestRecord | null {
  try {
    const value = window.localStorage.getItem(BEST_RECORD_KEY);
    return value ? (JSON.parse(value) as BestRecord) : null;
  } catch {
    return null;
  }
}

export function saveBestRecord(record: BestRecord): void {
  try {
    window.localStorage.setItem(BEST_RECORD_KEY, JSON.stringify(record));
  } catch {
    // localStorage can be unavailable in private browsing contexts.
  }
}
