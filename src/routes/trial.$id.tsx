import { StatusLabel, PhaseLabel } from "@/components/TrialLabels";
import { statusLabel } from "@/lib/trial-status";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, useRef } from "react";
import { logFirstRender, logLoadingTiming, trialTimingStart } from "@/lib/loading-timing";
import { splitSummary, toRenderLines, type SummarySections } from "@/lib/summary.functions";
import { fetchTrial, findCachedTrial, geocodeZip, haversine, isValidUSZip, loadSearch, type GeoPlace, type Trial } from "@/lib/trials";
import { toast } from "sonner";
import { setPendingSave } from "@/lib/saved";
import { useAuth } from "@/lib/auth";
import { Check, X, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT_FALLBACK_NOTE, CONTACT_SOURCE_NOTE, contactPhoneHref, contactPhoneLabel, locationContactRows, studyTeamContact, PDF_LOCATION_LIMIT, pdfLocationNote, visibleLocations } from "@/lib/trial-contacts";
import { formatLastUpdated, phaseChipText, hasDisplayPhase, titleParts } from "@/lib/trial-glance";

export const Route = createFileRoute("/trial/$id")({
  staticData: { sitemap: false },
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
  validateSearch: (s: Record<string, unknown>): { zip?: string | undefined } => ({
    zip: /^\d{5}$/.test(String(s["zip"] ?? "")) ? String(s["zip"]) : undefined,
  }),
  component: TrialPage,
});

const card = "rounded-[14px] border border-border bg-card p-5";
const h2 = "font-display text-[1.2rem] font-normal";
// Tinted band behind a card's heading only. It fills the card's padding box
// edge to edge, so its top corners match the card's own radius.

// Static questions card at the bottom of the trial page. The ** markers wrap the
// lead phrase of each question so it renders bold, exactly like the care team list.
const STUDY_TEAM_QUESTIONS = [
  "**Who pays for** study visits, tests, and the study treatment?",
  "**Will my insurance** be billed for anything?",
  "**How often will I need to visit,** and how long is each visit?",
  "**Is travel or parking** reimbursed?",
  "**Can I keep seeing my own care team** during the study?",
  "**What happens if I want to leave** the study?",
  "**Will I be told the results** when the study ends?",
];




// Read once per page load: effects run twice in development, and the second
// pass would see the flag already cleared.
let fromOnce: "results" | "saved" | null | undefined;
const ZIP_KEY = "fmt-zip";

// The summary marks the lead phrase of each eligibility item with **asterisks**;
// here they become bold so families can scan the list.
const leadBold = (t: string) =>
  t.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <strong key={i} className="font-bold">{p}</strong> : p));

