export function summaryMatchesUpdate(
  cached: { summary?: string | null; study_last_update_date?: string | null } | null | undefined,
  lastUpdateDate: string | undefined,
): boolean {
  return Boolean(lastUpdateDate && cached?.summary && cached.study_last_update_date === lastUpdateDate);
}