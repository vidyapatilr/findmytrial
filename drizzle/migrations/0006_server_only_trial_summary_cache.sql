DROP POLICY IF EXISTS "Anyone can read trial summaries" ON public.trial_summaries;
REVOKE SELECT ON public.trial_summaries FROM anon, authenticated;
GRANT ALL ON public.trial_summaries TO service_role;
COMMENT ON TABLE public.trial_summaries IS 'Server-only cache of plain-English summaries of public ClinicalTrials.gov listings. Summaries stay public to everyone through the /api/public/summary route; direct browser table reads are not allowed.';