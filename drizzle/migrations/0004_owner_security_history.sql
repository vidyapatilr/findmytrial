CREATE TABLE public.security_scan_history (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 scanner_name text NOT NULL,
 scan_ran_at timestamptz NOT NULL,
 source text NOT NULL,
 findings jsonb NOT NULL DEFAULT '[]'::jsonb,
 recorded_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id, scanner_name, scan_ran_at)
);
GRANT SELECT, INSERT ON public.security_scan_history TO authenticated;
GRANT ALL ON public.security_scan_history TO service_role;
ALTER TABLE public.security_scan_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads scan history" ON public.security_scan_history FOR SELECT TO authenticated USING (auth.uid() = user_id AND public.is_project_owner());
CREATE POLICY "Owner records scans" ON public.security_scan_history FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND public.is_project_owner());