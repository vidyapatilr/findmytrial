import { statusLabel } from "@/lib/trial-status";
import { phaseExplanation } from "@/lib/trial-filters";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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

export function PhaseLabel({ children, explain = true }: { children: React.ReactNode; explain?: boolean }) {
  const [open, setOpen] = useState(false);
  const explanation = explain && typeof children === "string" ? phaseExplanation(children) : undefined;
  if (!explanation) return <span className="phase-pill">{children}</span>;
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <Button asChild variant="outline" className="phase-pill h-auto cursor-help rounded-full border border-border bg-phase-surface px-3 py-1 text-[0.8rem] font-semibold leading-[1.4] text-muted-deep shadow-none hover:bg-phase-surface hover:text-muted-deep focus-visible:ring-2 focus-visible:ring-primary">
            <span role="button" tabIndex={0} aria-label={`${children}: explanation`} aria-expanded={open}
              onClick={(event) => { event.preventDefault(); event.stopPropagation(); setOpen((value) => !value); }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") { event.preventDefault(); event.stopPropagation(); setOpen((value) => !value); }
              }}>
              {children}
            </span>
          </Button>
        </TooltipTrigger>
        <TooltipContent className="max-w-[260px] rounded-[10px] border border-border bg-card px-3 py-2 text-[0.85rem] font-normal leading-relaxed text-muted-deep shadow-phase-tooltip">
          {explanation}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
