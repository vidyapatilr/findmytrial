import { describe, expect, it } from "vitest";
import { formatLastUpdated, phaseChipText, hasDisplayPhase } from "@/lib/trial-glance";

it("does not display unavailable phases on trial detail", () => {
  for (const phase of [undefined, "", "  ", "NA", "N/A"]) expect(hasDisplayPhase(phase)).toBe(false);
  expect(hasDisplayPhase("Phase 2")).toBe(true);
});

describe("phaseChipText", () => {
  it("maps each phase combination to plain text", () => {
    expect(phaseChipText("Phase 1")).toBe("Phase 1 · Testing safety in a small group");
    expect(phaseChipText("Early Phase 1")).toBe("Phase 1 · Testing safety in a small group");
    expect(phaseChipText("Phase 1 / 2")).toBe("Phase 1/2 · Testing safety and early results");
    expect(phaseChipText("Phase 2")).toBe("Phase 2 · Testing if it works and finding the right dose");
    expect(phaseChipText("Phase 2 / 3")).toBe("Phase 2/3 · Testing if it works in a larger group");
    expect(phaseChipText("Phase 3")).toBe("Phase 3 · Comparing with current treatment in a large group");
    expect(phaseChipText("Phase 4")).toBe("Phase 4 · Studying an approved treatment further");
  });

  it("hides the chip for N/A, missing and unmapped combinations", () => {
    expect(phaseChipText("N/A")).toBeUndefined();
    expect(phaseChipText(undefined)).toBeUndefined();
    expect(phaseChipText("Early Phase 1 / 2")).toBeUndefined();
  });
});

describe("formatLastUpdated", () => {
  const now = new Date("2026-10-17T12:00:00Z");

  it("formats the registry date as Month YYYY and marks recent dates fresh", () => {
    expect(formatLastUpdated("2026-10-15", now)).toEqual({ text: "October 2026", stale: false });
    expect(formatLastUpdated("2025-11-02", now)).toEqual({ text: "November 2025", stale: false });
  });

  it("marks dates older than 12 months as stale", () => {
    expect(formatLastUpdated("2025-10-01", now)).toEqual({ text: "October 2025", stale: true });
    expect(formatLastUpdated("2024-03-20", now)).toEqual({ text: "March 2024", stale: true });
  });

  it("returns undefined for missing or malformed dates", () => {
    expect(formatLastUpdated(undefined, now)).toBeUndefined();
    expect(formatLastUpdated("not-a-date", now)).toBeUndefined();
  });
});
