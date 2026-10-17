import { geocodeZip, isValidUSZip, isValidZip, saveSearch, searchTrials, UNREACHABLE, type SearchParams } from "@/lib/trials";
import { startResultsTiming } from "@/lib/loading-timing";

// Shared by the Search page and the Home page mini search so both check and
// run a search exactly the same way.
export type SearchFields = { cond: string; zip: string; age?: string; gender?: string };
export type FieldErrors = { cond?: string | undefined; zip?: string | undefined; age?: string | undefined; submit?: string | undefined };

export function validateSearch(f: SearchFields): FieldErrors {
  const errs: FieldErrors = {};
  if (!f.cond.trim()) errs.cond = "Enter a condition to search for.";
  const zip = f.zip.trim();
  if (!isValidZip(zip)) errs.zip = "Enter a 5 digit US zip code.";
  else if (!isValidUSZip(zip)) errs.zip = "That is not a valid US zip code. Please check it and try again.";
  const ageTrim = (f.age ?? "").trim();
  if (ageTrim && (!/^\d+$/.test(ageTrim) || Number(ageTrim) < 0 || Number(ageTrim) > 120)) {
    errs.age = "Enter an age between 0 and 120.";
  }
  return errs;
}

/** Looks up the zip, saves the search and loads trials. Returns errors, or null on success. */
export async function performSearch(f: SearchFields): Promise<FieldErrors | null> {
  startResultsTiming();
  try {
    const loc = await geocodeZip(f.zip.trim());
    if (!loc) return { zip: "That is not a valid US zip code. Please check it and try again." };
    const ageTrim = (f.age ?? "").trim();
    const params: SearchParams = {
      cond: f.cond.trim(),
      zip: f.zip.trim(),
      age: ageTrim ? Number(ageTrim) : undefined,
      gender: (f.gender ?? "Any") as SearchParams["gender"],
      place: loc.city ? { city: loc.city, state: loc.state } : undefined,
    };
    saveSearch(params);
    await searchTrials(params, loc);
    return null;
  } catch (err) {
    return { submit: err instanceof Error && err.message === UNREACHABLE ? UNREACHABLE : "Unable to load trials right now. Please try again." };
  }
}
