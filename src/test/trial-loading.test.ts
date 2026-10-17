import { afterEach, describe, expect, it, vi } from "vitest";
import { REGISTRY_FIELDS, RESULTS_REQUEST_PAGE_SIZE } from "@/lib/registry-fields";
import { summaryMatchesUpdate } from "@/lib/summary-cache";
import { fetchTrial, searchTrials } from "@/lib/trials";

afterEach(() => vi.unstubAllGlobals());

describe("Summary update-date cache", () => {
  it("reuses a summary only for the same registry update date", () => {
    expect(summaryMatchesUpdate({ summary: "WHAT THIS STUDY IS MEASURING complete", study_last_update_date: "2026-10-17" }, "2026-10-17")).toBe(true);
  });
  it("regenerates after the registry update date changes", () => {
    expect(summaryMatchesUpdate({ summary: "complete", study_last_update_date: "2026-10-16" }, "2026-10-17")).toBe(false);
  });
  it("never treats an unversioned old summary as current", () => {
    expect(summaryMatchesUpdate({ summary: "old" }, "2026-10-17")).toBe(false);
    expect(summaryMatchesUpdate({ summary: "old" }, undefined)).toBe(false);
  });
});

describe("Registry loading", () => {
  it("projects required registry data without results, documents or outcomes", () => {
    const fields = REGISTRY_FIELDS.split(",");
    expect(fields).toEqual(expect.arrayContaining(["NCTId", "BriefTitle", "OverallStatus", "Phase", "Condition", "BriefSummary", "EligibilityCriteria", "LocationFacility", "LocationCity", "LocationState", "LocationCountry", "LocationZip", "LocationGeoPoint", "LocationStatus", "LocationContact", "CentralContact", "OverallOfficial", "LastUpdatePostDate"]));
    expect(fields.some((field) => /result|document|outcome/i.test(field))).toBe(false);
  });
  it("deduplicates prefetch and detail requests and retains update/location data", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ protocolSection: {
      identificationModule: { nctId: "NCT00000011", briefTitle: "Example" },
      statusModule: { lastUpdatePostDateStruct: { date: "2026-10-17" } },
      contactsLocationsModule: { locations: [{ facility: "Example site", city: "Orlando", country: "United States", zip: "32789", geoPoint: { lat: 28, lon: -81 }, status: "RECRUITING", contacts: [] }] },
    } })));
    vi.stubGlobal("fetch", fetchMock);
    const first = fetchTrial("NCT00000011");
    const second = fetchTrial("NCT00000011");
    expect(first).toBe(second);
    const trial = await first;
    expect(fetchMock.mock.calls.filter(([url]) => String(url).startsWith("https://clinicaltrials.gov/"))).toHaveLength(1);
    expect(new URL(fetchMock.mock.calls[0]?.[0]).searchParams.get("fields")).toBe(REGISTRY_FIELDS);
    expect(trial.lastUpdateDate).toBe("2026-10-17");
    expect(trial.locations[0]?.zip).toBe("32789");
    expect(trial.locations[0]?.status).toBe("RECRUITING");
  });
  it("uses the already validated zip lookup and still fetches all result pages", async () => {
    const study = (id: string) => ({ protocolSection: { identificationModule: { nctId: id }, contactsLocationsModule: { locations: [] } } });
    const urls: URL[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      const parsed = new URL(url); urls.push(parsed);
      const term = parsed.searchParams.has("query.term");
      const next = parsed.searchParams.has("pageToken");
      return new Response(JSON.stringify({ studies: [study(term ? "NCT00000022" : next ? "NCT00000023" : "NCT00000021")], ...(!term && !next ? { nextPageToken: "next" } : {}) }));
    }));
    const trials = await searchTrials({ cond: "example", zip: "32789" }, { lat: 28, lon: -81 });
    expect(trials.map((t) => t.id)).toEqual(["NCT00000021", "NCT00000023"]);
    expect(urls).toHaveLength(3);
    expect(urls.every((url) => url.hostname === "clinicaltrials.gov" && url.searchParams.get("fields") === REGISTRY_FIELDS && url.searchParams.get("pageSize") === String(RESULTS_REQUEST_PAGE_SIZE))).toBe(true);
  });
});
describe("Summary outcome section", () => {
  it("regenerates cached summaries written before the measuring section existed", () => {
    expect(summaryMatchesUpdate({ summary: "old summary", study_last_update_date: "2026-01-01" }, "2026-01-01")).toBe(false);
  });
});
