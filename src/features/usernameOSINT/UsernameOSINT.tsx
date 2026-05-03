/* =============================================================================
 * Username OSINT — wired to the OSINT username engine (Sherlock/Maigret-style).
 * =========================================================================== */

import { useState } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Users, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useOsintScan } from "@/features/osint/hooks/useOsintScan";
import OsintReportView from "@/features/osint/components/OsintReportView";

const UsernameOSINT = () => {
  const [username, setUsername] = useState("");
  const { loading, report, error, scan } = useOsintScan();

  return (
    <ToolPageLayout titleKey="tool.usernameOSINT.title" descKey="tool.usernameOSINT.desc" icon={<Users className="h-6 w-6" />}>
      <div className="space-y-6">
        <div className="max-w-md space-y-3">
          <Input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && username.trim() && scan(username.trim(), "username")}
            placeholder="Enter a username to investigate..."
            disabled={loading}
          />
          <Button className="w-full" disabled={loading || !username.trim()} onClick={() => scan(username.trim(), "username")}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Search Across Platforms
          </Button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {report && <OsintReportView report={report} />}
      </div>
    </ToolPageLayout>
  );
};

export default UsernameOSINT;
