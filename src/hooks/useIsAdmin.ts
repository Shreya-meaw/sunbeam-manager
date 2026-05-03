/* =============================================================================
 * IS-ADMIN HOOK
 * -----------------------------------------------------------------------------
 * Lightweight admin gating. A user counts as admin if EITHER:
 *   • their email is in the comma-separated VITE_ADMIN_EMAILS env var, OR
 *   • localStorage flag `traana_admin` === "1" (handy for local dev)
 *
 * This is a UI-visibility flag only — the backend MUST enforce its own
 * admin checks on any sensitive endpoint.
 * =========================================================================== */

import { useAuth } from "@/context/AuthContext";

export const useIsAdmin = (): boolean => {
  const { user } = useAuth();
  const adminEmails = (import.meta.env.VITE_ADMIN_EMAILS ?? "")
    .split(",")
    .map((s: string) => s.trim().toLowerCase())
    .filter(Boolean);
  const localFlag =
    typeof window !== "undefined" && localStorage.getItem("traana_admin") === "1";
  const email = user?.email?.toLowerCase();
  return Boolean(localFlag || (email && adminEmails.includes(email)));
};
