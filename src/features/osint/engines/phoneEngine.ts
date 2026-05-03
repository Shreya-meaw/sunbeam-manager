/* =============================================================================
 * OSINT — PHONE ENGINE (real backend)
 * -----------------------------------------------------------------------------
 * Thin client. The backend handles:
 *   • Numverify (or equivalent) carrier + region + line-type lookup
 *   • Spam-reports / community reputation lookup
 *   • India-specific format normalization
 *
 * No fallback — see _shared/apiClient.ts.
 * =========================================================================== */

import type { OsintReport } from "../_shared/types";
import { analyzeViaBackend } from "../_shared/apiClient";

export const runPhoneEngine = async (input: string | File): Promise<OsintReport> => {
  if (typeof input !== "string") {
    throw new Error("Phone engine expects a string input.");
  }
  return analyzeViaBackend(
    { input: input.replace(/[\s-]/g, ""), type: "phone" },
    { timeoutMs: 20_000, retries: 1 },
  );
};
