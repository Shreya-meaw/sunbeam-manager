// Shared shapes for the security-lookup function. Mirrored in
// src/features/securityHub/types.ts for the browser.

export type QueryType = "ip" | "domain" | "url" | "email" | "hash" | "phone" | "instagram";
export type SectionStatus = "ok" | "empty" | "unavailable";
export type Tone = "danger" | "warn" | "ok" | "muted";

export interface Row {
  label: string;
  value: string;
  href?: string;
}

export interface ListItem {
  title: string;
  subtitle?: string;
  badge?: string;
  tone?: Tone;
  href?: string;
}

export interface Section {
  id: string;
  title: string;
  source: string;
  status: SectionStatus;
  note?: string;
  rows?: Row[];
  list?: ListItem[];
}

export interface Highlight {
  tone: Tone;
  text: string;
}

export interface ExternalLink {
  label: string;
  href: string;
  description: string;
}

export interface LookupResult {
  query: string;
  type: QueryType;
  normalized: string;
  sections: Section[];
  highlights: Highlight[];
  links: ExternalLink[];
  generatedAt: string;
}

export const unavailable = (id: string, title: string, source: string, note: string): Section => ({
  id, title, source, status: "unavailable", note,
});

export const empty = (id: string, title: string, source: string, note: string): Section => ({
  id, title, source, status: "empty", note,
});
