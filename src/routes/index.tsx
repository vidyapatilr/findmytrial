import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, FileText, MessageCircle, Heart } from "lucide-react";

const TITLE = "FindMyTrial — Clinical trials, in plain English";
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
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-2 md:py-16">
        <div className="order-2 md:order-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">SheBuilds Season 04</p>
          <h1 className="mt-3 font-display leading-none text-primary" style={{ fontSize: "clamp(44px, 8vw, 72px)" }}>FindMyTrial</h1>
          <h2 className="mt-4 font-display text-[28px] leading-tight text-foreground">Clinical trials, in plain English.</h2>
          <p className="mt-3 text-lg italic text-accent">Because hope should not require a medical degree.</p>
          <ul className="mt-6 space-y-3">
            {features.map(({ icon: I, text }) => (
              <li key={text} className="flex items-center gap-3 text-foreground">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-tag text-tag-foreground"><I className="h-4 w-4" /></span>
                {text}
              </li>
            ))}
          </ul>
          <Link to="/search" className="mt-8 inline-block rounded-xl bg-primary px-7 py-4 text-lg font-semibold text-primary-foreground shadow-md transition hover:bg-accent hover:shadow-lg">
            Find a Trial Near You →
          </Link>
        </div>
        <div className="order-1 md:order-2"><Tunnel /></div>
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
          <blockquote className="font-display text-2xl italic leading-snug text-foreground sm:text-3xl">"Two families. Two countries. The same impossible search."</blockquote>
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

function Tunnel() {
  const rays = Array.from({ length: 11 }, (_, i) => -75 + i * 15);
  const dust = Array.from({ length: 26 }, (_, i) => ({
    x: 200 + Math.sin(i * 2.3) * (40 + (i % 5) * 18),
    y: 190 + Math.cos(i * 1.7) * (30 + (i % 4) * 16),
    r: 0.8 + (i % 3) * 0.7,
    o: 0.25 + (i % 4) * 0.18,
  }));
  return (
    <svg viewBox="0 0 400 440" className="w-full overflow-hidden rounded-3xl shadow-xl" role="img" aria-label="A person walking through a dark tunnel toward a warm golden light">
      <defs>
        <radialGradient id="glow" cx="50%" cy="43%" r="60%">
          <stop offset="0%" stopColor="#FFFBE0" />
          <stop offset="12%" stopColor="#FFF1A8" />
          <stop offset="28%" stopColor="#FFD84A" />
          <stop offset="55%" stopColor="#8A5A1E" />
          <stop offset="100%" stopColor="#1C1408" />
        </radialGradient>
        <radialGradient id="core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#FFFBE0" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FFD84A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <filter id="blur"><feGaussianBlur stdDeviation="4" /></filter>
        <filter id="rim"><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>
      <rect width="400" height="440" fill="url(#glow)" />
      <g filter="url(#blur)" opacity="0.18">
        {rays.map((a) => (
          <polygon key={a} points="200,190 190,-60 210,-60" fill="#FFF1A8" transform={`rotate(${a} 200 190)`} />
        ))}
      </g>
      <ellipse cx="200" cy="190" rx="60" ry="72" fill="url(#core)" />
      {/* Walls */}
      <path d="M0 0 H150 Q120 190 150 330 L0 440 Z" fill="#1C1408" />
      <path d="M400 0 H250 Q280 190 250 330 L400 440 Z" fill="#1C1408" />
      <path d="M0 0 H400 V40 Q200 70 0 40 Z" fill="#1C1408" opacity="0.9" />
      <path d="M150 330 L250 330 L400 440 H0 Z" fill="#2A1E0C" />
      <g stroke="#5A4220" strokeOpacity="0.5" fill="none" strokeWidth="1">
        {[0.2, 0.4, 0.6, 0.8].map((t) => (
          <g key={t}>
            <path d={`M${150 * t} ${0 + 440 * 0} Q${120 * t + 0} 220 ${150 * t} ${440 - 110 * t}`} />
            <path d={`M${400 - 150 * t} 0 Q${400 - 120 * t} 220 ${400 - 150 * t} ${440 - 110 * t}`} />
          </g>
        ))}
        <line x1="150" y1="330" x2="0" y2="440" /><line x1="250" y1="330" x2="400" y2="440" />
      </g>
      {/* Shadow */}
      <polygon points="194,318 206,318 222,440 178,440" fill="url(#shadow)" />
      {/* Person */}
      <g transform="translate(200 270)">
        <g filter="url(#rim)" fill="#FFD84A" opacity="0.8">
          <circle cx="0" cy="-30" r="8.5" />
          <path d="M-9 -20 Q0 -24 9 -20 L11 10 L6 48 L1 48 L0 14 L-1 48 L-6 48 L-11 10 Z" />
        </g>
        <circle cx="0" cy="-30" r="7.5" fill="#120C04" />
        <path d="M-8 -20 Q0 -23 8 -20 L10 10 L5 47 L1.5 47 L0 15 L-1.5 47 L-5 47 L-10 10 Z" fill="#120C04" />
      </g>
      {dust.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#FFE28A" opacity={d.o} />)}
    </svg>
  );
}
