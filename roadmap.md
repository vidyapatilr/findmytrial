# FindMyTrial roadmap
- [x] Include confirmed email-link-only authentication context in private security explanations; no account uses a password.
- [x] Preserve Vidya's report: last publication October 17 with clean scans and no errors, as an owner-reported observation separate from current scanner records.
- [x] Owner-only security history: save reported first-detection dates and scan-run dates with source labels; never infer warning-display dates. Verified saved scan survives reload and disappears after sign-out.
- [x] Owner-only security records page: verified role authorization, transient findings/publication inputs, AI Gateway evidence explanation and access tests; preserve intentional public trial summaries (no PHI) separately from private saved trials. Real owner AI explanation verified; not published.
- [x] Warm up all timed demo narration while preserving safeguards; add a Quick Bullet-Point Cheat Sheet with 2–3 cues per step for natural delivery. Verified six spoken sections, 264 spoken words, and three cues per step; technical/privacy/compliance notes retained.
- [x] Create root DEMO_SCRIPT.md: two-minute hackathon walkthrough and rehearsal guide, with Step 3 explicitly covering unrestricted custom terms and NLM keyword/study-title fallback; verified six timed steps and approximately 245 spoken words.
- [x] Demo script v6: per-section speaking times within Vidya's 3–8 minute window (lands ~7 min end to end), plus expanded hackathon detail (Claude Sonnet 4.6, why chosen, guardrails, filters, constraints)
- [x] Home How it works cards 2 and 3 previews: both reverted to the original abstract form (card 2 dot + "Accepting participants" + two grey bars; card 3 numbered circles + grey bars at 85%/95%/70%), no Phase 3 pill and no question text; card 1 lung cancer search, new description and the three title/description texts kept.

