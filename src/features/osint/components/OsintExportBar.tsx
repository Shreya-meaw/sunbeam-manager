/* =============================================================================
 * OSINT — EXPORT TOOLBAR
 * -----------------------------------------------------------------------------
 * Three actions the user expects on a report: Export PDF, Export JSON, Pin.
 * The pin button is optional — only shown when an entryId is provided
 * (i.e. when the report is already saved in history).
 * =========================================================================== */

import { Button } from "@/components/ui/button";
import { FileDown, FileJson, Star } from "lucide-react";
import { exportReportAsJson, exportReportAsPdf } from "../_shared/reportExport";
import { usePinnedReports } from "../hooks/usePinnedReports";
import { useToast } from "@/hooks/use-toast";
import type { OsintReport } from "../_shared/types";

interface OsintExportBarProps {
  report: OsintReport;
  /** When provided, enables the pin toggle. */
  entryId?: string;
}

const OsintExportBar = ({ report, entryId }: OsintExportBarProps) => {
  const { isPinned, toggle } = usePinnedReports();
  const { toast } = useToast();
  const pinned = entryId ? isPinned(entryId) : false;

  const onPdf = () => {
    const ok = exportReportAsPdf(report);
    if (!ok) {
      toast({
        title: "Popup blocked",
        description: "Allow popups for this site to export the report as PDF.",
        variant: "destructive",
      });
    }
  };

  const onJson = () => {
    exportReportAsJson(report);
    toast({ title: "JSON downloaded", description: "Raw report saved to your device." });
  };

  const onPin = () => {
    if (!entryId) return;
    toggle(entryId);
    toast({
      title: pinned ? "Unpinned" : "Pinned",
      description: pinned
        ? "Removed from pinned reports."
        : "Added to pinned reports on your dashboard.",
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={onPdf}>
        <FileDown className="h-4 w-4 mr-1.5" />
        Download PDF report
      </Button>
      <Button variant="outline" size="sm" onClick={onJson}>
        <FileJson className="h-4 w-4 mr-1.5" />
        Export JSON
      </Button>
      {entryId && (
        <Button
          variant={pinned ? "default" : "outline"}
          size="sm"
          onClick={onPin}
          aria-pressed={pinned}
        >
          <Star className={`h-4 w-4 mr-1.5 ${pinned ? "fill-current" : ""}`} />
          {pinned ? "Pinned" : "Pin"}
        </Button>
      )}
    </div>
  );
};

export default OsintExportBar;
