import type { Trial } from "@/lib/trials";

/**
 * Relevance score for the person's search term, case-insensitive:
 *  +100 term appears in the trial title
 *   +50 a listed condition closely matches (either contains the other)
 *   +20 term appears in the study keywords
 *   -30 the study lists more than 3 different conditions (broad multi-condition studies)
 */
export function relevanceScore(t: Trial, term: string): number {
  const needle = term.trim().toLowerCase();
  if (!needle) return 0;
  let score = 0;
  if (t.title.toLowerCase().includes(needle)) score += 100;
  const conditions = t.conditions ?? [];
  if (conditions.some((c) => conditionMatches(c, needle))) score += 50;
  if ((t.keywords ?? []).some((k) => k.toLowerCase().includes(needle))) score += 20;
  if (conditions.length > 3) score -= 30;
  return score;
}

function conditionMatches(condition: string, needle: string): boolean {
  const c = condition.toLowerCase();
  return c.includes(needle) || needle.includes(c);
}

/** Sort by score (highest first), ties broken by distance. Returns a new array. */
export function rankTrials(trials: Trial[], term: string): Trial[] {
  return [...trials]
    .map((t) => ({ t, score: relevanceScore(t, term) }))
    .sort((a, b) => b.score - a.score || a.t.distance - b.t.distance)
    .map((x) => x.t);
}

/**
 * Conditions listed on the study other than the one searched, so people see why
 * a broader study appeared. At most 3 names, then "+N more".
 */
export function otherConditions(t: Trial, term: string): string {
  const needle = term.trim().toLowerCase();
  const others = (t.conditions ?? []).filter((c) => !conditionMatches(c, needle));
  if (!others.length) return "";
  const shown = others.slice(0, 3).join(", ");
  const extra = others.length - 3;
  return `Also studying: ${shown}${extra > 0 ? ` +${extra} more` : ""}`;
}
