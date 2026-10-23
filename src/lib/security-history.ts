import { z } from "zod";

const timestamp = z.string().datetime({ offset: true });
export const scanHistorySchema = z.object({
  scanner_name: z.string().trim().min(1).max(100),
  scan_ran_at: timestamp,
  source: z.string().trim().min(1).max(500),
  findings: z.array(z.object({
    findingId: z.string().min(1).max(200),
    name: z.string().min(1).max(300),
    level: z.enum(["error", "warn", "info"]),
    reportedFirstDetectedAt: timestamp.nullable(),
  }).strict()).max(100),
}).strict();

export type ScanHistoryInput = z.infer<typeof scanHistorySchema>;

export function firstObservedScan(scans: ScanHistoryInput[], findingId: string) {
  return scans.filter(scan => scan.findings.some(f => f.findingId === findingId))
    .map(scan => scan.scan_ran_at).sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? null;
}