/* =============================================================================
 * OSINT — DEBUG PANEL (admin-only)
 * -----------------------------------------------------------------------------
 * Live view of every backend call: latency, retries, status, request body
 * (with secrets/base64 redacted), and final response or error.
 *
 * Route: /dashboard/osint/debug
 * Gated by useIsAdmin — non-admins are redirected to /dashboard/osint.
 * =========================================================================== */

import { useState } from "react";
import { Navigate, Link } from "react-router-dom";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronDown, ChevronRight, Trash2, Bug, ArrowLeft, Download } from "lucide-react";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useOsintDebug } from "../hooks/useOsintDebug";
import OsintModeToggle from "../components/OsintModeToggle";
import type { DebugEvent } from "../_shared/debugStore";

const outcomeBadge = (e: DebugEvent) => {
  if (e.finalOutcome === "pending")
    return <Badge variant="outline">pending</Badge>;
  if (e.finalOutcome === "success")
    return <Badge className="bg-emerald-600 hover:bg-emerald-600">{e.finalStatus} OK</Badge>;
  return (
    <Badge variant="destructive">
      {e.finalStatus ? `${e.finalStatus} ` : ""}error
    </Badge>
  );
};

const fmt = (v: unknown) => {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return String(v);
  }
};

const EventRow = ({ event }: { event: DebugEvent }) => {
  const [open, setOpen] = useState(false);
  const requestType =
    (event.requestBody as { type?: string } | null)?.type ?? "—";
  const retryCount = Math.max(0, event.attempts.length - 1);

  return (
    <div className="rounded-lg border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/40"
      >
        {open ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
        <span className="font-mono text-xs text-muted-foreground">
          {new Date(event.startedAt).toLocaleTimeString()}
        </span>
        <Badge variant="outline" className="font-mono">
          {event.method}
        </Badge>
        <Badge variant="secondary">{requestType}</Badge>
        <span className="flex-1 truncate text-sm text-foreground">{event.url}</span>
        {retryCount > 0 && (
          <Badge variant="outline" className="border-amber-500/40 text-amber-600">
            {retryCount} retr{retryCount === 1 ? "y" : "ies"}
          </Badge>
        )}
        {event.totalDurationMs != null && (
          <span className="font-mono text-xs text-muted-foreground">
            {event.totalDurationMs}ms
          </span>
        )}
        {outcomeBadge(event)}
      </button>

      {open && (
        <div className="space-y-4 border-t border-border px-4 py-4 text-sm">
          {/* Attempts table */}
          <section>
            <h4 className="mb-2 font-medium text-foreground">Attempts</h4>
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">Started</th>
                    <th className="px-3 py-2 font-medium">Duration</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Outcome</th>
                    <th className="px-3 py-2 font-medium">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {event.attempts.map((a) => (
                    <tr key={a.attempt} className="border-t border-border">
                      <td className="px-3 py-2 font-mono">{a.attempt}</td>
                      <td className="px-3 py-2 font-mono text-muted-foreground">
                        {new Date(a.startedAt).toLocaleTimeString()}
                      </td>
                      <td className="px-3 py-2 font-mono">{a.durationMs}ms</td>
                      <td className="px-3 py-2 font-mono">{a.status ?? "—"}</td>
                      <td className="px-3 py-2">{a.outcome}</td>
                      <td className="px-3 py-2 text-destructive">
                        {a.errorMessage ?? ""}
                      </td>
                    </tr>
                  ))}
                  {event.attempts.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-3 py-3 text-center text-muted-foreground">
                        No attempts recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Request */}
          <section>
            <h4 className="mb-2 font-medium text-foreground">Request</h4>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <p className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">
                  Headers
                </p>
                <pre className="max-h-48 overflow-auto rounded-md border border-border bg-muted/30 p-3 text-xs">
                  {fmt(event.requestHeaders)}
                </pre>
              </div>
              <div>
                <p className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">
                  Body
                </p>
                <pre className="max-h-48 overflow-auto rounded-md border border-border bg-muted/30 p-3 text-xs">
                  {fmt(event.requestBody)}
                </pre>
              </div>
            </div>
          </section>

          {/* Response / error */}
          <section>
            <h4 className="mb-2 font-medium text-foreground">
              {event.finalOutcome === "success" ? "Response" : "Error / last response body"}
            </h4>
            {event.finalError && (
              <p className="mb-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                {event.finalError}
              </p>
            )}
            <pre className="max-h-72 overflow-auto rounded-md border border-border bg-muted/30 p-3 text-xs">
              {event.responseBody !== undefined
                ? fmt(event.responseBody)
                : "(no body captured)"}
            </pre>
          </section>
        </div>
      )}
    </div>
  );
};

/* ---------------------------------------------------------------------------
 * CSV EXPORT
 * One row per attempt (so retries are visible). Includes event-level summary
 * columns so a single row is self-contained for spreadsheet analysis.
 * ------------------------------------------------------------------------- */
const CSV_HEADERS = [
  "event_id",
  "started_at",
  "ended_at",
  "total_duration_ms",
  "method",
  "url",
  "input_type",
  "final_outcome",
  "final_status",
  "final_error",
  "retry_count",
  "attempt_number",
  "attempt_started_at",
  "attempt_duration_ms",
  "attempt_status",
  "attempt_outcome",
  "attempt_error",
] as const;

const csvEscape = (v: unknown): string => {
  if (v === undefined || v === null) return "";
  const s = String(v);
  // Quote if contains comma, quote, newline, or carriage return.
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

const eventsToCsv = (evts: DebugEvent[]): string => {
  const rows: string[] = [CSV_HEADERS.join(",")];
  for (const e of evts) {
    const inputType =
      (e.requestBody as { type?: string } | null)?.type ?? "";
    const retryCount = Math.max(0, e.attempts.length - 1);
    const base = [
      e.id,
      e.startedAt,
      e.endedAt ?? "",
      e.totalDurationMs ?? "",
      e.method,
      e.url,
      inputType,
      e.finalOutcome,
      e.finalStatus ?? "",
      e.finalError ?? "",
      retryCount,
    ];
    if (e.attempts.length === 0) {
      rows.push([...base, "", "", "", "", "", ""].map(csvEscape).join(","));
      continue;
    }
    for (const a of e.attempts) {
      rows.push(
        [
          ...base,
          a.attempt,
          a.startedAt,
          a.durationMs,
          a.status ?? "",
          a.outcome,
          a.errorMessage ?? "",
        ]
          .map(csvEscape)
          .join(","),
      );
    }
  }
  return rows.join("\r\n");
};

const downloadCsv = (evts: DebugEvent[]) => {
  // Prepend BOM so Excel detects UTF-8 correctly.
  const blob = new Blob(["\ufeff" + eventsToCsv(evts)], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  a.href = url;
  a.download = `osint-debug-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const OsintDebugPanel = () => {
  const isAdmin = useIsAdmin();
  const { events, clear } = useOsintDebug();

  // Non-admins shouldn't even see the route exists.
  if (!isAdmin) return <Navigate to="/dashboard/osint" replace />;

  const successful = events.filter((e) => e.finalOutcome === "success").length;
  const failed = events.filter((e) => e.finalOutcome === "error").length;
  const avgLatency =
    events.filter((e) => e.totalDurationMs != null).length > 0
      ? Math.round(
          events
            .filter((e) => e.totalDurationMs != null)
            .reduce((s, e) => s + (e.totalDurationMs ?? 0), 0) /
            events.filter((e) => e.totalDurationMs != null).length,
        )
      : 0;

  return (
    <ToolPageLayout
      titleKey="tool.osint.debug.title"
      descKey="tool.osint.debug.desc"
      title="OSINT Debug Panel"
      description="Admin-only inspection of live backend traffic — latency, retries, request bodies, and full error payloads. In-memory; resets on reload."
      icon={<Bug className="h-6 w-6" />}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard/osint">
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Back to OSINT
              </Link>
            </Button>
            {/* Same toggle as on the OSINT page so admins can flip mode here too. */}
            <OsintModeToggle />
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{events.length} captured</Badge>
            <Badge className="bg-emerald-600 hover:bg-emerald-600">{successful} ok</Badge>
            <Badge variant="destructive">{failed} err</Badge>
            <Badge variant="secondary">avg {avgLatency}ms</Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadCsv(events)}
              disabled={events.length === 0}
            >
              <Download className="mr-1.5 h-4 w-4" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clear}
              disabled={events.length === 0}
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Clear
            </Button>
          </div>
        </div>

        {events.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-muted/20 p-10 text-center text-sm text-muted-foreground">
            No OSINT calls captured yet. Run a scan from{" "}
            <Link to="/dashboard/osint" className="text-primary underline">
              the OSINT module
            </Link>{" "}
            and events will appear here in real time.
          </div>
        ) : (
          <ScrollArea className="max-h-[70vh] pr-2">
            <div className="space-y-2">
              {events.map((e) => (
                <EventRow key={e.id} event={e} />
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default OsintDebugPanel;
