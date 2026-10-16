# Anywhere in the US on the no-results screen

## Goal
Add a third widening option when a search finds zero trials: search the entire United States with no distance limit, for people whose condition is so rare that nothing recruits even within 250 miles.

## What gets built

### 1. Nationwide search support — `src/lib/trials.ts`
- Add an optional `nationwide` flag to `SearchParams`.
- `searchTrials` omits the geo filter entirely when nationwide — ClinicalTrials.gov returns all recruiting studies for the condition.
- Without a home point there is no "distance from you", so distances are absent and location becomes the first listed location; results can still be sorted by Phase or Most recent.

### 2. No-results screen — `src/routes/results.tsx`
- Add an "Anywhere in the US" button next to "Try 100 miles" / "Try 250 miles", in the same teal-outline style, hidden once it has already been searched.
- Clicking it re-runs the search nationwide with the spinner, then replaces the empty state in place.
- When the nationwide search also finds nothing, the message reads "No recruiting trials found for [condition] anywhere in the US." and only "Back to search" remains.
- When nationwide results exist, the heading reads `Trials for "[condition]" anywhere in the US`, location lines show the trial's listed city/state without a distance, and results default to the Most recent sort.

### 3. What does not change
- The /search form and its validation stay untouched; normal searches still default to 50 miles with distance sorting.
- No backend or auth changes; the widened searches keep caching separately so Back restores the right results.

## Verification
- Run "pulmonary mass" near 32792 → zero results → click "Anywhere in the US"; if any recruiting study exists nationally it appears (or the nationwide empty message when none).
- Confirm the nationwide heading has no zip, no "mi away" text on cards, and Most recent is the default sort.
- Confirm Back to search retains the original values and a normal 50-mile search is unchanged.
