import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

const TITLE = "Privacy — how FindMyTrial handles your information";
const DESC = "Searches run in your browser and are not stored on our servers. Your email is used only for passwordless sign-in and saved trials, which stay private to you.";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://plain-speak-trials.lovable.app/privacy" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://plain-speak-trials.lovable.app/privacy" }],
  }),
  component: Privacy,
});

/* Clearly marked so the line can be checked before publishing. */
function ToReview({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 rounded-[10px] border border-dashed border-input-border bg-tag/40 px-3 py-2 text-[0.85rem] text-muted-foreground">
      <span className="font-bold text-foreground">[TO REVIEW]</span> {children}
    </p>
  );
}

function Privacy() {
  return (
    <div className="relative left-1/2 -my-8 w-screen -translate-x-1/2">
      <section className="mx-auto max-w-[860px] px-5 pb-12 pt-6 sm:pb-20 sm:pt-10">
        <h1 className="font-display text-[1.35rem] italic leading-snug text-foreground text-balance">Privacy</h1>
        <p className="mt-1 text-[0.95rem] italic font-medium text-green-text-soft">What we collect, and what we don't.</p>
        <p className="mt-7 text-sm leading-[1.55] text-foreground">
          This page says what FindMyTrial actually does with information today — nothing more.
        </p>

        <h2 className="mt-7 font-display text-2xl text-foreground">Are my searches stored?</h2>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          No. The search runs in your browser and talks directly to the public ClinicalTrials.gov listings. The condition you
          type, your age and your zip code are not written to our servers. Your last search is kept in your browser's own
          session so that pressing Back brings the form back as you left it, and closing the tab clears it.
        </p>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          To keep pages quick, the app also caches the plain-English explanation of a trial against that trial's own ID and
          update date. That cache belongs to the trial, not to you, and is not linked to who asked for it.
        </p>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          The app records technical timing information — which page, which stage, how long it took — so slow spots can be
          found. It does not record the condition you typed, your age or your place.
        </p>
        <ToReview>
          We have not confirmed whether the hosting platform keeps its own server logs (for example IP addresses or page
          visits) or for how long. Check before publishing.
        </ToReview>

        <h2 className="mt-7 font-display text-2xl text-foreground">What is my email used for?</h2>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          Your email address is used only for signing in without a password — we send you a link — and for the saved trials
          that belong to your account. There is no mailing list, and we do not send marketing email.
        </p>

        <h2 className="mt-7 font-display text-2xl text-foreground">Saved trials are private to you</h2>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          A saved trial is tied to the account that saved it, and only that account can see it. No one searching the app can
          browse saved trials, and they are never shown to other users.
        </p>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          To delete one, open Saved Trials and use <span className="font-semibold">Remove</span> on that trial's card — you
          will see "Removed from saved" with an Undo option for a few seconds. Removing them one by one leaves the list
          empty. Signing out does not delete anything; it only hides the list until you sign in again.
        </p>
        <ToReview>
          There is no in-app button to delete your whole account and everything tied to it. Decide the process (for example
          an email request) and state it here before publishing.
        </ToReview>

        <h2 className="mt-7 font-display text-2xl text-foreground">No data is sold or shared</h2>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          We do not sell your information, and we do not share it with advertisers.
        </p>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          Two services do see parts of a search, because they are the ones answering it: ClinicalTrials.gov receives the
          condition and place you search for, since that is the public database being searched, and an AI service receives a
          trial's own listing text when a plain-English explanation is written.
        </p>
        <ToReview>
          We have not confirmed the retention or privacy terms of ClinicalTrials.gov or of the AI service used for summaries.
          Add links to their policies here once decided.
        </ToReview>
        <ToReview>
          Confirm whether any analytics or cookie-based measurement is enabled on this site. If none is, say so plainly here.
        </ToReview>

        <h2 className="mt-7 font-display text-2xl text-foreground">How long is anything kept?</h2>
        <ToReview>
          State the retention period for saved trials and for the trial-explanation cache, and what happens to an account
          that stops being used.
        </ToReview>

        <h2 className="mt-7 font-display text-2xl text-foreground">Feedback you send us</h2>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          When you use the feedback form, we store your message, your email address, and your name if you chose to leave
          one. Those details are used only to reply to you and to improve the app, and they are not shared with anyone
          else.
        </p>

        <h2 className="mt-7 font-display text-2xl text-foreground">Questions</h2>
        <p className="mt-2 text-sm leading-[1.55] text-foreground">
          For anything about your information, write to the address on the Send feedback link in the footer and say which
          email you signed in with.
        </p>
      </section>
    </div>
  );
}
