/* =============================================================================
 * OSINT — EVIDENCE & SHA-256 HASHING
 * -----------------------------------------------------------------------------
 * Evidence is what makes the report legally usable: every record is a
 * timestamp + sanitized payload + SHA-256 hash. The hash means anyone can
 * later verify the payload wasn't altered after the scan.
 *
 * Hashing runs entirely in the browser using SubtleCrypto — no payload ever
 * leaves the device.
 * =========================================================================== */

import type { OsintEvidence } from "./types";

/** Compute a hex-encoded SHA-256 digest of a UTF-8 string. */
export const sha256Hex = async (input: string): Promise<string> => {
  const data = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

/** Build a single evidence record. The payload is JSON-stringified for hash stability. */
export const makeEvidence = async (
  label: string,
  payload: unknown,
  source?: string,
): Promise<OsintEvidence> => {
  const serialized =
    typeof payload === "string" ? payload : JSON.stringify(payload);
  return {
    timestamp: new Date().toISOString(),
    label,
    payload: serialized,
    sha256: await sha256Hex(serialized),
    source,
  };
};
