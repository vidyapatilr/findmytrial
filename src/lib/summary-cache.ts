import { SUMMARY_REQUIRED_SECTION } from "./summary-prompt";

export function summaryMatchesUpdate(
  cached: { summary?: string | null; study_last_update_date?: string | null } | null | undefined,
  lastUpdateDate: string | undefined,
): boolean {
  return Boolean(lastUpdateDate && cached?.summary && cached.study_last_update_date === lastUpdateDate && cached.summary.toUpperCase().includes(SUMMARY_REQUIRED_SECTION));
}