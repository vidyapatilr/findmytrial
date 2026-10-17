ALTER TABLE public.trial_summaries ADD COLUMN IF NOT EXISTS study_last_update_date text;
COMMENT ON COLUMN public.trial_summaries.study_last_update_date IS 'ClinicalTrials.gov LastUpdatePostDate used to invalidate outdated summaries.';
GRANT ALL ON public.trial_summaries TO service_role;