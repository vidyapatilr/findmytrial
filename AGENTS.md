<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Trial search runs in the browser against public ClinicalTrials.gov APIs; the last search is kept in sessionStorage (no health data stored server-side) so Back restores the form.
- Keep results status/phase filtering and phase explanations in a browser-safe shared helper so combined filters and phase labels stay consistent without changing search normalization.
- Keep contact normalization and central fallback placement in a shared browser-safe helper used by trial detail and exports, so both show identical usable contact details.
- Trial detail uses a single semantic content tree with responsive grid ordering; keep location expansion page-only so PDF exports retain all locations.
- US zip → place lookup uses api.zippopotam.us (city, state abbreviation, centroid); Nominatim's US postal boundaries are mislabeled for some codes (e.g. 12345), so don't switch back.
- Condition-name suggestions and recognition use NLM's free Clinical Table Search Service fetched directly from the browser (it returns Access-Control-Allow-Origin: *, so no proxy, key, or stored data is needed); a failed lookup means "unknown" and must never block a search.
- Sign-in uses the standard email link (`signInWithOtp`); the dialog stays open and the tab updates itself via onAuthStateChange when the link is completed. Never build a code-entry form: the default managed sender's email contains only a link — a 6-digit code in the email requires a verified custom sender domain (confirmed by a real-email test). App emails (e.g. email-myself) are likewise impossible without an owned domain.
- Trial summaries come from the public /api/public/summary/$id route: it reads the trial from ClinicalTrials.gov itself (callers pass only an ID, so cached text can't be injected), streams the model output, and remembers it in trial_summaries so repeat views are instant.
- Loading timings use a browser-safe helper and record only page, stage and duration, never search text, age or place, to measure latency without logging health-related inputs.
