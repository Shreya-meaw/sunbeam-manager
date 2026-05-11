/* =============================================================================
 * OSINT — REPORT EXPORT UTILITIES (frontend-only)
 * -----------------------------------------------------------------------------
 * • exportReportAsJson — downloads the raw OsintReport as a .json file.
 * • exportReportAsPdf  — opens a clean printable view in a new window and
 *                       triggers the print dialog (user picks "Save as PDF").
 *
 * No external libraries — keeps bundle size unchanged. The PDF view is
 * intentionally minimal HTML so the browser print engine renders it cleanly.
 * =========================================================================== */

import type { OsintReport, OsintFinding, OsintEvidence } from "./types";
import { generateInsights } from "./insights";
import { getFindingAudit } from "./findingAudit";

/** Pick the evidence records most likely tied to a finding's engine. */
const matchEvidenceForFinding = (
  finding: OsintFinding,
  evidence: OsintEvidence[],
): OsintEvidence[] => {
  const audit = getFindingAudit(finding);
  const tokens = audit.engine.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 3);
  const matches = evidence.filter((e) => {
    const lbl = e.label.toLowerCase();
    return tokens.some((t) => lbl.includes(t));
  });
  return matches.length > 0 ? matches : evidence;
};

const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const safeFileName = (input: string): string => {
  const base = input.replace(/[^a-z0-9._-]/gi, "_").slice(0, 60) || "report";
  return `osint-${base}-${Date.now()}`;
};

/** Trigger a browser download for arbitrary blob content. */
const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/** Download the raw report as JSON. */
export const exportReportAsJson = (report: OsintReport) => {
  const blob = new Blob([JSON.stringify(report, null, 2)], {
    type: "application/json;charset=utf-8;",
  });
  downloadBlob(blob, `${safeFileName(report.input)}.json`);
};

