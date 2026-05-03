/* =============================================================================
 * OSINT — useOsintHistory HOOK
 * -----------------------------------------------------------------------------
 * Reactive view over the history store. Components use this to list, delete,
 * or clear past scans without touching localStorage directly.
 * =========================================================================== */

import { useCallback, useEffect, useState } from "react";
import {
  loadAll,
  removeEntry,
  clearAll,
  subscribe,
  type OsintHistoryEntry,
} from "@/features/osint/_shared/historyStore";

export interface UseOsintHistoryState {
  entries: OsintHistoryEntry[];
  remove: (id: string) => void;
  clear: () => void;
}

export const useOsintHistory = (): UseOsintHistoryState => {
  const [entries, setEntries] = useState<OsintHistoryEntry[]>(() => loadAll());

  useEffect(() => subscribe(() => setEntries(loadAll())), []);

  const remove = useCallback((id: string) => removeEntry(id), []);
  const clear = useCallback(() => clearAll(), []);

  return { entries, remove, clear };
};
