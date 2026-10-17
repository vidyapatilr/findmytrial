import { createContext, useCallback, useContext, useEffect, useState, type Context, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { Check, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { clearPendingSave, readPendingSave, saveTrial, sendMagicLink, type PendingSave } from "@/lib/saved";

type SignInPurpose = "save" | "account";

type AuthCtx = {
  user: User | null;
  ready: boolean;
  savedIds: Set<string>;
  openSignIn: (purpose?: SignInPurpose) => void;
  signOut: () => Promise<void>;
  save: (p: PendingSave) => Promise<void>;
  unsave: (nctId: string) => Promise<void>;
};

// Keep one context object across hot reloads so the provider and consumers always match.
const g = globalThis as { __fmtAuthCtx?: Context<AuthCtx | null> };
const Ctx = (g.__fmtAuthCtx ??= createContext<AuthCtx | null>(null));

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}

// Dark green confirmation with a direct link to the saved list.
function savedToast() {
  toast(
    <span className="flex w-full items-center gap-2.5">
      <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
      <span className="min-w-0 flex-1">Trial saved to your account</span>
      <Link to="/saved" onClick={(e) => e.stopPropagation()} className="shrink-0 font-semibold underline">View saved</Link>
    </span>,
    { duration: 6000, style: { background: "var(--color-green-text)", color: "var(--color-primary-foreground)" } },
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [dialog, setDialog] = useState<SignInPurpose | null>(null);
  const queryClient = useQueryClient();
  const router = useRouter();

  const loadSaved = useCallback(async () => {
    const { data } = await supabase.from("saved_trials").select("nct_id");
    setSavedIds(new Set((data ?? []).map((r) => r.nct_id)));
  }, []);

  const afterSignIn = useCallback(async () => {
    const p = readPendingSave();
    if (p) {
      try {
        await saveTrial(p);
        clearPendingSave();
        savedToast();
      } catch {
        toast.error("We couldn't save this trial. Please try again.");
      }
    }
    await loadSaved();
  }, [loadSaved]);

  useEffect(() => {
    // Subscribe first, then restore any existing session.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === "SIGNED_IN") { setDialog(null); setTimeout(afterSignIn, 0); }
      if (event === "SIGNED_OUT") setSavedIds(new Set());
    });
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
      if (data.session) afterSignIn();
    });
    return () => sub.subscription.unsubscribe();
  }, [afterSignIn]);

  const save = async (p: PendingSave) => {
    await saveTrial(p);
    setSavedIds((s) => new Set(s).add(p.nct_id));
    savedToast();
  };

  const unsave = async (nctId: string) => {
    const { error } = await supabase.from("saved_trials").delete().eq("nct_id", nctId);
    if (error) throw error;
    setSavedIds((s) => { const n = new Set(s); n.delete(nctId); return n; });
    toast.success("Removed from saved trials");
  };

  // Sign out cleanly: stop in-flight queries, drop cached saved-trial data,
  // clear the session, then leave the page on the Welcome screen.
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    setSavedIds(new Set());
    await supabase.auth.signOut();
    router.navigate({ to: "/", replace: true });
  };

  return (
    <Ctx.Provider value={{ user, ready, savedIds, openSignIn: (purpose = "account") => setDialog(purpose), signOut, save, unsave }}>
      {children}
      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setDialog(null)}>
          <div className="w-full max-w-md rounded-[18px] bg-card p-[22px] shadow-[0_18px_50px_rgba(45,45,45,0.18)]" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2 className="font-display text-[1.2rem] font-normal">{dialog === "save" ? "Save this trial" : "Sign in"}</h2>
            <SignInForm purpose={dialog} onDone={() => setDialog(null)} />
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

// Sign-in uses the standard email link from the free Lovable sender. A 6-digit
// code in the email needs a verified sender domain, which this project doesn't
// have — so no code entry here. The link points back at the page the person was
// reading; when they complete sign-in there, the session syncs across tabs, the
// SIGNED_IN event closes this dialog and any pending trial is saved.
export function SignInForm({ purpose = "account", onDone }: { purpose?: SignInPurpose; onDone?: () => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const id = window.setInterval(() => setWait((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [wait]);

  async function send(addr: string) {
    setBusy(true);
    setErr("");
    try {
      await sendMagicLink(addr, window.location.href);
      setSent(true);
      setWait(60);
    } catch (e) {
      const info = e as { status?: number; message?: string; code?: string; error_code?: string };
      console.warn("[otp-error]", JSON.stringify({ name: (e as Error)?.name, message: info.message, status: info.status, code: info.code, error_code: info.error_code }));
      const text = `${info.message ?? ""} ${info.code ?? ""} ${info.error_code ?? ""}`;
      setErr(info.status === 429 || /too many|rate.?limit/i.test(text)
        ? "Too many requests. Please wait a minute and try again."
        : "We couldn't send the sign-in link. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function submitEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const addr = new FormData(e.currentTarget).get("email") as string;
    setEmail(addr);
    void send(addr);
  }

  if (sent) {
    return (
      <div className="mt-4 flex flex-col items-center text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-tag">
          <Mail aria-hidden="true" className="h-5 w-5 text-green-text" />
        </span>
        <h3 className="mt-3 font-display text-[1.1rem] font-normal">Check your email</h3>
        <p className="mt-2 text-[0.9rem] leading-[1.6] text-foreground">
          We sent a sign in link to {email}. {purpose === "save" ? "Open it on this device and your trial will be saved." : "Open it on this device to finish signing in."}
        </p>
        <p className="mt-2 text-[0.85rem] leading-[1.6] text-muted-foreground">Not there yet? Check your spam folder. The link works once and expires after a short time.</p>
        <button type="button" disabled={busy || wait > 0} onClick={() => void send(email)} className="btn-secondary mt-4 h-11 w-full rounded-[10px] px-4 text-[0.9rem] disabled:cursor-not-allowed disabled:opacity-60">
          {wait > 0 ? `Resend the link (available in ${wait}s)` : "Resend the link"}
        </button>
        {err && <p className="mt-2 text-[0.9rem] text-exclusion" role="alert">{err}</p>}
        {onDone && <button type="button" onClick={onDone} className="mt-3 text-[0.9rem] text-green-text underline">Close</button>}
      </div>
    );
  }

  return (
    <>
      <p className="mt-2 text-[0.9rem] leading-[1.6] text-muted-foreground">Enter your email and we will send a link to sign in. No password to remember.</p>
      <form onSubmit={submitEmail} className="mt-4 space-y-3">
        <div>
          <label htmlFor="signin-email" className="mb-1.5 block text-[0.9rem] font-medium">Email</label>
          <input
            id="signin-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => { setEmail(e.target.value); setErr(""); }}
            placeholder="you@example.com"
            className="w-full rounded-lg border-[1.5px] border-input-border bg-background px-4 py-2 placeholder:text-placeholder"
          />
        </div>
        <button disabled={busy} className="btn-solid h-12 w-full rounded-[10px] px-5 text-[0.95rem] disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? "Sending…" : "Email me a sign in link"}
        </button>
      </form>
      {err && <p className="mt-2 text-[0.9rem] text-exclusion" role="alert">{err}</p>}
      {onDone && <button type="button" onClick={onDone} className="mt-3 w-full text-center text-[0.9rem] text-green-text underline">Cancel</button>}
    </>
  );
}
