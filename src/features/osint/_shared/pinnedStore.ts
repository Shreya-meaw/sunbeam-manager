/* =============================================================================
 * OSINT — PINNED REPORTS STORE
 * -----------------------------------------------------------------------------
 * Tracks which history entries the user has starred. Stores only the entry
 * IDs — the full report still lives in historyStore.
 *
 * Same SSR-safe + cross-tab sync pattern as historyStore.
 * =========================================================================== */

const STORAGE_KEY = "traana_osint_pinned";
const CHANGE_EVENT = "traana:osint-pinned-changed";

const safeStorage = (): Storage | null =>
  typeof window === "undefined" ? null : window.localStorage;

const broadcast = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
};

/** Read all pinned ids. Returns [] on parse failure. */
export const loadPinned = (): string[] => {
  const s = safeStorage();
  if (!s) return [];
  try {
    const raw = s.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

/** Toggle a single entry's pinned state. Returns the new pinned state. */
export const togglePinned = (id: string): boolean => {
  const s = safeStorage();
  if (!s) return false;
  const current = loadPinned();
  const isPinned = current.includes(id);
  const next = isPinned ? current.filter((x) => x !== id) : [id, ...current];
  s.setItem(STORAGE_KEY, JSON.stringify(next));
  broadcast();
  return !isPinned;
};

/** True when the entry is currently pinned. */
export const isPinned = (id: string): boolean => loadPinned().includes(id);

/** Subscribe to pin changes (same-tab + cross-tab). */
export const subscribePinned = (cb: () => void): (() => void) => {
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