function TrialPage() {
  const renderStarted = useRef(trialTimingStart());
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const [rawTrial, setTrial] = useState<Trial | null>(null);
  const [zip, setZip] = useState<string | null>(null);
  const [zipDraft, setZipDraft] = useState("");
  const [zipError, setZipError] = useState(false);
  const [origin, setOrigin] = useState<GeoPlace | null>(null);
  // Distances always come from the person's own zip, nearest first.
  const trial = useMemo(() => {
    if (!rawTrial || !origin) return rawTrial;
    const locations = rawTrial.locations
      .map((l) => ({ ...l, distance: l.geoPoint ? haversine(origin.lat, origin.lon, l.geoPoint.lat, l.geoPoint.lon) : Infinity }))
      .sort((a, b) => a.distance - b.distance);
    return { ...rawTrial, locations, distance: locations[0]?.distance ?? Infinity };
  }, [rawTrial, origin]);
  useEffect(() => {
    if (trial) return logFirstRender("trial", renderStarted.current);
    return undefined;
  }, [trial]);
  const [error, setError] = useState<string | null>(null);
  const { user, savedIds, openSignIn, save, unsave } = useAuth();
  const isSaved = savedIds.has(id);
  const navigate = useNavigate();
  const [from, setFrom] = useState<"results" | "saved" | null>(null);
  const [saveBusy, setSaveBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const actionBarRef = useRef<HTMLDivElement>(null);
  const [actionBarHeight, setActionBarHeight] = useState(0);
  const [locationsExpanded, setLocationsExpanded] = useState(false);
  const [sum, setSum] = useState<SummarySections | null>(null);
  const [sumErr, setSumErr] = useState(false);
  const url = `https://clinicaltrials.gov/study/${id}`;
  const contactRows = locationContactRows(trial?.locations ?? [], trial?.centralContacts);
  const teamContact = studyTeamContact(trial?.centralContacts);
  const phaseChip = phaseChipText(trial?.phase);
  const lastUpdated = formatLastUpdated(trial?.lastUpdateDate);

  useEffect(() => {
    const bar = actionBarRef.current;
    if (!bar) return;
    const measure = () => setActionBarHeight(getComputedStyle(bar).position === "fixed" ? Math.ceil(bar.getBoundingClientRect().height) : 0);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    window.addEventListener("resize", measure);
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, [trial?.id]);

  // The back bar sits directly under the nav, so it needs the nav's real height
  // (the nav grows to two rows on narrow screens).
  const [navH, setNavH] = useState(49);
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const read = () => setNavH(Math.round(header.getBoundingClientRect().height));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (fromOnce === undefined) {
      fromOnce = sessionStorage.getItem("fmt_from_results") === "1" ? "results" : sessionStorage.getItem("fmt_from_saved") === "1" ? "saved" : null;
      sessionStorage.removeItem("fmt_from_results");
      sessionStorage.removeItem("fmt_from_saved");
    }
    setFrom(fromOnce);
  }, []);

  function applyZip(z: string, replaceUrl: boolean) {
    setZip(z);
    try { sessionStorage.setItem(ZIP_KEY, z); } catch { /* storage off */ }
    if (replaceUrl) void navigate({ to: "/trial/$id", params: { id }, search: { zip: z }, replace: true });
  }

  useEffect(() => {
    let stored: string | null = null;
    try { stored = sessionStorage.getItem(ZIP_KEY); } catch { /* storage off */ }
    const z = search.zip ?? loadSearch()?.zip ?? stored;
    if (z && isValidUSZip(z)) applyZip(z, !search.zip);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.zip, id]);

  useEffect(() => {
    if (!zip) return undefined;
    let active = true;
    geocodeZip(zip).then((place) => { if (active) setOrigin(place); }).catch(() => undefined);
    return () => { active = false; };
  }, [zip]);

  useEffect(() => {
    setLocationsExpanded(false);
    setError(null);
    let active = true;
    const c = findCachedTrial(id);
    setTrial(c);
    if (c) {
      if (c.centralContacts !== undefined && c.lastUpdateDate && c.sponsor !== undefined) return undefined;
    }
    // Older session caches predate the full contacts module. Refresh contacts
    // while preserving the cached nearest-location order and distances.
    fetchTrial(id).then((fresh) => {
      if (c) {
        fresh.locations.forEach((location) => {
          const cached = c.locations.find((old) => old.facility === location.facility && old.city === location.city && old.state === location.state);
          if (cached) location.distance = cached.distance;
        });
        fresh.locations.sort((a, b) => a.distance - b.distance);
      }
      if (active) setTrial(fresh);
    }).catch(() => { if (active) setError("Unable to load trials right now. Please try again."); });
    return () => { active = false; };
  }, [id]);

  async function onSave() {
    if (!trial) return;
    const p = { nct_id: trial.id, trial_name: trial.title, phase: trial.phase };
    if (!user) { setPendingSave(p); openSignIn("save"); return; }
    setSaveBusy(true);
    try { isSaved ? await unsave(trial.id) : await save(p); }
    catch { toast.error("Something went wrong. Please try again."); }
    finally { setSaveBusy(false); }
  }

  // Summaries stream in as they're written, and are remembered on the server
  // so the next visit to the same trial is instant.
  const [sumDone, setSumDone] = useState(false);
  const trialId = trial?.id;
  const lastUpdateDate = trial?.lastUpdateDate;
  useEffect(() => {
    if (!trialId) return;
    setSum(null); setSumErr(false); setSumDone(false);
    const ac = new AbortController();
    (async () => {
      const started = performance.now();
      try {
        const res = await fetch(`/api/public/summary/${trialId}`, { signal: ac.signal });
        if (!res.ok || !res.body) throw new Error("summary");
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let text = "";
        let last = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          text += dec.decode(value, { stream: true });
          if (Date.now() - last > 120) { last = Date.now(); setSum(splitSummary(text)); }
        }
        if (!text.trim()) throw new Error("empty");
        setSum(splitSummary(text));
        setSumDone(true);
        logLoadingTiming("trial", "ai-summary", started, { cache: res.headers.get("X-Summary-Cache") ?? "unknown" });
      } catch {
        if (!ac.signal.aborted) setSumErr(true);
      }
    })();
    return () => ac.abort();
  }, [trialId, lastUpdateDate]);

  const body = (text: string | undefined, placeholder: string, marker: "bullet" | "check" | "x" | "number" = "bullet") => {
    if (sumErr) return <p className="mt-3 text-muted-foreground">Plain-English summary unavailable for this trial. Please use the full listing below.</p>;
    if (!sum) return <p className="mt-3 animate-pulse text-muted-foreground">{placeholder}</p>;
    const rows = toRenderLines(text ?? "");
    if (!rows.length && !sumDone) return <p className="mt-3 animate-pulse text-muted-foreground">{placeholder}</p>;
    if (!rows.length) return <p className="mt-3 text-muted-foreground">Not clearly stated in the listing.</p>;
    let number = 0;
    return (
      <div className="mt-3 text-[0.95rem] leading-[1.6]">
        {rows.map((r, i) => {
          if (r.bullet) number += 1;
          return r.bullet ? (
            <div key={i} className="mt-2.5 flex items-start gap-2.5 leading-[1.6] first:mt-0">
              {marker === "check" ? <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-primary" />
                : marker === "x" ? <X aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-exclusion" />
                : marker === "number" ? <span aria-hidden="true" className="mt-px flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-tag text-[0.8rem] font-semibold text-green-text">{number}</span>
                : <span aria-hidden="true" className="text-accent">•</span>}
              <span className="min-w-0 flex-1">{leadBold(r.text)}</span>
            </div>
          ) : (
            <p key={i} className={`mt-2 leading-[1.6] first:mt-0 ${/^(This study might be relevant for people who:|You likely cannot join if you:)/.test(r.text) ? "text-muted-foreground" : ""}`}>{leadBold(r.text)}</p>
          );
        })}
      </div>
    );
  };

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }


  async function downloadPdf() {
    if (!trial) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const M = 56;
    let y = M;

    const GREEN: [number, number, number] = [47, 90, 67];
    const TEXT: [number, number, number] = [45, 45, 45];
    const SOFT: [number, number, number] = [74, 69, 64];
    const heading = (text: string, gap = 20) => {
      y += gap;
      doc.setFont("times", "bold");
      doc.setFontSize(15);
      doc.setTextColor(...GREEN);
      const lines = doc.splitTextToSize(text, W - 2 * M);
      // keep heading with at least two lines of its section
      if (y + lines.length * 19 + 34 > H - M) { doc.addPage(); y = M; }
      doc.text(lines, M, y);
      y += lines.length * 19;
    };
    const LH = 14;
    const para = (text: string | undefined, fallback = "Not clearly stated in the listing.", opts: { color?: [number, number, number]; bold?: boolean; size?: number; lh?: number; numbered?: boolean } = {}) => {
      doc.setFont("helvetica", opts.bold ? "bold" : "normal");
      doc.setFontSize(opts.size ?? 11);
      doc.setTextColor(...(opts.color ?? TEXT));
      const lh = opts.lh ?? LH;
      const rows = toRenderLines(noDash(text ?? ""));
      const items = rows.length ? rows : [{ text: noDash(fallback), bullet: false }];
      for (const [itemIndex, item] of items.entries()) {
        const indent = opts.numbered ? 22 : item.bullet ? 14 : 0;
        const lines = doc.splitTextToSize(item.text, W - 2 * M - indent) as string[];
        lines.forEach((line, idx) => {
          if (y + lh > H - M) { doc.addPage(); y = M; }
          if (idx === 0 && opts.numbered) doc.text(`${itemIndex + 1}.`, M, y);
          else if (item.bullet && idx === 0) doc.text("•", M, y);
          doc.text(line, M + indent, y);
          y += lh;
        });
        y += item.bullet || opts.numbered ? 3 : 1;
      }
    };
    const noDash = (t: string) => t.replace(/\s*[—–]\s*/g, ", ").replace(/\*\*/g, "");

    doc.setFont("times", "bold");
    doc.setFontSize(18);
    doc.setTextColor(...GREEN);
    const titleLines = doc.splitTextToSize(noDash(trial.title), W - 2 * M);
    doc.text(titleLines, M, y);
    y += titleLines.length * 22 + 4;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...SOFT);
    doc.text(`${statusLabel(trial.status).label} · ${trial.phase} · ${id}`, M, y);
    y += 10;
    doc.setDrawColor(79, 127, 99);
    doc.setLineWidth(1.5);
    doc.line(M, y, W - M, y);

    heading("In Plain English", 24);
    para(sum?.testing, "Summary not available yet. Please try again in a moment.");
    if (sum?.measuring) { heading("What This Study Is Measuring"); para(sum.measuring); }
    heading("Who This Might Be For");
    para(sum?.for);
    heading("Who Cannot Join");
    para(sum?.cannot);
    heading("Questions to Ask Your Care Team");
    para(sum?.questions, undefined, { numbered: true });
    heading("Questions to Ask the Study Team");
    para(STUDY_TEAM_QUESTIONS.join("\n"), undefined, { numbered: true });


    doc.addPage();
    y = M;
    heading(`Nearby Locations (${trial.locations.length})`, 0);
    if (teamContact) {
      const lines = [
        { t: "Study team contact for this trial", bold: true, color: GREEN },
        ...(teamContact.name ? [{ t: [teamContact.name, teamContact.role].filter(Boolean).join(", "), bold: false, color: TEXT }] : []),
        ...(teamContact.note ? [{ t: teamContact.note, bold: false, color: TEXT }] : []),
        ...(teamContact.phone ? [{ t: `Phone: ${contactPhoneLabel(teamContact)}`, bold: false, color: TEXT }] : []),
        ...(teamContact.email ? [{ t: `Email: ${teamContact.email}`, bold: false, color: TEXT }] : []),
      ];
      const boxH = lines.length * 14 + 12;
      y += 6;
      doc.setDrawColor(232, 226, 218);
      doc.setFillColor(234, 241, 236);
      doc.setLineWidth(1);
      doc.roundedRect(M, y, W - 2 * M, boxH, 6, 6, "FD");
      let by = y + 17;
      doc.setFontSize(10);
      for (const l of lines) {
        doc.setFont("helvetica", l.bold ? "bold" : "normal");
        doc.setTextColor(...l.color);
        doc.text(l.t, M + 10, by);
        by += 14;
      }
      y += boxH + 14;
    } else y += 4;
    if (!trial.locations.length) para("No locations listed.");
    const pdfLocations = trial.locations.slice(0, PDF_LOCATION_LIMIT);
    pdfLocations.forEach((location, index) => {
      const row = contactRows[index];
      const need = 22 + (location.facility ? 12 : 0) + (row?.contacts ?? []).reduce((n, c) => n + 12 + (c.phone ? 12 : 0) + (c.email ? 12 : 0), 0);
      if (index > 0) {
        if (y + need > H - M) { doc.addPage(); y = M; }
        doc.setDrawColor(232, 226, 218);
        doc.setLineWidth(0.75);
        doc.line(M, y - 4, W - M, y - 4);
        y += 8;
      }
      const place = [location.city, location.state].filter(Boolean).join(", ") || "Location not listed";
      const dist = Number.isFinite(location.distance) ? `  ·  about ${Math.round(location.distance)} mi` : "";
      para(place + dist, undefined, { bold: true, size: 10, lh: 12 });
      if (location.facility) para(location.facility, undefined, { color: SOFT, size: 9.5, lh: 12 });
      row?.contacts.forEach((contact) => {
        if (contact.name) para(contact.role ? `${contact.role}: ${contact.name}` : contact.name, undefined, { color: SOFT, size: 9.5, lh: 12 });
        if (contact.phone) para(`Phone: ${contactPhoneLabel(contact)}`, undefined, { size: 9.5, lh: 12 });
        if (contact.note) para(contact.note, undefined, { color: SOFT, size: 9.5, lh: 12 });
        if (contact.email) para(`Email: ${contact.email}`, undefined, { size: 9.5, lh: 12 });
      });
      y += 2;
    });
    y += 8;
    if (trial.locations.length > PDF_LOCATION_LIMIT) para(pdfLocationNote(trial.locations.length, id), undefined, { color: SOFT, size: 9.5, lh: 12 });
    para(CONTACT_SOURCE_NOTE, undefined, { color: SOFT, size: 9.5, lh: 12 });

    const generatedDate = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const closingNotes = [
      "Summaries are AI-generated from the official record and are not health advice. Always confirm details with the study team and your care team.",
      `Official record: https://clinicaltrials.gov/study/${id}`,
      `Generated by FindMyTrial on ${generatedDate}`,
    ];
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const closingHeight = 18 + closingNotes.reduce((height, text) => height + (doc.splitTextToSize(text, W - 2 * M) as string[]).length * 12 + 7, 0);
    // Keep the single disclaimer and its provenance together after all sections.
    if (y + closingHeight > H - M) { doc.addPage(); y = M; }
    y += 18;
    closingNotes.forEach((text) => {
      para(text, undefined, { color: SOFT, size: 9, lh: 12 });
      y += 6;
    });

    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...SOFT);
      doc.text("FindMyTrial · Data from ClinicalTrials.gov", M, H - 24);
    }

    doc.save(`FindMyTrial-${id}.pdf`);
  }

  return (
    <div className="flex flex-col">
      {/* The bar itself spans the viewport; its inner row uses the shared container. */}
      <div className="sticky z-30 border-b border-border bg-background print:hidden" style={{ top: navH }}>
        <div className="page-shell py-[10px]">
          <button type="button" onClick={() => navigate({ to: from === "results" ? "/results" : from === "saved" ? "/saved" : "/" })} className="text-[0.9rem] font-semibold text-green-text hover:underline">
            {from === "results" ? "← Back to results" : from === "saved" ? "← Back to saved trials" : "← Back to search"}
          </button>
        </div>
      </div>
      <div className="page-shell space-y-4 pt-6" style={{ paddingBottom: actionBarHeight }}>
      {error && <p className="rounded-lg border border-border bg-card p-4 text-destructive">{error}</p>}
      {!trial && !error && (
        <div className="flex flex-col items-center gap-4 py-10 text-muted-foreground" role="status">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-tag border-t-primary" />
          <p className="text-lg">Loading trial…</p>
        </div>
      )}
      {trial && (
        <>
          <header>
          <h1 className="max-w-[900px] font-display text-[1.6rem] font-normal leading-[1.3] break-words">{titleParts(trial.title).map((part, i) => part.code ? <span key={i} className="whitespace-nowrap">{part.text}</span> : part.text)}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-[10px] gap-y-2">
            <StatusLabel status={trial.status} />
            {hasDisplayPhase(trial.phase) && <PhaseLabel>{trial.phase}</PhaseLabel>}
          </div>
          {trial.status === "NOT_YET_RECRUITING" && (
            <p className="mt-2 text-[0.85rem] text-muted-foreground">Trials that are opening soon cannot enroll people yet. Ask your care team about timing.</p>
          )}
          {(phaseChip || trial.enrollment || trial.sponsor || lastUpdated) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {phaseChip && <span className="phase-pill">{phaseChip}</span>}
              {trial.enrollment ? <span className="phase-pill">Looking for about {trial.enrollment} people</span> : null}
              {trial.sponsor && <span className="phase-pill">Run by {trial.sponsor}</span>}
              {lastUpdated && <span className={`phase-pill ${lastUpdated.stale ? "border-[#E3D5A8] bg-[#F7F0DB] text-status-soon" : ""}`}>Last updated {lastUpdated.text}{lastUpdated.stale ? " (may be out of date)" : ""}</span>}
            </div>
          )}
          </header>

          <div className="grid grid-cols-1 items-start gap-y-4 min-[1000px]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] min-[1000px]:gap-x-6">
          <section className={`${card} min-w-0 min-[1000px]:col-start-1 min-[1000px]:row-start-1`}><h2 className={h2}>In Plain English</h2>{body(sum?.testing, "Reading this trial for you...")}<p className="mt-3 text-[0.85rem] text-muted-foreground">This is a simplified summary of the public listing. <a href={`https://clinicaltrials.gov/study/${id}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-green-text underline">See the official ClinicalTrials.gov listing</a>.</p></section>
          <section className={`${card} min-w-0 min-[1000px]:col-start-1 min-[1000px]:row-start-2`}><h2 className={h2}>What This Study Is Measuring</h2>{body(sum?.measuring, "Loading...")}</section>
          <section className={`${card} min-w-0 min-[1000px]:col-start-2 min-[1000px]:row-start-1 min-[1000px]:row-span-4`}>
            <h2 className={h2}>Nearby Locations <span className="font-sans text-[0.85rem] text-location-soft">({trial.locations.length})</span></h2>
            {!zip && (
              <form className="mt-3" onSubmit={(event) => {
                event.preventDefault();
                const z = zipDraft.trim();
                if (!isValidUSZip(z)) { setZipError(true); return; }
                setZipError(false);
                applyZip(z, true);
              }}>
                <label htmlFor="trial-zip" className="block text-[0.85rem] text-muted-deep">Enter your zip code to see the nearest locations</label>
                <div className="mt-2 flex gap-2">
                  <input id="trial-zip" inputMode="numeric" maxLength={5} value={zipDraft} onChange={(e) => setZipDraft(e.target.value.replace(/\D/g, ""))} aria-invalid={zipError} className="h-10 w-28 rounded-[10px] border-[1.5px] border-input-border bg-card px-3 text-[0.95rem] outline-none placeholder:text-placeholder focus:border-primary focus:ring-[3px] focus:ring-focus-ring" placeholder="32789" />
                  <button type="submit" className="btn-secondary h-10 rounded-[10px] px-4 text-[0.9rem]">Apply</button>
                </div>
                {zipError && <p className="mt-1 text-[0.8rem] text-destructive">Please enter a valid 5-digit US zip code.</p>}
              </form>
            )}
            {teamContact && (
              <div className="mt-3 space-y-1 rounded-[10px] border border-border bg-tag p-3 text-[0.85rem]">
                <p className="text-[0.8rem] font-semibold text-green-text">Study team contact for this trial</p>
                {teamContact.name && <p><span className="font-semibold">{teamContact.name}</span>{teamContact.role && <span className="text-location-soft">, {teamContact.role}</span>}</p>}
                {teamContact.note && <p className="text-location-soft">{teamContact.note}</p>}
                {teamContact.phone && <a href={contactPhoneHref(teamContact)} className="flex items-center gap-2 text-green-text-soft break-all hover:text-green-text hover:underline"><Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />Phone: {contactPhoneLabel(teamContact)}</a>}
                {teamContact.email && <a href={`mailto:${teamContact.email}`} className="flex items-center gap-2 text-green-text-soft break-all hover:text-green-text hover:underline"><Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />Email: {teamContact.email}</a>}
                <p className="pt-1 text-[0.8rem] text-location-soft">{CONTACT_FALLBACK_NOTE}</p>
              </div>
            )}
            {trial.locations?.length ? (
              <ul className="mt-4 space-y-3">
                {visibleLocations(trial.locations, locationsExpanded).map((l, i) => (
                  <li key={i} className="border-b border-border pb-3 last:border-0">
                    <p className="text-[0.95rem] font-semibold leading-[1.6]">
                      {[l.city, l.state].filter(Boolean).join(", ") || "Location not listed"}
                      {Number.isFinite(l.distance) && <span className="font-normal text-location-soft"> · about {Math.round(l.distance)} mi</span>}
                    </p>
                    {l.facility && <p className="text-[0.85rem] text-location-soft">{l.facility}</p>}
                    {contactRows[i]?.contacts.map((contact, contactIndex) => (
                      <div key={contactIndex} className="mt-2 space-y-1 text-[0.85rem]">
                        <p className="text-location-soft">{contact.name}{contact.role ? `, ${contact.role}` : ""}</p>
                        {contact.phone && <a href={contactPhoneHref(contact)} className="flex items-center gap-2 text-green-text-soft break-all hover:text-green-text hover:underline"><Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />Phone: {contactPhoneLabel(contact)}</a>}
                        {contact.email && <a href={`mailto:${contact.email}`} className="flex items-center gap-2 text-green-text-soft break-all hover:text-green-text hover:underline"><Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />Email: {contact.email}</a>}
                      </div>
                    ))}
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3 text-location-soft">No locations listed.</p>}
            {trial.locations.length > 5 && <Button variant="link" onClick={() => setLocationsExpanded((expanded) => !expanded)} aria-expanded={locationsExpanded} className="mt-3 h-auto whitespace-normal p-0 text-[0.85rem] font-bold text-green-text">{locationsExpanded ? "Show fewer" : `Show all locations (${trial.locations.length})`}</Button>}
            <p className="mt-3 text-[0.8rem] text-location-soft">{CONTACT_SOURCE_NOTE}</p>
          </section>

          <section className={`${card} min-w-0 min-[1000px]:col-start-1 min-[1000px]:row-start-3`}>
            <h2 className={h2}>Who This Might Be For</h2>
            {body(sum?.for, "Loading...", "check")}
          </section>
          <section className={`${card} min-w-0 min-[1000px]:col-start-1 min-[1000px]:row-start-4`}>
            <h2 className={h2}>Who Cannot Join</h2>
            {body(sum?.cannot, "Loading...", "x")}
          </section>

          {/* Pinned to both viewport edges with left-0/right-0 and no width of its
              own, so the bar is exactly as wide as the window. The buttons sit in
              the shared container, so they line up with the content above. */}
          <div ref={actionBarRef} className="order-last mt-2 min-[700px]:fixed min-[700px]:right-0 min-[700px]:bottom-0 min-[700px]:left-0 min-[700px]:z-30 min-[700px]:border-t min-[700px]:border-border min-[700px]:bg-action-bar min-[700px]:backdrop-blur-[6px] min-[1000px]:col-start-1 min-[1000px]:row-start-6 print:hidden">
            <div className="grid grid-cols-1 gap-3 min-[700px]:page-shell min-[700px]:grid-cols-3 min-[700px]:py-[12px]">
              <button type="button" onClick={downloadPdf} disabled={!sumDone} title={sumDone ? undefined : "Waiting for the summary to finish loading"} className="btn-solid h-12 rounded-[10px] px-3 text-[0.9rem] disabled:cursor-not-allowed disabled:opacity-60">Download as PDF</button>
              <button type="button" onClick={onSave} disabled={saveBusy} className={`${user && isSaved ? "btn-secondary border-2" : "btn-secondary"} h-12 rounded-[10px] px-3 text-[0.9rem] disabled:cursor-not-allowed disabled:opacity-60`}>{saveBusy ? "Saving…" : user && isSaved ? "Saved ✓" : "Save This Trial"}</button>
              <button type="button" onClick={copy} className="btn-secondary h-12 rounded-[10px] px-3 text-[0.9rem] disabled:cursor-not-allowed disabled:opacity-60">{copied ? "Link copied" : "Copy link to this trial"}</button>
            </div>
          </div>

          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 min-[1000px]:grid-cols-2">
          <section className={`${card} flex min-w-0 flex-col`} aria-label="Questions to ask your care team">
            <h2 className={h2}>Questions to Ask Your Care Team</h2>
            {body(sum?.questions, "Loading...", "number")}
          </section>
          <section className={`${card} flex min-w-0 flex-col`} aria-label="Questions to ask the study team">
            <h2 className={h2}>Questions to Ask the Study Team</h2>
            <ul className="mt-3 space-y-2 text-[0.95rem] leading-[1.6]">
              {STUDY_TEAM_QUESTIONS.map((question, index) => (
                <li key={question} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-px flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-tag text-[0.8rem] font-semibold text-green-text">{index + 1}</span>
                  <span className="min-w-0 flex-1">{leadBold(question)}</span>
                </li>
              ))}
            </ul>
          </section>
          </div>
          <p className="text-[0.8rem] text-muted-foreground">Summaries are AI-generated from the official record and are not health advice. Always confirm details with the study team and your care team.</p>
          <a href={url} target="_blank" rel="noreferrer" className="inline-block text-[0.95rem] text-green-text underline">View full listing on ClinicalTrials.gov</a>
        </>
      )}
      </div>
    </div>
  );
}
