/* =============================================================================
 * OSINT — FINDING AUDIT METADATA
 * -----------------------------------------------------------------------------
 * Maps each finding to auditing context:
 *   • rule        — exact rule id triggered (the finding.id)
 *   • engine      — upstream API / engine name
 *   • module      — file/function in the codebase that produced it
 *   • remediation — concrete next steps for the auditor / end user
 *
 * Resolution order: exact id → id-prefix → category fallback.
 * =========================================================================== */

import type { OsintFinding } from "./types";

export interface FindingAudit {
  /** Full rule identifier (same value as finding.id). */
  rule: string;
  /** Rule family prefix — e.g. "gsb", "em", "p", "un", "i". */
  ruleFamily: string;
  /** Stable per-finding identifier (== finding.id). */
  findingId: string;
  engine: string;
  module: string;
  remediation: string;
}

interface PrefixSpec {
  engine: string;
  module: string;
}

/** Maps the finding.id prefix to the engine + source module that produced it. */
const PREFIX_MAP: Record<string, PrefixSpec> = {
  gsb: { engine: "Google Safe Browsing v4", module: "supabase/functions/osint-analyze/index.ts → analyzeUrl()" },
  em:  { engine: "Abstract Email Validation", module: "supabase/functions/osint-analyze/index.ts → analyzeEmail()" },
  p:   { engine: "IPQualityScore — phone",   module: "supabase/functions/osint-analyze/index.ts → analyzePhone()" },
  un:  { engine: "Platform existence probe",  module: "supabase/functions/osint-analyze/index.ts → analyzeUsername()" },
  i:   { engine: "Sightengine moderation",    module: "supabase/functions/osint-analyze/index.ts → analyzeImage()" },
};

/** Per-rule remediation copy — keyed by exact finding.id. */
const RULE_REMEDIATION: Record<string, string> = {
  // URL
  "gsb-clean":   "No action required. Continue normal browsing hygiene; re-scan if the URL is later shared in suspicious contexts.",
  // Email
  "em-disp":     "Treat communications from this address as untrusted. Block sign-ups from disposable email providers in your auth flow.",
  "em-free":     "Informational. Free providers are common; combine with other signals before acting.",
  "em-deliv":    "Verify the address with the owner via a second channel before sending sensitive content.",
  "em-mx":       "Reject this address — the domain has no mail servers. Consider blocking the domain in your allowlist.",
  "em-q":        "Lower trust score: require additional verification (2FA, secondary email) before granting access.",
  "em-ok":       "No action required.",
  // Phone
  "p-fraud":     "Do NOT share credentials, codes, or financial info. Block the number; report to your carrier and local fraud line.",
  "p-abuse":     "Block immediately. Report to the IPQS abuse network and your telecom provider.",
  "p-voip":      "Treat with caution — VOIP is often used to spoof identity. Verify caller via a known channel.",
  "p-spam":      "Block and report as spam.",
  "p-meta":      "Informational metadata only.",
  "p-ok":        "No action required.",
  // Username
  "un-none":     "No public accounts found. Re-scan periodically; absence today does not guarantee absence tomorrow.",
  // Image
  "i-nsfw":      "Do not share or host. If discovered on your platform, remove and follow CSAM / NSFW takedown procedures.",
  "i-weap":      "Review for policy violation. Escalate to moderation if user-submitted.",
  "i-drug":      "Review for policy violation. Escalate to moderation if user-submitted.",
  "i-gore":      "Restrict visibility, apply content warnings, or remove per platform policy.",
  "i-off":       "Review for hate-symbol policy. Remove if confirmed.",
  "i-df":        "Possible synthetic media — do not trust as evidence. Cross-verify via reverse image search and provenance tools (C2PA).",
  "i-ok":        "No harmful content detected. No action required.",
};

/** Category-level fallback when no per-rule entry exists. */
const CATEGORY_REMEDIATION: Record<OsintFinding["category"], string> = {
  footprint:     "Account exists publicly. Audit privacy settings, lock down the profile, or request removal if impersonation is suspected.",
  breach:        "Rotate the password everywhere it was reused. Enable 2FA. Monitor for credential-stuffing attempts.",
  impersonation: "Report the impersonating account to the platform. Preserve URLs and screenshots as evidence.",
  malicious:     "Do not visit, download, or share. Block at network/firewall level and warn affected users.",
  misuse:        "Apply moderation policy: takedown, content warning, or restriction depending on context.",
  metadata:      "Informational only — combine with other findings before acting.",
  reputation:    "Use as a confidence signal. Cross-check before making access decisions.",
};

/** Match a finding.id to its prefix bucket (longest match wins). */
const matchPrefix = (id: string): PrefixSpec | undefined => {
  const dashIdx = id.indexOf("-");
  if (dashIdx === -1) return PREFIX_MAP[id];
  const prefix = id.slice(0, dashIdx);
  return PREFIX_MAP[prefix];
};

export function getFindingAudit(finding: OsintFinding): FindingAudit {
  const spec = matchPrefix(finding.id);
  const dashIdx = finding.id.indexOf("-");
  const ruleFamily = dashIdx === -1 ? finding.id : finding.id.slice(0, dashIdx);
  return {
    rule: finding.id,
    ruleFamily,
    findingId: finding.id,
    engine: spec?.engine ?? "Internal heuristic",
    module: spec?.module ?? "src/features/osint/_shared/scoring.ts",
    remediation: RULE_REMEDIATION[finding.id] ?? CATEGORY_REMEDIATION[finding.category],
  };
}
