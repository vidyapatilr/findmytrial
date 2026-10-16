import type { TrialContact } from "@/lib/trial-contacts";

export type SearchParams = {
  cond: string;
  zip: string;
  age?: number | undefined;
  gender?: "Any" | "Male" | "Female" | undefined;
  place?: { city?: string | undefined; state?: string | undefined } | undefined;
  // Search radius in miles around the zip code; 50 unless widened from the
  // no-results screen. nationwide = no distance limit at all.
  miles?: number | undefined;
  nationwide?: boolean | undefined;
};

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
};

export type TrialLocation = {
  facility?: string | undefined;
  city?: string | undefined;
  state?: string | undefined;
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

export async function searchTrials(p: SearchParams): Promise<Trial[]> {
  // A nationwide search has no origin point: no geo filter, no distances.
  let lat: number | undefined;
  let lon: number | undefined;
  if (!p.nationwide) {
    const loc = await geocodeZip(p.zip);
    if (!loc) throw new Error("We couldn't find that zip code. Please check it and try again.");
    lat = loc.lat;
    lon = loc.lon;
  }
  const q = new URLSearchParams({
    "query.cond": p.cond,
    "filter.overallStatus": "RECRUITING",
    fields: FIELDS,
    pageSize: "100",
  });
  if (!p.nationwide) q.set("filter.geo", `distance(${lat},${lon},${p.miles ?? 50}mi)`);
  const res = await fetch(`https://clinicaltrials.gov/api/v2/studies?${q}`);
  if (!res.ok) throw new Error("Trial listings are unavailable right now. Please try again.");
  const data = await res.json();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const list = (data.studies ?? []).map((s: any) => mapStudy(s, lat, lon));
  saveResults(p, list);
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
      locations.push({ facility: l.facility, city: l.city, state: l.state, contactName: c.name, contactPhone: c.phone, contacts: l.contacts ?? [], distance: d });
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
  const res = await fetch(`https://clinicaltrials.gov/api/v2/studies/${encodeURIComponent(id)}?fields=${FIELDS}`);
  if (!res.ok) throw new Error("We couldn't load this trial. Please try again.");
  return mapStudy(await res.json());
}

const RKEY = "fmt-results";
function saveResults(p: SearchParams, trials: Trial[]) {
  try { sessionStorage.setItem(RKEY, JSON.stringify({ key: JSON.stringify(p), trials })); } catch { /* quota */ }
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
