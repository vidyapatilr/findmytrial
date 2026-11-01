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
- Trial detail measures its fixed action bar with ResizeObserver for bottom clearance, and renders the two numbered question cards as one responsive equal-column row.
- Track cached question spelling separately from registry freshness; rewrite only the cached question body for spelling updates, preserving other summary sections byte-for-byte.
- US zip → place lookup uses api.zippopotam.us (city, state abbreviation, centroid); Nominatim's US postal boundaries are mislabeled for some codes (e.g. 12345), so don't switch back.
- Home and Search use the shared ZipConfirmation component with a validated, optional browser lookup; stale replies cannot label a newer zip and lookup failures never block submission.
- Condition-name suggestions and recognition use NLM's free Clinical Table Search Service fetched directly from the browser (it returns Access-Control-Allow-Origin: *, so no proxy, key, or stored data is needed); a failed lookup means "unknown" and must never block a search.
- Sign-in uses the standard email link (`signInWithOtp`); the dialog stays open and the tab updates itself via onAuthStateChange when the link is completed. Never build a code-entry form: the default managed sender's email contains only a link — a 6-digit code in the email requires a verified custom sender domain (confirmed by a real-email test). App emails (e.g. email-myself) are likewise impossible without an owned domain.
- Trial summaries come from the public /api/public/summary/$id route: it verifies the registry's LastUpdatePostDate itself in parallel with the cache read, serves matching NCT-ID/update-date summaries, and caches only complete streams; callers pass only an ID so cached text/version cannot be injected.
- Registry projections and request batch size live in one browser-safe module; retain the age/sex/start-date fields required by existing filters/sort and load all pages because results display the full merged list.
- Trial card hover/focus prefetch and detail loads share deduplicated browser promises with a short freshness window; preserve result-location distances when refreshing registry data.
- Loading timings use a browser-safe helper and record only page, stage and duration, never search text, age or place, to measure latency without logging health-related inputs.
- Browser timings mirror to a same-origin, bounded public diagnostics endpoint without persistent storage so direct-browser registry calls and first render are visible in server logs too.
- Search shows only condition-field matches when any exist; broad keyword (query.term) matches are a fallback only when no condition match exists, so unrelated studies never mix in.
- Owner security explanations verify the protected public.user_roles owner role before AI work; never infer ownership from email, client flags or display names. Inputs are transient; only AI access-block state persists so reloads cannot replay denied calls.
- New security explanations use request-scoped AI Gateway Responses SDK helpers in server-only modules; preserve the independent trial-summary provider and cache.
- Security history is owner-scoped and append-only; keep source-reported detection timestamps, scan-run timestamps and local recording timestamps separate. Never derive warning visibility from any of them.
- In-app feedback is a stored form at /feedback, readable only by the owner (owner-role check, never inferred): anon may INSERT but never SELECT, with a hidden honeypot and a SECURITY DEFINER rate-limit function enforced inside the RLS INSERT policy so bots and repeat floods cannot bypass it; app email notifications stay off until a verified sender domain exists.
- Feedback archive/restore and deletion use authenticated owner-checked server functions and RLS; only archived_at is updateable, folder reads are filtered before limiting, and inbox counts exclude archives to preserve private message management.
