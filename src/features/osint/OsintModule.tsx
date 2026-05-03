/* =============================================================================
 * OSINT — UNIFIED PAGE
 * -----------------------------------------------------------------------------
 * Single page that accepts ANY supported input, auto-detects the type and
 * dispatches to the correct engine. Lives at /dashboard/osint.
 *
 * UX layer:
 *   • Step-based loading skeleton (OsintLoadingState)
 *   • Friendly error card with Retry (OsintErrorCard)
 *   • Insight-rich report view (OsintReportView)
 * =========================================================================== */

import { useRef } from "react";
import { Link } from "react-router-dom";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Button } from "@/components/ui/button";
import { ScanSearch, History } from "lucide-react";
import OsintInputForm from "./components/OsintInputForm";
import OsintReportView from "./components/OsintReportView";
import OsintLoadingState from "./components/OsintLoadingState";
import OsintErrorCard from "./components/OsintErrorCard";
import OsintModeToggle from "./components/OsintModeToggle";
import { useOsintScan } from "./hooks/useOsintScan";
import { useOsintHistory } from "./hooks/useOsintHistory";
import { detectInputType } from "./_shared/detectInput";
import type { OsintInputType } from "./_shared/types";

const OsintModule = () => {
  const { loading, report, nextSteps, error, scan } = useOsintScan();
  const { entries } = useOsintHistory();

  // Remember the most recent input so the Retry button can re-run the same scan.
  const lastInput = useRef<{ value: string | File; type?: OsintInputType; platform?: string } | null>(null);

  const handleSubmit = (value: string | File, forcedType?: OsintInputType, platform?: string) => {
    lastInput.current = { value, type: forcedType, platform };
    scan(value, forcedType, platform);
  };

  const handleRetry = () => {
    if (!lastInput.current) return;
    scan(lastInput.current.value, lastInput.current.type, lastInput.current.platform);
  };

  // Best-effort detection so the loading screen can show input-specific steps.
  const detected: OsintInputType | undefined =
    typeof lastInput.current?.value === "string"
      ? detectInputType(lastInput.current.value)
      : lastInput.current?.value
        ? "image"
        : undefined;

  return (
    <ToolPageLayout
      titleKey="tool.osint.title"
      descKey="tool.osint.desc"
      title="OSINT Intelligence"
      description="Analyze any digital input — username, email, image, URL, or phone — to surface footprint, breaches, impersonation, malicious activity and content misuse."
      icon={<ScanSearch className="h-6 w-6" />}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Mode toggle: Mock (offline) vs Backend (real API). */}
          <OsintModeToggle />
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard/osint/history">
              <History className="h-4 w-4 mr-1.5" />
              View history{entries.length > 0 ? ` (${entries.length})` : ""}
            </Link>
          </Button>
        </div>

        <OsintInputForm loading={loading} onSubmit={handleSubmit} />

        {loading && <OsintLoadingState inputType={detected} />}

        {error && !loading && <OsintErrorCard message={error} onRetry={handleRetry} />}

        {report && !loading && (
          // The most recent scan is auto-saved by useOsintScan; pinning is
          // exposed on the dedicated history detail page where the entryId
          // is stable. We omit entryId here to keep the live view simple.
          <OsintReportView report={report} />
        )}
      </div>
    </ToolPageLayout>
  );
};

export default OsintModule;
