/* =============================================================================
 * OSINT — SHARED TYPE DEFINITIONS
 * -----------------------------------------------------------------------------
 * Every OSINT engine (username/email/image/url/phone) returns data in the same
 * shape so the unified report renderer can display them uniformly.
 *
 * Edit this file when you need to:
 *   • Add a new input type
 *   • Add a new finding/evidence field
 *   • Change the risk-level thresholds
 * =========================================================================== */

/** All inputs the OSINT module knows how to analyze. */
export type OsintInputType =
  | "username"
  | "email"
  | "image"
  | "url"
  | "phone"
  | "unknown";

/** Severity buckets — drives the colored risk meter in the UI. */
export type RiskLevel = "low" | "medium" | "high";

/** A single intelligence "hit" — one platform, one breach, one match, etc. */
export interface OsintFinding {
  /** Stable id used as React key. */
  id: string;
  /** Short headline shown in the report card. */
  title: string;
  /** Optional longer human explanation. */
  detail?: string;
  /** Severity contribution (0–100). Aggregator weights this. */
  severity: number;
  /** External source URL when available — proves the finding. */
  source?: string;
  /** Tag bucket so UI can group findings. */
  category:
    | "footprint"
    | "breach"
    | "impersonation"
    | "malicious"
    | "misuse"
    | "metadata"
    | "reputation";
}

/** Tamper-proof evidence record. Every report carries one or more of these. */
export interface OsintEvidence {
  /** ISO timestamp of when this evidence was captured. */
  timestamp: string;
  /** Free-text label — e.g. "VirusTotal response" or "EXIF metadata". */
  label: string;
  /** Sanitized payload that was hashed (kept for transparency). */
  payload: string;
  /** SHA-256 hash of `payload` — proves the payload wasn't altered later. */
  sha256: string;
  /** Original upstream URL when applicable. */
  source?: string;
}

/** Final structured report returned by every engine. */
export interface OsintReport {
  /** Echo of the original input (sanitized — no raw image bytes). */
  input: string;
  /** Detected/forced input type. */
  inputType: OsintInputType;
  /** Aggregated 0–100 risk score. */
  score: number;
  /** Bucketed level derived from `score`. */
  level: RiskLevel;
  /** Plain-English explanation users can read. */
  explanation: string;
  /** Per-module findings. */
  findings: OsintFinding[];
  /** Tamper-proof evidence list. */
  evidence: OsintEvidence[];
  /** Distinct source URLs surfaced by the engine. */
  sources: string[];
  /** ISO timestamp of when the scan finished. */
  generatedAt: string;
  /** Engine version — bump when scoring logic changes. */
  engineVersion: string;
}

/** Shape every engine implements. */
export type OsintEngine = (input: string | File) => Promise<OsintReport>;
