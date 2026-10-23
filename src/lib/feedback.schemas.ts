import { z } from "zod";

export const FEEDBACK_MESSAGE_MAX = 1000;
export const FEEDBACK_NAME_MAX = 120;

export const FEEDBACK_KINDS = [
  { value: "not_working", label: "Something isn't working" },
  { value: "suggestion", label: "Suggestion" },
  { value: "other", label: "Other" },
] as const;

export type FeedbackKind = (typeof FEEDBACK_KINDS)[number]["value"];

export interface FeedbackPayload {
  name?: string | undefined;
  email: string;
  kind: FeedbackKind;
  message: string;
  /** Honeypot: real people never see or fill this field. */
  company?: string | undefined;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const feedbackSchema = z.object({
  name: z.string().trim().max(FEEDBACK_NAME_MAX, "Please keep your name under 120 characters.").optional(),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email so we can reply to you.")
    .max(254, "That email address is too long.")
    .regex(emailPattern, "Enter a valid email address, like you@example.com."),
  kind: z.enum(["not_working", "suggestion", "other"], {
    errorMap: () => ({ message: "Choose the type of feedback." }),
  }),
  message: z
    .string()
    .trim()
    .min(1, "Tell us what happened or what you'd like to see.")
    .max(FEEDBACK_MESSAGE_MAX, `Please keep your message under ${FEEDBACK_MESSAGE_MAX} characters.`),
  company: z.string().max(0).optional(),
});

export type FeedbackField = "name" | "email" | "kind" | "message";
export type FeedbackFieldErrors = Partial<Record<FeedbackField, string>>;

/** Per-field messages for the form, from the same schema the server checks. */
export function feedbackFieldErrors(data: unknown): FeedbackFieldErrors {
  const parsed = feedbackSchema.safeParse(data);
  if (parsed.success) return {};
  const errors: FeedbackFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (key === "name" || key === "email" || key === "kind" || key === "message") {
      if (!errors[key]) errors[key] = issue.message;
    }
  }
  return errors;
}

/** A filled honeypot means a bot: the submission is accepted but never stored. */
export function isHoneypotFilled(data: unknown): boolean {
  return typeof (data as FeedbackPayload | undefined)?.company === "string" &&
    (data as FeedbackPayload).company!.length > 0;
}
