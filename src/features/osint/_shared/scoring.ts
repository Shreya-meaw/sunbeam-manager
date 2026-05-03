/* =============================================================================
 * OSINT — UNIFIED RISK SCORING
 * -----------------------------------------------------------------------------
 * Each finding contributes a "severity" (0–100). We aggregate them using a
 * diminishing-returns formula so that 5 medium findings don't blow past a
 * single critical finding.
 *
 * Formula (per category):
 *   contribution = max(severity in category) * 0.7 + avg(severity in category) * 0.3
 * Final score:
 *   score = min(100, round(weighted sum across categories))
 *
 * Tweak CATEGORY_WEIGHTS to change which threats dominate the score.
 * =========================================================================== */

import type { OsintFinding, RiskLevel } from "./types";

/** How much each category contributes (sums to ~1). Edit to rebalance. */
const CATEGORY_WEIGHTS: Record<OsintFinding["category"], number> = {
  malicious: 0.28,
  breach: 0.22,
  misuse: 0.18,
  impersonation: 0.14,
  metadata: 0.08,
  reputation: 0.06,
  footprint: 0.04,
};

/** Convert a numeric score into a UI-friendly bucket. */
export const toLevel = (score: number): RiskLevel => {
  if (score <= 30) return "low";
  if (score <= 70) return "medium";
  return "high";
};

/** Aggregate findings into a final 0–100 risk score. */
export const computeScore = (findings: OsintFinding[]): number => {
  if (findings.length === 0) return 0;

  let total = 0;
  (Object.keys(CATEGORY_WEIGHTS) as OsintFinding["category"][]).forEach(
    (cat) => {
      const items = findings.filter((f) => f.category === cat);
      if (items.length === 0) return;
      const max = Math.max(...items.map((i) => i.severity));
      const avg = items.reduce((s, i) => s + i.severity, 0) / items.length;
      total += (max * 0.7 + avg * 0.3) * CATEGORY_WEIGHTS[cat];
    },
  );

  return Math.min(100, Math.round(total));
};

/** Convenience: short rationale string used in the report. */
export const explainScore = (
  score: number,
  findings: OsintFinding[],
): string => {
  const lvl = toLevel(score);
  const top = [...findings]
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 2)
    .map((f) => f.title);
  if (findings.length === 0)
    return "No risk indicators detected. The input appears clean against the checks performed.";
  if (lvl === "low")
    return `Low risk (${score}/100). Minor signals: ${top.join(", ")}.`;
  if (lvl === "medium")
    return `Medium risk (${score}/100). Notable issues: ${top.join(", ")}. Review the findings before acting.`;
  return `High risk (${score}/100). Critical issues: ${top.join(", ")}. Treat this input as unsafe and preserve the evidence.`;
};
