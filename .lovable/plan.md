# Shorten the Welcome page story paragraph

The story band already says *"When a trial is the only hope, finding one should not be this hard."* The paragraph below repeats that idea twice ("only hope", "finding one was incredibly hard"), so the trim removes the overlap and keeps the part only this paragraph can carry: the real family, the unreadable listings, and what the app does.

Original is 76 words. Each variation below is 40-48 words, one paragraph, same styling.

## Variation A - shortest, two sentences (recommended)

> My best friend's husband had cancer, and every trial listing his family found was written in words they couldn't decode. FindMyTrial shows recruiting trials near you in plain English: what a study tests, who can join, and what to ask your care team.

40 words. No overlap with the headline above it. Ends on the app, so the button below follows naturally.

## Variation B - keeps the "that never left me" beat

> My best friend's husband was diagnosed with cancer, and the trial listings his family found were full of words no one at home could read. That never left me. FindMyTrial takes a condition, a place, and an age, and returns recruiting trials nearby in plain English.

48 words. Keeps her original "diagnosed" and the lingering-feeling line, but drops the "only hope" repeat.

## Variation C - origin framing, first person

> I built FindMyTrial after watching my best friend's family try to read cancer trial listings written in words they didn't have. Give it a condition, a zip, and an age - you get recruiting trials nearby, each explained plainly: what it tests, who can join, and what to ask your doctor.

46 words. Opens with why the app exists rather than the story, which reads slightly more confident and less sad.

Reply **A**, **B** or **C** (or ask for a mix) and I'll swap it in. Approving this plan applies Variation A.

## Technical details

- One edit: replace the paragraph text in the story section of `src/routes/index.tsx`. Class names, the 720px column, the italic headline, the "How it works" cards, the nav and the footer are untouched.
- Curly apostrophes kept to match the rest of the page.
- Language rules: Variation A and B use "care team" and "condition" (app-wide wording). Variation C keeps "doctor" - allowed only because this paragraph is your own story. If the chosen variation drops "diagnosed" / "medical terms" / "doctor", I'll update the note that records this paragraph's exact wording so nothing re-adds them.
