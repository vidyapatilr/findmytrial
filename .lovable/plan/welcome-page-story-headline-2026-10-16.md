# Welcome page story headline

Replace the headline above your story with the line you chose.

## What changes

- The story band on the welcome page now opens with: **"When a trial is the only hope, finding one should not be this hard."**
- The old line "One family. One diagnosis. The same impossible search." is gone.
- Everything else stays exactly as it is: the same italic serif styling and size, your story paragraph below it (untouched, your own wording), the hero, the three "How it works" cards, the nav and the footer. No other page changes.

## Things to know

- The new line is longer than the old one, so in the story band it will likely break onto two lines instead of one. I'll check it at full width and on a phone (375px) so it still looks balanced, and tell you if it needs a small size or width tweak.
- Your paragraph just below says "a clinical trial was their only hope". The headline echoing "only hope" reads as deliberate, and since that paragraph is your own wording I am leaving it alone.

## Technical details

- One text swap in `src/routes/index.tsx`, line 41, inside the story `<blockquote>` — its classes (`font-display text-[1.5rem] italic leading-snug text-foreground text-balance`) are unchanged.
- The line appears only there — no other file, PDF, email or page carries it.
- After the swap I'll re-check the build log and screenshot the story band to confirm it renders as expected.
- I'll also record the approved headline in project memory so it is not softened or swapped back later.
