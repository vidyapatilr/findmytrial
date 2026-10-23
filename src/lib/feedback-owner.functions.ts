import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface FeedbackRow {
  id: string;
  name: string | null;
  email: string;
  kind: string;
  message: string;
  created_at: string;
}

/** Owner-only read of stored feedback; RLS already limits SELECT to the owner. */
export const listFeedbackSubmissions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: owner, error: roleError } = await context.supabase.rpc("is_project_owner");
    if (roleError || owner !== true) return { rows: [] as FeedbackRow[], error: "This area is only for the app owner." };

    const { data, error } = await context.supabase
      .from("feedback_submissions")
      .select("id, name, email, kind, message, created_at")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) return { rows: [] as FeedbackRow[], error: "Could not load feedback. Please try again." };
    return { rows: (data ?? []) as FeedbackRow[] };
  });
