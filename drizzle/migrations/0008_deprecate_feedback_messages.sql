COMMENT ON TABLE public.feedback_messages IS 'DEPRECATED: feedback is sent by email now; the app no longer reads or writes this table.';
REVOKE INSERT ON public.feedback_messages FROM anon;