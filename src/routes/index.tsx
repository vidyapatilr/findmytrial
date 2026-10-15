import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { isValidZip, loadSearch, saveSearch } from "@/lib/trials";

export const Route = createFileRoute("/")({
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
  "w-full rounded-lg border border-border bg-card px-4 py-3 text-lg text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-ring/30";

function SearchPage() {
  const navigate = useNavigate();
  const [cond, setCond] = useState("");
  const [zip, setZip] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Any");
  const [type, setType] = useState("Any");
  const [errors, setErrors] = useState<{ cond?: string; zip?: string }>({});

  useEffect(() => {
    const s = loadSearch();
    if (!s) return;
    setCond(s.cond);
    setZip(s.zip);
    setAge(s.age ? String(s.age) : "");
    setGender(s.gender ?? "Any");
    setType(s.type ?? "Any");
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!cond.trim()) errs.cond = "Please enter a type of condition";
    if (!isValidZip(zip.trim())) errs.zip = "Please enter a valid 5-digit US zip code";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    saveSearch({
      cond: cond.trim(),
      zip: zip.trim(),
      age: age ? Number(age) : undefined,
      gender: gender as "Any",
      type: type as "Any",
    });
    navigate({ to: "/results" });
  }

  return (
    <div className="mx-auto max-w-xl text-center">
      <h1 className="font-display text-3xl leading-tight sm:text-4xl">Find a clinical trial near you — in plain English</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        We search public listings on ClinicalTrials.gov and show studies currently looking for volunteers.
      </p>
      <form onSubmit={submit} className="mt-8 space-y-6 rounded-2xl text-left border border-border bg-card p-6 sm:p-8" noValidate>
        <div>
          <label htmlFor="cond" className="mb-2 block font-medium">Type of condition</label>
          <input id="cond" className={input} placeholder="e.g. lung cancer, ALS, Parkinson's" value={cond} onChange={(e) => setCond(e.target.value)} />
          {errors.cond && <p className="mt-2 text-destructive">{errors.cond}</p>}
        </div>
        <div>
          <label htmlFor="zip" className="mb-2 block font-medium">Zip code</label>
          <input id="zip" inputMode="numeric" maxLength={5} className={input} placeholder="e.g. 94110" value={zip} onChange={(e) => setZip(e.target.value)} />
          {errors.zip && <p className="mt-2 text-destructive">{errors.zip}</p>}
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="age" className="mb-2 block text-muted-foreground">Age (optional)</label>
            <input id="age" type="number" min={0} max={120} className={input} value={age} onChange={(e) => setAge(e.target.value)} />
          </div>
          <div>
            <label htmlFor="gender" className="mb-2 block text-muted-foreground">Gender (optional)</label>
            <select id="gender" className={input} value={gender} onChange={(e) => setGender(e.target.value)}>
              <option>Any</option><option>Male</option><option>Female</option>
            </select>
          </div>
        </div>
        <fieldset>
          <legend className="mb-2 text-muted-foreground">Study type (optional)</legend>
          <div className="flex flex-wrap gap-3">
            {([["Drug", "Drug Trial"], ["Observational", "Observational"], ["Any", "Any"]] as const).map(([v, l]) => (
              <label key={v} className={`cursor-pointer rounded-full border px-4 py-2 ${type === v ? "border-accent bg-tag text-tag-foreground" : "border-border"}`}>
                <input type="radio" name="type" value={v} checked={type === v} onChange={() => setType(v)} className="sr-only" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="w-full rounded-lg bg-primary px-6 py-4 text-lg font-medium text-primary-foreground transition hover:opacity-90">
          Find Trials
        </button>
      </form>
    </div>
  );
}
