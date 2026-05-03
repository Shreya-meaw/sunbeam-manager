/* =============================================================================
 * OSINT — SMART INSIGHTS (frontend-only derivation)
 * -----------------------------------------------------------------------------
 * Reads an existing OsintReport and produces short, human-readable bullets.
 *
 * RULES (intentional):
 *   • No AI, no network calls.
 *   • No assumptions — every insight is a strict count/threshold over data
 *     that already exists in the report.
 *   • Pure function — same input always yields the same output.
 *
 * To add a new insight: append a rule to the RULES array. Each rule returns
 * `null` when it doesn't apply, otherwise an Insight object.
 * =========================================================================== */

import type { OsintReport, OsintFinding } from "./types";

export type InsightSeverity = "low" | "medium" | "high";

export interface OsintInsight {
  /** Stable id used as React key. */
  id: string;
  /** Short headline. */
  title: string;
  /** One-sentence explanation. */
  description: string;
  /** Drives badge color in UI. */
  severity: InsightSeverity;
}

/** Convenience: count findings in a category. */
const countIn = (report: OsintReport, cat: OsintFinding["category"]) =>
  report.findings.filter((f) => f.category === cat).length;

/** Convenience: highest severity in a category (0 if none). */
const maxIn = (report: OsintReport, cat: OsintFinding["category"]) =>
  report.findings
    .filter((f) => f.category === cat)
    .reduce((m, f) => Math.max(m, f.severity), 0);

type Rule = (r: OsintReport) => OsintInsight | null;

const RULES: Rule[] = [
  // Multiple breaches for an email.
  (r) => {
    if (r.inputType !== "email") return null;
    const n = countIn(r, "breach");
    if (n < 2) return null;
    return {
      id: "multi-breach",
      title: `Email found in ${n} breaches`,
      description:
        "This address appears in multiple known data breach datasets. Rotate the password everywhere it was reused.",
      severity: n >= 4 ? "high" : "medium",
    };
  },

  // Single but severe breach.
  (r) => {
    if (r.inputType !== "email") return null;
    if (countIn(r, "breach") !== 1) return null;
    if (maxIn(r, "breach") < 60) return null;
    return {
      id: "severe-breach",
      title: "Email found in a serious breach",
      description: "One high-severity breach matched. Treat the password as compromised.",
      severity: "medium",
    };
  },

  // Username present on many platforms.
  (r) => {
    if (r.inputType !== "username") return null;
    const n = countIn(r, "footprint");
    if (n < 3) return null;
    return {
      id: "multi-platform",
      title: `Username detected on ${n} platforms`,
      description:
        "The same handle is publicly reachable on several services — combined, these accounts can leak personal context.",
      severity: n >= 6 ? "high" : "medium",
    };
  },

  // Possible impersonation account(s).
  (r) => {
    const n = countIn(r, "impersonation");
    if (n === 0) return null;
    return {
      id: "impersonation",
      title:
        n === 1
          ? "Possible impersonation account detected"
          : `${n} possible impersonation accounts detected`,
      description:
        "Lookalike profiles can be used to deceive contacts. Review and report any account that isn't yours.",
      severity: n >= 2 ? "high" : "medium",
    };
  },

  // Website flagged as malicious.
  (r) => {
    if (r.inputType !== "url") return null;
    if (countIn(r, "malicious") === 0) return null;
    return {
      id: "unsafe-url",
      title: "Website flagged as unsafe",
      description:
        "One or more threat intel sources marked this URL as malicious. Do not open it on a personal device.",
      severity: maxIn(r, "malicious") >= 70 ? "high" : "medium",
    };
  },

  // Image reused across sources.
  (r) => {
    if (r.inputType !== "image") return null;
    if (countIn(r, "misuse") === 0) return null;
    return {
      id: "image-misuse",
      title: "Image reused across other sources",
      description:
        "Matches were found on other public pages. Confirm whether each use is authorized.",
      severity: maxIn(r, "misuse") >= 70 ? "high" : "medium",
    };
  },

  // Sensitive metadata in image (EXIF GPS etc.).
  (r) => {
    if (r.inputType !== "image") return null;
    if (countIn(r, "metadata") === 0) return null;
    return {
      id: "image-metadata",
      title: "Image carries identifying metadata",
      description:
        "EXIF or similar metadata can reveal location and device. Strip metadata before re-sharing.",
      severity: maxIn(r, "metadata") >= 60 ? "medium" : "low",
    };
  },

  // Phone reputation hits.
  (r) => {
    if (r.inputType !== "phone") return null;
    if (countIn(r, "reputation") === 0) return null;
    return {
      id: "phone-reputation",
      title: "Phone number has reputation flags",
      description:
        "Public reports associate this number with spam or scam activity. Treat unsolicited contact with caution.",
      severity: maxIn(r, "reputation") >= 60 ? "high" : "medium",
    };
  },

  // Fully clean — useful positive insight.
  (r) => {
    if (r.findings.length > 0) return null;
    return {
      id: "all-clear",
      title: "No risk indicators detected",
      description:
        "None of the checks performed surfaced a problem. Re-run periodically — public data changes.",
      severity: "low",
    };
  },
];

/** Run every rule and collect the insights that fired. */
export const generateInsights = (report: OsintReport): OsintInsight[] =>
  RULES.map((rule) => rule(report)).filter(
    (i): i is OsintInsight => i !== null,
  );
