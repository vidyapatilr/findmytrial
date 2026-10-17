import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { PhaseLabel, StatusLabel } from "@/components/TrialLabels";

// One card, used by the results list and the saved list: the whole card is the
// link to the trial, with a "View details" row pinned to the bottom so cards in
// the same row stay the same height.
export function TrialCard({
  nctId,
  title,
  phase,
  phaseHelp = false,
  status,
  badge,
  meta,
  note,
  action,
  onOpen,
  onPrefetch,
}: {
  nctId: string;
  title: string;
  phase?: string | null;
  phaseHelp?: boolean;
  status?: string | undefined;
  badge?: ReactNode;
  meta?: ReactNode;
  note?: ReactNode;
  action?: ReactNode;
  onOpen?: () => void;
  onPrefetch?: () => void;
}) {
  return (
    <li className="relative h-full">
      <Link
        to="/trial/$id"
        params={{ id: nctId }}
        onClick={onOpen}
        onMouseEnter={onPrefetch}
        onFocus={onPrefetch}
        className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-border bg-card transition-colors hover:border-primary hover:shadow-[0_8px_24px_rgba(60,50,40,0.1)] focus-visible:outline-[3px] focus-visible:outline-primary focus-visible:outline-offset-2"
      >
        <div className="flex flex-1 flex-col p-5">
          {(status || phase || badge) && (
            <div className="flex flex-wrap items-center gap-x-[10px] gap-y-2">
              {status && <StatusLabel status={status} />}
              {phase && <PhaseLabel explain={phaseHelp}>{phase}</PhaseLabel>}
              {badge}
            </div>
          )}
          <h2 className={`line-clamp-3 text-[1rem] font-semibold leading-[1.4] ${status || phase || badge ? "mt-3" : ""}`}>{title}</h2>
          <p className="mt-2 mb-4 text-[0.85rem] text-muted-deep">{meta}</p>
          {note && <p className="-mt-2 mb-4 text-[0.8rem] text-muted-foreground">{note}</p>}
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-border bg-background px-[22px] py-[13px] text-[0.9rem] font-bold text-green-text group-hover:bg-tag">
          <span>View details</span>
          <span aria-hidden="true">→</span>
        </div>
      </Link>
      {action}
    </li>
  );
}
