import { describe, expect, it } from "vitest";
import {
  FEEDBACK_MESSAGE_MAX,
  feedbackFieldErrors,
  feedbackSchema,
  isHoneypotFilled,
} from "@/lib/feedback.schemas";

const valid = {
  name: "Vidya",
  email: "vidyapatilr@gmail.com",
  kind: "suggestion" as const,
  message: "It would help to see trials by city name too.",
};

describe("feedback form rules", () => {
  it("accepts a complete submission", () => {
    expect(feedbackFieldErrors(valid)).toEqual({});
  });

  it("accepts a submission with no name", () => {
    expect(feedbackFieldErrors({ ...valid, name: undefined })).toEqual({});
  });

  it("requires an email in a valid format", () => {
    expect(feedbackFieldErrors({ ...valid, email: "" }).email).toBe(
      "Enter your email so we can reply to you.",
    );
    expect(feedbackFieldErrors({ ...valid, email: "not-an-email" }).email).toBe(
      "Enter a valid email address, like you@example.com.",
    );
  });

  it("requires a message and caps it at 1000 characters", () => {
    expect(feedbackFieldErrors({ ...valid, message: "" }).message).toBe(
      "Tell us what happened or what you'd like to see.",
    );
    expect(
      feedbackFieldErrors({ ...valid, message: "a".repeat(FEEDBACK_MESSAGE_MAX + 1) }).message,
    ).toBe("Please keep your message under 1000 characters.");
    expect(feedbackFieldErrors({ ...valid, message: "a".repeat(FEEDBACK_MESSAGE_MAX) })).toEqual({});
  });

  it("only accepts the three feedback types", () => {
    expect(feedbackFieldErrors({ ...valid, kind: "bug" }).kind).toBe("Choose the type of feedback.");
    for (const kind of ["not_working", "suggestion", "other"]) {
      expect(feedbackFieldErrors({ ...valid, kind }).kind).toBeUndefined();
    }
  });

  it("drops bot submissions that fill the hidden honeypot field", () => {
    expect(isHoneypotFilled({ ...valid, company: "spam" })).toBe(true);
    expect(isHoneypotFilled({ ...valid, company: "" })).toBe(false);
    expect(isHoneypotFilled(valid)).toBe(false);
    expect(feedbackSchema.safeParse({ ...valid, company: "spam" }).success).toBe(false);
  });
});
