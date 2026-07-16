import type { BestRecord } from "../types";

const BEST_RECORD_KEY_PREFIX = "festival-speed-best-v1";

export function loadBestRecord(mapId = "pentaport-2026"): BestRecord | null {
  try {
    const value = window.localStorage.getItem(`${BEST_RECORD_KEY_PREFIX}:${mapId}`);
    return value ? (JSON.parse(value) as BestRecord) : null;
  } catch {
    return null;
  }
}

export function saveBestRecord(mapId: string, record: BestRecord): void {
  try {
    window.localStorage.setItem(`${BEST_RECORD_KEY_PREFIX}:${mapId}`, JSON.stringify(record));
  } catch {
    // localStorage can be unavailable in private browsing contexts.
  }
}
