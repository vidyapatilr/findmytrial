export type StatusTone = "open" | "soon" | "other";
/** Plain status label shared by pages and the PDF. */
export function statusLabel(status?: string | undefined): { label: string; tone: StatusTone } {
  if (!status || status === "RECRUITING") return { label: "Accepting participants", tone: "open" };
  if (status === "NOT_YET_RECRUITING") return { label: "Opening soon", tone: "soon" };
  const t = status.replace(/_/g, " ").toLowerCase();
  return { label: t.charAt(0).toUpperCase() + t.slice(1), tone: "other" };
}
