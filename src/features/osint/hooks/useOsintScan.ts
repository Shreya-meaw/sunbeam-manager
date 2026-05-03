/* =============================================================================
 * OSINT — useOsintScan HOOK
 * -----------------------------------------------------------------------------
 * Encapsulates "kick off a scan, expose loading + result + error". Components
 * stay clean: one hook does the work.
 * =========================================================================== */

import { useCallback, useState } from "react";
import { runOsint } from "@/features/osint/runOsint";
import type { OsintReport, OsintInputType } from "@/features/osint/_shared/types";
import { addEntry } from "@/features/osint/_shared/historyStore";

export interface UseOsintScanState {
  loading: boolean;
  report: OsintReport | null;
  error: string | null;
  scan: (input: string | File, forcedType?: OsintInputType) => Promise<void>;
  reset: () => void;
}

export const useOsintScan = (): UseOsintScanState => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<OsintReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const scan = useCallback(async (input: string | File, forcedType?: OsintInputType) => {
    setLoading(true);
    setError(null);
    setReport(null);
    try {
      const result = await runOsint(input, forcedType);
      setReport(result);
      // Auto-persist to local history so the user can revisit it later.
      addEntry(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setReport(null);
    setError(null);
  }, []);

  return { loading, report, error, scan, reset };
};
