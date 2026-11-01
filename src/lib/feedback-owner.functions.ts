import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export interface FeedbackRow {
  id: string;
  name: string | null;
  email: string;
  kind: string;
  message: string;
  created_at: string;
  archived_at: string | null;
}

/** Owner-only read of stored feedback; RLS already limits SELECT to the owner. */
export const listFeedbackSubmissions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ archived: z.boolean() }))
  .handler(async ({ context, data: input }) => {
    const { data: owner, error: roleError } = await context.supabase.rpc("is_project_owner");
    if (roleError || owner !== true) return { rows: [] as FeedbackRow[], error: "This area is only for the app owner." };

    const request = context.supabase
      .from("feedback_submissions")
      .select("id, name, email, kind, message, created_at, archived_at");
    const { data, error } = await (input.archived ? request.not("archived_at", "is", null) : request.is("archived_at", null))
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) return { rows: [] as FeedbackRow[], error: "Could not load feedback. Please try again." };
    return { rows: (data ?? []) as FeedbackRow[] };
  });

export const archiveFeedbackSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), archived: z.boolean() }))
  .handler(async ({ context, data }) => {
    const { data: owner, error: roleError } = await context.supabase.rpc("is_project_owner");
    if (roleError || owner !== true) throw new Error("This area is only for the app owner.");
    const { data: row, error } = await context.supabase.from("feedback_submissions")
      .update({ archived_at: data.archived ? new Date().toISOString() : null })
      .eq("id", data.id).select("id").maybeSingle();
    if (error || !row) throw new Error("Could not update this message. Please try again.");
    return { ok: true };
  });

export const deleteFeedbackSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { data: owner, error: roleError } = await context.supabase.rpc("is_project_owner");
    if (roleError || owner !== true) throw new Error("This area is only for the app owner.");
    const { data: row, error } = await context.supabase.from("feedback_submissions")
      .delete().eq("id", data.id).select("id").maybeSingle();
    if (error || !row) throw new Error("Could not delete this message. Please try again.");
    return { ok: true };
  });
