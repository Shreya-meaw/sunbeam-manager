/* =============================================================================
 * OSINT — AI EMAIL ASSESSMENT CLIENT
 * Calls the `osint-email-ai` backend function, which collects email signals
 * server-side and asks Lovable AI to summarize them.
 * =========================================================================== */

import { supabase } from "@/integrations/supabase/client";
import type { RiskLevel } from "./types";

export interface EmailAiSignal {
  id: string;
  title: string;
  detail?: string;
  severity: number;
  category: string;
  source: string;
}

export interface EmailAiAssessment {
  riskLevel: RiskLevel;
  confidence: number;
  headline: string;
  summary: string;
  keyFindings: { title: string; significance: RiskLevel; explanation: string }[];
  nextSteps: { action: string; reason: string; priority: "now" | "soon" | "later" }[];
  limitations: string[];
}

export interface EmailAiResult {
  email: string;
  domain: string;
  assessment: EmailAiAssessment;
  signals: EmailAiSignal[];
  generatedAt: string;
  model: string;
}

export class EmailAiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "EmailAiError";
    this.status = status;
  }
}

export const assessEmailWithAi = async (email: string): Promise<EmailAiResult> => {
  const { data, error } = await supabase.functions.invoke("osint-email-ai", { body: { email } });
  if (error) {
    // FunctionsHttpError carries the original Response in `context`.
    const ctx = (error as { context?: Response }).context;
    let message = "The AI assessment could not be generated. Please try again.";
    let status: number | undefined;
    if (ctx && typeof ctx.json === "function") {
      status = ctx.status;
      try {
        const body = await ctx.json();
        if (body?.error) message = String(body.error);
      } catch { /* keep default */ }
    }
    throw new EmailAiError(message, status);
  }
  if (!data?.assessment) throw new EmailAiError("The AI returned an empty assessment.");
  return data as EmailAiResult;
};
