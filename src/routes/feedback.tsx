import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";

const TITLE = "Send feedback — FindMyTrial";
const DESC = "Tell FindMyTrial what worked, what confused you, and what you would like to see next. Every message is read by the person who built the app.";

export const Route = createFileRoute("/feedback")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://plain-speak-trials.lovable.app/feedback" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://plain-speak-trials.lovable.app/feedback" }],
  }),
  component: Feedback,
});

const MAX = 2000;
const field =
  "h-11 w-full rounded-[10px] border-[1.5px] border-input-border bg-card px-3 text-[0.95rem] text-foreground outline-none placeholder:text-placeholder focus:border-primary focus:ring-[3px] focus:ring-focus-ring";
const label = "mb-1.5 block text-[0.9rem] font-medium text-foreground";

function Feedback() {
  const [message, setMessage] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const text = message.trim();
    if (!text) return setError("Please write a message first.");
    setBusy(true);
    setError("");
    const { error: err } = await supabase
      .from("feedback_messages")
      .insert({ message: text.slice(0, MAX), reply_to: replyTo.trim() || null, page: "footer" });
    setBusy(false);
    if (err) return setError("That didn't save. Please try again in a moment.");
    setDone(true);
  }

  if (done) {
    return (
      <div className="text-[0.95rem] leading-[1.6] text-foreground">
        <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Thank you</h1>
        <p className="mt-3">Your message is in. Vidya reads every one of them, and will reply if you left an email.</p>
        <Link to="/" className="mt-6 inline-block text-[0.95rem] font-semibold text-green-text underline underline-offset-2">
          Back to search
        </Link>
      </div>
    );
  }

  return (
    <div className="text-[0.95rem] leading-[1.6] text-foreground">
      <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Send feedback</h1>
      <p className="mt-3">
        Tell us what worked, what confused you, or what you would like to see next. Every message goes straight to the
        person who built the app.
      </p>
      <form onSubmit={submit} noValidate className="mt-5 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <label htmlFor="msg" className={label}>Your message</label>
        <textarea
          id="msg"
          value={message}
          onChange={(e) => { setMessage(e.target.value); setError(""); }}
          rows={6}
          maxLength={MAX}
          placeholder="For example: I searched for a friend's condition and the distance line was hard to read."
          className="w-full rounded-[10px] border-[1.5px] border-input-border bg-card p-3 text-[0.95rem] leading-[1.5] text-foreground outline-none placeholder:text-placeholder focus:border-primary focus:ring-[3px] focus:ring-focus-ring"
        />
        <div className="mt-4">
          <label htmlFor="reply" className={label}>Email (optional, only if you'd like a reply)</label>
          <input id="reply" type="email" value={replyTo} onChange={(e) => setReplyTo(e.target.value)}
            placeholder="you@example.com" className={field} />
        </div>
        {error && <p role="alert" className="mt-2 text-[0.85rem] text-[#B04A3F]">{error}</p>}
        <button type="submit" disabled={busy}
          className="mt-4 h-11 w-full rounded-[10px] bg-primary px-5 text-[0.95rem] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? "Sending…" : "Send feedback"}
        </button>
        <p className="mt-2 text-[0.8rem] leading-[1.45] text-muted-foreground">
          Please don't include health details about yourself or anyone else — this page is for feedback about the app.
        </p>
      </form>
    </div>
  );
}
