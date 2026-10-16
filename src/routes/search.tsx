import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { geocodeZip, isValidUSZip, isValidZip, loadSearch, saveSearch, searchTrials, type SearchParams } from "@/lib/trials";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "FindMyTrial — Find recruiting clinical trials near you" },
      { name: "description", content: "Search publicly listed, recruiting clinical trials near your zip code, explained in plain English." },
      { property: "og:title", content: "FindMyTrial — Find recruiting clinical trials near you" },
      { property: "og:description", content: "Search publicly listed, recruiting clinical trials near your zip code, explained in plain English." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

const input =
  "h-11 w-full rounded-lg border border-border bg-card px-4 text-[0.95rem] text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-ring/30";
const inputInvalid = "border-[#B04A3F]!";
const errMsg = "mt-2 text-[0.85rem] text-[#B04A3F]";

type FieldErrors = { cond?: string; zip?: string; age?: string; submit?: string };

function SearchPage() {
  const navigate = useNavigate();
  const [cond, setCond] = useState("");
  const [zip, setZip] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Any");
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
  }, []);

  function clearError(key: keyof FieldErrors) {
    if (errors[key]) setErrors((s) => ({ ...s, [key]: undefined }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const errs: FieldErrors = {};
    if (!cond.trim()) errs.cond = "Enter a condition to search for.";
    if (!isValidZip(zip.trim())) errs.zip = "Enter a 5 digit US zip code.";
    else if (!isValidUSZip(zip.trim())) errs.zip = "That is not a valid US zip code. Please check it and try again.";
    const ageTrim = age.trim();
    if (ageTrim && (!/^\d+$/.test(ageTrim) || Number(ageTrim) < 0 || Number(ageTrim) > 120)) {
      errs.age = "Enter an age between 0 and 120.";
    }
    setErrors(errs);
    const first = errs.cond ? condRef : errs.zip ? zipRef : errs.age ? ageRef : null;
    if (first) {
      first.current?.focus();
      return;
    }
    runSearch();
  }

  async function runSearch() {
    setBusy(true);
    try {
      const loc = await geocodeZip(zip.trim());
      if (!loc) {
        setErrors({ zip: "That is not a valid US zip code. Please check it and try again." });
        zipRef.current?.focus();
        return;
      }
      const params: SearchParams = {
        cond: cond.trim(),
        zip: zip.trim(),
        age: age.trim() ? Number(age.trim()) : undefined,
        gender: gender as SearchParams["gender"],
        place: loc.city ? { city: loc.city, state: loc.state } : undefined,
      };
      saveSearch(params);
      await searchTrials(params);
      navigate({ to: "/results" });
    } catch {
      setErrors({ submit: "Unable to load trials right now. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[560px] px-6 py-10">
      <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Find clinical trials near you in plain English</h1>
      <p className="mt-3 text-[0.95rem] leading-[1.6] text-foreground">
        We search public listings on ClinicalTrials.gov and show studies currently looking for volunteers.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-5 rounded-[14px] border border-border bg-card p-6 text-[0.95rem]" noValidate>
        <div>
          <label htmlFor="cond" className="mb-2 block text-[0.9rem] font-medium">Type of condition</label>
          <input
            id="cond"
            ref={condRef}
            className={errors.cond ? `${input} ${inputInvalid}` : input}
            placeholder="e.g. lung cancer, ALS, Parkinson's"
            value={cond}
            onChange={(e) => { setCond(e.target.value); clearError("cond"); clearError("submit"); }}
          />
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
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="age" className="mb-2 block text-[0.9rem] font-medium text-muted-foreground">Age (optional)</label>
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
            <label htmlFor="gender" className="mb-2 block text-[0.9rem] font-medium text-muted-foreground">Gender (optional)</label>
            <select id="gender" className={input} value={gender} onChange={(e) => setGender(e.target.value)}>
              <option>Any</option><option>Male</option><option>Female</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="h-11 w-full rounded-lg bg-primary px-4 text-[0.95rem] font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {busy ? "Searching..." : "Find Trials"}
        </button>
        {errors.submit && <p className={errMsg}>{errors.submit}</p>}
      </form>
    </div>
  );
}
