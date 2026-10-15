import { createFileRoute } from "@tanstack/react-router";
import { Bell, Globe, Map, Users } from "lucide-react";

export const Route = createFileRoute("/whats-next")({
  head: () => ({
    meta: [
      { title: "What's Next — FindMyTrial" },
      {
        name: "description",
        content:
          "Where FindMyTrial is going: multi-language support, international trial search, email alerts and care team sharing.",
      },
      { property: "og:title", content: "What's Next — FindMyTrial" },
      {
        property: "og:description",
        content:
          "Built in 72 hours. Designed to grow. The plans for making trial search easier for every family.",
      },
    ],
  }),
  component: WhatsNext,
});

const plans = [
  {
    icon: Globe,
    t: "Multi-language support",
    d: "So families worldwide can search in their own language.",
  },
  {
    icon: Map,
    t: "International trial search",
    d: "Expanding beyond US zip codes to trials around the world.",
  },
  {
    icon: Bell,
    t: "Email alerts",
    d: "Notify families when new recruiting trials open for their condition.",
  },
  {
    icon: Users,
    t: "Care team sharing",
    d: "One click to send a trial shortlist directly to a provider.",
  },
];

function WhatsNext() {
  return (
    <div className="relative -my-8 left-1/2 flex min-h-[calc(100vh-115px)] w-screen -translate-x-1/2">
      <div className="mx-auto flex w-full max-w-[900px] flex-col justify-between px-5 pt-8 pb-12">
        <div>
          <h1 className="font-display text-[1.8rem] leading-tight text-primary">
            Where FindMyTrial is Going
          </h1>
          <p className="mt-[5px] text-[1rem] italic text-accent">
            Built in 72 hours. Designed to grow.
          </p>
        </div>

        <div className="mt-[10px] grid gap-[10px] sm:grid-cols-2">
          {plans.map(({ icon: I, t, d }) => (
            <div
              key={t}
              className="rounded-2xl border border-border bg-card p-[10px] transition hover:shadow-md"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tag text-accent">
                <I className="h-4 w-4" />
              </span>
              <h2 className="mt-[8px] text-[0.95rem] font-semibold text-foreground">
                {t}
              </h2>
              <p className="mt-[5px] text-[0.85rem] leading-[1.4] text-muted">
                {d}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-[10px] font-display text-[1rem] italic leading-snug text-foreground">
          FindMyTrial was built for one family. The goal is to reach every
          family.
        </p>
      </div>
    </div>
  );
}
