# FindMyTrial

## ⚠️ PLATFORM COMPLIANCE (Lovable Guidelines — apply to every prompt)
FindMyTrial must comply with Lovable's platform rules. Keep these in mind throughout the build:
**Language rules:**
- Use wellness and navigation language only
- Avoid the words: "medical", "patient", "diagnosis", "treatment"
- Say "condition" not "disease/illness/diagnosis"
- Say "person" or "user" not "patient"
- Say "health journey" or "care team" not "doctor/physician"
**What the app does (and doesn't do):**
- ✅ Guides users to publicly available clinical trial listings
- ✅ Summarizes trial information in plain English
- ✅ Suggests questions to ask a care team
- ❌ Does NOT give medical advice, interpret symptoms, or make a diagnosis
- ❌ Does NOT assess or diagnose any health condition
- ❌ Does NOT support treatment or monitoring of any condition
- ❌ Does NOT collect health records or protected health information
**Required on every screen:**
- Persistent footer: "This app does not provide medical advice. Always consult your care team. Data from ClinicalTrials.gov."
- Emergency path: "If you are in crisis or need immediate help, call 911 or go to your nearest emergency room."
**Data & privacy:**
- Do NOT collect or store health information (no condition, age, or gender stored in database)
- Only data stored: saved trial IDs + user email (for magic link auth)
- No HIPAA compliance claimed anywhere in the app

Build a web app called FindMyTrial that helps people find recruiting clinical trials near them, explained in plain English.
Tech stack: React frontend, Supabase backend for saved trials, Claude API for AI summaries (via edge function). Use OpenRouter at https://openrouter.ai/api/v1/chat/completions for AI calls.
Important — language rules throughout this app:
- Never use the words "medical", "patient", "diagnosis", or "treatment"
- Use "condition" (not disease/illness), "person" or "user" (not patient), "care team" (not doctor)
- This app guides users to publicly available trial listings only — it does not give health advice
Screen 1 — Search form:
Fields: condition (text input, label "Type of condition", placeholder "e.g. lung cancer, ALS, Parkinson's"), zip code (text input), age (number, optional), gender (dropdown: Any/Male/Female, optional), study type (radio: Drug Trial / Observational / Any, optional). One "Find Trials" button. Only condition and zip code are required — show all other fields as optional with light grey label text.
Before searching, validate the zip code: it must be exactly 5 digits (0-9). If invalid, show the error "Please enter a valid 5-digit US zip code" and do not call the geocoder.
Screen 2 — Results:
Call https://clinicaltrials.gov/api/v2/studies with query.cond (condition), filter.overallStatus=RECRUITING, and filter.geo=distance(lat,lon,50mi) (convert zip to lat/long first using https://nominatim.openstreetmap.org/search?postalcode=ZIPCODE&country=US&format=json). Show results as cards with: trial name, phase, nearest location city and state, and a "Learn More" button. Filter results client-side: if user provided age, hide trials where age is outside MinimumAge–MaximumAge range. If no MaximumAge in response, treat as no upper limit.
Add a sort control above results with three options (default: Nearest):
- Nearest location (sort by distance to user's zip)
- Phase (Phase 1 → Phase 4 → N/A)
- Most recent (sort by study start date, newest first)
Above the sort control, show a phase summary pill row: e.g. "Phase 1 (3) · Phase 2 (8) · Phase 3 (4) · Other (2)" — count results by phase and display as small muted pills. Update these counts when sort changes.
On each result card, if the user provided age AND gender and the trial matches both (age within MinimumAge–MaximumAge range AND gender matches Sex field), show a small green badge: "✓ Matches your profile". Do not show the badge if age and gender were not provided.
Retain the search field values if the user navigates back from the Trial Detail page. Do not reset the form when the user clicks Back.
Fields to request from API: NCTId,BriefTitle,OverallStatus,BriefSummary,EligibilityCriteria,MinimumAge,MaximumAge,Sex,LocationFacility,LocationCity,LocationState,LocationZip,LocationContactName,LocationContactPhone,Phase,StudyType,StartDate
Show "No trials found near you — try a broader condition name (e.g. 'cancer' instead of 'lung adenocarcinoma')" if results are empty.
Style: Clean, warm, accessible. Large readable text. Works on mobile.
Colors:
- Background: #FAF7F2 (warm beige)
- Card background: #FFFFFF
- Primary (buttons, highlights): #7BA68A (sage green)
- Accent (secondary buttons, borders): #4A8C8C (teal)
- Text: #2D2D2D
- Muted text: #8A8480
- Tag background: #EDF4EF, tag text: #4A7A5A
- Border: #E8E2DA
Fonts: DM Serif Display for the app name/logo, DM Sans for everything else (both available on Google Fonts).
No medical jargon in any UI label.
Add a persistent footer on every screen with two lines:
- "This app does not provide medical advice. Always consult your care team. Data from ClinicalTrials.gov."
- "If you are in crisis or need immediate help, call 911 or go to your nearest emergency room."
Start with Screen 1 and Screen 2 only.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4c2552ee-1311-489d-a827-59d47c465af0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
