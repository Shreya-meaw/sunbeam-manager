/* =============================================================================
 * SECURITY TOOLS HUB — CLIENT
 * Calls the `security-lookup` backend function. Shapes mirror
 * supabase/functions/security-lookup/types.ts.
 * =========================================================================== */

import { supabase } from "@/integrations/supabase/client";

export type QueryType = "ip" | "domain" | "url" | "email" | "hash" | "phone" | "instagram";
export type QueryTypeOption = QueryType | "auto";
export type SectionStatus = "ok" | "empty" | "unavailable";
export type Tone = "danger" | "warn" | "ok" | "muted";

export interface Row { label: string; value: string; href?: string }
export interface ListItem { title: string; subtitle?: string; badge?: string; tone?: Tone; href?: string }
export interface Section {
  id: string;
  title: string;
  source: string;
  status: SectionStatus;
  note?: string;
  rows?: Row[];
  list?: ListItem[];
}
export interface Highlight { tone: Tone; text: string }
export interface ExternalLink { label: string; href: string; description: string }
export interface LookupResult {
  query: string;
  type: QueryType;
  normalized: string;
  sections: Section[];
  highlights: Highlight[];
  links: ExternalLink[];
  generatedAt: string;
}

export const TYPE_LABEL: Record<QueryType, string> = {
  ip: "IP address",
  domain: "Website / domain",
  url: "Link (URL)",
  email: "Email",
  hash: "File hash",
  phone: "Phone number",
  instagram: "Instagram username",
};

export const lookup = async (query: string, type: QueryTypeOption): Promise<LookupResult> => {
  const { data, error } = await supabase.functions.invoke("security-lookup", { body: { query, type } });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    let message = "The lookup failed. Please try again.";
    if (ctx && typeof ctx.json === "function") {
      try {
        const body = await ctx.json();
        if (body?.error) message = String(body.error);
      } catch { /* keep default */ }
    }
    throw new Error(message);
  }
  if (!data?.sections) throw new Error("The lookup returned no data.");
  return data as LookupResult;
};
