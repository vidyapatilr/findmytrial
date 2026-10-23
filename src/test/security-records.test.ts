import { describe, expect, it } from "vitest";
import { hasOwnerAccess, securityEvidenceRules, securityRecordsSchema } from "@/lib/security-records";

describe("owner-only security explanation rules", () => {
  it("grants access only for a confirmed owner result", () => {
    expect(hasOwnerAccess(true)).toBe(true);
    for (const role of [false, null, undefined, "owner", { owner: true }]) expect(hasOwnerAccess(role)).toBe(false);
  });
  it("rejects client-injected ownership", () => {
    expect(securityRecordsSchema.safeParse({ findings: "warning", publicationDates: "2026-10-17", owner: true }).success).toBe(false);
  });
  it("accepts findings and publication dates as separate records", () => {
    expect(securityRecordsSchema.parse({ findings: "Created October 16; scan October 23", publicationDates: "Published October 17" })).toEqual({ findings: "Created October 16; scan October 23", publicationDates: "Published October 17" });
  });
  it("does not equate a recorded date with historical warning visibility", () => {
    const rules = securityEvidenceRules();
    expect(rules.createdAtEstablishes).toContain("not when a setting changed or a warning was displayed");
    expect(rules.publicationDateEstablishes).toContain("not that a security scan completed or passed");
  });
});