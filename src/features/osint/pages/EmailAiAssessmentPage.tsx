/* =============================================================================
 * OSINT — AI EMAIL ASSESSMENT PAGE
 * Investigator enters an email → backend gathers OSINT signals → Lovable AI
 * turns them into a risk assessment with recommended next steps.
 * =========================================================================== */

import { useState, type FormEvent } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { RiskBadge } from "@/components/ui/RiskBadge";
import OsintErrorCard from "@/features/osint/components/OsintErrorCard";
import { Sparkles, Loader2, ListChecks, Info, Radar, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { assessEmailWithAi, type EmailAiResult } from "@/features/osint/_shared/emailAiClient";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const priorityStyle: Record<string, string> = {
  now: "bg-risk-high/15 text-risk-high border-risk-high/30",
  soon: "bg-risk-medium/15 text-risk-medium border-risk-medium/30",
  later: "bg-risk-low/15 text-risk-low border-risk-low/30",
};
const priorityLabel: Record<string, string> = { now: "Do now", soon: "Soon", later: "Later" };

const sigDot: Record<string, string> = {
  low: "bg-risk-low",
  medium: "bg-risk-medium",
  high: "bg-risk-high",
};

const severityDot = (s: number) => (s >= 70 ? sigDot.high : s >= 35 ? sigDot.medium : sigDot.low);

const EmailAiAssessmentPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [result, setResult] = useState<EmailAiResult | null>(null);

  const run = async (value: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(await assessEmailWithAi(value));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The AI assessment failed.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setInputError("Please enter a valid email address.");
      return;
    }
    setInputError(null);
    run(value);
  };

  const a = result?.assessment;

  return (
    <ToolPageLayout
      title="AI Email Assessment"
      description="Enter an email address. We collect its OSINT signals and Lovable AI summarizes them into a clear risk assessment with recommended next steps."
      icon={<Sparkles className="h-6 w-6" />}
    >
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3" noValidate>
              <div className="flex-1">
                <Input
                  type="email"
                  inputMode="email"
                  autoComplete="off"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address to assess"
                  aria-invalid={!!inputError}
                  maxLength={254}
                  disabled={loading}
                />
                {inputError && <p className="text-xs text-destructive mt-1.5">{inputError}</p>}
              </div>
              <Button type="submit" disabled={loading || !email.trim()}>
                {loading ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1.5" />}
                {loading ? "Assessing…" : "Assess with AI"}
              </Button>
            </form>
            <p className="text-xs text-muted-foreground mt-3">
              The AI only summarizes the signals we collected — it does not search the web or invent findings.
            </p>
          </CardContent>
        </Card>

        {loading && (
          <Card>
            <CardContent className="pt-6 space-y-3">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Collecting signals and writing the assessment — this can take up to 30 seconds.
              </p>
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </CardContent>
          </Card>
        )}

        {error && !loading && <OsintErrorCard message={error} onRetry={() => run(email.trim())} />}

        {result && a && !loading && (
          <div className="space-y-6 animate-fade-in">
            {/* Summary */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Assessment for</p>
                    <p className="font-medium break-all">{result.email}</p>
                  </div>
                  <RiskBadge level={a.riskLevel} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold leading-snug">{a.headline}</h2>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{a.summary}</p>
                </div>
                <div className="max-w-sm">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                    <span>AI confidence</span>
                    <span className="font-medium text-foreground">{a.confidence}%</span>
                  </div>
                  <Progress value={a.confidence} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Key findings */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-primary" /> Key findings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {a.keyFindings.map((f, i) => (
                      <li key={i} className="flex gap-3">
                        <span className={cn("mt-1.5 h-2 w-2 rounded-full shrink-0", sigDot[f.significance])} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{f.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{f.explanation}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Next steps */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <ListChecks className="h-4 w-4 text-primary" /> Recommended next steps
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-3">
                    {a.nextSteps.map((s, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium">{s.action}</p>
                            <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", priorityStyle[s.priority])}>
                              {priorityLabel[s.priority]}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{s.reason}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </div>

            {/* Signals collected */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Radar className="h-4 w-4 text-primary" /> Signals collected ({result.signals.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {result.signals.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No data found.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {result.signals.map((s) => (
                      <li key={s.id} className="flex gap-3 py-2.5">
                        <span className={cn("mt-1.5 h-2 w-2 rounded-full shrink-0", severityDot(s.severity))} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm">{s.title}</p>
                            <Badge variant="outline" className="text-[10px]">{s.source}</Badge>
                          </div>
                          {s.detail && <p className="text-xs text-muted-foreground mt-0.5 break-words">{s.detail}</p>}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            {/* Limitations */}
            {a.limitations.length > 0 && (
              <Card className="bg-muted/40">
                <CardContent className="pt-6">
                  <p className="text-sm font-medium flex items-center gap-2 mb-2">
                    <Info className="h-4 w-4 text-muted-foreground" /> Limitations
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
                    {a.limitations.map((l, i) => <li key={i}>{l}</li>)}
                  </ul>
                  <p className="text-[11px] text-muted-foreground mt-3">
                    AI-generated on {new Date(result.generatedAt).toLocaleString()}. Verify important conclusions before acting.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default EmailAiAssessmentPage;
