# Make the trial PDF easier to read

Only the "Download as PDF" file changes. The trial page itself stays the same.

## 1. New order: important parts first, locations last
1. Trial title, then phase · status · trial number
2. In Plain English
3. Who This Might Be For
4. Who Cannot Join
5. Questions to Ask Your Care Team, then the "informational purposes only" note
6. Nearby Locations (moved to the end and started on a fresh page so it doesn't split awkwardly)

## 2. Clearer locations list
- Each location gets a bold city line, then the facility name, then the contacts.
- A thin light line separates each location so the long list is easy to scan.
- The location count goes in the heading, like on the page: "Nearby Locations (12)".
- The two notes (study team contact, and "Contact details come from ClinicalTrials.gov...") stay.

## 3. Livelier colors (replacing the dull grey/beige)
- Title and section headings: dark green #2F5A43 (same as page headings in the app).
- Main text: #2D2D2D.
- Phase · status line, facility names, contact roles and notes: #4A4540 (the readable color we used in the Nearby Locations card), instead of the faded grey.
- Page footer line: #4A4540 instead of the very light grey.
- Thin green line under the title to give the page a clear top.

## Technical details
- Edit only `downloadPdf` in `src/routes/trial.$id.tsx`: reorder sections, add `doc.addPage()` before locations, bold city line, divider lines via `doc.line`, update `setTextColor` values.
- After building, generate a PDF for NCT05945329, render pages to images and check layout and colors.
