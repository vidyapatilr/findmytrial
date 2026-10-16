# Help people name their condition properly

## What you'll see

Two things happen on the Search page, in the "Type of condition" field:

1. **Condition names appear as you type.** After two or three letters, a short list
   drops under the field (type "lung" and you get Lung cancer, Small cell carcinoma,
   Mesothelioma). Click one, or use the arrow keys and Enter, and it fills the field.
   Escape closes the list.
2. **A gentle nudge if the words aren't a condition.** If someone clicks Find Trials
   with words the condition list doesn't know ("blue sky", "asdfgh", "insurance"),
   the app shows a friendly line under the field — "We didn't recognise that as a
   condition." — with two or three real names they can click instead. The search
   still runs if they click Find Trials a second time, so nobody gets stuck.

Nothing else moves: same layout, same colours, same 44px fields, same validation
for zip and age, same "Searching..." button.

## How the words get checked

The app asks a free, public NIH list of about 2,400 everyday condition names
("heart attack", "stomach ache", "ALS", "copd", "cancer" are all recognised;
"hello", "insurance", "blue sky", "12345" are not). It runs straight from the
browser — no account, no key, nothing stored on our side. The words typed are
never saved anywhere; only the search itself is kept in the browser tab as it is
today.

If that list is unreachable, or answers slowly, the nudge simply doesn't appear
and the search runs as normal — a third-party hiccup can never block someone.

## What stays exactly as it is

- Zip and age rules, error messages, red borders, focus on the first bad field
- The search results, filters, sorting, and the "no trials found" message
- Every other page, the nav bar, the footer, and the welcome page story

## Technical details

- New `src/lib/conditions.ts`:
  - `lookupConditions(text, limit=6)` — `GET https://clinicaltables.nlm.nih.gov/api/conditions/v3/search?terms=<text>&maxList=6`, returns the display names from the response's fourth element (`[count, ids, null, [["Lung cancer"], ...]]`). Sends no headers (simple CORS request; the service returns `Access-Control-Allow-Origin: *`, so no proxy or server route is needed).
  - 300ms debounce, `AbortController` to drop stale requests, small in-memory Map cache.
  - `isRecognisedCondition(text)` — true when `count > 0`, with spelling fallbacks before giving up (strip a trailing `s`, drop apostrophes): verified that "alzheimers" returns 0 while "alzheimer" returns 1, and "parkinson's" returns 1.
  - Any network error or non-2xx response returns "unknown", never "invalid".
- `src/routes/search.tsx`:
  - Suggestion state (`suggestions`, `open`, `activeIndex`) fed by a debounced effect on `cond`, minimum 2 characters; cleared when a suggestion is picked or the field is emptied.
  - Dropdown rendered under the input inside a `relative` wrapper: white card, 1px `#E8E2DA` border, 14px radius, hover/active row in `#EDF4EF`, `role="listbox"` with `role="option"` rows, `aria-expanded` / `aria-activedescendant` on the input, ArrowUp/ArrowDown/Enter/Escape handled in `onKeyDown` (Enter picks the highlighted row instead of submitting; with no row highlighted it submits as today).
  - New `condWarn` state, checked in `submit()` after the existing required/zip/age errors pass: if `isRecognisedCondition` says the words aren't known, set `condWarn` with the message "We didn't recognise that as a condition. Try one of these:" plus up to 3 clickable names, and return without searching. Clicking a name fills the field and clears the warning; a second Find Trials click searches.
  - The warning renders in accent teal `#4A8C8C` (not the red used for hard errors) and the field border stays normal, so it reads as help rather than a mistake.
  - `saveSearch` / `loadSearch` keep the raw typed text — no change to the stored shape, so Back still restores the form.
- Verification in the preview: type "lung" and check the dropdown and keyboard picks; type "blue sky", click Find Trials, check the nudge and the clickable names, then click Find Trials again and confirm results load; confirm "12345" and "asdfgh" are nudged, "ALS", "copd", "heart attack" are not; confirm a blocked network makes the check invisible.
