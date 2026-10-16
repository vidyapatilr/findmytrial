import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { suggestConditions } from "@/lib/conditions";
import { ageFits, genderFits, loadResults, loadSearch, loadWidened, searchTrials, UNREACHABLE, type SearchParams, type Trial, type Widened } from "@/lib/trials";

export const Route = createFileRoute("/results")({
  head: () => ({
    meta: [
      { title: "Trial results — FindMyTrial" },
      { name: "description", content: "Recruiting clinical trials near you, sorted by distance, phase, or start date." },
      { property: "og:title", content: "Trial results — FindMyTrial" },
      { property: "og:description", content: "Recruiting clinical trials near you, sorted by distance, phase, or start date." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResultsPage,
});

type Sort = "near" | "phase" | "recent";

function ResultsPage() {
  const [params, setParams] = useState<SearchParams | null | undefined>(undefined);
  const [trials, setTrials] = useState<Trial[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("near");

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
    if (!p) return;
    const cached = loadResults(p);
    if (cached) { setWidened(loadWidened()); setTrials(cached); return; }
    run(p);
  }, []);

  useEffect(() => {
    if (trials?.length === 0 && params) suggestConditions(params.cond, 3).then(setTips).catch(() => setTips([]));
  }, [trials, params]);

  const visible = useMemo(() => {
    if (!trials || !params) return [];
    let list = params.age !== undefined ? trials.filter((t) => ageFits(t, params.age!)) : trials;
    list = [...list];
    if (sort === "near") list.sort((a, b) => a.distance - b.distance);
    if (sort === "phase") list.sort((a, b) => a.phaseRank - b.phaseRank);
    if (sort === "recent") list.sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? ""));
    return list;
  }, [trials, params, sort]);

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
      {params && !trials && !error && <div className="mt-4 flex flex-col items-center gap-4 text-muted-foreground" role="status"><div className="h-10 w-10 animate-spin rounded-full border-4 border-tag border-t-primary" /><p className="text-lg">Searching recruiting trials…</p></div>}
      {error && (
        <div className="mt-4 rounded-lg border border-border bg-card p-4">
          <p className="text-destructive">{error}</p>
          <button type="button" onClick={() => params && run(params)} className="mt-3 rounded-lg btn-outline px-4 py-2 text-[0.9rem]">Try again</button>
        </div>
      )}
      {trials && trials.length === 0 && (
        <div className="mt-4 rounded-2xl border border-border bg-card p-6">
          <p className="text-lg">No recruiting trials found for {params?.cond} within 50 miles of {params?.zip}.</p>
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
          <div className="mt-4 flex flex-wrap gap-2">
            {counts.map(([k, n]) => (
              <span key={k} className="rounded-full bg-muted px-3 py-[6px] text-[0.85rem] text-muted-foreground">{k} ({n})</span>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-[0.9rem]">
            <label htmlFor="sort" className="text-muted-foreground">Sort by</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border border-border bg-card px-3 py-2">
              <option value="near">Nearest location</option>
              <option value="phase">Phase</option>
              <option value="recent">Most recent</option>
            </select>
            <span className="text-muted-foreground">{visible.length} trials</span>
          </div>
          <ul className="mt-4 grid gap-4 min-[900px]:grid-cols-2">
            {visible.map((t) => (
              <li key={t.id} className="flex h-full flex-col rounded-[14px] border border-border bg-card p-5">
                <div className="flex flex-wrap gap-2">
                  {t.status === "NOT_YET_RECRUITING" ? (
                    <span className="rounded-full bg-tag px-3 py-1 text-[0.8rem] font-medium text-tag-foreground">Opening soon</span>
                  ) : (
                    <span className="rounded-full bg-primary px-3 py-1 text-[0.8rem] font-medium text-primary-foreground">Accepting participants</span>
                  )}
                  <span className="rounded-full bg-tag px-3 py-1 text-[0.8rem] font-medium text-tag-foreground">{t.phase}</span>
                  {showBadge && ageFits(t, params!.age!) && genderFits(t, params!.gender!) && (
                    <span className="rounded-full bg-primary px-3 py-1 text-[0.8rem] font-medium text-primary-foreground">✓ Matches your profile</span>
                  )}
                </div>
                <h2 className="mt-3 line-clamp-3 text-[1rem] font-semibold leading-[1.4]">{t.title}</h2>
                <p className="mt-2 mb-4 text-[0.85rem] text-muted-deep">
                  {t.city ? `${t.city}${t.state ? `, ${t.state}` : ""}` : "Location not listed"}
                  {Number.isFinite(t.distance) && ` · about ${Math.round(t.distance)} mi away`}
                </p>
                {t.broadOnly && <p className="-mt-2 mb-4 text-[0.8rem] text-muted-foreground">Matched on study name, treatment or keyword</p>}
                <Link
                  to="/trial/$id"
                  params={{ id: t.id }}
                  className="mt-auto inline-block self-start rounded-lg btn-solid px-4 py-2 text-[0.9rem]"
                >
                  Learn More
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
