-- Feedback form: owner-only storage of app feedback submissions.
CREATE TABLE public.feedback_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  email text NOT NULL,
  kind text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT feedback_submissions_kind_check CHECK (kind IN ('not_working', 'suggestion', 'other')),
  CONSTRAINT feedback_submissions_message_check CHECK (char_length(btrim(message)) BETWEEN 1 AND 1000),
  CONSTRAINT feedback_submissions_name_check CHECK (name IS NULL OR char_length(btrim(name)) <= 120),
  CONSTRAINT feedback_submissions_email_check CHECK (char_length(btrim(email)) BETWEEN 3 AND 254)
);

-- Repeated-submission guard: at most 3 messages from one address per 10 minutes.
CREATE OR REPLACE FUNCTION public.feedback_rate_ok(_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*) < 3
  FROM public.feedback_submissions
  WHERE lower(btrim(email)) = lower(btrim(coalesce(_email, '')))
    AND created_at > now() - interval '10 minutes';
$$;

REVOKE ALL ON FUNCTION public.feedback_rate_ok(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.feedback_rate_ok(text) TO anon, authenticated;

GRANT INSERT ON public.feedback_submissions TO anon, authenticated;
GRANT SELECT ON public.feedback_submissions TO authenticated;
GRANT ALL ON public.feedback_submissions TO service_role;

ALTER TABLE public.feedback_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit feedback" ON public.feedback_submissions
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.feedback_rate_ok(email));

CREATE POLICY "Owner reads feedback" ON public.feedback_submissions
  FOR SELECT TO authenticated
  USING (public.is_project_owner());
