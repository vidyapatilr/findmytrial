import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ageFits, genderFits, loadResults, loadSearch, saveSearch, searchTrials, type SearchParams, type Trial } from "@/lib/trials";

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

  useEffect(() => {
    const p = loadSearch();
    setParams(p);
    if (!p) return;
    if (p.nationwide) setSort("recent");
    const cached = loadResults(p);
    if (cached) return setTrials(cached);
    searchTrials(p).then(setTrials).catch(() => setError("Unable to load trials right now. Please try again."));
  }, []);

  // Re-runs the same search with a wider radius when the person asks for it
  // from the no-results card. The spinner shows because trials is cleared.
  const [widening, setWidening] = useState(false);
  async function widen(miles?: number) {
    if (!params || widening) return;
    setWidening(true);
    setError(null);
    // No miles argument means nationwide: no distance limit at all.
    const p: SearchParams =
      miles === undefined ? { ...params, nationwide: true, miles: undefined } : { ...params, miles };
    if (p.nationwide) setSort("recent");
    setParams(p);
    setTrials(null);
    saveSearch(p);
    try {
      setTrials(await searchTrials(p));
    } catch {
      setError("Unable to load trials right now. Please try again.");
    } finally {
      setWidening(false);
    }
  }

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
    for (const t of visible) c[t.phaseGroup] = (c[t.phaseGroup] ?? 0) + 1;
    return ["Phase 1", "Phase 2", "Phase 3", "Phase 4", "Other"].filter((k) => c[k]).map((k) => [k, c[k]] as const);
  }, [visible]);

  const showBadge = params?.age !== undefined && params?.gender && params.gender !== "Any";

  return (
    <div className="">
      <Link
        to="/search"
        className="inline-block rounded-lg border border-accent px-4 py-2 text-[0.9rem] font-medium text-accent hover:bg-tag"
      >
        ← Back to search
      </Link>
      {params === null && <p className="mt-4 text-lg">Start a new search to see trials.</p>}
      {params && (
        <h1 className="mt-4 font-display text-[1.6rem] font-normal leading-[1.25] break-words">
          {params.nationwide ? (
            <>Trials for “{params.cond}” anywhere in the US</>
          ) : (
            <>
              Trials for “{params.cond}” near {params.zip}
              {params.place?.city ? ` (${params.place.city}${params.place.state ? `, ${params.place.state}` : ""})` : ""}
            </>
          )}
        </h1>
      )}
      {params && !trials && !error && <div className="mt-4 flex flex-col items-center gap-4 text-muted-foreground" role="status"><div className="h-10 w-10 animate-spin rounded-full border-4 border-tag border-t-primary" /><p className="text-lg">Searching recruiting trials…</p></div>}
      {error && <p className="mt-4 rounded-lg border border-border bg-card p-4 text-destructive">{error}</p>}
      {trials && trials.length === 0 && (
        <div className="mt-4 rounded-2xl border border-border bg-card p-6">
          <p className="text-lg">
            {params?.nationwide ? (
              <>
                No recruiting trials found for {params?.cond} anywhere in the US. Try a broader condition name, such as
                'cancer' instead of a specific type.
              </>
            ) : (
              <>
                No recruiting trials found for {params?.cond} within {params?.miles ?? 50} miles of {params?.zip}. Try a
                broader condition name, such as 'cancer' instead of a specific type.
              </>
            )}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!params?.nationwide && (
              <>
                {([100, 250] as const)
                  .filter((m) => (params?.miles ?? 50) !== m)
                  .map((m) => (
                    <button
                      key={m}
                      type="button"
                      disabled={widening}
                      onClick={() => widen(m)}
                      className="rounded-lg border border-accent px-4 py-2 text-[0.9rem] font-medium text-accent transition hover:bg-tag disabled:opacity-60"
                    >
                      Try {m} miles around {params?.zip}
                    </button>
                  ))}
                <button
                  type="button"
                  disabled={widening}
                  onClick={() => widen()}
                  className="rounded-lg border border-accent px-4 py-2 text-[0.9rem] font-medium text-accent transition hover:bg-tag disabled:opacity-60"
                >
                  Anywhere in the US
                </button>
              </>
            )}
            <Link
              to="/search"
              className="rounded-lg border border-accent px-4 py-2 text-[0.9rem] font-medium text-accent hover:bg-tag"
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
                <Link
                  to="/trial/$id"
                  params={{ id: t.id }}
                  className="mt-auto inline-block self-start rounded-lg bg-accent px-4 py-2 text-[0.9rem] font-medium text-accent-foreground hover:opacity-90"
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
