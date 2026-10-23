CREATE TABLE public.user_roles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 role text NOT NULL,
 UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE FUNCTION public.is_project_owner() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'owner') $$;
REVOKE ALL ON FUNCTION public.is_project_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_project_owner() TO authenticated;
CREATE TABLE public.security_ai_state (
 user_id uuid PRIMARY KEY,
 blocked_status integer NOT NULL DEFAULT 0,
 blocked_reason text NOT NULL DEFAULT ''
);
GRANT SELECT, INSERT, UPDATE ON public.security_ai_state TO authenticated;
GRANT ALL ON public.security_ai_state TO service_role;
ALTER TABLE public.security_ai_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads AI access state" ON public.security_ai_state FOR SELECT TO authenticated USING (auth.uid() = user_id AND public.is_project_owner());
CREATE POLICY "Owner inserts AI access state" ON public.security_ai_state FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND public.is_project_owner());
CREATE POLICY "Owner updates AI access state" ON public.security_ai_state FOR UPDATE TO authenticated USING (auth.uid() = user_id AND public.is_project_owner()) WITH CHECK (auth.uid() = user_id AND public.is_project_owner());