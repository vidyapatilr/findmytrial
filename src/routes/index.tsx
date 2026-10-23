import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { performSearch, validateSearch, type FieldErrors } from "@/lib/run-search";
import { ConditionInput } from "@/components/ConditionInput";
import { ZipConfirmation } from "@/components/ZipConfirmation";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Paste the Loom share link here (https://www.loom.com/share/...). The button stays hidden while empty.
const LOOM_SHARE_URL = "";
const loomId = LOOM_SHARE_URL.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/)?.[1];

function DemoButton() {
  if (!loomId) return null;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="rounded-full border-[1.5px] border-primary bg-card px-4 py-1.5 text-[0.85rem] font-semibold text-green-text transition-colors hover:bg-primary hover:text-primary-foreground">
          ▶ Watch the demo
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[960px] bg-card p-4">
        <DialogTitle className="font-display text-[1.2rem] font-normal text-foreground">FindMyTrial demo</DialogTitle>
        <div className="aspect-video w-full overflow-hidden rounded-[10px] border border-border">
          <iframe src={`https://www.loom.com/embed/${loomId}`} title="FindMyTrial demo video" allow="fullscreen" allowFullScreen className="h-full w-full" />
        </div>
        <DialogDescription className="text-[0.85rem] text-muted-foreground">Full walkthrough: how FindMyTrial works and the guardrails behind it (about 8 min)</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}

const TITLE = "FindMyTrial — Find clinical trials near you, explained in plain English";
const DESC = "Because hope should not require a medical degree. Find clinical trials near you, explained in plain English.";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://plain-speak-trials.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://plain-speak-trials.lovable.app/" }],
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
          <p className="mt-2.5 text-[0.9rem] leading-[1.5] text-foreground">FindMyTrial began with one family’s search for a trial. Today it reads public listings and explains them in plain English, so a condition and a zip code are all you need to see nearby options and know exactly what to ask.</p>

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
    <div className="flex items-center gap-[7px]"><span className="h-[9px] w-[9px] rounded-full bg-primary" /><span className="font-semibold text-green-text">Accepting participants</span></div>
    <div className="mt-2.5 space-y-2">{["90%", "70%"].map(bar)}</div>
  </div>,

  <div className="space-y-2">
    {["85%", "95%", "70%"].map((w, i) => (
      <div key={w} className="flex items-center gap-2">
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-tag text-[0.65rem] font-bold text-green-text">{i + 1}</span>
        <div className="h-2 rounded-full bg-border" style={{ width: w }} />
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
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <p className="text-[0.85rem] text-muted-foreground">Not sure of the exact name? Type what you know.</p>
        <DemoButton />
      </div>
    </div>
  );
}
