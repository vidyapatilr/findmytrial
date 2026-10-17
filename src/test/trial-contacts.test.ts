import { describe, expect, it } from "vitest";
import { displayContact, contactPhoneHref, locationContactRows, visibleLocations, studyTeamContact, pdfLocationNote } from "@/lib/trial-contacts";

describe("Trial contacts", () => {
  it("initially shows only the three nearest locations in their distance order", () => {
    expect(visibleLocations([1, 2, 3, 4, 5, 6, 7], false)).toEqual([1, 2, 3, 4, 5]);
  });
  it("shows every location when expanded", () => {
    expect(visibleLocations([1, 2, 3, 4, 5, 6, 7], true)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it("hides repeated-digit phones", () => {
    expect(displayContact({ phone: "111-111-1111" })).toBeNull();
    expect(displayContact({ phone: "000-000-0000" })).toBeNull();
  });
  it("hides phones with fewer than ten digits", () => {
    expect(displayContact({ phone: "212-555-123" })).toBeNull();
    expect(displayContact({ phone: "212-555-1234" })?.phone).toBe("212-555-1234");
  });
  it("drops a numbered Site name and never invents Site contact", () => {
    const c = displayContact({ name: "Site 0366", phone: "212-555-1234" });
    expect(c?.name).toBeUndefined();
    expect(c?.phone).toBe("212-555-1234");
    expect(displayContact({ name: "Site 0366" })).toBeNull();
    expect(displayContact({ name: "Jane Smith" })?.name).toBe("Jane Smith");
  });
  it("never shows the word Contact as a role", () => {
    expect(displayContact({ name: "Jane Smith", role: "CONTACT" })?.role).toBeUndefined();
    expect(displayContact({ name: "Jane Smith", role: "PRINCIPAL_INVESTIGATOR" })?.role).toBe("Principal investigator");
  });
  it("shows a sentence-like name as a plain note, not a name", () => {
    const c = displayContact({ name: "Trial questions or participation questions: 1-877-285-4559", phone: "1-877-285-4559" });
    expect(c?.name).toBeUndefined();
    expect(c?.note).toBe("Trial questions or participation questions: 1-877-285-4559");
    expect(c?.phone).toBeUndefined();
  });
  it("keeps a real call center name as a name", () => {
    expect(displayContact({ name: "Pfizer CT.gov Call Center" })?.name).toBe("Pfizer CT.gov Call Center");
  });
  it("hides emails without an at sign", () => {
    expect(displayContact({ email: "not-an-email" })).toBeNull();
    expect(displayContact({ email: "team@example.org" })?.email).toBe("team@example.org");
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
    expect(rows[1]?.noContact).toBe(true);
    expect(studyTeamContact([{ name: "Central team" }])?.name).toBe("Central team");
  });
  it("PDF note names 5 nearest of the total", () => {
    expect(pdfLocationNote(40, "NCT1")).toBe("Showing the 5 nearest of 40 locations. See the full list at clinicaltrials.gov/study/NCT1.");
  });
  it("hides unnamed and degree-only site contacts even with usable contact details", () => {
    const contacts = ["", "MD", "M.D.", "MD, PhD", "Ph.D."].map((name) => ({ name, phone: "212-555-1234", email: "site@example.org" }));
    const rows = locationContactRows([{ contacts }], [{ name: "Central team" }]);
    expect(rows[0]?.contacts).toEqual([]);
    expect(rows[0]?.noContact).toBe(true);
    expect(locationContactRows([{ contacts: [{ name: "Jane Smith, MD", phone: "212-555-1234" }] }])[0]?.contacts[0]?.name).toBe("Jane Smith, MD");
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
