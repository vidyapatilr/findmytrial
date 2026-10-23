import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState, type FormEvent } from "react";
import { submitFeedback } from "@/lib/feedback.functions";
import {
  FEEDBACK_KINDS,
  FEEDBACK_MESSAGE_MAX,
  feedbackFieldErrors,
  type FeedbackFieldErrors,
  type FeedbackKind,
} from "@/lib/feedback.schemas";

export const Route = createFileRoute("/feedback")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Send feedback — FindMyTrial" },
      { name: "description", content: "Tell the FindMyTrial team what isn't working, what you'd like to see next, or anything else about the app." },
      { property: "og:title", content: "Send feedback — FindMyTrial" },
      { property: "og:description", content: "Feedback about the FindMyTrial app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Feedback,
});

// Same field, label and error styling as the home page search card.
const field =
  "h-11 w-full rounded-[10px] border-[1.5px] border-input-border bg-card px-3 text-[0.95rem] text-foreground outline-none placeholder:text-placeholder";
const area =
  "w-full rounded-[10px] border-[1.5px] border-input-border bg-card px-3 py-2.5 text-[0.95rem] leading-[1.55] text-foreground outline-none placeholder:text-placeholder";
const bad = "border-[#B04A3F]!";
const label = "mb-1.5 block text-[0.9rem] font-medium text-foreground";
const errMsg = "mt-1.5 text-[0.85rem] text-[#B04A3F]";

function Feedback() {
  const send = useServerFn(submitFeedback);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [kind, setKind] = useState<FeedbackKind | "">("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FeedbackFieldErrors>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const kindRef = useRef<HTMLSelectElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);

  const clear = (k: keyof FeedbackFieldErrors) =>
    setErrors((s) => ({ ...s, [k]: undefined }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const payload = {
      name: name.trim() || undefined,
      email: email.trim(),
      kind,
      message: message.trim(),
      company: honeypotRef.current?.value ?? "",
    };
    const errs = feedbackFieldErrors(payload);
    setErrors(errs);
    setFormError("");
    if (errs.kind) return kindRef.current?.focus();
    if (errs.email) return emailRef.current?.focus();
    if (errs.message) return messageRef.current?.focus();
    setBusy(true);
    try {
      const result = await send({
        data: {
          name: payload.name,
          email: payload.email,
          kind: payload.kind as FeedbackKind,
          message: payload.message,
          company: payload.company,
        },
      });
      if (result.error) setFormError(result.error);
      else setSent(true);
    } catch {
      setFormError("We couldn't send your feedback. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative left-1/2 -my-8 w-screen -translate-x-1/2">
      <section className="mx-auto max-w-[860px] px-5 pb-12 pt-6 sm:pb-20 sm:pt-10">
        <h1 className="font-display text-[1.35rem] italic leading-snug text-foreground text-balance">Send feedback</h1>
        <p className="mt-1 text-[0.95rem] italic font-medium text-green-text-soft">Tell us what's working and what isn't.</p>

        <div className="mt-7 max-w-[760px] text-left">
          <p className="mb-3 text-[0.85rem] leading-[1.5] text-muted-foreground">
            This form is for feedback about FindMyTrial. Please don't include personal health information. We can't answer
            medical or eligibility questions. For questions about a specific trial, please contact the study team listed on
            the trial.
          </p>

          {sent ? (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_4px_18px_rgba(60,50,40,0.06)]">
              <p className="text-[0.95rem] font-semibold text-foreground">Thanks for your feedback! We read every message.</p>
              <p className="mt-2 text-[0.85rem] text-muted-foreground">
                If you left an email address, we'll reply there when we can.
              </p>
              <Link
                to="/"
                className="mt-4 inline-flex h-11 items-center rounded-[10px] border-[1.5px] border-primary bg-card px-5 text-[0.95rem] font-semibold text-green-text transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                Back to home
              </Link>
            </div>
          ) : (
            <form
              onSubmit={submit}
              noValidate
              className="rounded-2xl border border-border bg-card p-4 shadow-[0_4px_18px_rgba(60,50,40,0.06)] sm:p-5"
            >
              {/* Honeypot: hidden from people, filled by bots. */}
              <input
                ref={honeypotRef}
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="pointer-events-none absolute left-[-9999px] h-0 w-0 opacity-0"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="fb-name" className={label}>Name (optional)</label>
                  <input
                    id="fb-name"
                    ref={nameRef}
                    value={name}
                    maxLength={120}
                    placeholder="For example, Vidya"
                    onChange={(e) => { setName(e.target.value); clear("name"); }}
                    className={`${field} ${errors.name ? bad : ""}`}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && <p className={errMsg}>{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="fb-email" className={label}>Email</label>
                  <input
                    id="fb-email"
                    ref={emailRef}
                    type="email"
                    value={email}
                    maxLength={254}
                    placeholder="you@example.com"
                    onChange={(e) => { setEmail(e.target.value); clear("email"); }}
                    className={`${field} ${errors.email ? bad : ""}`}
                    aria-invalid={!!errors.email}
                    aria-describedby="fb-email-help"
                  />
                  <p id="fb-email-help" className="mt-1.5 text-[0.78rem] leading-[1.45] text-muted-foreground">
                    Only used to reply to you.
                  </p>
                  {errors.email && <p className={errMsg}>{errors.email}</p>}
                </div>
              </div>

              <div className="mt-3">
                <label htmlFor="fb-kind" className={label}>Type of feedback</label>
                <select
                  id="fb-kind"
                  ref={kindRef}
                  value={kind}
                  onChange={(e) => { setKind(e.target.value as FeedbackKind); clear("kind"); }}
                  className={`${field} ${errors.kind ? bad : ""}`}
                  aria-invalid={!!errors.kind}
                >
                  <option value="" disabled>Choose one…</option>
                  {FEEDBACK_KINDS.map((k) => (
                    <option key={k.value} value={k.value}>{k.label}</option>
                  ))}
                </select>
                {errors.kind && <p className={errMsg}>{errors.kind}</p>}
              </div>

              <div className="mt-3">
                <label htmlFor="fb-message" className={label}>Message</label>
                <textarea
                  id="fb-message"
                  ref={messageRef}
                  rows={5}
                  maxLength={FEEDBACK_MESSAGE_MAX}
                  value={message}
                  placeholder="Tell us what happened, what confused you, or what you'd like to see next."
                  onChange={(e) => { setMessage(e.target.value.slice(0, FEEDBACK_MESSAGE_MAX)); clear("message"); }}
                  className={`${area} ${errors.message ? bad : ""}`}
                  aria-invalid={!!errors.message}
                  aria-describedby="fb-count"
                />
                <p id="fb-count" className="mt-1.5 text-[0.78rem] leading-[1.45] text-muted-foreground">
                  {message.length}/{FEEDBACK_MESSAGE_MAX}
                </p>
                {errors.message && <p className={errMsg}>{errors.message}</p>}
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mt-3 h-11 w-full rounded-[10px] bg-primary px-5 text-[0.95rem] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? "Sending…" : "Send feedback"}
              </button>
              {formError && <p role="alert" className={errMsg}>{formError}</p>}
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
