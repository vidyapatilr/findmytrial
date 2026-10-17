import { expect, it } from "vitest";
import { questionSection, replaceQuestions } from "@/lib/summary-questions";

it("replaces cached questions without changing other summary sections or disclaimer", () => {
  const prefix = "WHAT THIS STUDY IS TESTING\nA tumour study.\nWHAT THIS STUDY IS MEASURING\nSize in centimetres.\nQUESTIONS TO ASK YOUR CARE TEAM\n";
  const suffix = "\n\nThis summary is for informational purposes only and is not health advice.";
  const summary = prefix + "- How big is the tumour in centimetres?" + suffix;
  expect(questionSection(summary)?.questions).toBe("- How big is the tumour in centimetres?");
  expect(replaceQuestions(summary, "- How big is the tumor in centimeters?")).toBe(prefix + "- How big is the tumor in centimeters?" + suffix);
});

it("does not replace another section when the question heading is missing", () => {
  expect(questionSection("WHAT THIS STUDY IS TESTING\nOriginal text")).toBeUndefined();
  expect(replaceQuestions("Original text", "New text")).toBe("Original text");
});