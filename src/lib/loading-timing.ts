// Timings contain only stages/durations, never search text, place or age.
export function logLoadingTiming(page: "results" | "trial", step: string, started: number, detail: Record<string, string | number> = {}) {
  const ms = Math.round(performance.now() - started);
  console.info("[FindMyTrial timing]", JSON.stringify({ ...detail, page, step, ms }));
  // Mirror browser durations asynchronously; search requests remain direct to
  // the registry and no search inputs are sent to this diagnostics endpoint.
  if (typeof window !== "undefined") {
    void fetch("/api/public/loading-timing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page, step, ms }),
    }).catch(() => undefined);
  }
  return ms;
}

let searchStarted: number | undefined;
let trialStarted: number | undefined;
export function startResultsTiming() { searchStarted = performance.now(); }
export function startTrialTiming() { trialStarted = performance.now(); }
export function resultsTimingStart() { return searchStarted ?? performance.now(); }
export function trialTimingStart() { return trialStarted ?? performance.now(); }

export function logFirstRender(page: "results" | "trial", started: number) {
  const frame = requestAnimationFrame(() => {
    logLoadingTiming(page, "first-content-render", started);
    if (page === "results") searchStarted = undefined;
    else trialStarted = undefined;
  });
  return () => cancelAnimationFrame(frame);
}