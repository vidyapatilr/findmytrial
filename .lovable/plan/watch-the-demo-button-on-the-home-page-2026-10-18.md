# "Watch the demo" button on the home page

## Your two questions
- **Linking a Loom video:** In Loom, click **Share** and then **Copy link**, and paste that link here in chat. Loom plays the video, so nothing has to be uploaded and a 10-minute video is fine.
- **Should the video explain all the guardrails and built-in features?** Yes. Judges will follow your home page link, so this video is your chance to show everything you thought about: privacy, the age and gender filters, the AI's limits and the questions. Your 7–8 minute script already covers all of it, so record that one. A line under the video will read "Full walkthrough: how FindMyTrial works and the guardrails behind it (about 8 min)" so families know how long it is before they press play.

## What gets built
- A small outline button, "▶ Watch the demo", under the search bar next to the help line "Not sure of the exact name? Type what you know."
- Tapping it opens a pop-up with your Loom video and a close (X) button. Pressing Escape or clicking outside the video also closes it.
- Nothing plays until someone taps the button, and the page stays as minimal as it is now: no pictures and no video sitting on the page.
- The button only appears once a Loom link has been added.

## What I need from you
Your Loom share link, which looks like `https://www.loom.com/share/...`.

## Technical details
- Turn the share link into `https://www.loom.com/embed/<id>` and show it in an iframe inside the existing Dialog component (16:9, max width 960px).
- Keep the link as one constant in `src/routes/index.tsx`.
- Use the outline button style (white background, 1.5px #4F7F63 border, #2F5A43 text).
- Nothing else on the page changes.
