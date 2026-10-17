import type { Trial, Widened } from "@/lib/trials";

/**
 * The line shown above the filters when a search had to widen past 50 miles.
 * It has to describe where the results actually are, so it reads the country
 * of every trial location rather than assuming the wider search stayed in the US.
 */

const US = "United States";

type LocationLike = { country?: string | undefined };
type TrialLike = { locations?: readonly LocationLike[] | undefined };

export const WORLDWIDE_NOTE =
  "We found no trials in the US for this search. These are the nearest trials worldwide, so travel may be needed.";

/** True when at least one location is in the United States. */
export function hasUSResult(trials: readonly TrialLike[]) {
  return trials.some((t) => (t.locations ?? []).some((l) => l.country === US));
}

/** True when at least one location is known to be outside the United States. */
export function hasNonUSResult(trials: readonly TrialLike[]) {
  return trials.some((t) => (t.locations ?? []).some((l) => l.country !== undefined && l.country !== US));
}

/** The widened-search note, or "" when the search never widened. */
export function resultsScopeMessage(widened: Widened, trials: readonly TrialLike[]): string {
  if (widened === undefined) return "";
  if (hasNonUSResult(trials) && !hasUSResult(trials)) return WORLDWIDE_NOTE;
  if (widened === "us") return "No trials within 50 miles. Showing the nearest trials in the US.";
  return `No trials within 50 miles. Showing the nearest trials within ${widened} miles.`;
}

export type { Trial };
