/* =============================================================================
 * OSINT — useOsintMode hook
 * -----------------------------------------------------------------------------
 * React binding for modeStore. Re-renders the consumer whenever the mode
 * changes (locally or from another tab).
 * =========================================================================== */

import { useEffect, useState } from "react";
import {
  getOsintMode,
  setOsintMode,
  subscribeOsintMode,
  hasBackendConfigured,
  type OsintMode,
} from "../_shared/modeStore";

export const useOsintMode = () => {
  const [mode, setMode] = useState<OsintMode>(() => getOsintMode());

  useEffect(() => subscribeOsintMode(setMode), []);

  return {
    mode,
    setMode: (m: OsintMode) => {
      setOsintMode(m); // store will fire listeners
    },
    backendConfigured: hasBackendConfigured(),
  };
};
