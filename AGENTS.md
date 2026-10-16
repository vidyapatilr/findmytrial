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
- US zip → place lookup uses api.zippopotam.us (city, state abbreviation, centroid); Nominatim's US postal boundaries are mislabeled for some codes (e.g. 12345), so don't switch back.
- Condition-name suggestions and recognition use NLM's free Clinical Table Search Service fetched directly from the browser (it returns Access-Control-Allow-Origin: *, so no proxy, key, or stored data is needed); a failed lookup means "unknown" and must never block a search.
- Sign-in uses email OTP: `signInWithOtp` to send, `verifyOtp({ type: "email" })` to confirm. No custom domain or custom SMTP is needed — the free managed sender works. Why: a 6-digit code was wrongly believed to require an owned domain; docs confirmed it doesn't.
