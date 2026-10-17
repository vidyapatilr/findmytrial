import { describe, expect, it } from "vitest";
import { hasNonUSResult, hasUSResult, resultsScopeMessage, WORLDWIDE_NOTE } from "@/lib/results-message";

const usTrial = { locations: [{ country: "United States", city: "Albany", state: "NY" }] };
const abroadTrial = { locations: [{ country: "Germany", city: "Heidelberg" }] };
const mixedTrial = { locations: [{ country: "Canada", city: "Toronto" }, { country: "United States", city: "Detroit", state: "MI" }] };
const noCountryTrial = { locations: [{ city: "Somewhere", country: undefined }] };

describe("Results widened-search message", () => {
  it("says the results are in the US when every result is in the US", () => {
    expect(resultsScopeMessage("us", [usTrial])).toBe(
      "No trials within 50 miles. Showing the nearest trials in the US.",
    );
  });

  it("switches to the worldwide wording when no result is in the US", () => {
    expect(resultsScopeMessage("us", [abroadTrial])).toBe(WORLDWIDE_NOTE);
    expect(resultsScopeMessage("us", [abroadTrial, mixedTrial])).toBe(
      "No trials within 50 miles. Showing the nearest trials in the US.",
    );
  });

  it("uses the worldwide wording when a radius search only reaches other countries", () => {
    expect(resultsScopeMessage(250, [abroadTrial])).toBe(WORLDWIDE_NOTE);
    expect(resultsScopeMessage(250, [mixedTrial])).toBe(
      "No trials within 50 miles. Showing the nearest trials within 250 miles.",
    );
  });

  it("keeps the old wording when locations carry no country", () => {
    expect(resultsScopeMessage("us", [noCountryTrial])).toBe(
      "No trials within 50 miles. Showing the nearest trials in the US.",
    );
    expect(resultsScopeMessage(100, [noCountryTrial])).toBe(
      "No trials within 50 miles. Showing the nearest trials within 100 miles.",
    );
  });

  it("shows nothing when the search never widened", () => {
    expect(resultsScopeMessage(undefined, [abroadTrial])).toBe("");
  });

  it("reads every location, not just the nearest one", () => {
    expect(hasUSResult([abroadTrial, usTrial])).toBe(true);
    expect(hasNonUSResult([mixedTrial])).toBe(true);
    expect(hasNonUSResult([usTrial])).toBe(false);
  });
});
