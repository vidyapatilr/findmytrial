// Display-only helpers for the trial detail page's at-a-glance chips.
export function hasDisplayPhase(phase: string | undefined): boolean {
  return Boolean(phase?.trim() && !/^(?:N\/?A|NOT APPLICABLE)$/i.test(phase.trim()));
}

// Plain-text phase description from the registry phase display string.
// Unmapped combinations (e.g. "Early Phase 1 / 2") and "N/A" hide the chip.
export function phaseChipText(phase: string | undefined): string | undefined {
  if (!phase) return undefined;
  if (/^Phase 1 \/ 2/.test(phase)) return "Testing safety and early results";
  if (/^Phase 2 \/ 3/.test(phase)) return "Testing if it works in a larger group";
  if (/^(Early Phase 1|Phase 1)$/.test(phase)) return "Testing safety in a small group";
  if (/^Phase 2$/.test(phase)) return "Testing if it works and finding the right dose";
  if (/^Phase 3$/.test(phase)) return "Comparing with current treatment in a large group";
  if (/^Phase 4$/.test(phase)) return "Studying an approved treatment further";
  return undefined;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// "Month YYYY" from the registry update date; stale once more than 12 months old.
export function formatLastUpdated(date: string | undefined, now = new Date()): { text: string; stale: boolean } | undefined {
  const m = date?.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (!m) return undefined;
  const month = Number(m[2]);
  if (month < 1 || month > 12) return undefined;
  const updated = new Date(Number(m[1]), month - 1, Number(m[3] ?? "1"));
  const cutoff = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  return { text: `${MONTHS[month - 1]} ${m[1]}`, stale: updated < cutoff };
}

// Title cleanup: no stray space before colons.
export function cleanTitle(title: string): string {
  return title.replace(/\s+:/g, ":");
}

// Splits a title so hyphenated codes (e.g. PF-08634404) can be kept on one line.
export function titleParts(title: string): Array<{ text: string; code: boolean }> {
  return cleanTitle(title).split(/(\S*\w-\w\S*)/g).filter(Boolean).map((text) => ({ text, code: /\w-\w/.test(text) && !/\s/.test(text) }));
}
