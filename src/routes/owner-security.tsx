import { createFileRoute, Link } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { ShieldCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useOwner } from "@/hooks/use-owner";
import { explainRecords } from "@/lib/security-explanation.functions";

export const Route = createFileRoute("/owner-security")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "FindMyTrial — Owner security records" },
    { name: "description", content: "Private owner review of supplied security findings and publication dates." },
    { property: "og:title", content: "FindMyTrial — Owner security records" },
    { property: "og:description", content: "Private owner review of security evidence." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: OwnerSecurity,
});

function OwnerSecurity() {
  const { user, openSignIn } = useAuth();
  const { isOwner, pending, error: accessError } = useOwner();
  const explain = useServerFn(explainRecords);
  const [findings, setFindings] = useState("");
  const [publicationDates, setDates] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || blocked) return;
    setBusy(true); setError(""); setAnswer("");
    try {
      const result = await explain({ data: { findings, publicationDates } });
      if (result.error) { setError(result.error); setBlocked(result.status === 402 || result.status === 403); }
      else setAnswer(result.text);
    } catch { setError("Could not complete the request. Your inputs are unchanged."); }
    finally { setBusy(false); }
  }

  if (pending) return <p role="status">Checking access…</p>;
  if (!user) return <div className="space-y-4"><h1 className="font-display text-[1.6rem]">Owner security records</h1><Button onClick={() => openSignIn()}>Sign in</Button></div>;
  if (!isOwner) return <p role="alert">{accessError ? "Could not check owner access." : "This page is available only to the app owner."}</p>;
  const field = "w-full rounded-lg border-[1.5px] border-input-border bg-card p-3 text-[0.95rem] outline-none focus:border-primary focus:ring-2 focus:ring-focus-ring";
  return <div className="space-y-6">
    <h1 className="flex items-center gap-3 font-display text-[1.6rem]"><ShieldCheck className="h-6 w-6 text-green-text" />Security records</h1>
    <nav className="flex gap-5 text-[0.9rem]"><span className="font-semibold">Explain records</span><Link to="/security-history" className="text-green-text underline">Scan history</Link></nav>
    <p className="text-[0.85rem] text-muted-foreground">Owner only · Inputs are sent to Lovable AI for this explanation, not saved by FindMyTrial. Leave out passwords, keys and personal details.</p>
    <form onSubmit={submit} className="space-y-5">
      <div><label htmlFor="security-findings" className="mb-2 block font-semibold">Scan findings</label><textarea id="security-findings" required maxLength={24000} rows={9} className={field} value={findings} onChange={e => setFindings(e.target.value)} /></div>
      <div><label htmlFor="publication-dates" className="mb-2 block font-semibold">Publication dates and what you observed</label><textarea id="publication-dates" required maxLength={4000} rows={4} className={field} value={publicationDates} onChange={e => setDates(e.target.value)} /></div>
      <Button type="submit" disabled={busy || blocked}>{busy && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}{busy ? "Reviewing records…" : "Explain records"}</Button>
    </form>
    {error && <p role="alert" className="text-exclusion">{error}</p>}
    {answer && <section aria-label="Explanation" className="border-t border-border pt-5"><h2 className="mb-3 font-display text-[1.2rem]">Explanation</h2><div className="break-words text-[0.95rem] leading-relaxed [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:font-semibold [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mb-2"><ReactMarkdown skipHtml components={{ a: ({ children }) => <span>{children}</span> }}>{answer}</ReactMarkdown></div><p className="mt-4 text-[0.85rem] text-muted-foreground">Based only on the records you supplied. This is not a new security scan or a safety certification.</p></section>}
  </div>;
}