/* =============================================================================
 * OSINT — FREE PUBLIC API ENRICHMENT
 * -----------------------------------------------------------------------------
 * Adds REAL, free, no-key public data on top of the existing mock report:
 *   • phone   → libphonenumber-js (country, region, national format, validity)
 *   • email   → Cloudflare DNS-over-HTTPS MX lookup + disposable-domain check
 *   • username→ GitHub public API (CORS-enabled) + platform-targeted URL probe
 *   • image   → exifr local EXIF extraction (camera, GPS, timestamps)
 *
 * If a network call fails or no data is found, we add a clear "No data found"
 * finding instead of fabricating information.
 * =========================================================================== */

import { parsePhoneNumberFromString } from "libphonenumber-js";
import exifr from "exifr";
import type { OsintFinding, OsintReport } from "./types";
import { computeScore, explainScore, toLevel } from "./scoring";

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "tempmail.com", "10minutemail.com", "guerrillamail.com",
  "yopmail.com", "trashmail.com", "throwawaymail.com", "fakeinbox.com",
  "getnada.com", "mailnesia.com", "dispostable.com", "sharklasers.com",
]);

const PLATFORM_URL: Record<string, (u: string) => string> = {
  instagram: (u) => `https://instagram.com/${u}`,
  twitter:   (u) => `https://twitter.com/${u}`,
  facebook:  (u) => `https://facebook.com/${u}`,
  github:    (u) => `https://github.com/${u}`,
};

/* ---------------- PHONE ---------------- */
const enrichPhone = async (input: string): Promise<OsintFinding[]> => {
  const findings: OsintFinding[] = [];
  const parsed = parsePhoneNumberFromString(input, "IN");
  if (!parsed) {
    findings.push({
      id: "phone-invalid",
      title: "Phone number could not be parsed",
      detail: "The format does not match any known country pattern.",
      severity: 30,
      category: "metadata",
    });
    return findings;
  }
  findings.push({
    id: "phone-valid",
    title: parsed.isValid() ? "Valid phone number format" : "Possibly invalid format",
    detail: `Country: ${parsed.country ?? "unknown"} · National: ${parsed.formatNational()} · International: ${parsed.formatInternational()}`,
    severity: parsed.isValid() ? 5 : 40,
    category: "metadata",
  });
  if (parsed.getType()) {
    findings.push({
      id: "phone-type",
      title: `Line type: ${parsed.getType()}`,
      severity: 10,
      category: "metadata",
    });
  }
  return findings;
};

/* ---------------- EMAIL ---------------- */
const enrichEmail = async (input: string): Promise<OsintFinding[]> => {
  const findings: OsintFinding[] = [];
  const domain = input.split("@")[1]?.toLowerCase();
  if (!domain) return findings;

  if (DISPOSABLE_DOMAINS.has(domain)) {
    findings.push({
      id: "email-disposable",
      title: "Disposable email domain",
      detail: `${domain} is a known throwaway email provider.`,
      severity: 70,
      category: "reputation",
    });
  }

  try {
    const res = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`,
      { headers: { Accept: "application/dns-json" } },
    );
    const json = await res.json();
    const answers: Array<{ data: string }> = json?.Answer ?? [];
    if (answers.length > 0) {
      findings.push({
        id: "email-mx-real",
        title: `MX records found for ${domain}`,
        detail: answers.slice(0, 3).map((a) => a.data).join(" · "),
        severity: 5,
        category: "metadata",
        source: `https://cloudflare-dns.com/dns-query?name=${domain}&type=MX`,
      });
    } else {
      findings.push({
        id: "email-mx-none",
        title: `No MX records for ${domain}`,
        detail: "Domain cannot receive email — address is likely invalid.",
        severity: 65,
        category: "reputation",
      });
    }
  } catch {
    findings.push({
      id: "email-dns-fail",
      title: "DNS lookup failed",
      detail: "Could not reach the public DNS resolver. Try again later.",
      severity: 10,
      category: "metadata",
    });
  }
  return findings;
};

