/* =============================================================================
 * OSINT — DEBUG EVENTS HOOK
 * -----------------------------------------------------------------------------
 * Reactive view over debugStore. Components re-render on every event update.
 * =========================================================================== */

import { useEffect, useState } from "react";
import {
  clearDebugEvents,
  getDebugEvents,
  subscribeDebug,
  type DebugEvent,
} from "../_shared/debugStore";

export const useOsintDebug = () => {
  const [events, setEvents] = useState<DebugEvent[]>(() => getDebugEvents());
  useEffect(() => subscribeDebug(setEvents), []);
  return { events, clear: clearDebugEvents };
};
