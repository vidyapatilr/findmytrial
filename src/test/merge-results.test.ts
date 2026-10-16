import { describe, expect, it } from "vitest";
import { mergeResults, type Trial } from "@/lib/trials";

const t = (id: string, distance: number) => ({ id, distance, locations: [] }) as unknown as Trial;

describe("mergeResults", () => {
  it("puts condition matches first, removes duplicates, flags broad-only", () => {
    const out = mergeResults([t("A", 30), t("B", 5)], [t("B", 5), t("C", 1)]);
    expect(out.map((x) => x.id)).toEqual(["B", "A", "C"]);
    expect(out.map((x) => !!x.broadOnly)).toEqual([false, false, true]);
  });
});
