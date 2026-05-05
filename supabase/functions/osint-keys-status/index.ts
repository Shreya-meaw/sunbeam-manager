// Returns which OSINT API keys are configured (booleans only — never the values).
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const status = {
    sightengine: Boolean(Deno.env.get("SIGHTENGINE_API_USER") && Deno.env.get("SIGHTENGINE_API_SECRET")),
    googleSafeBrowsing: Boolean(Deno.env.get("GOOGLE_SAFE_BROWSING_API_KEY")),
    abstractEmail: Boolean(Deno.env.get("ABSTRACT_EMAIL_API_KEY")),
    ipqs: Boolean(Deno.env.get("IPQS_API_KEY")),
  };
  return new Response(JSON.stringify(status), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
