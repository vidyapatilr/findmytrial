import { describe, expect, it } from "vitest";
import { matchesTrialFilters, PHASE_OPTIONS, matchesPhase, statusCounts } from "@/lib/trial-filters";

const trials = [
  { status: "RECRUITING", phase: "Phase 1", phaseGroup: "Phase 1" },
  { status: "NOT_YET_RECRUITING", phase: "Phase 2", phaseGroup: "Phase 2" },
  { status: "RECRUITING", phase: "Phase 2 / 3", phaseGroup: "Phase 2" },
] as const;

describe("trial filters", () => {
  it("counts statuses from all merged results", () => {
    expect(statusCounts(trials)).toEqual({ All: 3, RECRUITING: 2, NOT_YET_RECRUITING: 1 });
  });
  it("shows all trials with the default filters", () => {
    expect(trials.filter((t) => matchesTrialFilters(t, "All", "All"))).toHaveLength(3);
  });
  it("combines status and phase filters", () => {
    expect(trials.filter((t) => matchesTrialFilters(t, "NOT_YET_RECRUITING", "Phase 2"))).toEqual([trials[1]]);
    expect(trials.filter((t) => matchesTrialFilters(t, "NOT_YET_RECRUITING", "Phase 1"))).toEqual([]);
  });
  it("preserves phase grouping and offers the combined phase separately", () => {
    expect(trials.filter((t) => matchesPhase(t, "Phase 2"))).toHaveLength(2);
    expect(trials.filter((t) => matchesPhase(t, "Phase 2 / 3"))).toEqual([trials[2]]);
  });
  it("offers only phases present in the merged results", () => {
    expect(PHASE_OPTIONS.filter((p) => trials.some((t) => matchesPhase(t, p.value))).map((p) => p.value)).toEqual(["Phase 1", "Phase 2", "Phase 2 / 3"]);
  });
  it("has no opening soon count when none are present", () => {
    expect(statusCounts([trials[0], trials[2]]).NOT_YET_RECRUITING).toBe(0);
  });
});
import { genderFits, type Trial } from "@/lib/trials";
describe("gender filter", () => {
  it("hides male-only trials when Female is chosen but keeps open-to-all ones", () => {
    expect(genderFits({ sex: "MALE" } as Trial, "Female")).toBe(false);
    expect(genderFits({ sex: "ALL" } as Trial, "Female")).toBe(true);
    expect(genderFits({ sex: "FEMALE" } as Trial, "Female")).toBe(true);
  });
});
