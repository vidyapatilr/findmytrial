import type { TrialContact } from "@/lib/trial-contacts";
import { logLoadingTiming } from "@/lib/loading-timing";

export type SearchParams = {
  cond: string;
  zip: string;
  age?: number | undefined;
  gender?: "Any" | "Male" | "Female" | undefined;
  place?: { city?: string | undefined; state?: string | undefined } | undefined;
  miles?: number | undefined;
  nationwide?: boolean | undefined;
};

/** Result-side info: set when no trials were within 50 miles and the search widened. */
export type Widened = number | "us" | undefined;

export type Trial = {
  id: string;
  title: string;
  phase: string;
  phaseRank: number;
  phaseGroup: string;
  city?: string | undefined;
  state?: string | undefined;
  distance: number;
  startDate?: string | undefined;
  minAge?: number | undefined;
  maxAge?: number | undefined;
  sex?: string | undefined;
  status?: string | undefined;
  summary?: string | undefined;
  eligibility?: string | undefined;
  locations: TrialLocation[];
  centralContacts?: TrialContact[];
  /** Matched only the broad keyword search, not the condition search. */
  broadOnly?: boolean | undefined;
};

export type TrialLocation = {
  facility?: string | undefined;
  city?: string | undefined;
  state?: string | undefined;
  country?: string | undefined;
  contactName?: string | undefined;
  contactPhone?: string | undefined;
  contacts?: TrialContact[];
  distance: number;
};

const FIELDS =
  "NCTId,BriefTitle,OverallStatus,BriefSummary,EligibilityCriteria,MinimumAge,MaximumAge,Sex,ContactsLocationsModule,Phase,StudyType,StartDate";

export function isValidZip(zip: string) {
  return /^[0-9]{5}$/.test(zip);
}

// Real US 3-digit ZIP prefix ranges (USPS area numbering). Pure client-side
// check so obviously invalid zips (00000, 99999, unassigned ranges) fail
// instantly without a network lookup; the zip lookup stays the final authority.
const ZIP_PREFIX_RANGES: Array<[number, number]> = [
  [5, 9], [10, 27], [28, 29], [30, 38], [39, 49], [50, 59], [60, 69], [70, 89],
  [100, 149], [150, 196], [197, 199], [200, 205], [206, 219], [220, 246],
  [247, 268], [270, 289], [290, 299], [300, 319], [320, 349], [350, 369],
  [370, 385], [386, 397], [400, 427], [430, 459], [460, 479], [480, 499],
  [500, 528], [530, 549], [550, 567], [570, 577], [580, 588], [590, 599],
  [600, 629], [630, 658], [660, 679], [680, 693], [700, 708], [710, 728],
  [729, 731], [733, 733], [734, 799], [800, 816], [820, 831], [832, 838],
  [840, 847], [850, 865], [870, 884], [885, 885], [889, 898], [900, 961],
  [967, 968], [970, 979], [980, 994], [995, 999],
];

export function isValidUSZip(zip: string) {
  if (!isValidZip(zip)) return false;
  const prefix = Number(zip.slice(0, 3));
  return ZIP_PREFIX_RANGES.some(([from, to]) => prefix >= from && prefix <= to);
}

function parseAge(s?: string): number | undefined {
  if (!s) return undefined;
  const m = s.match(/(\d+(?:\.\d+)?)\s*(year|month|week|day)/i);
  if (!m) return undefined;
  const n = parseFloat(m[1] ?? "0");
  const u = (m[2] ?? "year").toLowerCase();
  return u === "year" ? n : u === "month" ? n / 12 : u === "week" ? n / 52 : n / 365;
}

