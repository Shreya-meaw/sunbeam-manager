import { useEffect, useState } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Settings as SettingsIcon, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface KeyStatus {
  sightengine: boolean;
  googleSafeBrowsing: boolean;
  abstractEmail: boolean;
  ipqs: boolean;
}

const ROWS: { key: keyof KeyStatus; label: string; usedFor: string }[] = [
  { key: "sightengine",        label: "Sightengine",            usedFor: "Image risk analysis (NSFW, weapons, deepfake)" },
  { key: "googleSafeBrowsing", label: "Google Safe Browsing",   usedFor: "Website / URL safety checks" },
  { key: "abstractEmail",      label: "Abstract Email API",     usedFor: "Email validity & reputation" },
  { key: "ipqs",               label: "IPQualityScore",         usedFor: "Phone number fraud & spam intelligence" },
];

const IntegrationsSettings = () => {
  const [status, setStatus] = useState<KeyStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("osint-keys-status");
        if (!active) return;
        if (error) throw error;
        setStatus(data as KeyStatus);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Failed to load key status");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <ToolPageLayout
      titleKey="settings.integrations.title"
      descKey="settings.integrations.desc"
      title="Integration Settings"
      description="API keys for external intelligence providers. Keys are stored as encrypted server-side secrets — they never appear in the frontend bundle and are only used during runtime API calls."
      icon={<SettingsIcon className="h-6 w-6" />}
    >
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">External providers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading && (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="h-4 w-4 animate-spin" /> Checking configured keys…
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 text-destructive text-sm">
                <AlertCircle className="h-4 w-4" /> {error}
              </div>
            )}
            {status && ROWS.map(({ key, label, usedFor }) => {
              const ok = status[key];
              return (
                <div key={key} className="flex items-start justify-between gap-4 rounded-lg border border-border p-3">
                  <div>
                    <div className="font-medium">{label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{usedFor}</div>
                  </div>
                  {ok ? (
                    <Badge variant="secondary" className="gap-1 shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Configured
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="gap-1 shrink-0">
                      <AlertCircle className="h-3.5 w-3.5" /> Missing
                    </Badge>
                  )}
                </div>
              );
            })}
            <p className="text-xs text-muted-foreground pt-2">
              To add or rotate a key, ask the assistant to update it — keys are stored as server-side secrets and are never exposed to the browser.
            </p>
          </CardContent>
        </Card>
      </div>
    </ToolPageLayout>
  );
};

export default IntegrationsSettings;
