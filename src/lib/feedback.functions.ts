import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { feedbackSchema, isHoneypotFilled, type FeedbackPayload } from "./feedback.schemas";

const RATE_LIMIT_MESSAGE = "You've sent a few messages just now. Please wait about 10 minutes and try again.";
const STORE_MESSAGE = "We couldn't send your feedback. Please try again in a moment.";

/** Public submission path: validates the input, then stores it as the anon role. */
export const submitFeedback = createServerFn({ method: "POST" })
  .inputValidator((input: FeedbackPayload) => input)
  .handler(async ({ data }) => {
    if (isHoneypotFilled(data)) return { ok: true as const };

    const parsed = feedbackSchema.safeParse(data);
    if (!parsed.success) return { error: "Please check the form and try again." };
    const { name, email, kind, message } = parsed.data;

    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const supabasePublic = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });

    const { error } = await supabasePublic.from("feedback_submissions").insert({
      name: name && name.length ? name : null,
      email,
      kind,
      message,
    });

    if (error) {
      // The insert policy also enforces the repeated-submission limit.
      if (/row-level security|policy/i.test(error.message)) return { error: RATE_LIMIT_MESSAGE };
      return { error: STORE_MESSAGE };
    }
    return { ok: true as const };
  });