function haversine(a: number, b: number, c: number, d: number) {
  const r = (x: number) => (x * Math.PI) / 180;
  const dLat = r(c - a), dLon = r(d - b);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

const PHASE_LABEL: Record<string, [string, number]> = {
  EARLY_PHASE1: ["Early Phase 1", 0],
  PHASE1: ["Phase 1", 1],
  PHASE2: ["Phase 2", 2],
  PHASE3: ["Phase 3", 3],
  PHASE4: ["Phase 4", 4],
};

export type GeoPlace = { lat: number; lon: number; city?: string | undefined; state?: string | undefined };

// Zippopotam gives accurate US zip centroids and city/state; Nominatim's US
// postal boundaries are mislabeled for some codes (e.g. 12345 → "Town of Berlin").
export async function geocodeZip(zip: string): Promise<GeoPlace | null> {
  const res = await fetch(`https://api.zippopotam.us/us/${zip}`);
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error("Could not look up that zip code. Please try again.");
  }
  const data = await res.json();
  const place = data.places?.[0];
  if (!place) return null;
  return {
    lat: parseFloat(place.latitude),
    lon: parseFloat(place.longitude),
    city: place["place name"] || undefined,
    state: place["state abbreviation"] || undefined,
  };
}

export const UNREACHABLE = "We could not reach ClinicalTrials.gov. Please try again in a moment.";
const STATUSES = "RECRUITING|NOT_YET_RECRUITING";

// Follows nextPageToken until every page is loaded.
async function fetchAll(key: "query.cond" | "query.term", text: string, geo?: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const out: any[] = [];
  let token: string | undefined;
  for (let i = 0; i < 50; i++) {
    const q = new URLSearchParams({ [key]: text, "filter.overallStatus": STATUSES, fields: FIELDS, pageSize: "100" });
    if (geo) q.set("filter.geo", geo);
    if (token) q.set("pageToken", token);
    const started = performance.now();
    const res = await fetch(`https://clinicaltrials.gov/api/v2/studies?${q}`);
    if (!res.ok) throw new Error(UNREACHABLE);
    const data = await res.json();
    logLoadingTiming("results", "registry-request", started, { query: key, page: i + 1 });
    out.push(...(data.studies ?? []));
    token = data.nextPageToken;
    if (!token) break;
  }
  return out;
}

/** Condition matches first, then broad-only matches; each group by distance. Deduped by NCT ID. */
export function mergeResults(condList: Trial[], termList: Trial[]): Trial[] {
  const seen = new Set<string>();
  const a = [...condList].sort((x, y) => x.distance - y.distance).filter((t) => !seen.has(t.id) && seen.add(t.id));
  const b = [...termList]
    .sort((x, y) => x.distance - y.distance)
    .filter((t) => !seen.has(t.id) && seen.add(t.id))
    .map((t) => ({ ...t, broadOnly: true }));
  return [...a, ...b];
}

async function searchOnce(cond: string, lat?: number, lon?: number, miles?: number): Promise<Trial[]> {
  const geo = miles !== undefined && lat !== undefined ? `distance(${lat},${lon},${miles}mi)` : undefined;
  const [c, t] = await Promise.allSettled([fetchAll("query.cond", cond, geo), fetchAll("query.term", cond, geo)]);
  if (c.status === "rejected" && t.status === "rejected") throw new Error(UNREACHABLE);
  const map = (r: PromiseSettledResult<unknown[]>) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    r.status === "fulfilled" ? (r.value as any[]).map((s) => mapStudy(s, lat, lon)) : [];
  return mergeResults(map(c), map(t));
}

