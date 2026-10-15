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
    <div className="relative -my-8 left-1/2 w-screen -translate-x-1/2">
      <div className="mx-auto w-full max-w-[980px] px-5 pt-[44px] pb-12">
        <h1 className="font-display text-[2rem] leading-tight text-sage-deep">
          Where FindMyTrial is Going
        </h1>
        <p className="mt-1 italic text-accent">
          Built in 72 hours. Designed to grow.
        </p>

        <ol className="relative mt-14 grid gap-8 min-[760px]:grid-cols-4 min-[760px]:gap-5">
          {/* dashed connector: horizontal on desktop, vertical on mobile */}
          <span
            aria-hidden
            className="absolute hidden top-[22px] border-dashed border-primary min-[760px]:block min-[760px]:left-[22px] min-[760px]:right-[calc((100%-60px)/4-22px)] min-[760px]:border-l-0 min-[760px]:border-t-2"
          />
          {plans.map(({ icon: I, t, d }, i) => (
            <li
              key={t}
              className="relative flex gap-4 min-[760px]:block"
            >
              {i < plans.length - 1 && (
                <span
                  aria-hidden
                  className="absolute left-[21px] top-[22px] h-[calc(100%+2rem-22px)] border-l-2 border-dashed border-primary min-[760px]:hidden"
                />
              )}
              <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-card text-sage-deep">
                <I size={22} strokeWidth={1.7} />
              </span>
              <div>
                <h2 className="text-[1.02rem] font-semibold text-foreground min-[760px]:mt-4">
                  {t}
                </h2>
                <p className="mt-1 text-[0.9rem] leading-[1.5] text-muted-deep">
                  {d}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex items-center gap-4">
          <span aria-hidden className="h-0.5 w-10 shrink-0 bg-primary" />
          <p className="font-display text-[1.3rem] leading-snug text-foreground">
            FindMyTrial was built for one family. The goal is to reach every
            family.
          </p>
        </div>
      </div>
    </div>
  );
}
