ALTER TABLE public.feedback_submissions ADD COLUMN archived_at timestamptz;
GRANT UPDATE (archived_at), DELETE ON public.feedback_submissions TO authenticated;
CREATE POLICY "Owner archives feedback" ON public.feedback_submissions FOR UPDATE TO authenticated USING (public.is_project_owner()) WITH CHECK (public.is_project_owner());
CREATE POLICY "Owner deletes feedback" ON public.feedback_submissions FOR DELETE TO authenticated USING (public.is_project_owner());
CREATE OR REPLACE FUNCTION public.feedback_archive_owner_only() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.archived_at IS NOT NULL AND NOT public.is_project_owner() THEN
    RAISE EXCEPTION 'Only the owner can archive feedback';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER feedback_archive_owner_only BEFORE INSERT ON public.feedback_submissions FOR EACH ROW EXECUTE FUNCTION public.feedback_archive_owner_only();