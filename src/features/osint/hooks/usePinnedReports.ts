/* =============================================================================
 * OSINT — usePinnedReports HOOK
 * -----------------------------------------------------------------------------
 * Reactive view over pinnedStore.
 * =========================================================================== */

import { useCallback, useEffect, useState } from "react";
import {
  loadPinned,
  togglePinned,
  subscribePinned,
} from "@/features/osint/_shared/pinnedStore";

export interface UsePinnedReportsState {
  pinnedIds: string[];
  toggle: (id: string) => void;
  isPinned: (id: string) => boolean;
}

export const usePinnedReports = (): UsePinnedReportsState => {
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => loadPinned());

  useEffect(() => subscribePinned(() => setPinnedIds(loadPinned())), []);

  const toggle = useCallback((id: string) => {
    togglePinned(id);
  }, []);

  const isPinnedFn = useCallback(
    (id: string) => pinnedIds.includes(id),
    [pinnedIds],
  );

  return { pinnedIds, toggle, isPinned: isPinnedFn };
};
