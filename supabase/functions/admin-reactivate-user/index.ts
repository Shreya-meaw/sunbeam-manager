// =============================================================================
// ADMIN — REACTIVATE UNCONFIRMED USER
// -----------------------------------------------------------------------------
// Lets an admin confirm an existing unconfirmed account (so the user can sign
// in without re-registering) and optionally trigger a password recovery email.
//
// Admin gating (server-side, NOT trustable from the client):
//   • Caller's JWT email must appear in the ADMIN_EMAILS env secret
//     (comma-separated list, case-insensitive).
//
// Endpoints (single function, action via JSON body or method):
//   GET  → returns { unconfirmed: [{ id, email, created_at }] }
//   POST { action: "reactivate", email, sendRecovery?: boolean }
//        → confirms the user (sets email_confirmed_at) and, if sendRecovery,
//          generates a password-recovery link delivered by Supabase email.
// =============================================================================
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const adminEmails = (Deno.env.get("ADMIN_EMAILS") ?? "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Identify the caller from the bearer token.
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Missing auth token" }, 401);

    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) return json({ error: "Invalid session" }, 401);

    const callerEmail = userData.user.email?.toLowerCase() ?? "";
    if (!callerEmail || !adminEmails.includes(callerEmail)) {
      return json({ error: "Forbidden — admin only" }, 403);
    }

    // Service role client for privileged auth admin operations.
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    if (req.method === "GET") {
      // List unconfirmed users (paginate up to first 1000).
      const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (error) return json({ error: error.message }, 500);
      const unconfirmed = data.users
        .filter((u) => !u.email_confirmed_at)
        .map((u) => ({ id: u.id, email: u.email, created_at: u.created_at }));
      return json({ unconfirmed });
    }

    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const email: string | undefined = body?.email?.toString().trim().toLowerCase();
      const sendRecovery: boolean = Boolean(body?.sendRecovery);
      if (!email) return json({ error: "Missing email" }, 400);

      // Find user by email.
      const { data: list, error: listErr } = await admin.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      if (listErr) return json({ error: listErr.message }, 500);
      const target = list.users.find((u) => u.email?.toLowerCase() === email);
      if (!target) return json({ error: "User not found" }, 404);

      // Confirm the account if not already confirmed.
      if (!target.email_confirmed_at) {
        const { error: updErr } = await admin.auth.admin.updateUserById(target.id, {
          email_confirm: true,
        });
        if (updErr) return json({ error: updErr.message }, 500);
      }

      // Optionally send a password recovery email so they can set a new password.
      if (sendRecovery) {
        const { error: recErr } = await admin.auth.resetPasswordForEmail(email);
        if (recErr) return json({ error: recErr.message }, 500);
      }

      return json({
        ok: true,
        userId: target.id,
        email,
        confirmed: true,
        recoverySent: sendRecovery,
      });
    }

    return json({ error: "Method not allowed" }, 405);
  } catch (err) {
    return json({ error: (err as Error).message }, 500);
  }
});
