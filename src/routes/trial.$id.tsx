import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getTrialSummary, splitSummary, type SummarySections } from "@/lib/summary.functions";
import { fetchTrial, findCachedTrial, type Trial } from "@/lib/trials";

export const Route = createFileRoute("/trial/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Trial ${params.id} — FindMyTrial` },
      { name: "description", content: "Trial details, nearby locations and questions to bring to your care team." },
      { property: "og:title", content: `Trial ${params.id} — FindMyTrial` },
      { property: "og:description", content: "Trial details, nearby locations and questions to bring to your care team." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrialPage,
});

const card = "rounded-2xl border border-border bg-card p-5 sm:p-6";
const h2 = "font-display text-xl sm:text-2xl";

function TrialPage() {
  const { id } = Route.useParams();
  const [trial, setTrial] = useState<Trial | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sum, setSum] = useState<SummarySections | null>(null);
  const [sumErr, setSumErr] = useState(false);
  const summarize = useServerFn(getTrialSummary);
  const url = `https://clinicaltrials.gov/study/${id}`;

  useEffect(() => {
    const c = findCachedTrial(id);
    if (c) return setTrial(c);
    fetchTrial(id).then(setTrial).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (!trial) return;
    setSum(null); setSumErr(false);
    summarize({ data: { briefTitle: trial.title, briefSummary: trial.summary ?? "", eligibilityCriteria: trial.eligibility ?? "" } })
      .then((r) => setSum(splitSummary(r.summary)))
      .catch(() => setSumErr(true));
  }, [trial, summarize]);

  const body = (text: string | undefined, placeholder: string) =>
    sumErr ? <p className="mt-3 text-muted-foreground">We couldn't create a plain-English summary right now. Please use the full listing below.</p>
    : !sum ? <p className="mt-3 animate-pulse text-muted-foreground">{placeholder}</p>
    : <div className="mt-3 whitespace-pre-line leading-relaxed">{text?.replace(/^\s*[-*•]\s+/gm, "• ") || "Not clearly stated in the listing."}</div>;

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function sendEmail(e: FormEvent) {
    e.preventDefault();
    setEmailSent(true);
  }

  return (
    <div className="space-y-6">
      <Link to="/results" className="inline-block rounded-lg border border-accent px-4 py-2 font-medium text-accent hover:bg-tag print:hidden">
        ← Back to Results
      </Link>
      {error && <p className="rounded-lg border border-border bg-card p-4 text-destructive">{error}</p>}
      {!trial && !error && (
        <div className="flex flex-col items-center gap-4 py-10 text-muted-foreground" role="status">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-tag border-t-primary" />
          <p className="text-lg">Loading trial…</p>
        </div>
      )}
      {trial && (
        <>
          <h1 className="font-display text-3xl leading-tight break-words sm:text-4xl">{trial.title}</h1>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-tag px-3 py-1 text-sm font-medium text-tag-foreground">{trial.phase}</span>
            <span className="rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground">
              {trial.status === "RECRUITING" || !trial.status ? "Recruiting" : trial.status.replace(/_/g, " ").toLowerCase()}
            </span>
          </div>

          <section className={card}>
            <h2 className={h2}>Nearby Locations</h2>
            {trial.locations?.length ? (
              <ul className="mt-4 max-h-96 space-y-3 overflow-auto">
                {trial.locations.map((l, i) => (
                  <li key={i} className="border-b border-border pb-3 last:border-0">
                    <p className="font-medium">
                      {[l.city, l.state].filter(Boolean).join(", ") || "Location not listed"}
                      {Number.isFinite(l.distance) && <span className="font-normal text-muted-foreground"> · about {Math.round(l.distance)} mi</span>}
                    </p>
                    {l.facility && <p className="text-sm text-muted-foreground">{l.facility}</p>}
                    {(l.contactName || l.contactPhone) && (
                      <p className="text-sm text-muted-foreground">
                        Contact: {[l.contactName, l.contactPhone].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3 text-muted-foreground">No locations listed.</p>}
          </section>

          <section className={card}><h2 className={h2}>In Plain English</h2>{body(sum?.testing, "Reading this trial for you...")}</section>
          <section className={card}><h2 className={h2}>Who This Might Be For</h2>{body(sum?.for, "Loading...")}</section>
          <section className={card}><h2 className={h2}>Who Cannot Join</h2>{body(sum?.cannot, "Loading...")}</section>
          <section className={card}>
            <h2 className={h2}>Questions to Ask Your Care Team</h2>
            {body(sum?.questions, "Loading...")}
            {sum?.note && <p className="mt-4 text-sm italic text-muted-foreground">{sum.note}</p>}
            <div className="mt-5 flex flex-wrap gap-3 print:hidden">
              <button onClick={() => setEmailOpen((v) => !v)} className="rounded-lg border border-border bg-background px-4 py-2 font-medium hover:bg-muted">📧 Email these questions to myself</button>
              <button onClick={() => window.print()} className="rounded-lg border border-border bg-background px-4 py-2 font-medium hover:bg-muted">🖨️ Print this page</button>
            </div>
            {emailOpen && (
              emailSent ? <p className="mt-4 text-primary">Thanks! Email sending is coming soon.</p> : (
                <form onSubmit={sendEmail} className="mt-4 flex flex-col gap-3 sm:flex-row print:hidden">
                  <input type="email" required placeholder="you@example.com" aria-label="Your email" className="flex-1 rounded-lg border border-border bg-card px-4 py-2" />
                  <button className="rounded-lg bg-accent px-5 py-2 font-medium text-accent-foreground">Send</button>
                </form>
              )
            )}
          </section>

          <div className="flex flex-col gap-3 sm:flex-row print:hidden">
            <button onClick={() => setSaveOpen(true)} className="rounded-lg bg-primary px-6 py-3 text-lg font-medium text-primary-foreground hover:opacity-90">💾 Save This Trial</button>
            <button onClick={copy} className="rounded-lg border-2 border-accent px-6 py-3 text-lg font-medium text-accent hover:bg-tag">🔗 Copy link to this trial</button>
            {copied && <span className="self-center text-primary" role="status">Link copied!</span>}
          </div>

          <a href={url} target="_blank" rel="noreferrer" className="inline-block text-accent underline">View full listing on ClinicalTrials.gov</a>
        </>
      )}

      {saveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setSaveOpen(false)}>
          <div className="w-full max-w-md rounded-2xl bg-card p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2 className={h2}>Create a free account to save trials</h2>
            <p className="mt-2 text-muted-foreground">We'll email you a sign-in link. Account saving is coming soon.</p>
            <form onSubmit={(e) => { e.preventDefault(); setSaveOpen(false); }} className="mt-4 space-y-3">
              <input type="email" required placeholder="you@example.com" aria-label="Your email" className="w-full rounded-lg border border-border bg-background px-4 py-2" />
              <button className="w-full rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground">Send sign-in link</button>
            </form>
            <button onClick={() => setSaveOpen(false)} className="mt-3 w-full text-muted-foreground">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
