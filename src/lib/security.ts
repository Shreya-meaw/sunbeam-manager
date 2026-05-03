/* =============================================================================
 * FRONTEND SECURITY UTILITIES
 * -----------------------------------------------------------------------------
 * Lightweight helpers for input validation, sanitization, safe logging and
 * token handling. These are presentation-layer protections only — server-side
 * validation and authorization remain mandatory.
 * =========================================================================== */

import { z } from "zod";

/* -- Validation schemas ---------------------------------------------------- */
export const emailSchema = z
  .string()
  .trim()
  .email({ message: "Invalid email address" })
  .max(254, { message: "Email is too long" });

export const urlSchema = z
  .string()
  .trim()
  .url({ message: "Invalid URL" })
  .max(2048, { message: "URL is too long" })
  .refine((u) => /^https?:\/\//i.test(u), { message: "URL must start with http(s)://" });

export const usernameSchema = z
  .string()
  .trim()
  .min(2, { message: "Username is too short" })
  .max(64, { message: "Username is too long" })
  .regex(/^[a-zA-Z0-9._-]+$/, { message: "Only letters, numbers, dot, underscore and dash allowed" });

export const phoneSchema = z
  .string()
  .trim()
  .max(20, { message: "Phone is too long" })
  .regex(/^\+?[0-9\s-]{6,20}$/, { message: "Invalid phone number" });

export const freeTextSchema = z
  .string()
  .trim()
  .min(1, { message: "Cannot be empty" })
  .max(2000, { message: "Text is too long" });

/**
 * Strip control chars and HTML-tag-like sequences from arbitrary text.
 * NEVER feed the result into dangerouslySetInnerHTML — React already escapes
 * children. This is a defense-in-depth pass for logs, exports and URLs.
 */
export const sanitizeText = (value: string): string =>
  value
    // remove null + control chars except newline/tab
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    // strip script-ish sequences
    .replace(/<\/?(script|iframe|object|embed)[^>]*>/gi, "")
    .trim();

/** Mask sensitive identifiers for safe display/logging. */
export const maskEmail = (email: string): string => {
  const [user, domain] = email.split("@");
  if (!user || !domain) return "***";
  const head = user.slice(0, 2);
  return `${head}${"*".repeat(Math.max(1, user.length - 2))}@${domain}`;
};

export const maskToken = (token: string): string =>
  token.length <= 8 ? "***" : `${token.slice(0, 4)}…${token.slice(-2)}`;

/**
 * Production-safe logger. Drops everything in non-dev builds and masks
 * obviously sensitive payloads (emails / bearer tokens) when it does log.
 */
export const safeLog = (label: string, payload?: unknown): void => {
  if (!import.meta.env.DEV) return;
  let safe: unknown = payload;
  if (typeof payload === "string") {
    safe = payload
      .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer ***")
      .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, (m) => maskEmail(m));
  }
  // eslint-disable-next-line no-console
  console.debug(`[traana] ${label}`, safe);
};

/* -- Token handling -------------------------------------------------------- */
const TOKEN_KEY = "traana_auth_token";

/**
 * In-memory token cache. We keep the token in JS memory (cleared on tab
 * close) and mirror a short-lived copy to sessionStorage so a page refresh
 * doesn't log the user out. We deliberately avoid localStorage to reduce
 * exposure if any third-party script is ever injected.
 */
let memoryToken: string | null = null;

export const setAuthToken = (token: string | null): void => {
  memoryToken = token;
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* sessionStorage may be unavailable in some embeds — memory still works */
  }
};

export const getAuthToken = (): string | null => {
  if (memoryToken) return memoryToken;
  try {
    memoryToken = sessionStorage.getItem(TOKEN_KEY);
  } catch {
    memoryToken = null;
  }
  return memoryToken;
};

export const clearAuthToken = (): void => setAuthToken(null);

/**
 * Friendly message for common API failure shapes. Returns null when status
 * is OK so callers can fall through to their own success handling.
 */
export const friendlyApiError = (status: number): string | null => {
  if (status >= 200 && status < 300) return null;
  if (status === 401 || status === 403) return "Your session has expired. Please sign in again.";
  if (status === 429) return "You're sending requests a bit too fast. Please wait a moment and try again.";
  if (status >= 500) return "The service is temporarily unavailable. Please try again shortly.";
  if (status >= 400) return "We couldn't process that request. Please check your input.";
  return "Something went wrong.";
};
