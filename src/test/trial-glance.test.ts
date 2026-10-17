import { describe, expect, it } from "vitest";
import { formatLastUpdated, phaseChipText, hasDisplayPhase } from "@/lib/trial-glance";

it("does not display unavailable phases on trial detail", () => {
  for (const phase of [undefined, "", "  ", "NA", "N/A"]) expect(hasDisplayPhase(phase)).toBe(false);
  expect(hasDisplayPhase("Phase 2")).toBe(true);
});

describe("titleParts", () => {
  it("trims space before colons and marks hyphenated codes", async () => {
    const { titleParts, cleanTitle } = await import("@/lib/trial-glance");
    expect(cleanTitle("A Study of PF-08634404 : Phase 3")).toBe("A Study of PF-08634404: Phase 3");
    expect(titleParts("A Study of PF-08634404 : X").filter((p) => p.code).map((p) => p.text)).toEqual(["PF-08634404:"]);
  });
});

describe("phaseChipText", () => {
  it("maps each phase combination to plain text", () => {
    expect(phaseChipText("Phase 1")).toBe("Testing safety in a small group");
    expect(phaseChipText("Early Phase 1")).toBe("Testing safety in a small group");
    expect(phaseChipText("Phase 1 / 2")).toBe("Testing safety and early results");
    expect(phaseChipText("Phase 2")).toBe("Testing if it works and finding the right dose");
    expect(phaseChipText("Phase 2 / 3")).toBe("Testing if it works in a larger group");
    expect(phaseChipText("Phase 3")).toBe("Comparing with current treatment in a large group");
    expect(phaseChipText("Phase 4")).toBe("Studying an approved treatment further");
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
