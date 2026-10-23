import { useEffect, useRef, useState, type FormEvent } from "react";
import { ConditionInput } from "@/components/ConditionInput";
import { performSearch, validateSearch, type FieldErrors } from "@/lib/run-search";
import type { SearchParams } from "@/lib/trials";

const field =
  "h-11 w-full rounded-[10px] border-[1.5px] border-input-border bg-card px-3 text-[0.95rem] text-foreground outline-none placeholder:text-placeholder";
const bad = "border-[#B04A3F]!";

// Compact search at the top of Results, prefilled with the current search.
// Age and gender from the earlier search are kept when refining.
export function ResultsSearchBar({ params, onSearched }: { params: SearchParams | null | undefined; onSearched: () => void }) {
  const [cond, setCond] = useState("");
  const [zip, setZip] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const condRef = useRef<HTMLInputElement>(null);
  const zipRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (params) { setCond(params.cond); setZip(params.zip); }
  }, [params]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const age = params?.age !== undefined ? String(params.age) : "";
    const gender = params?.gender ?? "Any";
    const errs = validateSearch({ cond, zip, age, gender });
    setErrors(errs);
    if (errs.cond) return condRef.current?.focus();
    if (errs.zip) return zipRef.current?.focus();
    setBusy(true);
    const result = await performSearch({ cond, zip, age, gender });
    setBusy(false);
    if (!result) return onSearched();
    setErrors(result);
    if (result.zip) zipRef.current?.focus();
  }

  const msgs = [errors.cond, errors.zip, errors.submit].filter(Boolean);
  return (
    <div>
      <form onSubmit={submit} noValidate aria-label="Refine search" className="flex max-w-[860px] flex-col gap-2.5 rounded-2xl border border-border bg-card p-2.5 sm:flex-row">
        <ConditionInput inputRef={condRef} placeholder="Condition, treatment or study name" value={cond}
          onChange={(v) => { setCond(v); setErrors((s) => ({ ...s, cond: undefined, submit: undefined })); }}
          onPick={() => zipRef.current?.focus()}
          className={field} invalidClassName={bad} invalid={!!errors.cond} />
        <div className="min-w-0 sm:w-40 sm:flex-none">
          <input ref={zipRef} aria-label="Zip code" placeholder="Zip code" inputMode="numeric" maxLength={5} value={zip}
            onChange={(e) => { setZip(e.target.value.replace(/[^0-9]/g, "")); setErrors((s) => ({ ...s, zip: undefined, submit: undefined })); }}
            className={`${field} ${errors.zip ? bad : ""}`} aria-invalid={!!errors.zip} />
        </div>
        <button type="submit" disabled={busy} className="h-11 shrink-0 rounded-[10px] bg-primary px-5 text-[0.9rem] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? "Searching…" : "Search"}
        </button>
      </form>
      {msgs.length > 0 && <div role="alert" className="mt-2 space-y-1 text-[0.85rem] text-[#B04A3F]">{msgs.map((m) => <p key={m}>{m}</p>)}</div>}
    </div>
  );
}
