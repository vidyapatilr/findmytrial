import { TrialCard } from "@/components/TrialCard";
import { ResultsSearchBar } from "@/components/ResultsSearchBar";
import { Button } from "@/components/ui/button";
import { matchesPhase, matchesTrialFilters, PHASE_OPTIONS, statusCounts, type TrialStatusFilter } from "@/lib/trial-filters";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, useRef } from "react";
import { logFirstRender, resultsTimingStart, startTrialTiming } from "@/lib/loading-timing";
import { suggestConditions } from "@/lib/conditions";
import { resultsScopeMessage } from "@/lib/results-message";
import { otherConditions, rankTrials } from "@/lib/result-ranking";
import { ageFits, genderFits, loadResults, loadSearch, loadWidened, prefetchTrial, searchTrials, UNREACHABLE, type SearchParams, type Trial, type Widened } from "@/lib/trials";

export const Route = createFileRoute("/results")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Trial results — FindMyTrial" },
      { name: "description", content: "Clinical trials near you, sorted by distance, phase, or start date." },
      { property: "og:title", content: "Trial results — FindMyTrial" },
      { property: "og:description", content: "Clinical trials near you, sorted by distance, phase, or start date." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResultsPage,
});

type Sort = "near" | "phase" | "recent";

// Where the person was when they opened a trial: filters, sort and scroll.
const STATE = "fmt_results_state";
const readState = () => {
  try {
    const raw = sessionStorage.getItem(STATE);
    const s = raw ? (JSON.parse(raw) as { sort?: Sort; phase?: string; status?: TrialStatusFilter; scroll?: number }) : null;
    return s && typeof s === "object" ? s : null;
  } catch {
    return null;
  }
};

const chip = (active: boolean) =>
  `trial-filter-chip shrink-0 whitespace-nowrap rounded-full border-[1.5px] px-[14px] py-[7px] text-[0.85rem] font-semibold transition-colors focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 ${
    active
      ? "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
      : "border-input-border bg-card text-muted-deep hover:bg-tag hover:text-muted-deep"
  }`;

