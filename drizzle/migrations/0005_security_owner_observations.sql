CREATE TABLE public.security_owner_observations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 event_date date NOT NULL,
 note text NOT NULL,
 recorded_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.security_owner_observations TO authenticated;
GRANT ALL ON public.security_owner_observations TO service_role;
ALTER TABLE public.security_owner_observations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads observations" ON public.security_owner_observations FOR SELECT TO authenticated USING (auth.uid() = user_id AND public.is_project_owner());
CREATE POLICY "Owner records observations" ON public.security_owner_observations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND public.is_project_owner());