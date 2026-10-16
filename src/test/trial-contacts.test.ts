import { describe, expect, it } from "vitest";
import { cleanContact, contactPhoneHref, locationContactRows } from "@/lib/trial-contacts";

describe("Trial contacts", () => {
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
    expect(rows[0]?.central).toBe(false);
  });
  it("uses the first central contact exactly once at the first site needing it", () => {
    const rows = locationContactRows([{ contacts: [{ name: "Jane Smith" }] }, { contacts: [] }, { contacts: [] }], [{ name: "Central team" }, { name: "Other team" }]);
    expect(rows.map((row) => row.central)).toEqual([false, true, false]);
    expect(rows[1]?.contacts[0]?.name).toBe("Central team");
    expect(rows[2]?.contacts).toEqual([]);
    expect(rows[2]?.noContact).toBe(false);
  });
  it("marks sites with neither usable site nor central details as missing", () => {
    expect(locationContactRows([{ contacts: [{ name: "Site 0366", phone: "000-000-0000" }] }])[0]?.noContact).toBe(true);
  });
});