/* =============================================================================
 * REACTIVATE ACCOUNTS — admin page
 * -----------------------------------------------------------------------------
 * Lists existing unconfirmed user accounts and lets an admin re-activate them
 * (sets email_confirmed_at server-side via the `admin-reactivate-user` edge
 * function) so they can log in without re-signing up. Optionally sends a
 * password recovery email so the user can set a fresh password.
 * =========================================================================== */

import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, RefreshCw, UserCheck, Mail } from "lucide-react";

type Unconfirmed = { id: string; email: string; created_at: string };

const ReactivateAccountsPage = () => {
  const isAdmin = useIsAdmin();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<Unconfirmed[]>([]);
  const [manualEmail, setManualEmail] = useState("");
  const [sendRecovery, setSendRecovery] = useState(true);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("admin-reactivate-user", {
      method: "GET",
    });
    setLoading(false);
    if (error) {
      toast({ title: "Failed to load accounts", description: error.message, variant: "destructive" });
      return;
    }
    setUsers((data as { unconfirmed?: Unconfirmed[] })?.unconfirmed ?? []);
  };

  const reactivate = async (email: string) => {
    setBusyEmail(email);
    const { data, error } = await supabase.functions.invoke("admin-reactivate-user", {
      method: "POST",
      body: { action: "reactivate", email, sendRecovery },
    });
    setBusyEmail(null);
    if (error || (data as { error?: string })?.error) {
      const msg = error?.message || (data as { error?: string })?.error || "Unknown error";
      toast({ title: "Reactivation failed", description: msg, variant: "destructive" });
      return;
    }
    toast({
      title: "Account reactivated",
      description: sendRecovery
        ? `${email} can now log in. A password reset email was sent.`
        : `${email} can now log in with their existing password.`,
    });
    setUsers((prev) => prev.filter((u) => u.email !== email));
    if (manualEmail.toLowerCase() === email.toLowerCase()) setManualEmail("");
  };

  useEffect(() => {
    if (isAdmin) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reactivate Accounts</h1>
        <p className="text-muted-foreground mt-1">
          Confirm existing unconfirmed accounts so users can log in without re-signing up.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" /> Reactivate by email
          </CardTitle>
          <CardDescription>
            Enter the email of an existing account. We'll mark it as confirmed and (optionally) send a
            password reset link.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="manual-email">Email address</Label>
            <Input
              id="manual-email"
              type="email"
              placeholder="user@example.com"
              value={manualEmail}
              onChange={(e) => setManualEmail(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="send-recovery"
              checked={sendRecovery}
              onCheckedChange={(v) => setSendRecovery(Boolean(v))}
            />
            <Label htmlFor="send-recovery" className="text-sm font-normal cursor-pointer">
              Also send a password reset email
            </Label>
          </div>
          <Button
            onClick={() => manualEmail.trim() && reactivate(manualEmail.trim().toLowerCase())}
            disabled={!manualEmail.trim() || busyEmail === manualEmail.trim().toLowerCase()}
          >
            {busyEmail === manualEmail.trim().toLowerCase() ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <UserCheck className="h-4 w-4 mr-2" />
            )}
            Reactivate account
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Unconfirmed accounts</CardTitle>
            <CardDescription>Accounts that signed up but never verified their email.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : users.length === 0 ? (
            <p className="text-sm text-muted-foreground">No unconfirmed accounts found.</p>
          ) : (
            <ul className="divide-y divide-border">
              {users.map((u) => (
                <li key={u.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{u.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Created {new Date(u.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary">Unconfirmed</Badge>
                    <Button
                      size="sm"
                      onClick={() => reactivate(u.email)}
                      disabled={busyEmail === u.email}
                    >
                      {busyEmail === u.email ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <UserCheck className="h-4 w-4 mr-2" />
                      )}
                      Reactivate
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ReactivateAccountsPage;
