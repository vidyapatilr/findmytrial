// Condition names come from NLM's free Clinical Table Search Service — about
// 2,400 everyday condition names with lay synonyms ("heart attack", "stomach
// ache"). It answers with Access-Control-Allow-Origin: *, so the browser calls
// it directly: no key, no proxy, nothing stored on our side.
const BASE = "https://clinicaltables.nlm.nih.gov/api/conditions/v3/search";

// Words that carry no condition meaning on their own; skipped when falling back
// to per-word suggestions.
const STOP = new Set([
  "my", "the", "and", "has", "have", "got", "bad", "very", "some", "with", "for",
  "from", "this", "that", "not", "but", "all", "too", "am", "is", "of", "in",
  "on", "an", "to", "it", "was", "were", "been", "just", "really", "kind",
  "type", "sort", "like", "since", "after", "before", "due", "because", "how",
  "what", "when", "who", "why", "can", "cant", "could", "would", "should",
  "does", "did", "dont", "yes", "still", "also", "than", "then", "there",
  "here", "they", "them", "their", "you", "your", "our", "his", "her", "its",
  "about", "into", "over", "under", "more", "most", "much", "many", "few",
  "new", "old", "good", "big", "small", "one", "two", "three", "time",
]);

type Lookup = { count: number; names: string[] };

const cache = new Map<string, Lookup>();

function parseLookup(data: unknown): Lookup {
  if (!Array.isArray(data)) return { count: 0, names: [] };
  const count = typeof data[0] === "number" ? data[0] : 0;
  const rows = Array.isArray(data[3]) ? data[3] : [];
  const names: string[] = [];
  for (const row of rows) {
    const name = Array.isArray(row) ? row[0] : row;
    const clean = typeof name === "string" ? name.trim() : "";
    if (clean && !names.includes(clean)) names.push(clean);
  }
  return { count, names };
}

// Throws on any network or HTTP problem so callers can tell "unknown" apart
// from "not a condition".
async function query(terms: string, maxList: number, signal?: AbortSignal): Promise<Lookup> {
  const key = `${terms.toLowerCase()}|${maxList}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const res = await fetch(`${BASE}?terms=${encodeURIComponent(terms)}&maxList=${maxList}`, { signal: signal ?? null });
  if (!res.ok) throw new Error("Condition names are unavailable right now.");
  const parsed = parseLookup(await res.json());
  cache.set(key, parsed);
  return parsed;
}

// Possessive and plural spellings are missing from the list ("alzheimers" finds
// nothing, "alzheimer" finds one), so retry a couple of shapes before giving up.
function spellingVariants(text: string): string[] {
  const out: string[] = [];
  const noApostrophes = text.replace(/['’]/g, "");
  if (noApostrophes !== text) out.push(noApostrophes);
  const noPossessive = text.replace(/['’]s$/i, "");
  if (noPossessive !== text) out.push(noPossessive);
  if (/s$/i.test(text) && text.length > 4) out.push(text.slice(0, -1));
  return [...new Set(out)].filter((v) => v.length >= 2);
}

export type Verdict = "yes" | "no" | "unknown";

/** Are these words a recognised condition? "unknown" means we couldn't ask. */
export async function recogniseCondition(text: string, signal?: AbortSignal): Promise<Verdict> {
  const q = text.trim();
  if (q.length < 2) return "unknown";
  let answered = false;
  for (const attempt of [q, ...spellingVariants(q)]) {
    try {
      const r = await query(attempt, 3, signal);
      answered = true;
      if (r.count > 0 || r.names.length) return "yes";
    } catch {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    }
  }
  return answered ? "no" : "unknown";
}

/** Like lookupConditions, but throws when the list could not be reached. */
export async function fetchConditionNames(text: string, limit = 8, signal?: AbortSignal): Promise<string[]> {
  const q = text.trim();
  if (q.length < 2) return [];
  return (await query(q, Math.max(limit, 4), signal)).names.slice(0, limit);
}

/** Condition names to show while typing. Never throws — an empty list is fine. */
export async function lookupConditions(text: string, limit = 6, signal?: AbortSignal): Promise<string[]> {
  const q = text.trim();
  if (q.length < 2) return [];
  try {
    return (await query(q, Math.max(limit, 4), signal)).names.slice(0, limit);
  } catch {
    return [];
  }
}

/**
 * Real names to offer when the typed words aren't a condition: the full phrase
 * first, then the meaningfull words in it ("my back hurts" -> Back pain).
 */
export async function suggestConditions(text: string, limit = 3, signal?: AbortSignal): Promise<string[]> {
  const q = text.trim();
  if (q.length < 2) return [];
  try {
    const full = await query(q, limit, signal);
    if (full.names.length) return full.names.slice(0, limit);
  } catch {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    return [];
  }
  const tokens = [...new Set(
    q.toLowerCase()
      .replace(/['’]/g, "")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP.has(w) && !/^\d+$/.test(w)),
  )].slice(0, 4);
  const perToken: string[][] = [];
  for (const token of tokens) {
    try {
      perToken.push((await query(token, 3, signal)).names);
    } catch {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    }
  }
  const out: string[] = [];
  for (let i = 0; out.length < limit; i++) {
    let added = false;
    for (const list of perToken) {
      const name = list[i];
      if (name && !out.includes(name)) {
        out.push(name);
        added = true;
        if (out.length >= limit) break;
      }
    }
    if (!added) break;
  }
  return out;
}