- [x] Trial detail only: dropped the per-site "No site contact listed" line (page and PDF) so contact-free sites show city, distance and facility only, study team box and note unchanged; added a heading-only tint band to the eligibility cards (#EAF1EC for "Who This Might Be For", #F3F0EB for "Who Cannot Join"). Verified in browser: 0 fallback lines, band colors rgb(234,241,236) / rgb(243,240,235), no overflow; 22 contact/glance tests passed.
- [x] PDF only: numbered question lists; one closing disclaimer followed by official record and generation date. Downloaded NCT06698458 PDF and visually inspected all four pages: no clipping or overlaps; both lists restart at 1, no intervening disclaimer, closing notes follow locations; 19 existing tests passed. Web page unchanged.
- [x] Remove both question-copy buttons without other layout changes; apply American spelling to care-team question generation. All 22 existing cache entries refreshed to spelling version 1; current summaries retain other sections unchanged, stale/incomplete summaries regenerate through existing freshness rules. Verified real trial UI and cache hit; 12 relevant tests passed.
- [x] Final trial-detail UX: unavailable phases hidden; named, ordered site contacts; three inline locations; American spelling prompt; paired numbered questions with copy; single bottom summary disclaimer; measured action-bar clearance. Verified real trial expansion, both clipboard actions, named APOLLO contacts, no overflow at 1440/1024/390; 58 tests passed.
- [x] Home How it works: update only the three titles/descriptions, using relevance wording (option A); preserve illustrations and aligned desktop previews. Verified descriptions and preview boxes level at 1440/1024, no overflow at 390.
- [x] Measure and speed up Results and Trial Detail: narrow registry fields, avoid duplicate zip lookups, progressive summaries, update-date cache, card hover/focus prefetch; real search and versioned cache readback verified, 37 tests passed, no overflow at 1440/1024/390. Search 0.85s before/0.54s after; cached summary 0.17s; new AI generation remains the slowest stage (16–18s).
- [ ] Trial Detail page wider than the viewport: at wide widths the nav is cut off on the right (Roadmap and Sign in hidden), the Back to results bar stops short of the right edge, the sticky bottom action bar is not centered under the content. Find the width cause (fixed/min widths, 100vw plus padding or scrollbar, sticky bars with mismatched offsets) instead of hiding it with overflow-x hidden; nav, back bar and action bar each exactly viewport width with inner content in the shared 1200px container; the three action buttons in one row filling that container; document.documentElement.scrollWidth equals viewport width at 1440, 1024 and 390
- [x] Results status chips and optional phase dropdown, combined empty state, accessible phase explanations on cards and trial detail (real search and seven filter/merge tests verified)
- [x] Trial-only redesign: columns, list icons, five nearest locations and expansion, equal action buttons (11 tests passed; loaded trial verified at desktop and 930px; existing narrow-screen nav overflow left unchanged as requested)
- [x] Trial detail: site contacts, single central fallback, cleanup, tap-to-call/email and PDF location details (contact tests, real trial links and downloaded PDF verified)
- [ ] One shared 1200px page container on every page (nav inner, Home, Search, Results, Trial detail bars, Roadmap, Saved Trials): 24px side padding on desktop, 16px under 600px; Results chips row and card grid share the same width; no sideways scrolling at 1440/1024/390
- [ ] Contact details in Email to myself: blocked because app email sending is unavailable without a verified owned sender domain; the unused Resend key was deleted on 2026-10-17 at Vidya's request
- [x] Search form (Screen 1) + results (Screen 2)
- [x] Centered welcome, loading spinner, teal Learn More, mobile layout
- [x] Trial Detail page (layout, locations+contacts, copy link, print)
- [x] Save trial with magic-link sign-in + Saved Trials page
- [x] AI plain-English summaries (OpenRouter)
- [x] Remove stray dashes under care-team questions
- [x] Email care-team questions via Resend (sandbox sender; delivers to Resend account owner only until a domain is verified)
- [x] Bullets everywhere (page, PDF, email) instead of numbered questions
- [x] Footer: dropped the repeated medical-advice line, kept "Data from ClinicalTrials.gov"
- [x] Email: diagnosed — not a bug; the failed send used an address other than the sandbox owner's, so it was rejected. Re-tested with the owner's address and it delivered.
- [x] Landing: hero text-only (illustration removed), tagline + pull quote fixes, one-family story (no second family / international search)
- [x] Landing nav: no "Saved Trials" on "/" (shows from /search onward); roadmap bullets moved off the landing page to a new /whats-next page; no imagery anywhere on the landing page
- [x] Landing: tighter vertical spacing (~2 screens -> ~1.5); SheBuilds/Lovable credit bar moved from mid-page to the bottom of the page
- [x] Landing hero: removed the three duplicate feature bullets; the "How it works" numbered cards are now the only place the steps are explained
- [x] Landing story section: smaller italic pull quote (1.75rem, no quote marks, balanced across two lines), 640px centered column, half the vertical padding, paragraphs at 0.95rem / 1.6 line-height
- [x] Persistent nav bar on every page (app name + Welcome / Search / What's Next, active = sage + underline); /whats-next rebuilt with the four roadmap items and the closing line
- [x] Landing hero: removed the large "FindMyTrial" heading and the "SheBuilds Season 04" label (the name now lives in the nav bar); tagline, italic line and the green button stay
- [x] Nav typography: logo 20px bold dark (#2D2D2D); nav links dark (#2D2D2D) with the active one sage + underline; hero heading trimmed to 1.7rem so it reads as a tagline
- [x] Landing story body: replaced with Vidya's own one-paragraph version (friend's husband, hard search, plain-English summary of what the app does); pull quote unchanged
- [x] Nav type: logo 22px bold #1A1A1A (new --ink token), links 15px semibold #2D2D2D with the active one sage + underline; hero tagline heading down to 1.25rem/400 so it reads smaller than the logo
- [x] /whats-next spacing: 32px top, 16px everywhere else (heading to cards, card rows, inside cards, cards to closing line) and the button gap trimmed — page now fits one screen exactly
- [x] /whats-next type + spacing: heading 1.8rem, subheading 1rem, card titles 0.95rem/600, card body 0.85rem, closing line 1rem italic, all gaps cut ~40% to 10px; nav logo up to 24px bold, links stay 15px/600 — still fits one screen
- [x] /whats-next: removed the "Find a Trial Near You →" button — the page now ends with the closing line
- [x] /whats-next layout: content container full width at max 900px (grid stretches to fill), closing line centered with 48px above and 80px below it
- [x] /whats-next: removed the short sage rule in front of the closing line (plain text now)
- [x] /whats-next journey enlarged: 1120px column with the same left edge, 60px badges with 28px icons, titles 1.25rem/600 with 20px above, descriptions 1.05rem/1.6 in #5A544F, 28px column gap, 64px between subheading and the row, dashed line stops at the centre of the last badge, closing line 1.5rem with 56px above
- [x] /results: full-width page (32px side padding, 24px top) with everything left-aligned to the logo, 2-column card grid from 900px up (16px gap, equal row heights, Learn More pinned to the card bottom), plus the requested font sizes for the back button, heading, phase chips, sort row, card titles (3-line clamp + ellipsis), badges, location line and Learn More
- [x] Sign-in link now lands on Saved Trials (it used to return to whatever page the link was requested from, e.g. /whats-next); a trial you clicked Save on while signed out is still saved and confirmed with the "Trial saved" message
- [x] Welcome page: the SheBuilds credit strip and the disclaimer are now one white footer (strip on top, single 1px divider, 14px padding above and below each row, both left-aligned with the cards), pinned to the bottom of the viewport with no blank space below; the cards-to-footer gap is 32px of design padding
- [x] Search form validation: digits-only zip with "Enter a 5 digit US zip code.", failed zip lookup shows "That is not a valid US zip code. Please check it and try again." (no fallback location), required condition, age whole number 0–120; errors appear only on Find Trials click, clear per field on edit, #B04A3F borders/text, focus first invalid, button disabled as "Searching..." while the search runs
- [x] Landing hero: removed "Because hope should not require a medical degree." (landing only); heading-to-button gap now 20px, heading and button unchanged
- [x] Better invalid zip: instant US 3-digit prefix range check in src/lib/trials.ts (00000/86700 caught with 0 lookups; 99999 caught by the lookup) + shared message "That is not a valid US zip code. Please check it and try again." for both the range check and the lookup miss; 12345 still searches fine
- [x] Age range decided: keep 0–120 (0 covers babies; trials enforce their own minimum ages)
- [x] Results: zero-results message "No recruiting trials found for [condition] within 50 miles of [zip]..." with a Back to search button; heading shows the city/state next to the zip (zip lookup moved to api.zippopotam.us — Nominatim mislabels some US zips)
- [x] Landing story: headline now "A trial should be one search away."; paragraph replaced with Vidya's chosen 58-word version (care team was the only way they found a trial; "That's why FindMyTrial exists") — "medical terms", "diagnosis" and "doctor" dropped from it
- [x] Landing story paragraph: swapped to Vidya's final wording — "mentioned it." now closes a sentence (the dash is gone), and "Give it a condition and a place, and an age if you like" replaces the older "condition, a place, and an age" phrasing
- [x] Search page: the description line under the heading ("We search public listings on ClinicalTrials.gov…") is now dark #2D2D2D instead of muted grey, matching the heading
- [x] Search "Type of condition": real condition names drop down as you type (NLM's free list of ~2,400 names, called straight from the browser), pickable by mouse or arrow keys; unrecognised words get a gentle teal nudge with clickable names on the first Find Trials click and the search runs on the second — a lookup hiccup never blocks a search
- [x] Wider search on no results: when zero trials are found, "Try 100 miles" / "Try 250 miles around [zip]" buttons re-run the same search with a wider radius in place (search form unchanged); the empty message names the distance actually searched, and widened searches are cached separately
- [x] Anywhere in the US on no results: when zero trials are found, an "Anywhere in the US" button re-runs the search with no distance limit (heading becomes "anywhere in the US", no distances on cards, Most recent sort, nationwide empty message); widened searches are cached separately
- [x] Search form: Age and Gender labels are the same dark colour as the Zip code label (no longer light grey)
- [x] Welcome page: hero tagline + button centered; story headline now "A clinical trial should be one search away."
- [x] /whats-next type scale brought in line with the other pages: heading 2rem → 1.6rem (same as the Search page title), subheading 0.95rem, stop titles 1.25rem → 1rem/600, descriptions 1.05rem → 0.9rem/1.5, closing line 1.5rem → 1.3rem — layout, badges, connectors and spacing untouched
- [x] Published at plain-speak-trials.lovable.app
- [x] Sign-in tested on the published site: the link request returns 200 with redirect_to https://plain-speak-trials.lovable.app/saved, the "Check your email" state shows, and signed in the nav shows Saved Trials + Sign out, /saved lists trials with Learn More + Remove, the detail page shows ✓ Saved, and a pending save auto-saves (test row removed afterwards)
- [x] Sign out now leaves the page you were on and lands on the Welcome page (history replace, so Back can't return to the signed-in page); cached saved-trial data is cleared at the same time
- [x] Color unification (Vidya's spec): one green family — primary green #4F7F63 (hover #416B53) replaces both the old sage #7BA68A and teal #4A8C8C everywhere; light tint #EAF1EC for chips/badges; muted text #6B6560; solid buttons, outline buttons (1.5px border, fill on hover), badges, headings, links, What's Next icons/dashes, nav underline and the PDF headings all use it; input focus is a 2px primary green outline
- [x] Darker green text: new shared tokens --green-text #2F5A43 and --green-text-soft #3F6B52 — /whats-next heading, the active nav link and text links (View full listing, Wrong email?, the condition nudge's names) now #2F5A43, and the italic subheading #3F6B52 at weight 500; buttons, badges, numbered/icon circles, the dashed line and the 2px nav underline stay #4F7F63
- [x] Sign-in uses the standard email link (final state): the real-email test showed the free Lovable sender's email contains ONLY a link — a 6-digit code in the email requires a verified sender domain, which Vidya cannot have
- [x] Sign-in dialog: email → "Check your email for a sign-in link" state; the tab updates itself via onAuthStateChange when the link is completed, and a pending trial auto-saves
- [x] Vidya's final choice: keep email-link sign-in (two tabs accepted) and preserve the existing Resend credential unchanged; both confirmed present
- [x] Resend removed: "Email to myself" button + sendTrialQuestions server function deleted (no domain = no app emails); RESEND_API_KEY kept in secrets at Vidya's choice
- [ ] Refund request for the $25 Pro plan (mistake, she assumed it was for email): subscription fees are non-refundable except where required by law — directed to Lovable support (support@lovable.dev); cannot process from here









- [x] Faster trial summaries: remember each summary + show words as they arrive
- [x] Nearby Locations card colors/weights + sentence-case role labels (#4A4540, no #6B6560 in card)
- [x] Wordmark sprout: 0.7em, heavier stem, centered over the dotless i, nav top padding added so it clears the bar edge; sprout + favicon fill #3D9A67
- [x] Nav: Home/Roadmap labels, Sign in pill, avatar + Sign out, sticky
- [x] Home hero mini search bar (shared search logic) + step card previews
- [x] Results: phase filter chips (single sideways scrolling row, "All phases" first, counts from merged results, solid green when selected) and whole-card links with a "View details" footer row in place of the Learn More button
- [x] Trial detail: sticky "Back to results" bar under the nav, sticky bottom action bar (Download as PDF primary, Save This Trial, Copy link), bold lead phrases in eligibility lists + AI prompt update and cleared summary cache
- [x] Save flow: centered sign-in modal with heading/email/button/Cancel, "Check your email" state with envelope circle, Resend with 60s countdown and rate-limit message, return to the same trial page signed in with auto-save + "Trial saved to your account" toast (View saved, 6s), redirect URL = current page on preview and published
- [x] Saved Trials: left-aligned page with "Your saved trials" heading and "Signed in as [email]" line, results-style cards with "Saved [date]" + NCT number, Remove button with "Removed from saved" + Undo toast (6s), empty-state card with Find Trials button, signed-out sign-in box
- [x] Polish: nav sprout never clipped (at least 8px clear of the nav top edge), "How it works" preview boxes equal height (min 88px) and bottom aligned, footer credit "Built by" 500 in #6B6560 with "Vidya Patil" 700 in #2F5A43
- [x] Polish Home "How it works" preview boxes: keep equal height and bottom alignment, vertically center content (flex column, justify center) with 14px 16px padding, min height 96px if needed; card 1 keeps the two fake inputs side by side; card 2 keeps the green dot label plus two grey bars centered as one group with 10px between label and bars; card 3 becomes three rows of a 16px #EAF1EC circle with a 0.65rem/700 #2F5A43 number plus an 8px #E8E2DA rounded bar at 85%, 95%, 70% widths with 8px between rows; keep previews aria-hidden
- [x] Polish trio (re-sent 2026-10-17, already in place, re-verified in browser): sprout clears the nav top by 8.4px desktop / 8.9px mobile with the bar still 49px; the three dashed previews are equal height (96px min, 112px shown) and bottom-aligned; "Built by" 500/#6B6560 and "Vidya Patil" 700/#2F5A43
- [x] Roadmap page: shared nav confirmed (logo left; Home, Search, Roadmap active with dark-green underline; Sign in pill or avatar plus Sign out), first item retitled "Email a trial summary" with the given description, and the title area reserves two lines on screens where a title wraps so all four descriptions start at the same height
- [x] Roadmap page: added the "Find a Trial Near You →" call to action under the closing line (solid green, links to /search, 20px below the line, same left edge, space below the button)
- [x] Home credit strip: the Lovable heart now uses Lovable's own coral (#FF5A60, new --lovable token) instead of the site green, so the credit reads as Lovable's real brand; SheBuilds gold and "Built by Vidya Patil" unchanged
- [x] Demo script: rewrite DEMO_SCRIPT.md as 7-8 min warm founder-voice walkthrough, plain B/W printable docx
- [ ] Demo script: add saved-trials segment and full feature tour; regen docx
- [x] Oct 23 cleanup: Search nav link removed, results search bar, SheBuilds/Lovable branding removed, softened copy, readable disclaimer
- [x] Slim footer: row 1 links (About · Privacy · Send feedback) left + "Built by Vidya Patil" right; row 2 one combined small muted disclaimer incl. 911; remove SheBuilds line and divider from footer; move "Originally built at SheBuilds Season 04." to bottom of About page; readable contrast; mobile stacks neatly with no cut-off text.
- [x] About page (user's exact copy, nav between Home and Roadmap, "Built by Vidya Patil." + "Originally built at SheBuilds Season 04." at bottom); Privacy page (footer only, states only what the app does today, clearly marked placeholders where unsure); Send feedback = mailto vidyapatilr@gmail.com with note "For feedback about the app only. We can't answer medical or eligibility questions."; top menu Home, About, Roadmap, Sign in.
