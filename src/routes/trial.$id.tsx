import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getTrialSummary, splitSummary, toRenderLines, type SummarySections } from "@/lib/summary.functions";
import { sendTrialQuestions } from "@/lib/email.functions";
import { fetchTrial, findCachedTrial, type Trial } from "@/lib/trials";
import { supabase } from "@/integrations/supabase/client";
import { saveTrial, sendMagicLink, setPendingSave, takePendingSave, type PendingSave } from "@/lib/saved";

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

const card = "rounded-[14px] border border-border bg-card p-5";
const h2 = "font-display text-[1.2rem] font-normal";

function TrialPage() {
  const { id } = Route.useParams();
  const [trial, setTrial] = useState<Trial | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailErr, setEmailErr] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [linkSent, setLinkSent] = useState(false);
  const [linkErr, setLinkErr] = useState(false);
  const [linkBusy, setLinkBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sum, setSum] = useState<SummarySections | null>(null);
  const [sumErr, setSumErr] = useState(false);
  const summarize = useServerFn(getTrialSummary);
  const url = `https://clinicaltrials.gov/study/${id}`;

  useEffect(() => {
    const c = findCachedTrial(id);
    if (c) return setTrial(c);
    fetchTrial(id).then(setTrial).catch(() => setError("Unable to load trials right now. Please try again."));
  }, [id]);

  async function doSave(p: PendingSave) {
    setSaveState("saving");
    try { await saveTrial(p); setSaveState("saved"); setSaveOpen(false); }
    catch { setSaveState("error"); }
  }

  // After returning from the magic link, auto-save the trial the person tried to save.
  useEffect(() => {
    const tryPending = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      const p = takePendingSave(id);
      if (p) doSave(p);
    };
    tryPending();
    const { data: sub } = supabase.auth.onAuthStateChange((e) => { if (e === "SIGNED_IN") tryPending(); });
    return () => sub.subscription.unsubscribe();
  }, [id]);

  async function onSave() {
    if (!trial) return;
    const p = { nct_id: trial.id, trial_name: trial.title, phase: trial.phase };
    const { data } = await supabase.auth.getUser();
    if (data.user) return doSave(p);
    setPendingSave(p);
    setLinkSent(false); setLinkErr(false);
    setSaveOpen(true);
  }

  async function requestLink(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLinkBusy(true); setLinkErr(false);
    try { await sendMagicLink(new FormData(e.currentTarget).get("email") as string, `/trial/${id}`); setLinkSent(true); }
    catch { setLinkErr(true); }
    finally { setLinkBusy(false); }
  }

  useEffect(() => {
    if (!trial) return;
    setSum(null); setSumErr(false);
    summarize({ data: { briefTitle: trial.title, briefSummary: trial.summary ?? "", eligibilityCriteria: trial.eligibility ?? "" } })
      .then((r) => setSum(splitSummary(r.summary)))
      .catch(() => setSumErr(true));
  }, [trial, summarize]);

  const body = (text: string | undefined, placeholder: string) => {
    if (sumErr) return <p className="mt-3 text-muted-foreground">Plain-English summary unavailable for this trial. Please use the full listing below.</p>;
    if (!sum) return <p className="mt-3 animate-pulse text-muted-foreground">{placeholder}</p>;
    const rows = toRenderLines(text ?? "");
    if (!rows.length) return <p className="mt-3 text-muted-foreground">Not clearly stated in the listing.</p>;
    return (
      <div className="mt-3 text-[0.95rem] leading-[1.6]">
        {rows.map((r, i) =>
          r.bullet ? (
            <div key={i} className="mt-2 flex gap-2.5 leading-[1.6] first:mt-0">
              <span aria-hidden="true" className="text-accent">•</span>
              <span className="flex-1">{r.text}</span>
            </div>
          ) : (
            <p key={i} className="mt-2 leading-[1.6] first:mt-0">{r.text}</p>
          ),
        )}
      </div>
    );
  };

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function sendEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!trial || emailBusy) return;
    const toEmail = new FormData(e.currentTarget).get("email") as string;
    setEmailBusy(true);
    setEmailErr(false);
    try {
      const nearest = trial.locations?.[0];
      const location = nearest
        ? [nearest.facility, [nearest.city, nearest.state].filter(Boolean).join(", "), nearest.contactPhone].filter(Boolean).join(" · ")
        : "";
      const r = await sendTrialQuestions({
        data: {
          toEmail,
          trialName: trial.title,
          phase: trial.phase,
          status: trial.status === "RECRUITING" || !trial.status ? "Recruiting" : trial.status.replace(/_/g, " ").toLowerCase(),
          location,
          testing: sum?.testing ?? "",
          forWhom: sum?.for ?? "",
          cannot: sum?.cannot ?? "",
          questions: sum?.questions ?? "",
        },
      });
      if (r.success) setEmailSent(true);
      else setEmailErr(true);
    } catch {
      setEmailErr(true);
    } finally {
      setEmailBusy(false);
    }
  }

  async function downloadPdf() {
    if (!trial) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const M = 56;
    let y = M;

    const heading = (text: string) => {
      y += 26;
      doc.setFont("times", "bold");
      doc.setFontSize(15);
      doc.setTextColor(45, 90, 74);
      const lines = doc.splitTextToSize(text, W - 2 * M);
      if (y + lines.length * 19 > H - M) { doc.addPage(); y = M; }
      doc.text(lines, M, y);
      y += lines.length * 19 + 4;
    };
    const para = (text: string | undefined, fallback = "Not clearly stated in the listing.") => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(40, 40, 40);
      const rows = toRenderLines(text ?? "");
      const items = rows.length ? rows : [{ text: fallback, bullet: false }];
      for (const item of items) {
        const indent = item.bullet ? 16 : 0;
        const lines = doc.splitTextToSize(item.text, W - 2 * M - indent) as string[];
        lines.forEach((line, idx) => {
          if (y + 15 > H - M) { doc.addPage(); y = M; }
          doc.text(item.bullet && idx === 0 ? `•  ${line}` : line, M + indent, y);
          y += 15;
        });
        y += item.bullet ? 5 : 2;
      }
    };

    doc.setFont("times", "bold");
    doc.setFontSize(20);
    doc.setTextColor(45, 90, 74);
    const titleLines = doc.splitTextToSize(trial.title, W - 2 * M);
    doc.text(titleLines, M, y);
    y += titleLines.length * 24 + 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(90, 90, 90);
    doc.text(`${trial.phase} · ${trial.status === "RECRUITING" || !trial.status ? "Recruiting" : trial.status.replace(/_/g, " ").toLowerCase()} · ${id}`, M, y);

    heading("In Plain English");
    para(sum?.testing, "Summary not available yet — please try again in a moment.");
    heading("Who This Might Be For");
    para(sum?.for);
    heading("Who Cannot Join");
    para(sum?.cannot);
    heading("Questions to Ask Your Care Team");
    para(sum?.questions);
    if (sum?.note) {
      y += 10;
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      const noteLines = doc.splitTextToSize(sum.note, W - 2 * M);
      for (const line of noteLines) {
        if (y + 12 > H - M) { doc.addPage(); y = M; }
        doc.text(line, M, y);
        y += 12;
      }
    }

    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text("FindMyTrial — Data from ClinicalTrials.gov.", M, H - 24);
    }

    doc.save(`FindMyTrial-${id}.pdf`);
  }

  return (
    <div className="space-y-4">
      <Link to="/results" className="inline-block rounded-lg border border-accent px-4 py-2 text-[0.9rem] font-medium text-accent hover:bg-tag print:hidden">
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
          <h1 className="max-w-[900px] font-display text-[1.6rem] font-normal leading-[1.25] break-words">{trial.title}</h1>
          <div className="-mt-1 flex flex-wrap gap-2">
            <span className="rounded-full bg-tag px-3 py-1 text-[0.8rem] font-medium text-tag-foreground">{trial.phase}</span>
            <span className="rounded-full bg-primary px-3 py-1 text-[0.8rem] font-medium text-primary-foreground">
              {trial.status === "RECRUITING" || !trial.status ? "Recruiting" : trial.status.replace(/_/g, " ").toLowerCase()}
            </span>
          </div>

          <section className={card}>
            <h2 className={h2}>Nearby Locations</h2>
            {trial.locations?.length ? (
              <ul className="mt-4 max-h-96 space-y-3 overflow-auto">
                {trial.locations.map((l, i) => (
                  <li key={i} className="border-b border-border pb-3 last:border-0">
                    <p className="text-[0.95rem] font-medium">
                      {[l.city, l.state].filter(Boolean).join(", ") || "Location not listed"}
                      {Number.isFinite(l.distance) && <span className="font-normal text-muted-deep"> · about {Math.round(l.distance)} mi</span>}
                    </p>
                    {l.facility && <p className="text-[0.85rem] text-muted-deep">{l.facility}</p>}
                    {(l.contactName || l.contactPhone) && (
                      <p className="text-[0.85rem] text-muted-deep">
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
          </section>

          <div className="flex flex-wrap gap-3 print:hidden">
            <button onClick={onSave} disabled={saveState === "saving"} className="rounded-lg border-[1.5px] border-accent bg-card px-4 py-2 text-center text-[0.9rem] font-medium text-accent transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-60">{saveState === "saved" ? "✓ Saved" : saveState === "saving" ? "Saving…" : "Save This Trial"}</button>
            <button onClick={() => setEmailOpen((v) => !v)} className="rounded-lg border-[1.5px] border-accent bg-card px-4 py-2 text-center text-[0.9rem] font-medium text-accent transition-colors hover:bg-accent hover:text-accent-foreground">Email to myself</button>
            <button onClick={downloadPdf} disabled={!sum} title={sum ? undefined : "Waiting for the summary to finish loading"} className="rounded-lg border-[1.5px] border-accent bg-card px-4 py-2 text-center text-[0.9rem] font-medium text-accent transition-colors hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50">Download as PDF</button>
            <button onClick={copy} className="rounded-lg border-[1.5px] border-accent bg-card px-4 py-2 text-center text-[0.9rem] font-medium text-accent transition-colors hover:bg-accent hover:text-accent-foreground">Copy link to this trial</button>
          </div>
          {copied && <p className="text-center text-primary sm:text-left" role="status">Link copied!</p>}
          {saveState === "saved" && <p className="text-primary" role="status">Trial saved. <Link to="/saved" className="underline">View your saved trials</Link></p>}
          {saveState === "error" && <p className="text-destructive" role="alert">We couldn't save this trial. Please try again.</p>}
          {emailOpen && (
            emailSent ? <p className="text-primary" role="status">✅ Questions sent! Check your inbox.</p> : (
              <form onSubmit={sendEmail} className="flex flex-col gap-3 print:hidden sm:flex-row">
                <input name="email" type="email" required placeholder="you@example.com" aria-label="Your email" className="flex-1 rounded-lg border border-border bg-card px-4 py-2" />
                <button disabled={emailBusy || !sum} className="rounded-lg bg-accent px-5 py-2 font-medium text-accent-foreground disabled:opacity-50">{emailBusy ? "Sending…" : "Send"}</button>
              </form>
            )
          )}
          {emailErr && <p className="text-destructive" role="alert">Unable to send email. Please try again or use the Download as PDF option.</p>}

          <a href={url} target="_blank" rel="noreferrer" className="inline-block text-accent underline">View full listing on ClinicalTrials.gov</a>
        </>
      )}

      {saveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setSaveOpen(false)}>
          <div className="w-full max-w-md rounded-2xl bg-card p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2 className={h2}>Sign in to save trials</h2>
            {linkSent ? (
              <p className="mt-3 text-primary" role="status">Check your inbox — click the link and we'll save this trial for you.</p>
            ) : (
              <>
                <p className="mt-2 text-muted-foreground">Create a free account with just your email. We'll send you a sign-in link — no password needed.</p>
                <form onSubmit={requestLink} className="mt-4 space-y-3">
                  <input name="email" type="email" required placeholder="you@example.com" aria-label="Your email" className="w-full rounded-lg border border-border bg-background px-4 py-2" />
                  <button disabled={linkBusy} className="w-full rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground disabled:opacity-50">{linkBusy ? "Sending…" : "Send sign-in link"}</button>
                </form>
                {linkErr && <p className="mt-2 text-destructive" role="alert">We couldn't send the link. Please try again.</p>}
              </>
            )}
            <button onClick={() => setSaveOpen(false)} className="mt-3 w-full text-muted-foreground">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
