/* =============================================================================
 * OSINT — RUNTIME MODE STORE
 * -----------------------------------------------------------------------------
 * Tiny vanilla store that decides whether the OSINT module runs in:
 *
 *   • "mock"    — fully frontend, no network. Default. Always available.
 *   • "backend" — POSTs to VITE_OSINT_API_URL/api/osint/analyze.
 *
 * Persisted to localStorage so the choice survives reloads and is shared
 * across tabs (via the storage event).
 * =========================================================================== */

export type OsintMode = "mock" | "backend";

const STORAGE_KEY = "traana_osint_mode";

/** Backend (edge function) is always available now. */
export const hasBackendConfigured = (): boolean => true;

/** Read the persisted mode (defaults to "backend"). */
export const getOsintMode = (): OsintMode => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "backend" || raw === "mock") return raw;
  } catch {
    /* localStorage may be unavailable */
  }
  return "backend";
};

type Listener = (mode: OsintMode) => void;
const listeners = new Set<Listener>();

/** Update the mode and notify subscribers (and other tabs). */
export const setOsintMode = (mode: OsintMode): void => {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l(mode));
};

/** Subscribe to mode changes. Returns an unsubscribe function. */
export const subscribeOsintMode = (l: Listener): (() => void) => {
  listeners.add(l);
  // Cross-tab sync via the native storage event.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && (e.newValue === "mock" || e.newValue === "backend")) {
      l(e.newValue);
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
};
