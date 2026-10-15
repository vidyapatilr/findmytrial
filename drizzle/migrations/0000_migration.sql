CREATE TABLE public.saved_trials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  nct_id text NOT NULL,
  trial_name text NOT NULL,
  phase text,
  saved_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, nct_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_trials TO authenticated;
GRANT ALL ON public.saved_trials TO service_role;
ALTER TABLE public.saved_trials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own select" ON public.saved_trials FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own insert" ON public.saved_trials FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own update" ON public.saved_trials FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own delete" ON public.saved_trials FOR DELETE TO authenticated USING (auth.uid() = user_id);