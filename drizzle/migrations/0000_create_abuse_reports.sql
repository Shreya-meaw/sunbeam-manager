CREATE TABLE public.abuse_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  incident_type text NOT NULL,
  profile_link text,
  description text NOT NULL,
  evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'submitted',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.abuse_reports TO authenticated;
GRANT ALL ON public.abuse_reports TO service_role;
ALTER TABLE public.abuse_reports ENABLE ROW LEVEL SECURITY;
CREATE INDEX abuse_reports_user_created_idx ON public.abuse_reports (user_id, created_at DESC);
CREATE POLICY "Users view own reports" ON public.abuse_reports FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Users insert own reports" ON public.abuse_reports FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users delete own reports" ON public.abuse_reports FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Users read own evidence" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'abuse-evidence' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users upload own evidence" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'abuse-evidence' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users delete own evidence" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'abuse-evidence' AND (storage.foldername(name))[1] = (select auth.uid())::text);