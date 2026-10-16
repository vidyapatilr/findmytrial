import { describe, expect, it } from "vitest";
import { cleanContact, contactPhoneHref, locationContactRows, visibleLocations, studyTeamContact, pdfLocationNote } from "@/lib/trial-contacts";

describe("Trial contacts", () => {
  it("initially shows only the five nearest locations in their distance order", () => {
    expect(visibleLocations([1, 2, 3, 4, 5, 6, 7], false)).toEqual([1, 2, 3, 4, 5]);
  });
  it("shows every location when expanded", () => {
    expect(visibleLocations([1, 2, 3, 4, 5, 6, 7], true)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it("hides repeated-digit phones", () => {
    expect(cleanContact({ phone: "111-111-1111" })).toBeNull();
    expect(cleanContact({ phone: "000-000-0000" })).toBeNull();
  });
  it("hides phones with fewer than ten digits", () => {
    expect(cleanContact({ phone: "212-555-123" })).toBeNull();
    expect(cleanContact({ phone: "212-555-1234" })?.phone).toBe("212-555-1234");
  });
  it("replaces a numbered Site name when usable details remain", () => {
    expect(cleanContact({ name: "Site 0366", phone: "212-555-1234" })?.name).toBe("Site contact");
    expect(cleanContact({ name: "Site 0366" })).toBeNull();
    expect(cleanContact({ name: "Jane Smith" })?.name).toBe("Jane Smith");
  });
  it("hides emails without an at sign", () => {
    expect(cleanContact({ email: "not-an-email" })).toBeNull();
    expect(cleanContact({ email: "team@example.org" })?.email).toBe("team@example.org");
  });
  it("retains extensions in tap-to-call links", () => {
    expect(contactPhoneHref({ phone: "+1 (212) 555-1234", phoneExt: "42" })).toBe("tel:+12125551234;ext=42");
  });
  it("shows all usable site contacts instead of central contacts", () => {
    const rows = locationContactRows([{ contacts: [{ name: "Jane Smith" }, { name: "Sam Jones" }] }], [{ name: "Central team" }]);
    expect(rows[0]?.contacts.map((contact) => contact.name)).toEqual(["Jane Smith", "Sam Jones"]);
  });
  it("never repeats the study team contact under sites", () => {
    const rows = locationContactRows([{ contacts: [{ name: "Jane Smith" }] }, { contacts: [] }], [{ name: "Central team" }]);
    expect(rows[1]?.contacts).toEqual([]);
    expect(rows[1]?.noContact).toBe(false);
    expect(studyTeamContact([{ name: "Central team" }])?.name).toBe("Central team");
  });
  it("PDF note names 15 nearest of the total", () => {
    expect(pdfLocationNote(40, "NCT1")).toBe("Showing the 15 nearest of 40 locations. See the full list at clinicaltrials.gov/study/NCT1.");
  });
  it("marks sites with neither usable site nor central details as missing", () => {
    expect(locationContactRows([{ contacts: [{ name: "Site 0366", phone: "000-000-0000" }] }])[0]?.noContact).toBe(true);
  });
});
import { sentenceCase } from "@/lib/trial-contacts";
describe("sentenceCase", () => {
  it("turns API role labels into sentence case", () => {
    expect(sentenceCase("CONTACT")).toBe("Contact");
    expect(sentenceCase("PRINCIPAL_INVESTIGATOR")).toBe("Principal investigator");
  });
});
