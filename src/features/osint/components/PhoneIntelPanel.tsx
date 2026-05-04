/* =============================================================================
 * OSINT — PHONE INTELLIGENCE PANEL
 * -----------------------------------------------------------------------------
 * Dedicated, easy-to-scan summary for phone-number scans. Pulls structured
 * fields out of the existing phone findings produced by `enrich.ts` (no new
 * network calls, no fabricated data). Shows "Not available" when a field is
 * missing — never invents information.
 *
 * Fields surfaced:
 *   • Country  (with flag, region, sub-region from REST Countries)
 *   • National + International formatting (from libphonenumber)
 *   • Carrier / line type (mobile, fixed-line, VoIP, toll-free…)
 *   • Spam indicator   — clear red badge when the heuristic fires
 * =========================================================================== */

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Phone, Globe2, Signal, ShieldAlert, ShieldCheck } from "lucide-react";
import type { OsintReport } from "../_shared/types";

interface PhoneIntelPanelProps {
  report: OsintReport;
}

/* Tiny helper — find a finding by id and return its title/detail. */
const findById = (report: OsintReport, id: string) =>
  report.findings.find((f) => f.id === id);

const PhoneIntelPanel = ({ report }: PhoneIntelPanelProps) => {
  if (report.inputType !== "phone") return null;

  const validity = findById(report, "phone-valid");
  const lineType = findById(report, "phone-type");
  const country  = findById(report, "phone-country");
  const spam     = findById(report, "phone-spam-pattern");
  const invalid  = findById(report, "phone-invalid");

  // Derive the bits the UI needs from the existing finding text. Everything
  // here is already present — we only re-format for display.
  const isValid = !invalid && validity?.title?.toLowerCase().includes("valid phone");
  const formats = validity?.detail ?? "Not available";
  const carrierText = lineType?.title?.replace(/^Line type:\s*/i, "") ?? "Not available";
  const countryText = country?.title?.replace(/^.{0,3}\s*Origin:\s*/i, "") ?? "Not available";
  const regionText  = country?.detail ?? "";

  return (
    <Card className="p-5 sm:p-6 surface-card animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <Phone className="h-4 w-4 text-primary" />
        <h3 className="text-base font-semibold">Phone Intelligence</h3>
        {spam ? (
          <Badge
            variant="outline"
            className="ml-auto gap-1 bg-[hsl(var(--risk-high)/0.12)] text-[hsl(var(--risk-high))] border-[hsl(var(--risk-high)/0.3)]"
          >
            <ShieldAlert className="h-3 w-3" />
            Spam pattern detected
          </Badge>
        ) : isValid ? (
          <Badge
            variant="outline"
            className="ml-auto gap-1 bg-[hsl(var(--risk-low)/0.12)] text-[hsl(var(--risk-low))] border-[hsl(var(--risk-low)/0.3)]"
          >
            <ShieldCheck className="h-3 w-3" />
            No spam signals
          </Badge>
        ) : null}
      </div>

      {/* Spam alert banner — only when the heuristic fired. */}
      {spam && (
        <div className="mb-4 rounded-lg border border-[hsl(var(--risk-high)/0.3)] bg-[hsl(var(--risk-high)/0.08)] p-3">
          <p className="text-sm font-medium text-[hsl(var(--risk-high))]">
            ⚠️ Likely spam / spoofed number
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {spam.detail ?? "Repeating digit pattern commonly seen in spam calls."}
          </p>
        </div>
      )}

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Country */}
        <div className="rounded-lg border border-border bg-card/50 p-3">
          <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground mb-1">
            <Globe2 className="h-3.5 w-3.5" />
            Country
          </dt>
          <dd className="text-sm font-medium">{countryText}</dd>
          {regionText && (
            <p className="text-xs text-muted-foreground mt-0.5">{regionText}</p>
          )}
        </div>

        {/* Carrier / line type */}
        <div className="rounded-lg border border-border bg-card/50 p-3">
          <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground mb-1">
            <Signal className="h-3.5 w-3.5" />
            Carrier / line type
          </dt>
          <dd className="text-sm font-medium capitalize">
            {carrierText.toLowerCase()}
          </dd>
          {lineType?.detail && (
            <p className="text-xs text-muted-foreground mt-0.5">{lineType.detail}</p>
          )}
        </div>

        {/* Validity + formats — span full width */}
        <div className="rounded-lg border border-border bg-card/50 p-3 sm:col-span-2">
          <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground mb-1">
            <Phone className="h-3.5 w-3.5" />
            Format & validity
          </dt>
          <dd className="text-sm font-medium">
            {invalid ? (
              <span className="text-[hsl(var(--risk-medium))]">
                Could not be parsed — format does not match any known country pattern.
              </span>
            ) : (
              formats
            )}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] text-muted-foreground mt-3">
        Source: libphonenumber-js (offline) + REST Countries (free, no key). Carrier
        names are not exposed by free public APIs — only the line type is.
      </p>
    </Card>
  );
};

export default PhoneIntelPanel;
