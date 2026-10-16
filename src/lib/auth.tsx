import { createContext, useCallback, useContext, useEffect, useState, type Context, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { saveTrial, sendMagicLink, takePendingSave, type PendingSave } from "@/lib/saved";

type AuthCtx = {
  user: User | null;
  ready: boolean;
  savedIds: Set<string>;
  openSignIn: () => void;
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [dialog, setDialog] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();

  const loadSaved = useCallback(async () => {
    const { data } = await supabase.from("saved_trials").select("nct_id");
    setSavedIds(new Set((data ?? []).map((r) => r.nct_id)));
  }, []);

  const afterSignIn = useCallback(async () => {
    const p = takePendingSave();
    if (p) {
      try { await saveTrial(p); toast.success("Trial saved"); }
      catch { toast.error("We couldn't save this trial. Please try again."); }
    }
    await loadSaved();
  }, [loadSaved]);

  useEffect(() => {
    // Subscribe first, then restore any existing session.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === "SIGNED_IN") { setDialog(false); setTimeout(afterSignIn, 0); }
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
    toast.success("Trial saved");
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
    <Ctx.Provider value={{ user, ready, savedIds, openSignIn: () => setDialog(true), signOut, save, unsave }}>
      {children}
      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={() => setDialog(false)}>
          <div className="w-full max-w-md rounded-2xl bg-card p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2 className="font-display text-[1.2rem] font-normal">Sign in to save trials</h2>
            <SignInForm />
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function SignInForm() {
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [email, setEmail] = useState("");

  async function submitEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const addr = new FormData(e.currentTarget).get("email") as string;
      await sendMagicLink(addr, "/saved");
      setEmail(addr);
      setStep("code");
    } catch {
      setErr("We couldn't send the code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const token = (new FormData(e.currentTarget).get("code") as string).replace(/\D/g, "");
      const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
      if (error) throw error;
    } catch {
      setErr("That code didn't work. Please check it and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "code") {
    return (
      <div className="mt-3 space-y-2">
        <p className="text-primary">Check your email for your 6-digit code, then enter it below — you can stay right on this page.</p>
        <form onSubmit={submitCode} className="mt-4 space-y-3">
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            placeholder="000000"
            aria-label="6-digit sign-in code"
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-center text-[1.3rem] tracking-[0.4em]"
          />
          <button
            disabled={busy}
            className="btn-solid w-full rounded-lg px-5 py-3"
          >
            {busy ? "Checking…" : "Sign in"}
          </button>
        </form>
        {err && <p className="mt-2 text-destructive" role="alert">{err}</p>}
        <button type="button" onClick={() => { setStep("email"); setErr(""); }} className="text-[0.9rem] text-green-text underline">Wrong email? Use a different one.</button>
      </div>
    );
  }
  return (
    <>
      <p className="mt-2 text-muted-foreground">Create a free account with just your email. We'll send you a 6-digit code — no password needed.</p>
      <form onSubmit={submitEmail} className="mt-4 space-y-3">
        <input name="email" type="email" required placeholder="you@example.com" aria-label="Your email" className="w-full rounded-lg border border-border bg-background px-4 py-2" />
        <button disabled={busy} className="btn-solid w-full rounded-lg px-5 py-3">{busy ? "Sending…" : "Send code"}</button>
      </form>
      {err && <p className="mt-2 text-destructive" role="alert">{err}</p>}
    </>
  );
}
