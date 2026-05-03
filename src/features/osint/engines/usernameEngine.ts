/* =============================================================================
 * OSINT — USERNAME ENGINE (real backend)
 * -----------------------------------------------------------------------------
 * Thin client. All multi-platform probing lives on YOUR backend
 * (POST /api/osint/analyze with type="username"). The backend is responsible
 * for:
 *   • Parallel HTTP probes against the platform URL patterns
 *   • Timeout per platform + ignoring individual failures
 *   • Impersonation/typo-variant detection
 *   • Building the OsintReport (findings, evidence, score)
 *
 * No fallback — see _shared/apiClient.ts.
 * =========================================================================== */

import type { OsintReport } from "../_shared/types";
import { analyzeViaBackend } from "../_shared/apiClient";

export const runUsernameEngine = async (input: string | File): Promise<OsintReport> => {
  if (typeof input !== "string") {
    throw new Error("Username engine expects a string input.");
  }
  return analyzeViaBackend(
    { input: input.trim(), type: "username" },
    { timeoutMs: 45_000, retries: 1 },
  );
};
