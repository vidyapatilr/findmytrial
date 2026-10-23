import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Plus, Save, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOwner } from "@/hooks/use-owner";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { scanHistorySchema } from "@/lib/security-history";

export const Route = createFileRoute("/security-history")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "FindMyTrial — Owner security history" },
    { name: "description", content: "Private record of reported finding detection and scan-run dates." },
    { property: "og:title", content: "FindMyTrial — Owner security history" },
    { property: "og:description", content: "Private scan history, separate from warning-display history." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: SecurityHistory,
});

function SecurityHistory() {
  const { isOwner, pending } = useOwner();
  const { user, openSignIn } = useAuth();
  const client = useQueryClient();
  const [scanner, setScanner] = useState("");
  const [scanDate, setScanDate] = useState("");
  const [source, setSource] = useState("");
  const [name, setName] = useState("");
  const [findingId, setFindingId] = useState("");
  const [firstDate, setFirstDate] = useState("");
  const [level, setLevel] = useState<"error" | "warn" | "info">("warn");
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const query = useQuery({ queryKey: ["security-history", user?.id], enabled: isOwner, retry: false, queryFn: async () => {
    const { data, error } = await supabase.from("security_scan_history").select("*").order("scan_ran_at", { ascending: false });
    if (error) throw new Error("Could not load scan history.");
    return data;
  } });
  const observations = useQuery({ queryKey: ["security-observations", user?.id], enabled: isOwner, retry: false, queryFn: async () => {
    const { data, error } = await supabase.from("security_owner_observations").select("*").order("event_date", { ascending: false });
    if (error) throw new Error("Could not load owner observations.");
    return data;
  } });

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy || !isOwner || !user) return;
    const parsed = scanHistorySchema.safeParse({ scanner_name: scanner, scan_ran_at: scanDate, source,
      findings: name.trim() ? [{ findingId, name, level, reportedFirstDetectedAt: firstDate || null }] : [] });
    if (!parsed.success) { setError("Use full timestamps with a timezone, for example 2026-10-23T04:49:08Z. A finding needs a name and ID."); return; }
    setBusy(true); setError("");
    const result = await supabase.from("security_scan_history").insert({ ...parsed.data, user_id: user.id });
    setBusy(false);
    if (result.error) { setError(result.error.code === "23505" ? "That scan is already recorded." : "Could not save the scan."); return; }
    setAdding(false); setScanner(""); setScanDate(""); setSource(""); setName(""); setFindingId(""); setFirstDate("");
    await client.invalidateQueries({ queryKey: ["security-history", user.id] });
  }

  if (pending) return <p role="status">Checking access…</p>;
  if (!user) return <Button onClick={() => openSignIn()}>Sign in</Button>;
  if (!isOwner) return <p role="alert">This page is available only to the app owner.</p>;
  const field = "h-11 w-full rounded-lg border-[1.5px] border-input-border bg-card px-3 text-[0.95rem]";
  return <div className="space-y-6">
    <h1 className="flex items-center gap-3 font-display text-[1.6rem]"><History className="h-6 w-6 text-green-text" />Security history</h1>
    <nav className="flex gap-5 text-[0.9rem]"><Link to="/owner-security" className="text-green-text underline">Explain records</Link><span className="font-semibold">Scan history</span></nav>
    <p className="text-[0.85rem] text-muted-foreground">Reported first detection is a date supplied by the source. Scan dates show when scans ran—not when warnings appeared. Saved here does not mean a new scan was performed.</p>
    {observations.data?.map(observation => <section key={observation.id} className="border-y border-border py-4"><h2 className="font-semibold">Owner-reported observation · {observation.event_date}</h2><p className="mt-2 text-[0.95rem]">{observation.note}</p><p className="mt-2 text-[0.85rem] text-muted-foreground">Recorded separately from scanner evidence; no historical scan result is attached.</p></section>)}
    {observations.error && <p role="alert">{observations.error.message}</p>}
    <Button variant="outline" onClick={() => setAdding(!adding)}><Plus />Record a scan</Button>
    {adding && <form onSubmit={save} className="space-y-4 border-y border-border py-5">
      <div><label htmlFor="scanner" className="mb-1 block">Scanner</label><input id="scanner" required maxLength={100} className={field} value={scanner} onChange={e => setScanner(e.target.value)} /></div>
      <div><label htmlFor="scan-date" className="mb-1 block">Scan ran at (with timezone)</label><input id="scan-date" required className={field} value={scanDate} onChange={e => setScanDate(e.target.value)} /></div>
      <div><label htmlFor="scan-source" className="mb-1 block">Record source</label><input id="scan-source" required maxLength={500} className={field} value={source} onChange={e => setSource(e.target.value)} /></div>
      <div><label htmlFor="finding-name" className="mb-1 block">Finding name (leave blank for a scan with no findings)</label><input id="finding-name" maxLength={300} className={field} value={name} onChange={e => setName(e.target.value)} /></div>
      {name.trim() && <>
        <div><label htmlFor="finding-id" className="mb-1 block">Finding ID</label><input id="finding-id" required maxLength={200} className={field} value={findingId} onChange={e => setFindingId(e.target.value)} /></div>
        <div><label htmlFor="finding-level" className="mb-1 block">Recorded severity</label><select id="finding-level" className={field} value={level} onChange={e => setLevel(e.target.value as typeof level)}><option value="error">Critical</option><option value="warn">Warning</option><option value="info">Information</option></select></div>
        <div><label htmlFor="first-date" className="mb-1 block">Reported first detected at (optional, with timezone)</label><input id="first-date" className={field} value={firstDate} onChange={e => setFirstDate(e.target.value)} /></div>
      </>}
      <Button type="submit" disabled={busy}><Save />{busy ? "Saving…" : "Save scan record"}</Button>
    </form>}
    {(error || query.error) && <p role="alert" className="text-exclusion">{error || query.error?.message}</p>}
    {query.isPending && <p role="status">Loading history…</p>}
    {query.data?.length === 0 && <p>No scans recorded yet.</p>}
    {query.data?.map(row => {
      const parsed = scanHistorySchema.safeParse({ scanner_name: row.scanner_name, scan_ran_at: row.scan_ran_at, source: row.source, findings: row.findings });
      return <article key={row.id} className="border-t border-border pt-5">
        <h2 className="font-semibold">{row.scanner_name}</h2>
        <dl className="mt-2 space-y-1 text-[0.85rem] text-muted-foreground"><div>Scan ran: <time>{row.scan_ran_at}</time></div><div>Source: {row.source}</div><div>Recorded here: <time>{row.recorded_at}</time></div></dl>
        {parsed.success ? parsed.data.findings.length ? <ul className="mt-4 space-y-4">{parsed.data.findings.map(f => <li key={f.findingId}><p className="font-semibold">{f.name}</p><p className="text-[0.85rem] text-muted-foreground">{f.level === "error" ? "Critical" : f.level === "warn" ? "Warning" : "Information"} · {f.findingId}</p><p className="text-[0.85rem]">Reported first detected: {f.reportedFirstDetectedAt ?? "Not supplied"}</p></li>)}</ul> : <p className="mt-3">No findings in this supplied scan record.</p> : <p role="alert">This saved record needs review.</p>}
      </article>;
    })}
  </div>;
}