import { createFileRoute } from "@tanstack/react-router";

const TITLE = "About FindMyTrial — what it does and what it doesn't";
const DESC = "FindMyTrial reads public clinical trial listings and explains them in plain English, so a condition and a zip code are enough to see nearby studies and know what to ask.";

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://plain-speak-trials.lovable.app/about" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://plain-speak-trials.lovable.app/about" }],
  }),
  component: About,
});

const does = [
  "Searches public listings on ClinicalTrials.gov for a condition, treatment or study name near a zip code.",
  "Shows nearby studies closest first, and quietly widens the search when nothing is close.",
  "Explains each study in plain words: what it looks at, what it measures, who may be eligible and who may not.",
  "Puts together questions worth bringing to the study team and to your care team, and keeps the contact details for nearby sites.",
  "Sends the whole breakdown to a PDF you can print or share.",
];

const doesNot = [
  "Give health advice, interpret symptoms, or suggest what to do about a condition.",
  "Decide whether a study is right for you — the study team and your care team make that call.",
  "Keep health records, or store the words you search for on our servers.",
  "Replace a conversation with the people who know your situation.",
];

function About() {
  return (
    <div className="text-[0.95rem] leading-[1.6] text-foreground">
      <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">About FindMyTrial</h1>
      <p className="mt-3">
        FindMyTrial began with one family's search for a trial. Today it reads public listings and explains them in plain
        English, so a condition and a zip code are all you need to see nearby options and know what to ask.
      </p>

      <h2 className="mt-7 font-display text-[1.2rem] font-normal">What it does</h2>
      <ul className="mt-2.5 list-disc space-y-1.5 pl-5">{does.map((d) => <li key={d}>{d}</li>)}</ul>

      <h2 className="mt-7 font-display text-[1.2rem] font-normal">What it doesn't do</h2>
      <ul className="mt-2.5 list-disc space-y-1.5 pl-5">{doesNot.map((d) => <li key={d}>{d}</li>)}</ul>

      <h2 className="mt-7 font-display text-[1.2rem] font-normal">Where the information comes from</h2>
      <p className="mt-2.5">
        Every listing is a public record on ClinicalTrials.gov. The plain-English explanation is written by an AI model
        working only from that listing's own text, so it is a simplification of the official record — the official listing
        always wins if the two disagree. Listings change as studies start, stop and update, so please check the study's own
        page and confirm details with the study team.
      </p>

      <h2 className="mt-7 font-display text-[1.2rem] font-normal">Cost and account</h2>
      <p className="mt-2.5">
        Searching is free and needs no account. Signing in with an email link is only for saving trials you want to come
        back to.
      </p>

      <p className="mt-8 border-t border-border pt-3 text-[0.85rem] text-muted-foreground">
        Originally built at SheBuilds Season 04.
      </p>
    </div>
  );
}
