import { createFileRoute, Link } from "@tanstack/react-router";
import { Globe, Map, Bell, Users } from "lucide-react";

const TITLE = "What's Next — FindMyTrial";
const DESC = "Where FindMyTrial is going: summaries in more languages, trials beyond US zip codes, email alerts when new recruiting trials open, and one-click sharing with your care team.";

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
  { icon: Globe, t: "Multi-language support", d: "So families worldwide can search in their own language." },
  { icon: Map, t: "International trial search", d: "Expanding beyond US zip codes to trials around the world." },
  { icon: Bell, t: "Email alerts", d: "Notify families when new recruiting trials open for their condition." },
  { icon: Users, t: "Care team sharing", d: "One click to send a trial shortlist directly to a provider." },
];

function WhatsNext() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="font-display text-4xl leading-tight text-primary">Where FindMyTrial is Going</h1>
      <p className="mt-2 text-lg italic text-accent">Built in 72 hours. Designed to grow.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {plans.map(({ icon: I, t, d }) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-5 transition hover:shadow-md">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-tag text-tag-foreground"><I className="h-4 w-4" /></span>
            <h2 className="mt-3 text-lg font-semibold text-foreground">{t}</h2>
            <p className="mt-1.5 text-[0.95rem] leading-[1.6] text-muted-foreground">{d}</p>
          </div>
        ))}
      </div>
      <p className="mt-10 font-display text-2xl italic leading-snug text-foreground">FindMyTrial was built for one family. The goal is to reach every family.</p>
      <Link to="/search" className="mt-8 inline-block rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-accent">
        Find a Trial Near You →
      </Link>
    </div>
  );
}
