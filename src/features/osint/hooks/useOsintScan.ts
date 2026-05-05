/* =============================================================================
 * OSINT — useOsintScan HOOK
 * -----------------------------------------------------------------------------
 * Encapsulates "kick off a scan, expose loading + result + error". Now also
 * runs free-API enrichment after the base scan and exposes computed next steps.
 * =========================================================================== */

import { useCallback, useMemo, useState } from "react";
import { runOsint } from "@/features/osint/runOsint";
import type { OsintReport, OsintInputType } from "@/features/osint/_shared/types";
import { addEntry } from "@/features/osint/_shared/historyStore";
import { enrichReport } from "@/features/osint/_shared/enrich";
import { generateNextSteps, type NextStep } from "@/features/osint/_shared/nextSteps";
import { supabase } from "@/integrations/supabase/client";

export interface UseOsintScanState {
  loading: boolean;
  report: OsintReport | null;
  nextSteps: NextStep[];
  error: string | null;
  scan: (input: string | File, forcedType?: OsintInputType, platform?: string) => Promise<void>;
  reset: () => void;
}

export const useOsintScan = (): UseOsintScanState => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<OsintReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const scan = useCallback(
    async (input: string | File, forcedType?: OsintInputType, platform?: string) => {
      setLoading(true);
      setError(null);
      setReport(null);
      try {
        const base = await runOsint(input, forcedType);
        const enriched = await enrichReport(base, { rawInput: input, platform });
        setReport(enriched);
        addEntry(enriched);
        // Best-effort persistence to scan_history (silently ignored if not signed in).
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from("scan_history").insert([{
              user_id: user.id,
              input: enriched.input,
              input_type: enriched.inputType,
              score: Math.round(enriched.score),
              level: enriched.level,
              report: enriched as unknown as Record<string, unknown>,
            }]);
            });
          }
        } catch (persistErr) {
          console.warn("scan_history persist failed", persistErr);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Scan failed.");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const reset = useCallback(() => {
    setReport(null);
    setError(null);
  }, []);

  const nextSteps = useMemo(() => (report ? generateNextSteps(report) : []), [report]);

  return { loading, report, nextSteps, error, scan, reset };
};
