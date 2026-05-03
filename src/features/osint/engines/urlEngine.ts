/* =============================================================================
 * OSINT — URL ENGINE (real backend)
 * -----------------------------------------------------------------------------
 * Thin client. The backend handles:
 *   • Google Safe Browsing + VirusTotal lookups
 *   • SSL/TLS certificate inspection (issuer, expiry, chain)
 *   • WHOIS + domain age extraction
 *   • Redirect chain follower
 *
 * No fallback — see _shared/apiClient.ts.
 * =========================================================================== */

import type { OsintReport } from "../_shared/types";
import { analyzeViaBackend } from "../_shared/apiClient";

const normalizeUrl = (raw: string): string => {
  const v = raw.trim();
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
};

export const runUrlEngine = async (input: string | File): Promise<OsintReport> => {
  if (typeof input !== "string") {
    throw new Error("URL engine expects a string input.");
  }
  return analyzeViaBackend(
    { input: normalizeUrl(input), type: "url" },
    { timeoutMs: 45_000, retries: 1 },
  );
};
