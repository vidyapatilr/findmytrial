# FindMyTrial: two-minute hackathon demo

**Presenter:** Vidya Patil  
**Target:** approximately 2 minutes, including clicks, after rehearsing with a loaded trial.  
**Format:** read the quoted text aloud; bracketed directions are actions, not spoken words. The rehearsal and judge notes below are not part of the timed script.

## Timed walkthrough

### Step 1 — Why I built it | 0:00–0:20

[Start on Home.]

“Hi, I'm Vidya. When my best friend's husband was diagnosed with cancer, a trial became their only hope. The listings were hard to understand. I built FindMyTrial to bridge that gap, starting with cancer but designed for any condition.”

### Step 2 — Form safeguards | 0:20–0:35

[Open Search. Submit the empty form, then type “breast cancer” and zip 32789.]

“The form requires a search term and valid five-digit US zip. Optional age accepts whole numbers from zero to 120. Errors focus the field needing attention.”

### Step 3 — NLM suggestions are optional | 0:35–0:50

[Point to the suggestions and the first, typed-text row.]

“NLM suggests condition names, but search isn't restricted to recognized NLM terms. Anyone can type a custom term. If it's absent from NLM, search still checks keywords and study titles across ClinicalTrials.gov. Suggestion failures never block submission.”

### Step 4 — Client-side matching | 0:50–1:10

[Open optional filters; enter age 45 and select Female. Click “Show Matching Trials →”. Point to status and phase controls.]

“Matching happens in the browser. Official age and sex limits hide incompatible trials. Condition matches take priority; broad keyword matches are fallback-only. Relevance ranks results, with distance breaking ties. Status and phase filters narrow them further.”

### Step 5 — AI with boundaries | 1:10–1:40

[Open the rehearsed trial. Show “In Plain English,” “What This Study Is Measuring,” and both question sections.]

“Claude Sonnet 4.6, through OpenRouter, rewrites official study fields in plain English. The prompt asks for clear explanations, honest uncertainty, and no advice about joining. These care-team and study-team questions support conversations, not decisions. Cached summaries are checked against the registry update date. AI can still make mistakes.”

### Step 6 — Takeaway and privacy | 1:40–2:00

[Click “Download PDF”. Point to the official listing link and closing disclaimer.]

“The PDF includes both question lists, locations, a disclaimer, the official link, and generation date. Search inputs stay in this browser tab, not our server. Account email and saved trials are stored separately. This guides discovery, not care, and matching never guarantees eligibility.”

## Rehearsal guide

### Before recording

1. Open https://plain-speak-trials.lovable.app in a clean tab. Keep this script in another window or print it.
2. Use example inputs, not anyone's private circumstances: “breast cancer”, 32789, age 45, Female. These are demonstration values only.
3. Run that exact search once. Choose a trial that appears with those filters, open it, wait for all summary sections, and check the questions and contacts. Do not promise a specific trial or result count; the registry changes.
4. Download its PDF once and confirm it contains both numbered question sections and the final disclaimer, official record URL, and generation date.
5. Return to Search and clear the fields for Step 2. Keep the chosen trial ready in a second tab as a backup, but show the actual card-to-detail flow when possible.
6. Record screen and microphone; showing your face is optional. Hide notifications and personal email addresses. Make a 20-second test recording and play it back to check sound and readable text.

### Practice the two-minute run

- Read only the quoted words. Aim for about 135–145 words per minute, with clicks while speaking.
- Check the clock at 0:50 (search), 1:10 (detail), and 1:40 (PDF).
- Demonstrate one validation error on camera; explain the remaining rules verbally. Testing every failure belongs in rehearsal, not the two-minute recording.
- If an uncached summary takes longer, pause the recording or honestly explain the wait. Do not describe a loading screen as a finished summary.
- If the run exceeds two minutes, shorten pauses and scrolling rather than omit the safety limitations. Timing is approximate, not a guaranteed runtime.

