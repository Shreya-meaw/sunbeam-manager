/* =============================================================================
 * OSINT — SCAN HISTORY STORAGE
 * -----------------------------------------------------------------------------
 * Persists past OsintReports in localStorage so users can revisit them from
 * the dashboard. Pure browser storage — no backend required.
 *
 * Key design choices:
 *   • Each entry gets a unique `id` (timestamp + random) so React keys are stable
 *   • Capped at MAX_ENTRIES to prevent unbounded growth (oldest dropped first)
 *   • Cross-tab sync via a custom event so any open tab updates instantly
 *   • All functions are sync + safe to call during SSR (guarded by `window` check)
 *
 * To swap to a real backend later: replace `loadAll` / `addEntry` / `removeEntry`
 * / `clearAll` with API calls. The hook + UI stay identical.
 * =========================================================================== */

import type { OsintReport } from "./types";

const STORAGE_KEY = "traana_osint_history";
const CHANGE_EVENT = "traana:osint-history-changed";
const MAX_ENTRIES = 50;

export interface OsintHistoryEntry {
  /** Stable unique id for list rendering and routing. */
  id: string;
  /** ISO timestamp when the entry was saved (== report.generatedAt). */
  savedAt: string;
  /** The full report — re-rendered as-is by the detail view. */
  report: OsintReport;
}

/** SSR-safe accessor. */
const safeStorage = (): Storage | null =>
  typeof window === "undefined" ? null : window.localStorage;

/** Notify listeners in the SAME tab (storage event only fires cross-tab). */
const broadcast = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
};

/** Read every saved entry, newest first. Returns [] on parse failure. */
export const loadAll = (): OsintHistoryEntry[] => {
  const s = safeStorage();
  if (!s) return [];
  try {
    const raw = s.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/** Look up a single entry by id. */
export const getById = (id: string): OsintHistoryEntry | undefined =>
  loadAll().find((e) => e.id === id);

/** Append a new report and trim to MAX_ENTRIES. */
export const addEntry = (report: OsintReport): OsintHistoryEntry => {
  const s = safeStorage();
  const entry: OsintHistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    savedAt: report.generatedAt,
    report,
  };
  if (!s) return entry;
  const next = [entry, ...loadAll()].slice(0, MAX_ENTRIES);
  s.setItem(STORAGE_KEY, JSON.stringify(next));
  broadcast();
  return entry;
};

/** Remove a single entry by id. */
export const removeEntry = (id: string): void => {
  const s = safeStorage();
  if (!s) return;
  const next = loadAll().filter((e) => e.id !== id);
  s.setItem(STORAGE_KEY, JSON.stringify(next));
  broadcast();
};

/** Wipe all history. */
export const clearAll = (): void => {
  const s = safeStorage();
  if (!s) return;
  s.removeItem(STORAGE_KEY);
  broadcast();
};

/**
 * Subscribe to history changes (same-tab via CustomEvent, cross-tab via the
 * native `storage` event). Returns an unsubscribe function.
 */
export const subscribe = (cb: () => void): (() => void) => {
  if (typeof window === "undefined") return () => {};
  const onCustom = () => cb();
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) cb();
  };
  window.addEventListener(CHANGE_EVENT, onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onCustom);
    window.removeEventListener("storage", onStorage);
  };
};
