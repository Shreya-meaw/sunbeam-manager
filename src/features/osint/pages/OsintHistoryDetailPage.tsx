/* =============================================================================
 * OSINT — HISTORY DETAIL PAGE
 * -----------------------------------------------------------------------------
 * Renders a single saved report (re-using OsintReportView) loaded by `:id`.
 * =========================================================================== */

import { Link, useParams } from "react-router-dom";
import { useMemo } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Button } from "@/components/ui/button";
import { ArrowLeft, History } from "lucide-react";
import OsintReportView from "../components/OsintReportView";
import { getById } from "../_shared/historyStore";

const OsintHistoryDetailPage = () => {
  const { id = "" } = useParams<{ id: string }>();
  const entry = useMemo(() => getById(id), [id]);

  return (
    <ToolPageLayout
      title={entry ? `Scan: ${entry.report.input}` : "Scan not found"}
      description={
        entry
          ? `Saved ${new Date(entry.savedAt).toLocaleString()}`
          : "This report is no longer in your history."
      }
      icon={<History className="h-6 w-6" />}
    >
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/osint/history">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to history
          </Link>
        </Button>
        {entry ? (
          <OsintReportView report={entry.report} entryId={entry.id} />
        ) : (
          <p className="text-sm text-muted-foreground">
            The scan you're looking for doesn't exist on this device.
          </p>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default OsintHistoryDetailPage;
