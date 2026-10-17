import { describe, expect, it } from "vitest";
import { otherConditions, rankTrials, relevanceScore } from "@/lib/result-ranking";
import type { Trial } from "@/lib/trials";

const base: Trial = {
  id: "NCT1",
  title: "A study",
  phase: "Phase 2",
  phaseRank: 2,
  phaseGroup: "Phase 2",
  distance: 10,
  locations: [],
};

describe("relevanceScore", () => {
  it("adds 100 when the term appears in the title, case-insensitive", () => {
    expect(relevanceScore({ ...base, title: "Trial for Breast Cancer" }, "breast cancer")).toBe(100);
  });
  it("adds 50 when a condition contains the term or the term contains it", () => {
    expect(relevanceScore({ ...base, conditions: ["Metastatic Breast Cancer"] }, "breast cancer")).toBe(50);
    expect(relevanceScore({ ...base, conditions: ["Breast Cancer"] }, "her2+ breast cancer")).toBe(50);
  });
  it("adds 20 when the term appears in keywords", () => {
    expect(relevanceScore({ ...base, keywords: ["Olaparib", "BRCA"] }, "olaparib")).toBe(20);
  });
  it("subtracts 30 for more than 3 conditions", () => {
    expect(relevanceScore({ ...base, conditions: ["a", "b", "c", "d"] }, "zzz")).toBe(-30);
    expect(relevanceScore({ ...base, conditions: ["a", "b", "c"] }, "zzz")).toBe(0);
  });
});

describe("rankTrials", () => {
  it("orders by score, then distance for ties", () => {
    const low = { ...base, id: "low", distance: 1 };
    const tieFar = { ...base, id: "tieFar", title: "Lung Cancer trial", distance: 50 };
    const tieNear = { ...base, id: "tieNear", title: "Lung Cancer trial", distance: 5 };
    expect(rankTrials([low, tieFar, tieNear], "lung cancer").map((t) => t.id)).toEqual(["tieNear", "tieFar", "low"]);
  });
});

describe("otherConditions", () => {
  it("lists conditions other than the searched one, max 3 then +N more", () => {
    const t = { ...base, conditions: ["Breast Cancer", "Ovarian Cancer", "Pancreatic Cancer", "Lung Cancer", "Colon Cancer"] };
    expect(otherConditions(t, "breast cancer")).toBe("Also studying: Ovarian Cancer, Pancreatic Cancer, Lung Cancer +1 more");
  });
  it("returns empty when only the searched condition is listed", () => {
    expect(otherConditions({ ...base, conditions: ["Breast Cancer"] }, "breast cancer")).toBe("");
  });
});
