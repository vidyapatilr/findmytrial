import { createFileRoute, Link } from "@tanstack/react-router";

const TITLE = "What's Next — FindMyTrial";
const DESC = "Where FindMyTrial is going: summaries in more languages, email alerts when new recruiting trials open, and one-click sharing with your care team.";

export const Route = createFileRoute("/whats-next")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WhatsNext,
});

const plans = [
  { t: "Summaries in more languages", d: "Plain-English summaries in Spanish and other languages, so more families can use FindMyTrial." },
  { t: "Email alerts", d: "Tell us a condition and a zip code, and we'll let you know when new recruiting trials open near you." },
  { t: "Care team sharing", d: "One click to send a shortlist of trials, plus your questions, to someone on your care team." },
];

function WhatsNext() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">Roadmap</p>
      <h1 className="mt-3 font-display text-4xl leading-tight text-foreground">What's Next</h1>
      <p className="mt-3 text-muted-foreground">FindMyTrial started as one search box and one plain-English summary. These are the next steps.</p>
      <div className="mt-8 space-y-4">
        {plans.map((p, i) => (
          <div key={p.t} className="rounded-2xl border border-border bg-card p-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">{i + 1}</span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">{p.t}</h2>
            <p className="mt-2 text-muted-foreground">{p.d}</p>
          </div>
        ))}
      </div>
      <Link to="/search" className="mt-8 inline-block rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-accent">
        Find a Trial Near You →
      </Link>
    </div>
  );
}
