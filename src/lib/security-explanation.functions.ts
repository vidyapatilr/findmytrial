import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { hasOwnerAccess, securityRecordsSchema } from "@/lib/security-records";

export const explainRecords = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(securityRecordsSchema)
  .handler(async ({ context, data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { data: owner, error: roleError } = await context.supabase.rpc("is_project_owner");
    if (roleError || !hasOwnerAccess(owner)) return { error: "Owner access required.", status: 403, text: "" };
    const state = await context.supabase.from("security_ai_state").select("blocked_status, blocked_reason").eq("user_id", context.userId).maybeSingle();
    if (state.error) return { error: "Could not check AI access. No request was sent.", status: 503, text: "" };
    if (state.data?.blocked_status) return { error: state.data.blocked_reason, status: state.data.blocked_status, text: "" };
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { error: "AI is not configured for this page.", status: 503, text: "" };
    try {
      const { explainSecurityRecords } = await import("@/lib/security-ai/explain.server");
      const { result } = explainSecurityRecords(getRequest(), key, data);
      // Consume the gateway stream on the server; this is a bounded one-shot explanation.
      for await (const part of result.fullStream) {
        if (part.type === "error") throw part.error;
      }
      const text = await result.text;
      const reason = await result.finishReason;
      if (reason === "content-filter") return { error: "The AI service declined this request.", status: 403, text: "" };
      if (!text.trim()) return { error: "AI returned no explanation. Your inputs are unchanged.", status: 502, text: "" };
      return { text, error: "", status: 200 };
    } catch (error) {
      const info = error as { statusCode?: number; responseBody?: string; message?: string };
      const status = info.statusCode ?? 502;
      let message = "The AI request could not finish. Your inputs are unchanged.";
      try {
        const body = JSON.parse(info.responseBody ?? "{}");
        const safeMessage = body.error?.message ?? body.message;
        if (typeof safeMessage === "string") message = safeMessage.slice(0, 1000);
      } catch { /* Never return raw records or credentials through errors. */ }
      if (status === 402 || status === 403) {
        const saved = await context.supabase.from("security_ai_state").upsert({ user_id: context.userId, blocked_status: status, blocked_reason: message });
        if (saved.error) message = "AI access is blocked. Access-state saving also failed; do not retry until access is restored.";
      }
      return { text: "", error: message, status };
    }
  });