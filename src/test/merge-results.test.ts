import { describe, expect, it } from "vitest";
import { mergeResults, type Trial } from "@/lib/trials";

const t = (id: string, distance: number) => ({ id, distance, locations: [] }) as unknown as Trial;

describe("mergeResults", () => {
  it("shows only condition matches when any exist, nearest first, deduped", () => {
    const out = mergeResults([t("A", 30), t("B", 5), t("B", 5)], [t("C", 1)]);
    expect(out.map((x) => x.id)).toEqual(["B", "A"]);
    expect(out.some((x) => x.broadOnly)).toBe(false);
  });

  it("falls back to broad keyword matches only when no condition match exists", () => {
    const out = mergeResults([], [t("C", 9), t("D", 2)]);
    expect(out.map((x) => x.id)).toEqual(["D", "C"]);
    expect(out.every((x) => x.broadOnly)).toBe(true);
  });
});
