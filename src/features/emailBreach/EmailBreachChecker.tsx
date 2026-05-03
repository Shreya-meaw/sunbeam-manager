/* =============================================================================
 * Email Breach Checker — wired to the OSINT email engine.
 * Edit `engineType` only if you want to change which engine runs here.
 * =========================================================================== */

import { useState } from "react";
import ToolPageLayout from "@/components/shared/ToolPageLayout";
import { Mail, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useOsintScan } from "@/features/osint/hooks/useOsintScan";
import OsintReportView from "@/features/osint/components/OsintReportView";

const EmailBreachChecker = () => {
  const [email, setEmail] = useState("");
  const { loading, report, error, scan } = useOsintScan();

  return (
    <ToolPageLayout titleKey="tool.emailBreach.title" descKey="tool.emailBreach.desc" icon={<Mail className="h-6 w-6" />}>
      <div className="space-y-6">
        <div className="max-w-md space-y-3">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && email.trim() && scan(email.trim(), "email")}
            placeholder="Enter your email address..."
            disabled={loading}
          />
          <Button className="w-full" disabled={loading || !email.trim()} onClick={() => scan(email.trim(), "email")}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Check for Breaches
          </Button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {report && <OsintReportView report={report} />}
      </div>
    </ToolPageLayout>
  );
};

export default EmailBreachChecker;
