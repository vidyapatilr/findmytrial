# Better invalid-zip message + instant US zip check

Scope: the Search form page only (`/search`). No styling changes beyond the existing error treatment; no other pages.

## Current behavior (confirmed in code)

- `src/routes/search.tsx` checks zip format (exactly 5 digits) on submit; a bad format shows "Enter a 5 digit US zip code."
- If the format passes, `geocodeZip` (in `src/lib/trials.ts`) calls api.zippopotam.us. A zip the service doesn't know (e.g. 00000) shows "We could not find that zip code. Please check it and try again." — this only appears after the network round-trip.

## Changes

### 1. Instant US zip range check (no network)

Add a `isValidUSZip(zip)` helper in `src/lib/trials.ts` that checks the first three digits of the zip against a list of real US 3-digit prefix ranges (the standard USPS range table, e.g. 100–149 New York, 900–961 California, 995–999 Alaska; gaps like 000, 43x, 44x are invalid). Pure client-side — no API call.

Examples caught instantly: 00000, 99999, 43210 (no 43x prefix), 99911.

### 2. New invalid-zip message

Use one message in both places so wording never conflicts:

> "That is not a valid US zip code. Please check it and try again."

- Replace the current "We could not find that zip code. Please check it and try again." (geocoder miss) with the new message.
- Range-check failures show the same message.

### 3. Flow on the Search page (unchanged timing)

- Errors still appear only after clicking "Find Trials" and clear as soon as the field is edited (existing behavior, kept as-is).
- Order of checks for zip: format (5 digits) → US range check → geocoder lookup. Each failure stops the search, shows the message in muted red #B04A3F under the field, red border, and focuses the zip field.
- A zip that passes format and range but isn't found by the lookup (rare — a valid-range zip with no assigned codes) still shows the same new message.

### 4. What stays the same

- 12345 stays valid (General Electric, Schenectady NY — inside the 100–149 range).
- All other validation (condition required, age 0–120), styling, layout, and every other page are untouched.

## Technical notes

- `isValidUSZip` lives in `src/lib/trials.ts` next to `isValidZip`; `src/routes/search.tsx` imports it and calls it inside the submit handler before calling `geocodeZip`.
- The range table is a small const array of `[from, to]` 3-digit pairs (~60 entries) — no data file or dependency needed.
- The geocoder remains the final authority; the instant check only short-circuits obvious non-zips and avoids a pointless network call.

## Verification

- Playwright: 00000 and 99999 show the new message instantly after clicking Find Trials (no lookup call in the network log); 43210 same; 12345 still searches normally; a letter-containing zip still gets the 5-digit format message.
- Confirm the error clears when the user edits the field, and the message appears nowhere else.
