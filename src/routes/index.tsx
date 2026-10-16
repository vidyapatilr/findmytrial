import { createFileRoute, Link } from "@tanstack/react-router";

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
      <section className="mx-auto max-w-6xl px-5 py-5 text-center">
        <h1 className="font-display text-[1.25rem] font-normal leading-tight text-foreground">Clinical trials in plain English</h1>
        <Link to="/search" className="mt-5 inline-block rounded-xl bg-accent px-7 py-2.5 text-lg font-semibold text-accent-foreground shadow-md transition hover:bg-primary-hover hover:shadow-lg">
          Find a Trial Near You →
        </Link>
      </section>

      {/* Story */}
      <section className="bg-tag/40">
        <div className="mx-auto max-w-[720px] px-5 py-2">
          <blockquote className="font-display text-[1.5rem] italic leading-snug text-foreground text-balance">A clinical trial should be one search away.</blockquote>
          <p className="mt-2.5 text-[0.9rem] leading-[1.5] text-foreground">When my best friend’s husband was diagnosed with cancer, a trial became their only hope. They found one only because their care team mentioned it. The listings online were full of words no family could make sense of. That’s why FindMyTrial exists. Give it a condition and a place, and an age if you like, and it shows you recruiting trials nearby in plain English.</p>

        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 pt-6 pb-8">
        <h2 className="text-center font-display text-2xl text-foreground">How it works</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.t} className="rounded-2xl border border-border bg-card p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">{i + 1}</span>
              <h3 className="mt-2 text-base font-semibold text-foreground">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-snug text-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
