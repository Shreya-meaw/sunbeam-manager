/* =============================================================================
 * OSINT — NEXT-STEP GUIDANCE
 * -----------------------------------------------------------------------------
 * Reads an OsintReport and produces concrete, actionable steps the user
 * should take. Pure function, no network calls.
 * =========================================================================== */

import type { OsintReport, OsintFinding } from "./types";

export type StepUrgency = "info" | "recommended" | "urgent";

export interface NextStep {
  id: string;
  title: string;
  description: string;
  urgency: StepUrgency;
  link?: { label: string; href: string };
}

const has = (r: OsintReport, cat: OsintFinding["category"]) =>
  r.findings.some((f) => f.category === cat);

export const generateNextSteps = (r: OsintReport): NextStep[] => {
  const steps: NextStep[] = [];

  if (r.inputType === "email") {
    if (has(r, "breach")) {
      steps.push({
        id: "email-pw",
        title: "Change passwords immediately",
        description:
          "Rotate the password for this email on every site, especially banking and email itself. Use a unique password per site.",
        urgency: "urgent",
      });
      steps.push({
        id: "email-2fa",
        title: "Enable two-factor authentication (2FA)",
        description: "Turn on 2FA — preferably an authenticator app — to block account takeover even if a password leaks again.",
        urgency: "urgent",
      });
    }
    if (r.findings.some((f) => f.id === "email-disposable")) {
      steps.push({
        id: "email-disp",
        title: "Treat with caution",
        description: "Disposable addresses are commonly used to bypass verification — verify the sender's identity through another channel.",
        urgency: "recommended",
      });
    }
    if (r.findings.some((f) => f.id === "email-mx-none")) {
      steps.push({
        id: "email-fake",
        title: "Likely a fake email address",
        description: "The domain has no mail servers. Do not use it for password resets or important communication.",
        urgency: "recommended",
      });
    }
  }

  if (r.inputType === "phone") {
    if (has(r, "reputation")) {
      steps.push({
        id: "phone-block",
        title: "Block and report this number",
        description:
          "Block on your phone and report it to your carrier. In India: forward SMS spam to 1909 or use the Sanchar Saathi portal.",
        urgency: "urgent",
        link: { label: "Sanchar Saathi", href: "https://sancharsaathi.gov.in/" },
      });
    }
    steps.push({
      id: "phone-noshare",
      title: "Never share OTPs",
      description: "Legitimate companies will never ask for an OTP, password, or PIN over the phone.",
      urgency: "info",
    });
  }

  if (r.inputType === "username") {
    if (has(r, "impersonation")) {
      steps.push({
        id: "user-report",
        title: "Report impersonating accounts",
        description: "Use each platform's impersonation/identity-theft form. Provide a link to your real account as proof.",
        urgency: "urgent",
      });
    }
    if (r.findings.filter((f) => f.category === "footprint").length >= 3) {
      steps.push({
        id: "user-audit",
        title: "Audit your public footprint",
        description:
          "Make accounts you no longer use private or delete them. The fewer profiles, the smaller the attack surface.",
        urgency: "recommended",
      });
    }
  }

  if (r.inputType === "image") {
    if (r.findings.some((f) => f.id === "img-gps")) {
      steps.push({
        id: "img-strip",
        title: "Strip metadata before sharing",
        description: "The image contains GPS coordinates. Re-export it without EXIF (most phones have a 'remove location' option).",
        urgency: "urgent",
      });
    }
    if (has(r, "misuse")) {
      steps.push({
        id: "img-dmca",
        title: "Consider a takedown request",
        description: "If your image is being reused without permission, file a DMCA / copyright takedown with the hosting platform.",
        urgency: "recommended",
      });
    }
  }

  if (r.inputType === "url" && has(r, "malicious")) {
    steps.push({
      id: "url-avoid",
      title: "Do not open this URL",
      description:
        "If you already clicked it, run an antivirus scan, change passwords entered on the page, and clear browser data.",
      urgency: "urgent",
    });
  }

  if (steps.length === 0) {
    steps.push({
      id: "all-clear",
      title: "Stay vigilant",
      description: "No urgent action required. Re-scan periodically — public records change over time.",
      urgency: "info",
    });
  }
  return steps;
};