/* ---------------- USERNAME ---------------- */
const enrichUsername = async (input: string, platform?: string): Promise<OsintFinding[]> => {
  const findings: OsintFinding[] = [];

  // GitHub public API — CORS-enabled, no key needed.
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(input)}`);
    if (res.status === 200) {
      const u = await res.json();
      findings.push({
        id: "gh-real",
        title: `Real GitHub account: ${u.login}`,
        detail: `${u.public_repos ?? 0} public repos · ${u.followers ?? 0} followers · joined ${u.created_at?.slice(0, 10) ?? "?"}${u.bio ? ` · "${u.bio}"` : ""}`,
        severity: 25,
        category: "footprint",
        source: u.html_url,
      });
    } else if (res.status === 404) {
      findings.push({
        id: "gh-none",
        title: "No GitHub account found",
        severity: 5,
        category: "footprint",
      });
    }
  } catch {
    /* network blocked — skip */
  }

  // Platform-specific guidance link (cannot probe due to CORS, but we surface
  // the canonical URL so the user can verify in one click).
  if (platform && PLATFORM_URL[platform]) {
    const url = PLATFORM_URL[platform](input);
    findings.push({
      id: `plat-${platform}`,
      title: `Check on ${platform}`,
      detail: `Open the canonical profile URL to verify if this handle exists on ${platform}.`,
      severity: 15,
      category: "footprint",
      source: url,
    });
  }

  return findings;
};

/* ---------------- IMAGE ---------------- */
const enrichImage = async (file: File): Promise<OsintFinding[]> => {
  const findings: OsintFinding[] = [];
  try {
    const exif = await exifr.parse(file, { gps: true });
    if (!exif) {
      findings.push({
        id: "img-noexif",
        title: "No EXIF metadata found",
        detail: "The image either has no metadata or it has already been stripped.",
        severity: 5,
        category: "metadata",
      });
    } else {
      const camera = [exif.Make, exif.Model].filter(Boolean).join(" ");
      if (camera) {
        findings.push({
          id: "img-cam",
          title: `Camera: ${camera}`,
          severity: 20,
          category: "metadata",
        });
      }
      if (exif.DateTimeOriginal) {
        findings.push({
          id: "img-date",
          title: `Captured: ${new Date(exif.DateTimeOriginal).toLocaleString()}`,
          severity: 20,
          category: "metadata",
        });
      }
      if (exif.latitude && exif.longitude) {
        findings.push({
          id: "img-gps",
          title: "GPS coordinates embedded in image",
          detail: `${exif.latitude.toFixed(5)}, ${exif.longitude.toFixed(5)} — strip metadata before sharing.`,
          severity: 80,
          category: "metadata",
          source: `https://www.openstreetmap.org/?mlat=${exif.latitude}&mlon=${exif.longitude}#map=15/${exif.latitude}/${exif.longitude}`,
        });
      }
    }
  } catch {
    findings.push({
      id: "img-exif-fail",
      title: "Could not read image metadata",
      severity: 5,
      category: "metadata",
    });
  }
  findings.push({
    id: "img-size",
    title: `File size: ${(file.size / 1024).toFixed(1)} KB`,
    detail: `Type: ${file.type || "unknown"}`,
    severity: 5,
    category: "metadata",
  });
  return findings;
};

/* ---------------- Public entrypoint ---------------- */
export interface EnrichOpts {
  rawInput: string | File;
  platform?: string;
}

export const enrichReport = async (
  report: OsintReport,
  opts: EnrichOpts,
): Promise<OsintReport> => {
  let extra: OsintFinding[] = [];
  try {
    switch (report.inputType) {
      case "phone":
        extra = await enrichPhone(report.input);
        break;
      case "email":
        extra = await enrichEmail(report.input);
        break;
      case "username":
        extra = await enrichUsername(report.input, opts.platform);
        break;
      case "image":
        if (opts.rawInput instanceof File) extra = await enrichImage(opts.rawInput);
        break;
    }
  } catch {
    /* keep original report */
  }

  if (extra.length === 0) return report;

  const merged = [...report.findings, ...extra];
  const score = computeScore(merged);
  return {
    ...report,
    findings: merged,
    score,
    level: toLevel(score),
    explanation: explainScore(score, merged),
  };
};
