/* =============================================================================
 * Website Safety Checker — wired to the OSINT URL engine
 * (Safe Browsing + WHOIS + SSL + redirects).
 * =========================================================================== */

import { useState } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Globe, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useOsintScan } from "@/features/osint/hooks/useOsintScan";
import OsintReportView from "@/features/osint/components/OsintReportView";

const WebsiteSafetyChecker = () => {
  const [url, setUrl] = useState("");
  const { loading, report, error, scan } = useOsintScan();

  return (
    <ToolPageLayout titleKey="tool.websiteSafety.title" descKey="tool.websiteSafety.desc" icon={<Globe className="h-6 w-6" />}>
      <div className="space-y-6">
        <div className="max-w-md space-y-3">
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && url.trim() && scan(url.trim(), "url")}
            placeholder="Enter a URL to check (e.g. https://...)"
            disabled={loading}
          />
          <Button className="w-full" disabled={loading || !url.trim()} onClick={() => scan(url.trim(), "url")}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Analyze Website
          </Button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {report && <OsintReportView report={report} />}
      </div>
    </ToolPageLayout>
  );
};

export default WebsiteSafetyChecker;
