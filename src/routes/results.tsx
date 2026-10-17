import { StatusLabel, PhaseLabel } from "@/components/TrialLabels";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { suggestConditions } from "@/lib/conditions";
import { ageFits, genderFits, loadResults, loadSearch, loadWidened, searchTrials, UNREACHABLE, type SearchParams, type Trial, type Widened } from "@/lib/trials";

export const Route = createFileRoute("/results")({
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
    const s = raw ? (JSON.parse(raw) as { sort?: Sort; phase?: string; scroll?: number }) : null;
    return s && typeof s === "object" ? s : null;
  } catch {
    return null;
  }
};

const chip = (active: boolean) =>
  `shrink-0 whitespace-nowrap rounded-full border-[1.5px] px-[14px] py-[7px] text-[0.85rem] font-semibold transition-colors focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2 ${
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-input-border bg-card text-muted-deep hover:bg-tag"
  }`;

function ResultsPage() {
  const [params, setParams] = useState<SearchParams | null | undefined>(undefined);
  const [trials, setTrials] = useState<Trial[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("near");
  const [phase, setPhase] = useState("All");
  const [scrollTo, setScrollTo] = useState<number | null>(null);

  const [widened, setWidened] = useState<Widened>(undefined);
  const [tips, setTips] = useState<string[]>([]);

  function run(p: SearchParams) {
    setError(null);
    setTrials(null);
    searchTrials(p)
      .then((list) => { setWidened(loadWidened()); setTrials(list); })
      .catch(() => setError(UNREACHABLE));
  }

  useEffect(() => {
    const p = loadSearch();
    setParams(p);
    const s = readState();
    if (s?.sort) setSort(s.sort);
    if (s?.phase) setPhase(s.phase);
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
    let list = params.age !== undefined ? trials.filter((t) => ageFits(t, params.age!)) : trials;
    if (phase !== "All") list = list.filter((t) => t.phaseGroup === phase);
    list = [...list];
    if (sort === "near") list.sort((a, b) => a.distance - b.distance);
    if (sort === "phase") list.sort((a, b) => a.phaseRank - b.phaseRank);
    if (sort === "recent") list.sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? ""));
    return list;
  }, [trials, params, sort, phase]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const t of trials ?? []) c[t.phaseGroup] = (c[t.phaseGroup] ?? 0) + 1;
    return ["Phase 1", "Phase 2", "Phase 3", "Phase 4", "Other"].filter((k) => c[k]).map((k) => [k, c[k]] as const);
  }, [trials]);

  const showBadge = params?.age !== undefined && params?.gender && params.gender !== "Any";

  return (
    <div className="">
      <Link
        to="/search"
        className="inline-block rounded-lg btn-outline px-4 py-2 text-[0.9rem]"
      >
        ← Back to search
      </Link>
      {params === null && <p className="mt-4 text-lg">Start a new search to see trials.</p>}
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
      {trials && trials.length > 0 && visible.length === 0 && (
        <p className="mt-4 rounded-2xl border border-border bg-card p-6 text-lg">
          No trials found near you — try a broader condition name (e.g. 'cancer' instead of 'lung adenocarcinoma')
        </p>
      )}
      {trials && trials.length > 0 && (
        <>
          <p className="mt-2 text-[0.85rem] text-muted-foreground">Results come from ClinicalTrials.gov. Not every trial is listed there, so ask your care team about other options.</p>
          {widened !== undefined && (
            <p className="mt-3 text-[0.95rem]">
              No trials within 50 miles. {widened === "us" ? "Showing the nearest trials in the US." : `Showing the nearest trials within ${widened} miles.`}
            </p>
          )}
        </>
      )}
      {visible.length > 0 && (
        <>
          <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar">
            <button type="button" aria-pressed={phase === "All"} onClick={() => setPhase("All")} className={chip(phase === "All")}>
              All phases ({trials?.length ?? 0})
            </button>
            {counts.map(([k, n]) => (
              <button key={k} type="button" aria-pressed={phase === k} onClick={() => setPhase(k)} className={chip(phase === k)}>
                {k} ({n})
              </button>
            ))}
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
          <ul className="mt-4 grid gap-4 min-[900px]:grid-cols-2">
            {visible.map((t) => (
              <li key={t.id} className="h-full">
                <Link
                  to="/trial/$id"
                  params={{ id: t.id }}
                  onClick={() => {
                    sessionStorage.setItem(STATE, JSON.stringify({ sort, phase, scroll: window.scrollY }));
                    sessionStorage.setItem("fmt_from_results", "1");
                  }}
                  className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-border bg-card transition-colors hover:border-primary hover:shadow-[0_8px_24px_rgba(60,50,40,0.1)] focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-x-[10px] gap-y-2">
                      <StatusLabel status={t.status} />
                      <PhaseLabel>{t.phase}</PhaseLabel>
                      {showBadge && ageFits(t, params!.age!) && genderFits(t, params!.gender!) && (
                        <span className="text-[0.85rem] font-semibold text-green-text">✓ Matches your profile</span>
                      )}
                    </div>
                    <h2 className="mt-3 line-clamp-3 text-[1rem] font-semibold leading-[1.4]">{t.title}</h2>
                    <p className="mt-2 mb-4 text-[0.85rem] text-muted-deep">
                      {t.city ? `${t.city}${t.state ? `, ${t.state}` : ""}` : "Location not listed"}
                      {Number.isFinite(t.distance) && ` · about ${Math.round(t.distance)} mi away`}
                    </p>
                    {t.broadOnly && <p className="-mt-2 mb-4 text-[0.8rem] text-muted-foreground">Matched on study name, treatment or keyword</p>}
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-border bg-background px-[22px] py-[13px] text-[0.9rem] font-bold text-green-text group-hover:bg-tag">
                    <span>View details</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
