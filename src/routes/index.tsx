import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { performSearch, validateSearch, type FieldErrors } from "@/lib/run-search";
import { ConditionInput } from "@/components/ConditionInput";
import { ZipConfirmation } from "@/components/ZipConfirmation";

const TITLE = "FindMyTrial — Clinical trials in plain English";
const DESC = "Because hope should not require a medical degree. Find clinical trials near you, explained in plain English.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});


const steps = [
  { t: "Search by condition + location", d: "Type a condition, treatment or study name and your zip code. We show nearby trials, closest first." },
  { t: "Read plain-English summaries", d: "Every trial explained simply: what it tests, what it measures, who can join and who cannot." },
  { t: "Take the next step", d: "Get questions for your care team and the study team, plus who to contact at nearby sites. Download it all as a PDF." },
];

function Landing() {
  return (
    <div className="relative left-1/2 -my-8 w-screen -translate-x-1/2">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 py-5 text-center">
        <h1 className="font-display text-[1.25rem] font-normal leading-tight text-foreground">Clinical trials in plain English</h1>
        <HeroSearch />
      </section>

      {/* Story */}
      <section className="bg-tag/40">
        <div className="mx-auto max-w-[720px] px-5 py-2">
          <blockquote className="font-display text-[1.5rem] italic leading-snug text-foreground text-balance">A clinical trial should be one search away.</blockquote>
          <p className="mt-2.5 text-[0.9rem] leading-[1.5] text-foreground">When my best friend’s husband was diagnosed with cancer, a trial became their only hope. They found one only because their care team mentioned it. The listings online were full of words no family could make sense of. That’s why I built FindMyTrial. It started with cancer in mind, but it’s designed to work for any condition.</p>

        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 pt-6 pb-8">
        <h2 className="text-center font-display text-2xl text-foreground">How it works</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.t} className="flex flex-col rounded-2xl border border-border bg-card p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">{i + 1}</span>
              <h3 className="mt-2 text-base font-semibold text-foreground">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-snug text-foreground">{s.d}</p>
              <div aria-hidden="true" className="mt-auto pt-4"><div className="flex min-h-[96px] flex-col justify-center rounded-[12px] border border-dashed border-[#CFC7BC] bg-background px-4 py-3.5 text-[0.78rem] text-muted-foreground">{previews[i]}</div></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const bar = (w: string) => <div key={w} className="h-2 rounded-full bg-border" style={{ width: w }} />;
const fake = (t: string) => <div className="flex-1 rounded-lg border border-input-border bg-card px-2 py-1.5 text-placeholder">{t}</div>;
const previews: ReactNode[] = [
  <div className="flex gap-2">{fake("lung cancer")}{fake("32789")}</div>,
  <div>
    <div className="flex flex-wrap items-center gap-[7px]">
      <span className="h-[9px] w-[9px] rounded-full bg-primary" />
      <span className="font-semibold text-green-text">Accepting participants</span>
      <span className="phase-pill">Phase 3</span>
    </div>
    <p className="mt-2.5 font-semibold text-foreground">A lung cancer study near you</p>
    <p className="mt-1">Testing a new medicine for lung cancer.</p>
  </div>,
  <div className="space-y-2">
    {["Who can join the lung cancer study?", "How long will it last?", "How often are the visits?"].map((q, i) => (
      <div key={q} className="flex items-center gap-2">
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-tag text-[0.65rem] font-bold text-green-text">{i + 1}</span>
        <span className="min-w-0 truncate">{q}</span>
      </div>
    ))}
  </div>,
];

const field =
  "h-11 w-full rounded-[10px] border-[1.5px] border-input-border bg-card px-3 text-[0.95rem] text-foreground outline-none placeholder:text-placeholder";
const bad = "border-[#B04A3F]!";

function HeroSearch() {
  const navigate = useNavigate();
  const [cond, setCond] = useState("");
  const [zip, setZip] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const condRef = useRef<HTMLInputElement>(null);
  const zipRef = useRef<HTMLInputElement>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const errs = validateSearch({ cond, zip });
    setErrors(errs);
    if (errs.cond) return condRef.current?.focus();
    if (errs.zip) return zipRef.current?.focus();
    setBusy(true);
    const result = await performSearch({ cond, zip });
    setBusy(false);
    if (!result) return navigate({ to: "/results" });
    setErrors(result);
    if (result.zip) zipRef.current?.focus();
  }

  const msgs = [errors.cond, errors.zip, errors.submit].filter(Boolean);
  return (
    <div className="mx-auto mt-5 max-w-[760px]">
      <form onSubmit={submit} noValidate className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-2.5 shadow-[0_4px_18px_rgba(60,50,40,0.06)] sm:flex-row">
        <ConditionInput inputRef={condRef} placeholder="Condition, treatment or study name" value={cond}
          onChange={(v) => { setCond(v); setErrors((s) => ({ ...s, cond: undefined, submit: undefined })); }}
          onPick={() => zipRef.current?.focus()}
          className={field} invalidClassName={bad} invalid={!!errors.cond} />
        <div className="min-w-0 sm:flex-1">
          <input ref={zipRef} aria-label="Zip code" placeholder="Zip code" inputMode="numeric" maxLength={5} value={zip}
            onChange={(e) => { setZip(e.target.value.replace(/[^0-9]/g, "")); setErrors((s) => ({ ...s, zip: undefined, submit: undefined })); }}
            className={`${field} ${errors.zip ? bad : ""}`} aria-invalid={!!errors.zip} />
          <ZipConfirmation zip={zip} hidden={!!errors.zip} />
        </div>
        <button type="submit" disabled={busy} className="h-11 shrink-0 rounded-[10px] bg-primary px-5 text-[0.9rem] font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? "Searching…" : "Show Matching Trials →"}
        </button>
      </form>
      {msgs.length > 0 && <div role="alert" className="mt-2 space-y-1 text-[0.85rem] text-[#B04A3F]">{msgs.map((m) => <p key={m}>{m}</p>)}</div>}
      <p className="mt-2 text-[0.85rem] text-muted-foreground">Not sure of the exact name? Type what you know.</p>
    </div>
  );
}
