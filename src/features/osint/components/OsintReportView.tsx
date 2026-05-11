/* =============================================================================
 * OSINT — REPORT RENDERER (presentational)
 * -----------------------------------------------------------------------------
 * Stateless component that takes an OsintReport and shows:
 *   • Header card with animated risk meter and export bar
 *   • Smart insights panel (frontend-derived bullets)
 *   • Findings grouped into user-friendly category buckets, each finding
 *     expandable to reveal raw severity / source / timestamp
 *   • Timeline (breach + scan + evidence dates)
 *   • Sources list
 *   • Evidence list with SHA-256 hashes (legally usable)
 *
 * Pure UI — no fetching. Optional `entryId` enables the Pin button when this
 * report is already saved in history.
 * =========================================================================== */

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  ShieldCheck, ShieldAlert, ShieldX, ExternalLink, FileLock2,
  ChevronDown, ChevronRight, Globe, UserCircle2, ImageIcon,
  DatabaseZap, Eye, Tag, Sparkles, Lightbulb, ListChecks,
  Wrench, Cpu, FileCode2, Hash,
} from "lucide-react";
import type { OsintReport, OsintFinding } from "@/features/osint/_shared/types";
import OsintRiskMeter from "./OsintRiskMeter";
import OsintInsightsPanel from "./OsintInsightsPanel";
import OsintTimeline from "./OsintTimeline";
import OsintExportBar from "./OsintExportBar";
import PhoneIntelPanel from "./PhoneIntelPanel";
import { generateInsights } from "../_shared/insights";
import { getFindingAudit } from "../_shared/findingAudit";

const LEVEL_META = {
  low:    { label: "Low risk",    Icon: ShieldCheck, tone: "text-[hsl(var(--risk-low))]" },
  medium: { label: "Medium risk", Icon: ShieldAlert, tone: "text-[hsl(var(--risk-medium))]" },
  high:   { label: "High risk",   Icon: ShieldX,     tone: "text-[hsl(var(--risk-high))]" },
} as const;

/* ---------------------------------------------------------------------------
 * CATEGORY → USER-FRIENDLY GROUP
 * The raw `OsintFinding["category"]` is technical. Group them into the four
 * buckets the user actually thinks about: Accounts, Breaches, Images,
 * Websites — plus a generic "Other" bucket for anything that doesn't fit.
 * ------------------------------------------------------------------------- */

type DisplayGroup = "accounts" | "breaches" | "images" | "websites" | "other";

const GROUP_OF: Record<OsintFinding["category"], DisplayGroup> = {
  footprint: "accounts",
  impersonation: "accounts",
  breach: "breaches",
  metadata: "images",
  misuse: "images",
  malicious: "websites",
  reputation: "other",
};

const GROUP_META: Record<
  DisplayGroup,
  { label: string; Icon: typeof Globe; tone: string }
> = {
  accounts: { label: "Accounts", Icon: UserCircle2, tone: "text-primary" },
  breaches: { label: "Breaches", Icon: DatabaseZap, tone: "text-[hsl(var(--risk-high))]" },
  images:   { label: "Images",   Icon: ImageIcon,   tone: "text-accent-foreground" },
  websites: { label: "Websites", Icon: Globe,       tone: "text-[hsl(var(--risk-medium))]" },
  other:    { label: "Other",    Icon: Tag,         tone: "text-muted-foreground" },
};

/* ---------------------------------------------------------------------------
 * EXPANDABLE FINDING ROW
 * Click to reveal raw severity number, source URL, and capture timestamp.
 * ------------------------------------------------------------------------- */
