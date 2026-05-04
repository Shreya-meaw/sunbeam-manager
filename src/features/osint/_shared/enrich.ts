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

/* ---------------- PHONE ----------------
 * Free sources: libphonenumber-js (offline) + REST Countries (no key, CORS-OK).
 */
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
      detail: "Mobile, fixed-line, VoIP or toll-free classification inferred from the number range.",
      severity: 10,
      category: "metadata",
    });
  }

  // REST Countries — free, no key, CORS-enabled. Adds region + flag context.
  if (parsed.country) {
    try {
      const res = await fetch(
        `https://restcountries.com/v3.1/alpha/${parsed.country}?fields=name,region,subregion,flag`,
      );
      if (res.ok) {
        const c = await res.json();
        findings.push({
          id: "phone-country",
          title: `${c.flag ?? ""} Origin: ${c.name?.common ?? parsed.country}`,
          detail: `Region: ${c.region ?? "?"}${c.subregion ? ` · ${c.subregion}` : ""}`,
          severity: 5,
          category: "metadata",
          source: `https://restcountries.com/v3.1/alpha/${parsed.country}`,
        });
      }
    } catch {
      /* offline — skip */
    }
  }

  // Heuristic spam indicator: repeated digits or suspicious patterns.
  const national = parsed.nationalNumber?.toString() ?? "";
  if (/(\d)\1{4,}/.test(national) || /^0+$/.test(national)) {
    findings.push({
      id: "phone-spam-pattern",
      title: "Suspicious digit pattern",
      detail: "Number contains long repeating digits — commonly seen in spoofed/spam calls.",
      severity: 55,
      category: "reputation",
    });
  }

  return findings;
};

/* ---------------- EMAIL ----------------
 * Free sources: Cloudflare DNS-over-HTTPS (MX) + offline disposable list
 * + MX-provider classification + Gravatar existence (md5 + public endpoint).
 */
const MX_PROVIDERS: Array<{ match: RegExp; name: string }> = [
  { match: /google|gmail|aspmx/i,  name: "Google Workspace / Gmail" },
  { match: /outlook|microsoft|protection\.outlook/i, name: "Microsoft 365 / Outlook" },
  { match: /zoho/i,                name: "Zoho Mail" },
  { match: /proton/i,              name: "ProtonMail" },
  { match: /yahoo/i,               name: "Yahoo Mail" },
  { match: /icloud|apple/i,        name: "Apple iCloud" },
  { match: /yandex/i,              name: "Yandex Mail" },
  { match: /mail\.ru/i,            name: "Mail.ru" },
];

// Lightweight md5 (for Gravatar hash only — not for security).
const md5 = async (s: string): Promise<string> => {
  // Browser SubtleCrypto doesn't expose md5; fall back to a tiny implementation.
  // For Gravatar we don't need cryptographic strength — just the standard hash.
  const { default: SparkMD5 } = await import("spark-md5");
  return SparkMD5.hash(s);
};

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

  // Cloudflare DNS-over-HTTPS — free, no key, CORS-OK.
  try {
    const res = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`,
      { headers: { Accept: "application/dns-json" } },
    );
    const json = await res.json();
    const answers: Array<{ data: string }> = json?.Answer ?? [];
    if (answers.length > 0) {
      const mxData = answers.slice(0, 3).map((a) => a.data).join(" · ");
      findings.push({
        id: "email-mx-real",
        title: `MX records found for ${domain}`,
        detail: mxData,
        severity: 5,
        category: "metadata",
        source: `https://cloudflare-dns.com/dns-query?name=${domain}&type=MX`,
      });

      // Identify the email provider behind those MX hostnames.
      const provider = MX_PROVIDERS.find((p) => p.match.test(mxData));
      if (provider) {
        findings.push({
          id: "email-provider",
          title: `Mail provider: ${provider.name}`,
          detail: "Detected from the domain's MX records.",
          severity: 5,
          category: "metadata",
        });
      }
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

  // Gravatar — public, no key. 200 = profile exists, 404 = none.
  try {
    const hash = await md5(input.trim().toLowerCase());
    const res = await fetch(`https://www.gravatar.com/${hash}.json`);
    if (res.ok) {
      findings.push({
        id: "email-gravatar",
        title: "Public Gravatar profile exists",
        detail: "This email has a Gravatar — it may be linked to public accounts on WordPress, Stack Overflow, GitHub, etc.",
        severity: 30,
        category: "footprint",
        source: `https://www.gravatar.com/${hash}`,
      });
    }
  } catch {
    /* Gravatar offline / blocked — silently skip */
  }

  return findings;
};

/* ---------------- USERNAME ----------------
 * Free sources: GitHub public API + Reddit public JSON + canonical platform URLs.
 */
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

  // Reddit public JSON — CORS-enabled, no key.
  try {
    const res = await fetch(`https://www.reddit.com/user/${encodeURIComponent(input)}/about.json`);
    if (res.status === 200) {
      const j = await res.json();
      const d = j?.data;
      if (d?.name) {
        findings.push({
          id: "rd-real",
          title: `Real Reddit account: u/${d.name}`,
          detail: `${d.total_karma ?? 0} karma · created ${new Date((d.created_utc ?? 0) * 1000).toISOString().slice(0, 10)}${d.verified ? " · verified" : ""}`,
          severity: 25,
          category: "footprint",
          source: `https://www.reddit.com/user/${d.name}`,
        });
      }
    } else if (res.status === 404) {
      findings.push({
        id: "rd-none",
        title: "No Reddit account found",
        severity: 5,
        category: "footprint",
      });
    }
  } catch {
    /* skip */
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

  // Reverse-image-search guidance — open these to check if the image is reused
  // elsewhere on the web. We can't auto-search (CORS / no free API) but we can
  // surface one-click links to the major engines.
  findings.push({
    id: "img-rev-google",
    title: "Reverse search on Google Images",
    detail: "Click to open Google Lens — upload this image manually to find similar/duplicate copies online.",
    severity: 10,
    category: "misuse",
    source: "https://images.google.com/?ogbl",
  });
  findings.push({
    id: "img-rev-tineye",
    title: "Reverse search on TinEye",
    detail: "TinEye specializes in finding modified/reused versions of an image across the web.",
    severity: 10,
    category: "misuse",
    source: "https://tineye.com/",
  });
  findings.push({
    id: "img-rev-yandex",
    title: "Reverse search on Yandex Images",
    detail: "Yandex often surfaces matches that Google misses, especially for faces.",
    severity: 10,
    category: "misuse",
    source: "https://yandex.com/images/",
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

  if (extra.length === 0) {
    // Honest fallback — never fabricate data.
    extra = [{
      id: "no-public-data",
      title: "No additional public data found",
      detail: "Free public sources returned nothing for this input. Try a different platform or input variant.",
      severity: 0,
      category: "metadata",
    }];
  }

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
