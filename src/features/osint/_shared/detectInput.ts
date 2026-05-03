/* =============================================================================
 * OSINT — INPUT TYPE DETECTOR
 * -----------------------------------------------------------------------------
 * Looks at a raw string (or File) and decides which engine should handle it.
 *
 * Order of checks matters — email is tested before username because an email
 * also looks like a username if you only check for "no spaces".
 *
 * To add a new input type:
 *   1. Add the type to OsintInputType in ./types.ts
 *   2. Add a regex / detector branch below
 *   3. Wire the engine in ../runOsint.ts
 * =========================================================================== */

import type { OsintInputType } from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// India-friendly: optional +91 / 0 prefix, 10 digits starting 6-9.
const PHONE_IN_RE = /^(?:\+?91[-\s]?|0)?[6-9]\d{9}$/;
const URL_RE = /^(https?:\/\/|www\.)[^\s]+\.[^\s]+/i;
// Username: 3–32 chars, letters/digits/._-, no spaces, no @.
const USERNAME_RE = /^[a-zA-Z0-9._-]{3,32}$/;

/** Detect the type of an OSINT input. */
export const detectInputType = (raw: string | File): OsintInputType => {
  if (typeof raw !== "string") return "image";
  const v = raw.trim();
  if (!v) return "unknown";
  // Strip spaces inside phone numbers like "+91 98765 43210" before matching.
  const phoneCandidate = v.replace(/[\s-]/g, "");
  if (EMAIL_RE.test(v)) return "email";
  if (URL_RE.test(v)) return "url";
  if (PHONE_IN_RE.test(phoneCandidate)) return "phone";
  if (USERNAME_RE.test(v)) return "username";
  return "unknown";
};