### Off-camera checks for judge questions

| Check | Expected behavior |
| --- | --- |
| Empty search term | Submission blocked; condition field focused. |
| Incomplete zip or 00000 | Validation error; no invented location. |
| Age -1, 121, or 45.5 | Rejected; only whole numbers 0–120 accepted. |
| Age 0 | Valid input; official trial age limits still apply. |
| Type “lung” | NLM suggestions appear; typed-text row remains available. |
| Type a custom study title or code | Can search without choosing an NLM suggestion; absence from NLM is not a validation error. |
| NLM unavailable | Free-text submission remains available; try this only if comfortable using browser network tools. |
| Female versus a male-only listing | Male-only listing hidden; all-sex listings remain eligible for this filter. |
| Leave age blank and gender Any | No age/sex restriction added by those controls. |
| Combine status and phase | Both restrictions apply together. |
| Return from a trial | Previous search, filters, and position are restored in the tab. |

## Technical, privacy, and compliance notes for follow-up questions

- **Source and search:** public ClinicalTrials.gov APIs are called from the browser. Both condition and broad-term searches run; condition-field matches are used when available, with broad matches used only when none exist. NLM autocomplete helps with names but is not a gatekeeper or eligibility check. All pages of registry results are loaded.
- **Matching is not AI:** browser code applies official minimum/maximum ages and sex restrictions. Missing limits are treated as unrestricted for that boundary. Other requirements still need confirmation with the study team. Ranking adds 100 for a title match, 50 for a condition match, and 20 for a keyword match, subtracts 30 for studies listing more than three conditions, then breaks ties by distance.
- **Model and rationale:** the configured model is `anthropic/claude-sonnet-4.6` through OpenRouter. Its role is bounded rewriting and structured question generation, not diagnosis or autonomous decisions. That task fit is the rationale to explain; no comparative model evaluation or proof of superior accuracy is claimed.
- **Grounding and freshness:** the summary service accepts a trial ID and retrieves official title, description, eligibility, and primary outcomes itself. It does not accept caller-supplied summary text. Complete summaries are cached by trial ID and registry update date; incomplete streams are not cached. The prompt asks for plain language, American English spelling, honest uncertainty, and no recommendation about joining. These are safeguards, not a guarantee against hallucinations or omissions.
- **Care-team questions:** AI generates trial-specific care-team questions. The separate study-team list contains practical questions. Neither determines whether someone should join. The PDF preserves both numbered lists and includes one final AI disclaimer and source/date information.
- **Privacy boundaries:** search terms, age, gender, zip, and search results are kept in the browser tab's session storage, not saved as search records on the app server. This does not mean no information leaves the browser: NLM receives suggestion text, ClinicalTrials.gov receives search requests, and the zip service receives the zip. The AI provider receives official study text rather than the search form. Account email and saved-trial associations are stored for signed-in saving, and a pending save may remain in browser local storage until completed. Saved choices can reveal interests, so never claim “zero sensitive data” or complete anonymity.
- **Diagnostics:** app loading measurements contain only page, stage, and duration, not search text, age, or place. This is not a claim about every hosting or third-party log.
- **Compliance wording:** describe the app as a discovery and explanation tool, not a care service or emergency tool. The persistent footer identifies ClinicalTrials.gov, states the advice limitation, and includes the 911 crisis line. Do not claim HIPAA compliance, regulatory approval, clinical validation, guaranteed accuracy, or complete security certification; none is established by this demo. Keep secrets and personal account details off screen.

## Closing checklist

- [ ] Personal reason and the plain-English gap are clear.
- [ ] Step 3 explicitly demonstrates that NLM does not restrict custom terms.
- [ ] Official age/sex filtering is distinguished from AI rewriting.
- [ ] Both question lists and the PDF are shown.
- [ ] AI limitations, human confirmation, and privacy boundaries are stated honestly.
- [ ] Final recording is approximately two minutes and microphone audio is clear.