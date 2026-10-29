// Phone number parsing with Google's libphonenumber metadata (offline, free).

import { parsePhoneNumberFromString } from "npm:libphonenumber-js@1.12.42/max";
import { unavailable, type Highlight, type Row, type Section } from "./types.ts";

const TYPE_LABEL: Record<string, string> = {
  MOBILE: "Mobile", FIXED_LINE: "Landline", FIXED_LINE_OR_MOBILE: "Landline or mobile", TOLL_FREE: "Toll-free",
  PREMIUM_RATE: "Premium-rate", SHARED_COST: "Shared cost", VOIP: "Internet (VoIP)", PERSONAL_NUMBER: "Personal number",
  PAGER: "Pager", UAN: "Company (UAN)", VOICEMAIL: "Voicemail",
};

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

export function phoneInfo(raw: string, highlights: Highlight[]): { section: Section; e164?: string; national?: string; country?: string } {
  const src = "libphonenumber (Google numbering plan data)";
  const p = parsePhoneNumberFromString(raw, "IN");
  if (!p) return { section: unavailable("phone", "Number details", src, "This does not look like a phone number.") };
  const valid = p.isValid();
  const type = p.getType();
  const rows: Row[] = [
    { label: "International format", value: p.formatInternational() },
    { label: "National format", value: p.formatNational() },
    { label: "Country", value: p.country ? `${regionNames.of(p.country) ?? p.country} (${p.country})` : `+${p.countryCallingCode}` },
    { label: "Valid number", value: valid ? "Yes" : "No — this number does not exist in the numbering plan" },
    { label: "Line type", value: type ? TYPE_LABEL[type] ?? type : "Unknown" },
    { label: "Carrier", value: "Not available from free data (numbers can be ported between carriers)" },
  ];
  if (!valid) highlights.push({ tone: "danger", text: "This number is not valid in its country's numbering plan — it may be spoofed." });
  if (type === "VOIP") highlights.push({ tone: "warn", text: "This is an internet (VoIP) number — often used to hide the caller's identity." });
  if (type === "PREMIUM_RATE") highlights.push({ tone: "danger", text: "Premium-rate number — calling it back can cost a lot of money." });
  if (p.country && raw.trim().startsWith("+") && p.country !== "IN") {
    highlights.push({ tone: "warn", text: `International number from ${regionNames.of(p.country) ?? p.country}. Be careful with unexpected calls or WhatsApp messages from abroad.` });
  }
  return {
    section: { id: "phone", title: "Number details", source: src, status: "ok", rows },
    e164: p.number,
    national: p.nationalNumber,
    country: p.country,
  };
}