const FindingRow = ({
  finding,
  capturedAt,
  input,
  inputType,
  evidence,
}: {
  finding: OsintFinding;
  capturedAt: string;
  input: string;
  inputType: OsintReport["inputType"];
  evidence: OsintReport["evidence"];
}) => {
  const [open, setOpen] = useState(false);
  const audit = getFindingAudit(finding);

  // Match evidence to this finding by overlap between the engine label and
  // the evidence label (e.g. engine "IPQualityScore — phone" → label
  // "IPQualityScore phone"). Fall back to all evidence if no overlap.
  const matchedEvidence = useMemo(() => {
    const tokens = audit.engine.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 3);
    const matches = evidence.filter((e) => {
      const lbl = e.label.toLowerCase();
      return tokens.some((t) => lbl.includes(t));
    });
    return matches.length > 0 ? matches : evidence;
  }, [audit.engine, evidence]);

  return (
    <li className="rounded-lg border border-border bg-card/50 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full text-left p-3 hover:bg-muted/40 transition-colors"
        aria-expanded={open}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0 flex items-start gap-2">
            {open ? (
              <ChevronDown className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
            ) : (
              <ChevronRight className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium">{finding.title}</p>
              {finding.detail && (
                <p className="text-xs text-muted-foreground mt-0.5">{finding.detail}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-muted-foreground">Severity</span>
            <div className="w-20"><Progress value={finding.severity} className="h-1.5" /></div>
          </div>
        </div>
      </button>
      {open && (
        <div className="border-t border-border bg-muted/20 px-3 py-3 text-xs space-y-3 animate-fade-in">
          {/* Audit grid: rule + engine + module */}
          <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5">
            <p className="flex items-start gap-1.5 break-all">
              <Hash className="h-3.5 w-3.5 mt-0.5 text-muted-foreground shrink-0" />
              <span>
                <span className="text-muted-foreground">Rule ID:</span>{" "}
                <span className="font-mono">{audit.rule}</span>{" "}
                <span className="text-muted-foreground">(family:</span>{" "}
                <span className="font-mono">{audit.ruleFamily}</span>
                <span className="text-muted-foreground">)</span>
              </span>
            </p>
            <p className="flex items-start gap-1.5 break-all">
              <Hash className="h-3.5 w-3.5 mt-0.5 text-muted-foreground shrink-0" />
              <span>
                <span className="text-muted-foreground">Finding ID:</span>{" "}
                <span className="font-mono">{audit.findingId}</span>
              </span>
            </p>
            <p className="flex items-start gap-1.5">
              <Cpu className="h-3.5 w-3.5 mt-0.5 text-muted-foreground shrink-0" />
              <span>
                <span className="text-muted-foreground">Engine:</span> {audit.engine}
              </span>
            </p>
            <p className="flex items-start gap-1.5 sm:col-span-2 break-all">
              <FileCode2 className="h-3.5 w-3.5 mt-0.5 text-muted-foreground shrink-0" />
              <span>
                <span className="text-muted-foreground">Source:</span>{" "}
                <span className="font-mono">{audit.module}</span>
              </span>
            </p>
          </div>

          <Separator />

          {/* Capture metadata */}
          <div className="space-y-1.5">
            <p>
              <span className="text-muted-foreground">Captured at:</span>{" "}
              <span className="font-mono">{new Date(capturedAt).toISOString()}</span>{" "}
              <span className="text-muted-foreground">({new Date(capturedAt).toLocaleString()})</span>
            </p>
            <p>
              <span className="text-muted-foreground">Input type:</span>{" "}
              <Badge variant="outline" className="capitalize text-[10px] py-0">{inputType}</Badge>
            </p>
            <p className="break-all">
              <span className="text-muted-foreground">Input value:</span>{" "}
              <span className="font-mono">{input}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Severity score:</span>{" "}
              <span className="font-mono">{finding.severity}/100</span>
            </p>
            <p>
              <span className="text-muted-foreground">Category:</span>{" "}
              <span className="capitalize">{finding.category}</span>
            </p>
            {finding.source && (
              <p className="break-all">
                <span className="text-muted-foreground">External source:</span>{" "}
                <a
                  href={finding.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline inline-flex items-center gap-1"
                >
                  {finding.source} <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </p>
            )}
          </div>

          <Separator />

          {/* Matched evidence */}
          <div>
            <p className="flex items-center gap-1.5 font-medium text-foreground mb-1.5">
              <FileLock2 className="h-3.5 w-3.5 text-primary" />
              Matched evidence ({matchedEvidence.length})
            </p>
            {matchedEvidence.length === 0 ? (
              <p className="text-muted-foreground">No evidence captured for this finding.</p>
            ) : (
              <ul className="space-y-2">
                {matchedEvidence.map((e, i) => (
                  <li
                    key={`${e.sha256}-${i}`}
                    className="rounded-md border border-border bg-card/60 p-2 space-y-1"
                  >
                    <div className="flex items-baseline justify-between gap-2 flex-wrap">
                      <p className="font-medium text-foreground">{e.label}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">
                        {new Date(e.timestamp).toISOString()}
                      </p>
                    </div>
                    <p className="font-mono text-[10px] break-all text-muted-foreground">
                      <span className="text-foreground">sha256:</span> {e.sha256}
                    </p>
                    {e.source && (
                      <p className="break-all">
                        <span className="text-muted-foreground">source:</span>{" "}
                        <a
                          href={e.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline inline-flex items-center gap-1"
                        >
                          {e.source} <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Separator />

          {/* Remediation */}
          <div className="rounded-md border border-border bg-card/60 p-2.5">
            <p className="flex items-center gap-1.5 font-medium text-foreground mb-1">
              <Wrench className="h-3.5 w-3.5 text-primary" />
              Remediation
            </p>
            <p className="text-muted-foreground leading-relaxed">{audit.remediation}</p>
          </div>
        </div>
      )}
    </li>
  );
};

interface OsintReportViewProps {
  report: OsintReport;
  /** Optional history entry id — enables the Pin button when present. */
  entryId?: string;
}

const OsintReportView = ({ report, entryId }: OsintReportViewProps) => {
  const meta = LEVEL_META[report.level];

  // Group findings by user-friendly bucket (Accounts / Breaches / Images / etc.).
  const groups = useMemo(() => {
    const out: Partial<Record<DisplayGroup, OsintFinding[]>> = {};
    report.findings.forEach((f) => {
      const g = GROUP_OF[f.category];
      (out[g] ??= []).push(f);
    });
    return out;
  }, [report.findings]);

  // Insights derived strictly from existing report data.
  const insights = useMemo(() => generateInsights(report), [report]);

  return (
    <div className="space-y-6 animate-soft-rise">
      {/* ============ Header card: risk meter + export bar ============ */}
      <Card className="p-5 sm:p-6 surface-elevated">
        <div className="flex items-start gap-4">
          <meta.Icon className={`h-10 w-10 shrink-0 ${meta.tone}`} aria-hidden />
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className={`text-lg sm:text-xl font-semibold ${meta.tone}`}>
                {meta.label}
              </h2>
              <Badge variant="secondary" className="font-mono">{report.score}/100</Badge>
              <Badge variant="outline" className="capitalize">{report.inputType}</Badge>
              {insights.length > 0 && (
                <Badge variant="outline" className="gap-1">
                  <Sparkles className="h-3 w-3" />
                  {insights.length} insight{insights.length === 1 ? "" : "s"}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{report.explanation}</p>
            <OsintRiskMeter score={report.score} level={report.level} />
            <p className="text-xs text-muted-foreground break-all">
              <span className="font-medium text-foreground">Input:</span> {report.input}
            </p>
            <div className="pt-1">
              <OsintExportBar report={report} entryId={entryId} />
            </div>
          </div>
        </div>
      </Card>

      {/* ============ Phone Intelligence (only for phone scans) ============ */}
      <PhoneIntelPanel report={report} />

      {/* ============ Step-based result tabs ============
       * Avoids overwhelming the user — surface Risk first, then Insights,
       * then detailed Findings, and finally Evidence/Sources for proof. */}
      <Tabs defaultValue="insights" className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-auto">
          <TabsTrigger value="insights" className="gap-1.5 text-xs sm:text-sm">
            <Lightbulb className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Insights</span>
          </TabsTrigger>
          <TabsTrigger value="findings" className="gap-1.5 text-xs sm:text-sm">
            <ListChecks className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Findings</span>
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5">
              {report.findings.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="timeline" className="gap-1.5 text-xs sm:text-sm">
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Timeline</span>
          </TabsTrigger>
          <TabsTrigger value="evidence" className="gap-1.5 text-xs sm:text-sm">
            <FileLock2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Evidence</span>
          </TabsTrigger>
        </TabsList>

        {/* ---- Insights ---- */}
        <TabsContent value="insights" className="mt-4">
          {insights.length > 0 ? (
            <OsintInsightsPanel insights={insights} />
          ) : (
            <Card className="p-6 surface-card text-center text-sm text-muted-foreground">
              No additional insights — the risk summary above covers everything.
            </Card>
          )}
        </TabsContent>

        {/* ---- Findings (grouped) ---- */}
        <TabsContent value="findings" className="mt-4">
          <Card className="p-5 sm:p-6 surface-card">
            <h3 className="text-base font-semibold mb-3">Findings</h3>
            {report.findings.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-muted/20 p-6 text-center">
                <Eye className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No risk indicators detected.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {(Object.keys(groups) as DisplayGroup[]).map((g) => {
                  const items = groups[g] ?? [];
                  const groupMeta = GROUP_META[g];
                  return (
                    <div key={g}>
                      <div className="flex items-center gap-2 mb-2">
                        <groupMeta.Icon className={`h-4 w-4 ${groupMeta.tone}`} />
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          {groupMeta.label}
                        </p>
                        <Badge variant="outline" className="text-[10px]">{items.length}</Badge>
                      </div>
                      <ul className="space-y-2">
                        {items.map((f) => (
                          <FindingRow
                            key={f.id}
                            finding={f}
                            capturedAt={report.generatedAt}
                            input={report.input}
                            inputType={report.inputType}
                            evidence={report.evidence}
                          />
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ---- Timeline ---- */}
        <TabsContent value="timeline" className="mt-4">
          <OsintTimeline report={report} />
        </TabsContent>

        {/* ---- Evidence + sources ---- */}
        <TabsContent value="evidence" className="mt-4 space-y-6">
          {report.sources.length > 0 && (
            <Card className="p-5 sm:p-6 surface-card">
              <h3 className="text-base font-semibold mb-3">Sources ({report.sources.length})</h3>
              <ul className="space-y-1.5">
                {report.sources.map((s) => (
                  <li key={s}>
                    <a
                      href={s}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline break-all"
                    >
                      {s} <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-5 sm:p-6 surface-card">
            <div className="flex items-center gap-2 mb-1">
              <FileLock2 className="h-4 w-4 text-primary" />
              <h3 className="text-base font-semibold">Evidence (SHA-256 sealed)</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Each record includes a SHA-256 hash of the captured payload. Re-hash the payload at any time to verify integrity for legal use.
            </p>
            <ul className="space-y-3">
              {report.evidence.map((e, i) => (
                <li key={`${e.sha256}-${i}`} className="rounded-lg border border-border bg-card/50 p-3">
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <p className="text-sm font-medium">{e.label}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">
                      {new Date(e.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <p className="mt-1 text-[11px] font-mono break-all text-muted-foreground">
                    sha256: {e.sha256}
                  </p>
                </li>
              ))}
            </ul>
            <Separator className="my-4" />
            <p className="text-[11px] text-muted-foreground">
              Engine: <span className="font-mono">{report.engineVersion}</span> · Generated{" "}
              {new Date(report.generatedAt).toLocaleString()}
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OsintReportView;
