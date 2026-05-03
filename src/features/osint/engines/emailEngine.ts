/* =============================================================================
 * OSINT — EMAIL ENGINE (real backend)
 * -----------------------------------------------------------------------------
 * Thin client. The backend handles:
 *   • Have I Been Pwned lookup (API key stays server-side)
 *   • DNS MX record validation
 *   • Disposable-domain blacklist + reputation scoring
 *
 * No fallback — see _shared/apiClient.ts.
 * =========================================================================== */

import type { OsintReport } from "../_shared/types";
import { analyzeViaBackend } from "../_shared/apiClient";

export const runEmailEngine = async (input: string | File): Promise<OsintReport> => {
  if (typeof input !== "string") {
    throw new Error("Email engine expects a string input.");
  }
  return analyzeViaBackend(
    { input: input.trim().toLowerCase(), type: "email" },
    { timeoutMs: 30_000, retries: 1 },
  );
};
