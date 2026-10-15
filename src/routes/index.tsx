import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, FileText, MessageCircle, Heart } from "lucide-react";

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

const features = [
  { icon: Search, text: "Search by condition + location" },
  { icon: FileText, text: "Plain-English summaries of every trial" },
  { icon: MessageCircle, text: "Questions to bring to your care team" },
];

const steps = [
  { t: "Search by condition + location", d: "Type any condition and your zip code. Trials within 50 miles, sorted by distance." },
  { t: "Read plain-English summaries", d: "Every trial explained in plain language. What it tests, who can join, who cannot." },
  { t: "Bring questions to your care team", d: "AI-generated questions to ask at your next appointment. Email or print them." },
];

const future = [
  "Multi-language support for families worldwide",
  "International trial search beyond US zip codes",
  "Email alerts when new recruiting trials open",
  "Care team sharing — one click to send a shortlist to a provider",
];

function Landing() {
  return (
    <div className="relative left-1/2 -my-8 w-screen -translate-x-1/2">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">SheBuilds Season 04</p>
        <h1 className="mt-3 font-display leading-none text-primary" style={{ fontSize: "clamp(44px, 8vw, 72px)" }}>FindMyTrial</h1>
        <h2 className="mt-4 font-display text-[28px] leading-tight text-foreground sm:text-[34px]">Clinical trials in plain English</h2>
        <p className="mt-3 max-w-2xl text-lg italic text-accent">Because hope should not require a medical degree.</p>
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          {features.map(({ icon: I, text }) => (
            <li key={text} className="flex items-center gap-3 text-foreground">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tag text-tag-foreground"><I className="h-4 w-4" /></span>
              {text}
            </li>
          ))}
        </ul>
        <Link to="/search" className="mt-9 inline-block rounded-xl bg-primary px-7 py-4 text-lg font-semibold text-primary-foreground shadow-md transition hover:bg-accent hover:shadow-lg">
          Find a Trial Near You →
        </Link>
      </section>

      {/* Bottom bar */}
      <div className="border-y border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-foreground"><Heart className="h-5 w-5 fill-accent text-accent" />Lovable</span>
          <span className="h-8 w-px bg-border" />
          <span className="leading-tight"><span className="block font-bold text-foreground">SheBuilds</span><span className="block text-[10px] tracking-[0.16em] text-gold">SEASON 04</span></span>
          <span className="hidden h-8 w-px bg-border sm:block" />
          <span className="text-xs text-muted-foreground sm:ml-auto">Built by Women. Backed by Community. Shaping What's Next.</span>
          <span className="text-xs font-medium text-foreground">Built by Vidya Patil</span>
        </div>
      </div>

      {/* Story */}
      <section className="bg-tag/40">
        <div className="mx-auto max-w-3xl px-5 py-14">
          <blockquote className="font-display text-2xl italic leading-snug text-foreground sm:text-3xl">"One family. One diagnosis. The same impossible search."</blockquote>
          <p className="mt-6 leading-relaxed text-foreground">A best friend's husband was diagnosed with cancer. His doctors had tried everything. The only hope left was a clinical trial — but finding one felt impossible. Around the same time, a family abroad was facing something even more desperate: their daughter had cancer, doctors had given up, and they wondered if a trial in the United States might save her life. Both families hit the same wall — websites full of jargon, listings written for researchers, not for people in the hardest moments of their lives.</p>
          <p className="mt-4 leading-relaxed text-foreground">FindMyTrial was built for families in that moment. Type a condition and a zip code. Get plain-English summaries of what each trial is testing, who can join, and what to ask your care team. No medical degree required.</p>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="text-center font-display text-3xl text-foreground">How it works</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.t} className="rounded-2xl border border-border bg-card p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{s.t}</h3>
              <p className="mt-2 text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roadmap */}
      <section className="mx-auto max-w-3xl px-5 pb-14">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Where FindMyTrial is going</h2>
        <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
          {future.map((f) => <li key={f} className="flex gap-2"><span className="text-gold">•</span>{f}</li>)}
        </ul>
      </section>
    </div>
  );
}
