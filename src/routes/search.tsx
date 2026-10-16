import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { lookupConditions } from "@/lib/conditions";
import { geocodeZip, isValidUSZip, isValidZip, loadSearch, saveSearch, searchTrials, UNREACHABLE, type SearchParams } from "@/lib/trials";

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
const listBox =
  "absolute left-0 right-0 top-full z-20 mt-1 max-h-80 overflow-auto rounded-[10px] border border-border bg-card py-1 font-sans shadow-[0_8px_24px_rgba(45,45,45,0.08)]";
const listRow = "block w-full cursor-pointer px-4 py-2 text-left text-[0.95rem] leading-snug text-foreground";
const listRowActive = "bg-tag";

type FieldErrors = { cond?: string; zip?: string; age?: string; submit?: string };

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
    } catch (err) {
      setErrors({ submit: err instanceof Error && err.message === UNREACHABLE ? UNREACHABLE : "Unable to load trials right now. Please try again." });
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
        <div className="relative">
          <label htmlFor="cond" className="mb-2 block text-[0.9rem] font-medium">Condition, treatment or study name</label>
          <input
            id="cond"
            ref={condRef}
            role="combobox"
            aria-expanded={open}
            aria-controls="cond-suggestions"
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `cond-suggestion-${active}` : undefined}
            autoComplete="off"
            className={errors.cond ? `${input} ${inputInvalid}` : input}
            placeholder="For example: lung cancer, EGFR, Keynote"
            value={cond}
            onChange={(e) => { typingRef.current = true; pickedTextRef.current = null; setCond(e.target.value); clearError("cond"); clearError("submit"); }}
            onKeyDown={onCondKeyDown}
            onBlur={() => { setOpen(false); setActive(-1); }}
          />
          {open && cond.trim().length >= 2 && (
            <ul
              id="cond-suggestions"
              role="listbox"
              aria-label="Condition names"
              className={listBox}
              onMouseDown={(e) => e.preventDefault()}
            >
              <li
                id="cond-suggestion-0"
                role="option"
                aria-selected={active === 0}
                className={`${listRow} border-b border-border font-bold text-green-text ${active === 0 ? listRowActive : ""}`}
                onMouseEnter={() => setActive(0)}
                onClick={() => pick(cond.trim())}
              >
                Search all trials for “{cond.trim()}”
              </li>
              {suggestions.map((s, i) => (
                <li
                  key={s}
                  id={`cond-suggestion-${i + 1}`}
                  role="option"
                  aria-selected={i + 1 === active}
                  className={`${listRow} hover:bg-tag ${i + 1 === active ? listRowActive : ""}`}
                  onMouseEnter={() => setActive(i + 1)}
                  onClick={() => pick(s)}
                >
                  {s}
                </li>
              ))}
            </ul>
          )}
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
