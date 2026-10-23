CREATE TABLE public.feedback_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 message text NOT NULL,
 reply_to text,
 page text,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.feedback_messages TO anon, authenticated;
GRANT SELECT ON public.feedback_messages TO authenticated;
GRANT ALL ON public.feedback_messages TO service_role;
ALTER TABLE public.feedback_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can send feedback" ON public.feedback_messages FOR INSERT TO anon, authenticated WITH CHECK (char_length(message) BETWEEN 1 AND 2000 AND (reply_to IS NULL OR char_length(reply_to) <= 300));
CREATE POLICY "Owner reads feedback" ON public.feedback_messages FOR SELECT TO authenticated USING (public.is_project_owner());