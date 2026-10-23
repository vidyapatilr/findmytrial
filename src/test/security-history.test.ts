import { describe, expect, it } from "vitest";
import { scanHistorySchema, firstObservedScan } from "@/lib/security-history";

const record = { scanner_name: "database", scan_ran_at: "2026-10-23T04:49:08Z", source: "Provided scan result", findings: [{ findingId: "public-summary", name: "Public summaries", level: "error" as const, reportedFirstDetectedAt: "2026-10-16T21:04:27Z" }] };
describe("security history chronology", () => {
  it("keeps reported detection separate from when the scan ran", () => {
    const parsed = scanHistorySchema.parse(record);
    expect(parsed.findings[0]?.reportedFirstDetectedAt).toBe("2026-10-16T21:04:27Z");
    expect(parsed.scan_ran_at).toBe("2026-10-23T04:49:08Z");
  });
  it("never accepts a warning display date as a detection record", () => {
    expect(scanHistorySchema.safeParse({ ...record, warningDisplayedAt: "2026-10-17T00:00:00Z" }).success).toBe(false);
  });
  it("keeps absent detection dates unknown", () => {
    expect(scanHistorySchema.parse({ ...record, findings: [{ ...record.findings[0], reportedFirstDetectedAt: null }] }).findings[0]?.reportedFirstDetectedAt).toBeNull();
  });
  it("derives earliest recorded scan, not first detection or display", () => {
    expect(firstObservedScan([record, { ...record, scan_ran_at: "2026-10-20T12:00:00Z" }], "public-summary")).toBe("2026-10-20T12:00:00Z");
  });
});