function ResultsPage() {
  const renderStarted = useRef(resultsTimingStart());
  const [params, setParams] = useState<SearchParams | null | undefined>(undefined);
  const [trials, setTrials] = useState<Trial[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("near");
  const [phase, setPhase] = useState("All");
  const [status, setStatus] = useState<TrialStatusFilter>("All");
  const [scrollTo, setScrollTo] = useState<number | null>(null);

  const [widened, setWidened] = useState<Widened>(undefined);
  const [tips, setTips] = useState<string[]>([]);
  useEffect(() => {
    if (trials) return logFirstRender("results", renderStarted.current);
    return undefined;
  }, [trials]);

  function run(p: SearchParams) {
    setError(null);
    setTrials(null);
    searchTrials(p)
      .then((list) => { setWidened(loadWidened()); setTrials(list); })
      .catch(() => setError(UNREACHABLE));
  }

  function refresh() {
    const p = loadSearch();
    setParams(p);
    setPhase("All");
    setStatus("All");
    if (!p) return;
    const cached = loadResults(p);
    if (cached) { setWidened(loadWidened()); setTrials(cached); setError(null); return; }
    run(p);
  }

  useEffect(() => {
    const p = loadSearch();
    setParams(p);
    const s = readState();
    if (s?.sort) setSort(s.sort);
    if (s?.phase) setPhase(s.phase);
    if (s?.status === "RECRUITING" || s?.status === "NOT_YET_RECRUITING") setStatus(s.status);
    if (typeof s?.scroll === "number") setScrollTo(s.scroll);
    if (!p) return;
    const cached = loadResults(p);
    if (cached) { setWidened(loadWidened()); setTrials(cached); return; }
    run(p);
  }, []);

  // Coming back from a trial puts the page back where it was left.
  useEffect(() => {
    if (scrollTo === null || !trials) return;
    const y = scrollTo;
    setScrollTo(null);
    requestAnimationFrame(() => window.scrollTo({ top: y }));
  }, [scrollTo, trials]);

  useEffect(() => {
    if (trials?.length === 0 && params) suggestConditions(params.cond, 3).then(setTips).catch(() => setTips([]));
  }, [trials, params]);

  const visible = useMemo(() => {
    if (!trials || !params) return [];
    const age = params.age;
    const g = params.gender;
    let list = rankTrials(trials, params.cond);
    if (g && g !== "Any") list = list.filter((t) => genderFits(t, g));
    if (age !== undefined) list = list.filter((t) => ageFits(t, age));
    list = list.filter((t) => matchesTrialFilters(t, status, phase));
    list = [...list];
    if (sort === "near") { /* ranked order: relevance, then distance */ }
    if (sort === "phase") list.sort((a, b) => a.phaseRank - b.phaseRank);
    if (sort === "recent") list.sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? ""));
    return list;
  }, [trials, params, sort, phase, status]);

  const counts = useMemo(() => statusCounts(trials ?? []), [trials]);
  const phases = useMemo(() => PHASE_OPTIONS.filter((p) => trials?.some((t) => matchesPhase(t, p.value))), [trials]);

  useEffect(() => {
    if (!trials) return;
    if (phase !== "All" && !phases.some((p) => p.value === phase)) setPhase("All");
    if (status === "NOT_YET_RECRUITING" && !counts.NOT_YET_RECRUITING) setStatus("All");
  }, [trials, phases, phase, status, counts]);

  const showBadge = params?.age !== undefined && params?.gender && params.gender !== "Any";

  return (
    <div className="page-shell pt-6 pb-10">
      <p className="mb-3 text-[0.95rem] text-foreground">Not medical advice. Listings may change, so confirm eligibility with the study team and talk with your care team.</p>
      <ResultsSearchBar params={params} onSearched={refresh} />
      {params === null && <p className="mt-4 text-lg">Enter a condition and zip code above to see nearby trials.</p>}
      {params && (
        <h1 className="mt-4 font-display text-[1.6rem] font-normal leading-[1.25] break-words">
          Trials for “{params.cond}” near {params.zip}
          {params.place?.city ? ` (${params.place.city}${params.place.state ? `, ${params.place.state}` : ""})` : ""}
        </h1>
      )}
      {params && !trials && !error && <div className="mt-4 flex flex-col items-center gap-4 text-muted-foreground" role="status"><div className="h-10 w-10 animate-spin rounded-full border-4 border-tag border-t-primary" /><p className="text-lg">Searching trials…</p></div>}
      {error && (
        <div className="mt-4 rounded-lg border border-border bg-card p-4">
          <p className="text-destructive">{error}</p>
          <button type="button" onClick={() => params && run(params)} className="mt-3 rounded-lg btn-outline px-4 py-2 text-[0.9rem]">Try again</button>
        </div>
      )}
      {trials && trials.length === 0 && (
        <div className="mt-4 rounded-2xl border border-border bg-card p-6">
          <p className="text-lg">No trials found for {params?.cond} within 50 miles of {params?.zip}.</p>
          <p className="mt-2">Try a broader name, such as 'cancer' instead of a specific type, or check the spelling.</p>
          {tips.length > 0 && <p className="mt-2 text-[0.9rem] text-muted-foreground">Try: {tips.join(" · ")}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              to="/search"
              className="rounded-lg btn-outline px-4 py-2 text-[0.9rem]"
            >
              Back to search
            </Link>
          </div>
        </div>
      )}
      {trials && trials.length > 0 && (
        <>
          <p className="mt-2 text-[0.85rem] text-muted-foreground">Results come from ClinicalTrials.gov. Not every trial is listed there, so ask your care team about other options.</p>
          {widened !== undefined && (
            <p className="mt-3 text-[0.95rem]">{resultsScopeMessage(widened, trials)}</p>
          )}
        </>
      )}
      {trials && trials.length > 0 && (
        <>
          <div className="mt-4 flex min-w-0 items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1" aria-label="Trial filters">
            <Button variant="outline" type="button" aria-pressed={status === "All"} onClick={() => setStatus("All")} className={`h-auto shadow-none focus-visible:ring-0 focus-visible:outline-solid ${chip(status === "All")}`}>
              All trials ({counts.All})
            </Button>
            <Button variant="outline" type="button" aria-pressed={status === "RECRUITING"} onClick={() => setStatus("RECRUITING")} className={`h-auto shadow-none focus-visible:ring-0 focus-visible:outline-solid ${chip(status === "RECRUITING")}`}>
              Accepting participants ({counts.RECRUITING})
            </Button>
            {counts.NOT_YET_RECRUITING > 0 && (
              <Button variant="outline" type="button" aria-pressed={status === "NOT_YET_RECRUITING"} onClick={() => setStatus("NOT_YET_RECRUITING")} className={`h-auto shadow-none focus-visible:ring-0 focus-visible:outline-solid ${chip(status === "NOT_YET_RECRUITING")}`}>
                Opening soon ({counts.NOT_YET_RECRUITING})
              </Button>
            )}
            <div className="ml-auto flex shrink-0 items-center gap-2 pl-2 text-[0.9rem]">
              <label htmlFor="phase-filter" className="text-muted-foreground">Phase (optional)</label>
              <select id="phase-filter" value={phase} onChange={(e) => setPhase(e.target.value)} className="max-w-[260px] rounded-lg border-[1.5px] border-input-border bg-card px-3 py-2">
                <option value="All">Any phase</option>
                {phases.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-[0.9rem]">
            <label htmlFor="sort" className="text-muted-foreground">Sort by</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border-[1.5px] border-input-border bg-card px-3 py-2">
              <option value="near">Nearest location</option>
              <option value="phase">Phase</option>
              <option value="recent">Most recent</option>
            </select>
            <span className="text-muted-foreground">{visible.length} trials</span>
          </div>
          {visible.length === 0 && (
            <p className="mt-4 rounded-2xl border border-border bg-card p-6 text-lg">
              No trials match these filters. Try changing the phase or choosing All trials.
            </p>
          )}
          <ul className="mt-4 grid gap-4 min-[900px]:grid-cols-2">
            {visible.map((t) => {
              const also = params ? otherConditions(t, params.cond) : "";
              return (
              <TrialCard
                key={t.id}
                nctId={t.id}
                title={t.title}
                phase={t.phase}
                phaseHelp
                status={t.status}
                badge={showBadge && params && params.age !== undefined && params.gender && ageFits(t, params.age) && genderFits(t, params.gender) ? (
                  <span className="text-[0.85rem] font-semibold text-green-text">✓ Matches your profile</span>
                ) : undefined}
                meta={<>{t.city ? `${t.city}${t.state ? `, ${t.state}` : ""}` : "Location not listed"}{Number.isFinite(t.distance) && ` · about ${Math.round(t.distance)} mi away`}</>}
                note={
                  t.broadOnly || also ? (
                    <>
                      {t.broadOnly && <>Matched on study name, treatment or keyword</>}
                      {t.broadOnly && also && <br />}
                      {also}
                    </>
                  ) : undefined
                }
                onOpen={() => {
                  startTrialTiming();
                  sessionStorage.setItem(STATE, JSON.stringify({ sort, phase, status, scroll: window.scrollY }));
                  sessionStorage.setItem("fmt_from_results", "1");
                  sessionStorage.removeItem("fmt_from_saved");
                }}
                onPrefetch={() => prefetchTrial(t.id)}
              />
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
