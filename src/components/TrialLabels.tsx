import { statusLabel } from "@/lib/trial-status";

const TONES = {
  open: { dot: "bg-status-open-dot", text: "text-status-open" },
  soon: { dot: "bg-status-soon-dot", text: "text-status-soon" },
  other: { dot: "bg-status-other-dot", text: "text-status-other" },
} as const;

export function StatusLabel({ status }: { status?: string | undefined }) {
  const { label, tone } = statusLabel(status);
  return (
    <span className={`inline-flex items-center gap-[7px] font-sans text-[0.85rem] font-semibold ${TONES[tone].text}`}>
      <span aria-hidden="true" className={`h-[9px] w-[9px] shrink-0 rounded-full ${TONES[tone].dot}`} />
      {label}
    </span>
  );
}

export function PhaseLabel({ children }: { children: React.ReactNode }) {
  return <span className="phase-pill">{children}</span>;
}
