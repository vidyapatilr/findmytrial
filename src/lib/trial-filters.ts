import type { Trial } from "@/lib/trials";

export type TrialStatusFilter = "All" | "RECRUITING" | "NOT_YET_RECRUITING";

export const PHASE_OPTIONS = [
  { value: "Phase 1", label: "Phase 1 (early safety)" },
  { value: "Phase 2", label: "Phase 2 (does it work)" },
  { value: "Phase 3", label: "Phase 3 (compared to standard care)" },
  { value: "Phase 2 / 3", label: "Phase 2 / 3 (combined)" },
];

export function matchesPhase(trial: Pick<Trial, "phase" | "phaseGroup">, phase: string) {
  if (phase === "All") return true;
  if (phase === "Phase 2 / 3") return trial.phase === "Phase 2 / 3";
  return trial.phaseGroup === phase;
}

export function matchesTrialFilters(trial: Pick<Trial, "phase" | "phaseGroup" | "status">, status: TrialStatusFilter, phase: string) {
  return (status === "All" || trial.status === status) && matchesPhase(trial, phase);
}

export function statusCounts(trials: readonly Pick<Trial, "status">[]) {
  return {
    All: trials.length,
    RECRUITING: trials.filter((trial) => trial.status === "RECRUITING").length,
    NOT_YET_RECRUITING: trials.filter((trial) => trial.status === "NOT_YET_RECRUITING").length,
  };
}

export function phaseExplanation(phase: string): string | undefined {
  const explanations: Record<string, string> = {
    "Phase 1": "First tests in people. Checks safety and the right dose.",
    "Phase 2": "Checks whether the study approach works and keeps looking at safety.",
    "Phase 3": "Compares the new study approach with usual care in a larger group.",
    "Phase 2 / 3": "Combines a Phase 2 and a Phase 3 study in one.",
  };
  return explanations[phase];
}