/** Searches 50 mi, then widens to 100, 250, then the whole US. Sets p.widened when it had to widen. */
export async function searchTrials(p: SearchParams): Promise<Trial[]> {
  const started = performance.now();
  const loc = await geocodeZip(p.zip);
  if (!loc) throw new Error("We couldn't find that zip code. Please check it and try again.");
  const steps: Array<number | undefined> = [50, 100, 250, undefined];
  let list: Trial[] = [];
  let widened: Widened;
  for (const miles of steps) {
    list = await searchOnce(p.cond, loc.lat, loc.lon, miles);
    if (list.length) {
      widened = miles === 50 ? undefined : miles ?? "us";
      break;
    }
  }
  saveResults(p, list, widened);
  logLoadingTiming("results", "search-total", started);
  console.info("[FindMyTrial timing]", JSON.stringify({ page: "results", step: "ai-summary", ms: 0, reason: "not-used-on-results" }));
  return list;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapStudy(s: any, lat?: number, lon?: number): Trial {
  {
    const ps = s.protocolSection ?? {};
    const elig = ps.eligibilityModule ?? {};
    const phases: string[] = ps.designModule?.phases ?? [];
    const known = phases.map((x) => PHASE_LABEL[x]).filter((x): x is [string, number] => x !== undefined);
    const phase = known.length ? known.map((x) => x[0]).join(" / ") : "N/A";
    const rank = known.length ? Math.min(...known.map((x) => x[1])) : 99;
    const group = known.length ? `Phase ${Math.max(1, rank)}` : "Other";
    let best: { city?: string | undefined; state?: string | undefined; distance: number } = { distance: Infinity };
    const locations: TrialLocation[] = [];
    for (const l of ps.contactsLocationsModule?.locations ?? []) {
      const g = l.geoPoint;
      const d = g && lat !== undefined && lon !== undefined ? haversine(lat, lon, g.lat, g.lon) : Infinity;
      const c = (l.contacts ?? [])[0] ?? {};
      locations.push({ facility: l.facility, city: l.city, state: l.state, country: l.country, contactName: c.name, contactPhone: c.phone, contacts: l.contacts ?? [], distance: d });
      if (d < best.distance || best.city === undefined) best = { city: l.city, state: l.state, distance: d };
    }
    return {
      id: ps.identificationModule?.nctId,
      title: ps.identificationModule?.briefTitle ?? "Untitled study",
      phase: phase.replace(" / Phase ", " / "),
      phaseRank: rank,
      phaseGroup: group,
      city: best.city,
      state: best.state,
      distance: best.distance,
      startDate: ps.statusModule?.startDateStruct?.date,
      minAge: parseAge(elig.minimumAge),
      maxAge: parseAge(elig.maximumAge),
      sex: elig.sex,
      status: ps.statusModule?.overallStatus,
      summary: ps.descriptionModule?.briefSummary,
      eligibility: elig.eligibilityCriteria,
      locations: locations.sort((a, b) => a.distance - b.distance),
      centralContacts: ps.contactsLocationsModule?.centralContacts ?? [],
    };
  }
}

export async function fetchTrial(id: string): Promise<Trial> {
  const started = performance.now();
  const res = await fetch(`https://clinicaltrials.gov/api/v2/studies/${encodeURIComponent(id)}?fields=${FIELDS}`);
  if (!res.ok) throw new Error("We couldn't load this trial. Please try again.");
  const trial = mapStudy(await res.json());
  logLoadingTiming("trial", "registry-request", started);
  return trial;
}

const RKEY = "fmt-results";
function saveResults(p: SearchParams, trials: Trial[], widened?: Widened) {
  try { sessionStorage.setItem(RKEY, JSON.stringify({ key: JSON.stringify(p), trials, widened })); } catch { /* quota */ }
}
export function loadWidened(): Widened {
  try { return JSON.parse(sessionStorage.getItem(RKEY) ?? "null")?.widened; } catch { return undefined; }
}
export function loadResults(p: SearchParams): Trial[] | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(RKEY) ?? "null");
    return r && r.key === JSON.stringify(p) ? r.trials : null;
  } catch { return null; }
}
export function findCachedTrial(id: string): Trial | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(RKEY) ?? "null");
    return r?.trials?.find((t: Trial) => t.id === id) ?? null;
  } catch { return null; }
}

export function ageFits(t: Trial, age: number) {
  return (t.minAge === undefined || age >= t.minAge) && (t.maxAge === undefined || age <= t.maxAge);
}

export function genderFits(t: Trial, g: string) {
  return !t.sex || t.sex === "ALL" || t.sex.toLowerCase() === g.toLowerCase();
}

const KEY = "fmt-search";
export function saveSearch(p: SearchParams) {
  sessionStorage.setItem(KEY, JSON.stringify(p));
}
export function loadSearch(): SearchParams | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}
