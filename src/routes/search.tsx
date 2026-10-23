import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { loadSearch } from "@/lib/trials";
import { ConditionInput } from "@/components/ConditionInput";
import { ZipConfirmation } from "@/components/ZipConfirmation";
import { performSearch, validateSearch, type FieldErrors } from "@/lib/run-search";

export const Route = createFileRoute("/search")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "FindMyTrial — Find clinical trials near you" },
      { name: "description", content: "Search publicly listed clinical trials near your zip code, explained in plain English." },
      { property: "og:title", content: "FindMyTrial — Find clinical trials near you" },
      { property: "og:description", content: "Search publicly listed clinical trials near your zip code, explained in plain English." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

const input =
  "h-11 w-full rounded-lg border-[1.5px] border-input-border bg-card px-4 text-[0.95rem] text-foreground outline-none placeholder:text-placeholder";
const inputInvalid = "border-[#B04A3F]!";
const errMsg = "mt-2 text-[0.85rem] text-[#B04A3F]";


function SearchPage() {
  const navigate = useNavigate();
  const [cond, setCond] = useState("");
  const [zip, setZip] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Any");
  const [showOptional, setShowOptional] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const condRef = useRef<HTMLInputElement>(null);
  const zipRef = useRef<HTMLInputElement>(null);
  const ageRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = loadSearch();
    if (!s) return;
    setCond(s.cond);
    setZip(s.zip);
    setAge(s.age ? String(s.age) : "");
    setGender(s.gender ?? "Any");
    if (s.age || (s.gender && s.gender !== "Any")) setShowOptional(true);
  }, []);

  function clearError(key: keyof FieldErrors) {
    if (errors[key]) setErrors((s) => ({ ...s, [key]: undefined }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const errs = validateSearch({ cond, zip, age, gender });
    setErrors(errs);
    if (errs.age) setShowOptional(true);
    const first = errs.cond ? condRef : errs.zip ? zipRef : errs.age ? ageRef : null;
    if (first) {
      first.current?.focus();
      return;
    }
    setBusy(true);
    const result = await performSearch({ cond, zip, age, gender });
    setBusy(false);
    if (!result) return navigate({ to: "/results" });
    setErrors(result);
    if (result.zip) zipRef.current?.focus();
  }

  return (
    <div className="mx-auto w-full max-w-[560px] px-6 py-10">
      <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Find clinical trials near you in plain English</h1>
      <p className="mt-3 text-[0.95rem] leading-[1.6] text-foreground">
        We search public listings on ClinicalTrials.gov and show studies currently looking for volunteers.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-5 rounded-[14px] border border-border bg-card p-6 text-[0.95rem]" noValidate>
        <div>
          <label htmlFor="cond" className="mb-2 block text-[0.9rem] font-medium">Condition, treatment or study name</label>
          <ConditionInput
            id="cond"
            inputRef={condRef}
            className={input}
            invalidClassName={inputInvalid}
            invalid={!!errors.cond}
            placeholder="For example: lung cancer, EGFR, Keynote"
            value={cond}
            onChange={(v) => { setCond(v); clearError("cond"); clearError("submit"); }}
          />
          <p className="mt-2 text-[0.85rem] text-muted-foreground">Not sure of the exact name? Type what you know. We search study names, treatments and keywords too.</p>
          {errors.cond && <p className={errMsg}>{errors.cond}</p>}
        </div>
        <div>
          <label htmlFor="zip" className="mb-2 block text-[0.9rem] font-medium">Zip code</label>
          <input
            id="zip"
            ref={zipRef}
            inputMode="numeric"
            maxLength={5}
            className={errors.zip ? `${input} ${inputInvalid}` : input}
            placeholder="e.g. 94110"
            value={zip}
            onChange={(e) => { setZip(e.target.value.replace(/[^0-9]/g, "")); clearError("zip"); clearError("submit"); }}
          />
          {errors.zip && <p className={errMsg}>{errors.zip}</p>}
          <ZipConfirmation zip={zip} hidden={!!errors.zip} />
        </div>
        <div>
          <button
            type="button"
            aria-expanded={showOptional}
            aria-controls="optional-filters"
            onClick={() => setShowOptional((v) => !v)}
            className="flex w-full items-center justify-between gap-2 rounded-[10px] bg-tag/40 px-4 py-2.5 text-left text-[0.9rem] font-bold text-green-text"
          >
            <span>Optional: narrow results by age and gender</span>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-4 w-4 shrink-0 text-green-text transition-transform ${showOptional ? "rotate-180" : ""}`}
              aria-hidden="true"
            >
              <path d="M5 7.5 10 12.5 15 7.5" />
            </svg>
          </button>
          {showOptional && (
            <div id="optional-filters" className="mt-5">
              <p className="text-[0.85rem] text-muted-foreground">Trials that don't accept your age or gender are hidden. Leave these blank to see every trial.</p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="age" className="mb-2 block text-[0.9rem] font-medium">Age (optional)</label>
                  <input
                    id="age"
                    ref={ageRef}
                    type="number"
                    min={0}
                    max={120}
                    className={errors.age ? `${input} ${inputInvalid}` : input}
                    value={age}
                    onChange={(e) => { setAge(e.target.value); clearError("age"); clearError("submit"); }}
                  />
                  {errors.age && <p className={errMsg}>{errors.age}</p>}
                </div>
                <div>
                  <label htmlFor="gender" className="mb-2 block text-[0.9rem] font-medium">Gender (optional)</label>
                  <select id="gender" className={input} value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option>Any</option><option>Male</option><option>Female</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={busy}
          className="h-12 w-full rounded-lg btn-solid px-4 text-[1rem] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Searching..." : "Show Matching Trials →"}
        </button>
        {errors.submit && <p className={errMsg}>{errors.submit}</p>}
      </form>
    </div>
  );
}
