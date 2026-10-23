import { createFileRoute } from "@tanstack/react-router";

const TITLE = "Privacy — FindMyTrial keeps your search in your browser";
const DESC = "How FindMyTrial handles your information: searches run in your browser, nothing health-related is stored server-side, and saved trials are visible only to you.";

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

const search = [
  "The search runs in your browser and talks directly to the public ClinicalTrials.gov listings. The words you type, your age and your zip code are not written to our servers.",
  "Your last search is kept in your browser's own session so that pressing Back brings the form back as you left it. Closing the tab clears it.",
  "The city and state shown under a zip code are looked up in your browser from a free public zip service.",
];

const stored = [
  "Plain-English explanations are cached against a trial's own ID and update date, so the next person asking about that trial gets the same answer faster. They are not linked to you.",
  "Saved trials are stored only after you sign in, are tied to your account, and are visible only to you.",
  "If you send a feedback message, we keep the message and the email you chose to leave so we can reply.",
  "Nothing about your condition, your age or your location is stored as a record about you.",
];

const signIn = [
  "Sign-in uses a link sent to the email you type — no password is created or stored.",
  "The link opens the app in the tab you clicked it from. If you close the tab, the link simply stops working.",
  "We do not send marketing email, and there is no mailing list to join.",
];

function Privacy() {
  return (
    <div className="text-[0.95rem] leading-[1.6] text-foreground">
      <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Privacy</h1>
      <p className="mt-3">
        FindMyTrial is built so that almost nothing about your search ever leaves your device. Here is exactly what stays
        with you, what is stored, and who can see it.
      </p>

      <h2 className="mt-7 font-display text-[1.2rem] font-normal">Your search stays in your browser</h2>
      <ul className="mt-2.5 list-disc space-y-1.5 pl-5">{search.map((s) => <li key={s}>{s}</li>)}</ul>

      <h2 className="mt-7 font-display text-[1.2rem] font-normal">What is stored</h2>
      <ul className="mt-2.5 list-disc space-y-1.5 pl-5">{stored.map((s) => <li key={s}>{s}</li>)}</ul>

      <h2 className="mt-7 font-display text-[1.2rem] font-normal">Signing in</h2>
      <ul className="mt-2.5 list-disc space-y-1.5 pl-5">{signIn.map((s) => <li key={s}>{s}</li>)}</ul>

      <h2 className="mt-7 font-display text-[1.2rem] font-normal">Who helps run the app</h2>
      <p className="mt-2.5">
        Trial listings come from ClinicalTrials.gov, a public government database. Plain-English explanations are written
        by an AI model working from the listing's own text. The app is hosted on Lovable Cloud. There are no advertising
        trackers on any page.
      </p>

      <h2 className="mt-7 font-display text-[1.2rem] font-normal">Your choices</h2>
      <p className="mt-2.5">
        Clear your browser's session storage at any time to erase the search that is remembered locally. Remove a saved
        trial from the Saved Trials page, and sign out when you are done. If you would like something deleted, send a
        message from the feedback page and say which email you signed in with.
      </p>
    </div>
  );
}
