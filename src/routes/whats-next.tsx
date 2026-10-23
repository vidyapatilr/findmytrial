import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Globe, Mail, Map } from "lucide-react";

export const Route = createFileRoute("/whats-next")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Roadmap: FindMyTrial" },
      {
        name: "description",
        content:
          "Where FindMyTrial is going: multi-language support, international trial search, email alerts and care team sharing.",
      },
      { property: "og:title", content: "Roadmap: FindMyTrial" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
    icon: Mail,
    t: "Email a trial summary",
    d: "Send the plain English summary of any trial to your own inbox or to your care team, so nothing gets lost between appointments.",
  },
  {
    icon: Bell,
    t: "Email alerts",
    d: "Notify families when new trials start accepting participants for their condition.",
  },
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
];

function WhatsNext() {
  return (
    <div className="relative -my-8 left-1/2 w-screen -translate-x-1/2">
      <div className="mx-auto w-full max-w-[1100px] px-5 pt-6 pb-12 sm:pt-10">
        <h1 className="font-display text-[1.35rem] italic leading-snug text-foreground text-balance">
          Where FindMyTrial is Going
        </h1>
        <p className="mt-1 text-[0.95rem] italic font-medium text-green-text-soft">
          Built in 72 hours. Designed to grow.
        </p>


        <ol className="relative mt-16 grid gap-8 min-[900px]:grid-cols-4 min-[900px]:gap-7">
          {/* dashed connector: horizontal on desktop, vertical on narrow screens */}
          <span
            aria-hidden
            className="absolute hidden border-dashed border-primary min-[900px]:block min-[900px]:top-[29px] min-[900px]:left-[30px] min-[900px]:right-[calc(25%_-_51px)] min-[900px]:border-t-2"
          />
          {plans.map(({ icon: I, t, d }, i) => (
            <li
              key={t}
              className="relative flex gap-4 min-[900px]:block"
            >
              {i < plans.length - 1 && (
                <span
                  aria-hidden
                  className="absolute left-[29px] top-[30px] h-[calc(100%_+_2rem)] border-l-2 border-dashed border-primary max-[599px]:hidden min-[900px]:hidden"
                />
              )}
              <span className="relative z-10 flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full border-2 border-primary bg-card text-sage-deep">
                <I size={28} strokeWidth={1.7} />
              </span>
              <div>
                <h2 className="text-[1rem] font-semibold leading-[1.4] text-foreground min-[900px]:mt-5 min-[600px]:min-h-[2.8rem]">
                  {t}
                </h2>
                <p className="mt-1 text-[0.9rem] leading-[1.5] text-muted-ink">
                  {d}
                </p>

              </div>
            </li>
          ))}
        </ol>

        <div className="mt-14">
          <p className="font-display text-[1.3rem] leading-snug text-foreground">
            FindMyTrial was built for one family. The goal is to reach every
            family.
          </p>
          <Link
            to="/"
            className="btn-solid mt-[20px] inline-flex items-center gap-2 rounded-[10px] px-[22px] py-[12px] text-[0.9rem]"
          >
            Find a Trial Near You <span aria-hidden>→</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
