import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { FileWarning } from "lucide-react";

const AbuseReport = () => (
  <ToolPageLayout titleKey="tool.abuseReport.title" descKey="tool.abuseReport.desc" icon={<FileWarning className="h-6 w-6" />}>
    <div className="rounded-lg border border-dashed border-border bg-card/50 p-12 text-center">
      <FileWarning className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
      <p className="text-muted-foreground">Upload screenshots, links, and evidence to build your abuse report.</p>
    </div>
  </ToolPageLayout>
);

export default AbuseReport;
