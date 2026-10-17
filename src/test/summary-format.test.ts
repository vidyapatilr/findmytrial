import { describe, expect, it } from "vitest";
import { splitSummary } from "@/lib/summary.functions";

// The model now bolds the lead phrase of every eligibility item with **markers**,
// and it may also bold a section heading. Both have to survive the split.
const RAW = [
  "WHAT THIS STUDY IS TESTING",
  "This study looks at a new inhaler used once a day.",
  "**WHO THIS MIGHT BE FOR**",
  "1. **Have asthma** that is not well controlled",
  "2. **Are 18 years old or older**",
  "WHO CANNOT JOIN",
  "1. **Use a nebulizer** at home",
  "QUESTIONS TO ASK YOUR CARE TEAM",
  "1. What side effects should we watch for?",
  "This summary is for informational purposes only and is not health advice. Always speak with your care team before making any decisions.",
].join("\n");

describe("plain English summary formatting", () => {
  it("keeps the bold lead phrase markers on eligibility items", () => {
    const s = splitSummary(RAW);
    expect(s.for).toContain("**Have asthma**");
    expect(s.for).toContain("**Are 18 years old or older**");
    expect(s.cannot).toContain("**Use a nebulizer**");
  });

  it("still splits every section when a heading carries markers", () => {
    const s = splitSummary(RAW);
    expect(s.for).toContain("Have asthma");
    expect(s.cannot).toContain("Use a nebulizer");
    expect(s.questions).toContain("side effects");
    expect(s.note).toContain("informational purposes only");
  });

  it("drops markdown separator rules the model writes between sections", () => {
    const withRules = ["WHAT THIS STUDY IS TESTING", "A once daily inhaler.", "---", "WHO THIS MIGHT BE FOR", "***", "1. **Are 18** or older", "___", "WHO CANNOT JOIN", "1. **Uses oxygen**"].join("\n");
    const s = splitSummary(withRules);
    expect(s.testing).toBe("A once daily inhaler.");
    expect(s.for).toBe("1. **Are 18** or older");
    expect(s.cannot).toBe("1. **Uses oxygen**");
  });
});
