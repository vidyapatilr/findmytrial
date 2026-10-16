# Reword the Welcome page story in plainer, more human words

Your new version adds something important - they only heard about a trial from their care team - so that stays. The reword below keeps every fact you gave, fixes "there care team" to "their care team", and drops the words that make it read like a brochure ("decode", "lets you type in").

## What I'd put on the page (62 words, was 78)

> My best friend's husband was diagnosed with cancer. When a trial became their only hope, the only way they found one was through their care team - the listings online were full of words no family could make sense of. That stayed with me. So FindMyTrial takes a condition, a place, and an age, and shows you recruiting trials nearby in plain English.

## Alternative B - keeps the closing list (76 words)

> My best friend's husband was diagnosed with cancer. For a while a trial was their only hope, and they only heard about one from their care team. Everything published online was written in words a family can't read. I never got over that. FindMyTrial takes a condition, a place, and an age, and shows you recruiting trials nearby in plain English: what the study tests, who can join, and what to ask your care team.

## Alternative C - shortest and most conversational (58 words)

> When my best friend's husband was diagnosed with cancer, a trial became their only hope. They found one only because their care team mentioned it - the listings online were impossible to read. That's why FindMyTrial exists. Give it a condition, a place, and an age, and it shows you recruiting trials nearby in plain English.

Reply **A**, **B** or **C** (or ask for lines swapped between them). Approving this plan applies **A**.

## Technical details

- One paragraph swap in the story section of `src/routes/index.tsx`. The headline "A trial should be one search away.", the italic serif styling, the 720px column and everything below stay exactly as they are.
- Version A leaves out "what the study tests, who can join, and what to ask" because the three "How it works" cards under it already say that - B keeps it if you'd rather have it here.
- A and B use "condition" and "care team" to match the rest of the app instead of "diagnosis" and "doctor". Say the word and I'll put "doctor" back - this paragraph is your own story, so it's allowed there.
- The note recording this paragraph's exact wording gets updated to whichever version you choose.
