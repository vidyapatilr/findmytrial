import { z } from "zod";

export const securityRecordsSchema = z.object({
  findings: z.string().trim().min(1).max(24000),
  publicationDates: z.string().trim().min(1).max(4000),
}).strict();

export function hasOwnerAccess(role: unknown): boolean {
  return role === true;
}

export function securityEvidenceRules() {
  return {
    createdAtEstablishes: "The record's reported creation time, not when a setting changed or a warning was displayed.",
    scanTimeEstablishes: "When that scan ran, not the state of an earlier publication screen.",
    publicationDateEstablishes: "A supplied publication date, not that a security scan completed or passed.",
    missingWarningEstablishes: "The owner's reported observation, not proof that the underlying issue did not exist.",
  };
}