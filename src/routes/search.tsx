import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { loadSearch } from "@/lib/trials";
import { ConditionInput } from "@/components/ConditionInput";
import { performSearch, validateSearch, type FieldErrors } from "@/lib/run-search";

export const Route = createFileRoute("/search")({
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
const listBox =
  "absolute left-0 right-0 top-full z-20 mt-1 max-h-80 overflow-auto rounded-[10px] border border-border bg-card py-1 font-sans shadow-[0_8px_24px_rgba(45,45,45,0.08)]";
const listRow = "block w-full cursor-pointer px-4 py-2 text-left text-[0.95rem] leading-snug text-foreground";
const listRowActive = "bg-tag";


function SearchPage() {
  const navigate = useNavigate();
  const [cond, setCond] = useState("");
  const [zip, setZip] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Any");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const condRef = useRef<HTMLInputElement>(null);
  const zipRef = useRef<HTMLInputElement>(null);
  const ageRef = useRef<HTMLInputElement>(null);
  // Only suggest once the person is actually typing — a restored search should
  // not pop a list open on arrival.
  const typingRef = useRef(false);
  const pickedRef = useRef(false);
  const pickedTextRef = useRef<string | null>(null);

  useEffect(() => {
    const s = loadSearch();
    if (!s) return;
    setCond(s.cond);
    setZip(s.zip);
    setAge(s.age ? String(s.age) : "");
    setGender(s.gender ?? "Any");
  }, []);

  useEffect(() => {
    if (pickedRef.current) {
      pickedRef.current = false;
      setSuggestions([]);
      setOpen(false);
      setActive(-1);
      return;
    }
    const q = cond.trim();
    if (!typingRef.current || q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      setActive(-1);
      return;
    }
    // The typed text is always the first row, so the list opens right away.
    setOpen(true);
    setActive(0);
    const ac = new AbortController();
    const timer = setTimeout(() => {
      lookupConditions(q, 8, ac.signal).then((names) => {
        setSuggestions(names.filter((n) => n.toLowerCase() !== q.toLowerCase()).slice(0, 8));
      });
    }, 300);
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, [cond]);

  function clearError(key: keyof FieldErrors) {
    if (errors[key]) setErrors((s) => ({ ...s, [key]: undefined }));
  }

  function pick(name: string) {
    pickedRef.current = true;
    pickedTextRef.current = name;
    typingRef.current = true;
    setCond(name);
    setSuggestions([]);
    setOpen(false);
    setActive(-1);
    clearError("cond");
    clearError("submit");
    condRef.current?.focus();
  }

  function onCondKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    typingRef.current = true;
    if (!open) return;
    const total = suggestions.length + 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % total);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? total - 1 : i - 1));
    } else if (e.key === "Enter") {
      // Row 0 is the typed text: let Enter submit the form and search.
      if (active > 0) {
        e.preventDefault();
        pick(suggestions[active - 1] as string);
      } else {
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setActive(-1);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const errs = validateSearch({ cond, zip, age, gender });
    setErrors(errs);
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
        </div>
        <div className="grid grid-cols-2 gap-4">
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
        <button
          type="submit"
          disabled={busy}
          className="h-12 w-full rounded-lg btn-solid px-4 text-[1rem] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Searching..." : "Find Trials"}
        </button>
        {errors.submit && <p className={errMsg}>{errors.submit}</p>}
      </form>
    </div>
  );
}