/** Build the printable HTML used by the PDF export window. */
const buildPrintableHtml = (report: OsintReport): string => {
  const insights = generateInsights(report);
  const findingsByCat: Record<string, typeof report.findings> = {};
  report.findings.forEach((f) => {
    (findingsByCat[f.category] ??= []).push(f);
  });

  const insightsHtml =
    insights.length === 0
      ? ""
      : `<section><h2>Insights</h2><ul>${insights
          .map(
            (i) =>
              `<li><strong>[${escapeHtml(i.severity.toUpperCase())}]</strong> ${escapeHtml(
                i.title,
              )} — <span class="muted">${escapeHtml(i.description)}</span></li>`,
          )
          .join("")}</ul></section>`;

  const findingsHtml =
    report.findings.length === 0
      ? `<p class="muted">No risk indicators detected.</p>`
      : Object.entries(findingsByCat)
          .map(
            ([cat, items]) => `
            <h3>${escapeHtml(cat)}</h3>
            ${items
              .map((f) => {
                const audit = getFindingAudit(f);
                const matched = matchEvidenceForFinding(f, report.evidence);
                const evidenceList = matched.length
                  ? `<ul class="evidence-list">${matched
                      .map(
                        (e) => `<li>
                          <strong>${escapeHtml(e.label)}</strong>
                          <span class="muted"> — ${escapeHtml(new Date(e.timestamp).toISOString())}</span>
                          <br/><code>sha256: ${escapeHtml(e.sha256)}</code>
                          ${e.source ? `<br/><a href="${escapeHtml(e.source)}">${escapeHtml(e.source)}</a>` : ""}
                        </li>`,
                      )
                      .join("")}</ul>`
                  : `<p class="muted">No evidence captured for this finding.</p>`;
                return `
                  <div class="finding">
                    <p class="finding-title"><strong>${escapeHtml(f.title)}</strong>
                      <span class="muted">(severity ${f.severity}/100)</span></p>
                    ${f.detail ? `<p class="muted">${escapeHtml(f.detail)}</p>` : ""}
                    <table class="audit-grid">
                      <tr><th>Rule ID</th><td><code>${escapeHtml(audit.rule)}</code> <span class="muted">(family: <code>${escapeHtml(audit.ruleFamily)}</code>)</span></td></tr>
                      <tr><th>Finding ID</th><td><code>${escapeHtml(audit.findingId)}</code></td></tr>
                      <tr><th>Engine</th><td>${escapeHtml(audit.engine)}</td></tr>
                      <tr><th>Source</th><td><code>${escapeHtml(audit.module)}</code></td></tr>
                      <tr><th>Captured at</th><td><code>${escapeHtml(new Date(report.generatedAt).toISOString())}</code></td></tr>
                      <tr><th>Input type</th><td>${escapeHtml(report.inputType)}</td></tr>
                      <tr><th>Input value</th><td><code>${escapeHtml(report.input)}</code></td></tr>
                      <tr><th>Category</th><td>${escapeHtml(f.category)}</td></tr>
                      ${f.source ? `<tr><th>External source</th><td><a href="${escapeHtml(f.source)}">${escapeHtml(f.source)}</a></td></tr>` : ""}
                    </table>
                    <p class="audit-section-label">Matched evidence (${matched.length})</p>
                    ${evidenceList}
                    <p class="audit-section-label">Remediation</p>
                    <p class="remediation">${escapeHtml(audit.remediation)}</p>
                  </div>`;
              })
              .join("")}`,
          )
          .join("");

  const sourcesHtml =
    report.sources.length === 0
      ? ""
      : `<section><h2>Sources</h2><ul>${report.sources
          .map((s) => `<li><a href="${escapeHtml(s)}">${escapeHtml(s)}</a></li>`)
          .join("")}</ul></section>`;

  const evidenceHtml =
    report.evidence.length === 0
      ? ""
      : `<section><h2>Evidence (SHA-256 sealed)</h2><ul>${report.evidence
          .map(
            (e) => `
              <li>
                <strong>${escapeHtml(e.label)}</strong>
                <span class="muted">— ${escapeHtml(new Date(e.timestamp).toLocaleString())}</span>
                <br/><code>sha256: ${escapeHtml(e.sha256)}</code>
              </li>`,
          )
          .join("")}</ul></section>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>OSINT Report — ${escapeHtml(report.input)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, system-ui, "Segoe UI", Roboto, sans-serif; color: #1f2937; padding: 32px; max-width: 820px; margin: 0 auto; line-height: 1.5; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 16px; margin: 24px 0 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
  h3 { font-size: 14px; margin: 14px 0 6px; text-transform: capitalize; color: #374151; }
  p, li { font-size: 13px; }
  .muted { color: #6b7280; }
  .meta { font-size: 12px; color: #6b7280; margin-bottom: 16px; }
  .score-box { display: inline-block; padding: 6px 12px; border-radius: 6px; font-weight: 600; color: #fff; }
  .score-low { background: #16a34a; }
  .score-medium { background: #d97706; }
  .score-high { background: #dc2626; }
  ul { padding-left: 20px; }
  code { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 11px; word-break: break-all; }
  a { color: #2563eb; word-break: break-all; }
  .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #6b7280; }
  .finding { border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 12px; margin: 8px 0 12px; page-break-inside: avoid; background: #fafafa; }
  .finding-title { margin: 0 0 4px; }
  .audit-grid { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 12px; }
  .audit-grid th { text-align: left; color: #6b7280; font-weight: 500; padding: 3px 8px 3px 0; vertical-align: top; width: 130px; white-space: nowrap; }
  .audit-grid td { padding: 3px 0; vertical-align: top; word-break: break-word; }
  .audit-section-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #6b7280; margin: 10px 0 4px; }
  .evidence-list { margin: 4px 0 0; padding-left: 18px; }
  .evidence-list li { margin-bottom: 6px; }
  .remediation { margin: 0; padding: 8px 10px; background: #eef2ff; border-left: 3px solid #4f46e5; border-radius: 4px; font-size: 12px; }
  @media print { body { padding: 0; } a { color: #1f2937; text-decoration: none; } .finding { background: #fff; } }
</style>
</head>
<body>
  <h1>OSINT Intelligence Report</h1>
  <p class="meta">Generated ${escapeHtml(new Date(report.generatedAt).toLocaleString())} · Engine ${escapeHtml(report.engineVersion)}</p>

  <section>
    <h2>Summary</h2>
    <p><strong>Input:</strong> ${escapeHtml(report.input)} <span class="muted">(${escapeHtml(report.inputType)})</span></p>
    <p><span class="score-box score-${escapeHtml(report.level)}">${report.score}/100 · ${escapeHtml(report.level.toUpperCase())} RISK</span></p>
    <p>${escapeHtml(report.explanation)}</p>
  </section>

  ${insightsHtml}

  <section>
    <h2>Findings (${report.findings.length})</h2>
    ${findingsHtml}
  </section>

  ${sourcesHtml}
  ${evidenceHtml}

  <p class="footer">
    This report is generated by Traana AI for informational purposes only and does not constitute legal advice.
  </p>

  <script>window.addEventListener('load', () => setTimeout(() => window.print(), 250));</script>
</body>
</html>`;
};

/**
 * Open a new window with a printable report and trigger the print dialog.
 * The user can then choose "Save as PDF" from any modern browser.
 */
export const exportReportAsPdf = (report: OsintReport): boolean => {
  const w = window.open("", "_blank", "noopener,noreferrer,width=900,height=1000");
  if (!w) return false; // popup blocked
  w.document.open();
  w.document.write(buildPrintableHtml(report));
  w.document.close();
  return true;
};
