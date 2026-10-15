import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";

const TITLE = "FindMyTrial — Clinical trials in plain English";
const DESC = "Because hope should not require a medical degree. Find recruiting clinical trials near you, explained in plain English.";

export const Route = createFileRoute("/")({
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
  component: Landing,
});


const steps = [
  { t: "Search by condition + location", d: "Type any condition and your zip code. Trials within 50 miles, sorted by distance." },
  { t: "Read plain-English summaries", d: "Every trial explained in plain language. What it tests, who can join, who cannot." },
  { t: "Bring questions to your care team", d: "AI-generated questions to ask at your next appointment. Email or print them." },
];

function Landing() {
  return (
    <div className="relative left-1/2 -my-8 w-screen -translate-x-1/2">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 py-6">
        <h1 className="font-display text-[26px] leading-tight text-foreground sm:text-[30px]">Clinical trials in plain English</h1>
        <p className="mt-3 max-w-2xl text-base italic text-accent">Because hope should not require a medical degree.</p>
        <Link to="/search" className="mt-3 inline-block rounded-xl bg-primary px-7 py-2.5 text-lg font-semibold text-primary-foreground shadow-md transition hover:bg-accent hover:shadow-lg">
          Find a Trial Near You →
        </Link>
      </section>

      {/* Story */}
      <section className="bg-tag/40">
        <div className="mx-auto max-w-[720px] px-5 py-3">
          <blockquote className="font-display text-[1.5rem] italic leading-snug text-foreground text-balance">One family. One diagnosis. The same impossible search.</blockquote>
          <p className="mt-2.5 text-[0.9rem] leading-[1.5] text-foreground">A best friend's husband was diagnosed with cancer. His doctors had tried everything, and eventually told the family there was nothing more they could do. The only hope left was a clinical trial — but finding one felt impossible. The websites were written for researchers, not for a family in the hardest moment of their lives.</p>
          <p className="mt-2 text-[0.9rem] leading-[1.5] text-foreground">The information existed. The trials were out there. The barrier should not be a wall of words. FindMyTrial was built for that family — and for every family facing the same wall.</p>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-6">
        <h2 className="text-center font-display text-2xl text-foreground">How it works</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.t} className="rounded-2xl border border-border bg-card p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">{i + 1}</span>
              <h3 className="mt-2 text-base font-semibold text-foreground">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-snug text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom bar */}
      <div className="border-y border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-2 text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-foreground"><Heart className="h-5 w-5 fill-accent text-accent" />Lovable</span>
          <span className="h-8 w-px bg-border" />
          <span className="leading-tight"><span className="block font-bold text-foreground">SheBuilds</span><span className="block text-[10px] tracking-[0.16em] text-gold">SEASON 04</span></span>
          <span className="hidden h-8 w-px bg-border sm:block" />
          <span className="text-xs text-muted-foreground sm:ml-auto">Built by Women. Backed by Community. Shaping What's Next.</span>
          <span className="text-xs font-medium text-foreground">Built by Vidya Patil</span>
        </div>
      </div>
    </div>
  );
}
