// Input type detection + normalisation. Mirrored in src/features/securityHub/detect.ts.

import type { QueryType } from "./types.ts";

const IPV4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const IPV6 = /^(?=.*:)[0-9a-f:]{2,39}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HASH = /^([a-f0-9]{32}|[a-f0-9]{40}|[a-f0-9]{64})$/i;
const DOMAIN = /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;
const PHONE = /^\+?[\d\s\-().]{7,20}$/;
const IG_USER = /^[A-Za-z0-9._]{1,30}$/;

const isPrivateIp = (ip: string) =>
  /^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) || /^(::1|fe80:|fc|fd)/i.test(ip);

export type Detected = { type: QueryType; value: string; domain?: string } | { error: string };

export function detectQuery(raw: string, forced: QueryType | "auto"): Detected {
  const q = raw.trim();

  const igFromUrl = q.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/i)?.[1];
  if (forced === "instagram" || (forced === "auto" && (igFromUrl || /^@[A-Za-z0-9._]{1,30}$/.test(q)))) {
    const u = (igFromUrl ?? q.replace(/^@/, "")).toLowerCase();
    if (!IG_USER.test(u)) return { error: "Instagram usernames use only letters, numbers, dots and underscores (max 30)." };
    return { type: "instagram", value: u };
  }

  const pick = (t: QueryType): Detected => {
    switch (t) {
      case "ip": {
        if (!IPV4.test(q) && !IPV6.test(q)) return { error: "That is not a valid IP address." };
        if (isPrivateIp(q)) return { error: "That is a private/local IP address — it has no public records." };
        return { type: "ip", value: q.toLowerCase() };
      }
      case "email":
        if (!EMAIL.test(q) || q.length > 254) return { error: "That is not a valid email address." };
        return { type: "email", value: q.toLowerCase() };
      case "hash":
        if (!HASH.test(q)) return { error: "Hashes must be MD5 (32), SHA-1 (40) or SHA-256 (64) hex characters." };
        return { type: "hash", value: q.toLowerCase() };
      case "phone":
        if (!PHONE.test(q) || q.replace(/\D/g, "").length < 7) return { error: "That is not a valid phone number." };
        return { type: "phone", value: q };
      case "url": {
        try {
          const u = new URL(/^https?:\/\//i.test(q) ? q : `https://${q}`);
          if (!DOMAIN.test(u.hostname)) return { error: "That link does not have a valid domain name." };
          return { type: "url", value: u.toString(), domain: u.hostname.toLowerCase().replace(/^www\./, "") };
        } catch {
          return { error: "That is not a valid link." };
        }
      }
      case "domain": {
        let host = q.toLowerCase();
        try { if (/^https?:\/\//.test(host)) host = new URL(host).hostname; } catch { /* keep */ }
        host = host.replace(/^www\./, "").replace(/\/.*$/, "");
        if (!DOMAIN.test(host)) return { error: "That is not a valid domain name." };
        return { type: "domain", value: host, domain: host };
      }
      default:
        return { error: "Unsupported type." };
    }
  };

  if (forced !== "auto") return pick(forced);

  if (IPV4.test(q) || IPV6.test(q)) return pick("ip");
  if (EMAIL.test(q)) return pick("email");
  if (HASH.test(q)) return pick("hash");
  if (/^https?:\/\//i.test(q) || (/^[^\s]+\.[a-z]{2,}\/\S*/i.test(q) && !q.includes("@"))) return pick("url");
  if (DOMAIN.test(q.replace(/^www\./i, ""))) return pick("domain");
  if (PHONE.test(q)) return pick("phone");
  return { error: "Couldn't tell what this is. Enter an IP, website, email, file hash, phone number or @instagram username — or pick a type." };
}
