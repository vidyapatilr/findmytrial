# Wider search on the no-results screen

## Goal
When a search finds zero trials (for example "pulmonary mass" near 32792), give the person a one-click way to widen the search to 100 or 250 miles around the same zip code. The search form itself does not change.

## What gets built

### 1. Distance support in the search logic — `src/lib/trials.ts`
- Add an optional `miles` field to `SearchParams` (defaults to 50 when absent).
- `searchTrials` builds the ClinicalTrials.gov geo filter as `distance(lat,lon,{miles}mi)` instead of the hardcoded 50.
- The saved-results cache key already contains the full search params, so a widened search is cached separately from the 50-mile one — Back still restores the right result set.

### 2. Widen buttons on the zero-results screen — `src/routes/results.tsx`
- The zero-results card keeps its current message, but the wording reflects the distance actually searched ("within 50 miles" / "within 100 miles" / "within 250 miles") instead of the hardcoded "50 miles".
- Below the message, two buttons in the existing teal-outline button style:
  - "Try 100 miles around {zip}"
  - "Try 250 miles around {zip}"
  (A button is hidden once its distance has already been searched.)
- Clicking a button re-runs the search with the same condition, age, gender and zip but the wider radius, shows the existing "Searching recruiting trials…" spinner, and replaces the empty state with the new results in place. The widened search is stored as the current search (so Back to search and later visits to /results behave consistently).

### 3. What does not change
- The /search form, its validation, the results layout, filters, sorting, badges, trial detail, and all other pages stay untouched.
- No new pages, no backend changes.

## Verification
- Search a rare condition (e.g. "pulmonary mass") near 32792: zero results → the two widen buttons appear.
- Click "Try 100 miles": results (if any) load in place; the heading stays on the same zip; going Back to search keeps the original values.
- Repeat for 250 miles; confirm the zero-results wording shows the widened distance after an empty widened search.
- Confirm a normal 50-mile search still works and the results cache/Back behaviour is unchanged.
